import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import {
  APIProvider,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import {
  AlertCircle,
  Bus,
  Car,
  Footprints,
  Loader2,
  LocateFixed,
  MapPin,
  Navigation,
  Route as RouteIcon,
  Search,
  X,
} from 'lucide-react';
import { CLINIC_CONFIG } from '../config/clinic';
import { useAutocompleteSuggestions } from '../hooks/useAutocompleteSuggestions';
import {
  buildExternalGoogleMapsDirectionsUrl,
  formatDistancePtBr,
  formatDurationPtBr,
  type ClinicTravelMode,
  type RouteSummary,
} from '../utils/routeFormatting';
import { trackEvent } from '../utils/tracking';

// Centro geral de Salvador usado apenas como posição inicial antes de localizar o endereço via Places API
const SALVADOR_INITIAL_CENTER: google.maps.LatLngLiteral = {
  lat: -12.9714,
  lng: -38.5014,
};

type RouteOrigin =
  | {
      type: 'coords';
      location: google.maps.LatLngLiteral;
      label: string;
    }
  | {
      type: 'address';
      address: string;
      label: string;
    };

type ComputeRoutesPromise = ReturnType<
  typeof google.maps.routes.Route.computeRoutes
>;

function isQuotaError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return (
    msg.includes('RESOURCE_EXHAUSTED') ||
    msg.includes('OVER_QUERY_LIMIT') ||
    msg.includes('429') ||
    msg.includes('Quota')
  );
}

function serializeEndpoint(
  value: string | google.maps.LatLngLiteral | null
): string {
  if (!value) return '';
  if (typeof value === 'string') return value.trim();
  return `${value.lat.toFixed(6)},${value.lng.toFixed(6)}`;
}

interface ClinicPlaceResolverProps {
  onResolved: (
    position: google.maps.LatLngLiteral,
    formattedAddress: string
  ) => void;
}

/**
 * Resolve o endereço da clínica via Places API (New) `Place.searchByText`,
 * sem coordenadas hardcoded.
 */
function ClinicPlaceResolver({ onResolved }: ClinicPlaceResolverProps) {
  const map = useMap();
  const placesLib = useMapsLibrary('places');

  const resolvedRef = useRef(false);
  const inFlightRef = useRef(false);
  const onResolvedRef = useRef(onResolved);

  useEffect(() => {
    onResolvedRef.current = onResolved;
  });

  useEffect(() => {
    if (!placesLib || !map || resolvedRef.current || inFlightRef.current) {
      return;
    }

    let cancelled = false;
    inFlightRef.current = true;

    placesLib.Place.searchByText({
      textQuery: CLINIC_CONFIG.location.fullQueryAddress,
      fields: ['location', 'displayName', 'formattedAddress', 'viewport'],
      region: 'BR',
      language: 'pt-BR',
    })
      .then(({ places }) => {
        if (cancelled) return;
        inFlightRef.current = false;
        resolvedRef.current = true;

        const firstPlace = places?.[0];
        if (!firstPlace?.location) return;

        const position: google.maps.LatLngLiteral = {
          lat: firstPlace.location.lat(),
          lng: firstPlace.location.lng(),
        };

        onResolvedRef.current(position, CLINIC_CONFIG.location.fullQueryAddress);

        if (firstPlace.viewport) {
          map.fitBounds(firstPlace.viewport);
        } else {
          map.panTo(position);
          map.setZoom(16);
        }
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        inFlightRef.current = false;
        resolvedRef.current = true;
        if (isQuotaError(err)) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        console.error('Erro ao localizar endereço da clínica:', err);
      });

    return () => {
      cancelled = true;
    };
  }, [placesLib, map]);

  return null;
}

interface ClinicRouteLayerProps {
  origin: RouteOrigin | null;
  destination: google.maps.LatLngLiteral | string;
  travelMode: ClinicTravelMode;
  onStatusChange: (status: {
    loading: boolean;
    error: string | null;
    summary: RouteSummary | null;
    originMarkerPosition: google.maps.LatLngLiteral | null;
  }) => void;
}

/**
 * Calcula e desenha a rota usando a Routes API moderna (`routesLib.Route.computeRoutes`).
 */
function ClinicRouteLayer({
  origin,
  destination,
  travelMode,
  onStatusChange,
}: ClinicRouteLayerProps) {
  const map = useMap();
  const routesLib = useMapsLibrary('routes');

  const polylinesRef = useRef<google.maps.Polyline[]>([]);
  const lastFetchedKeyRef = useRef<string | null>(null);
  const inFlightRef = useRef<{
    key: string;
    promise: ComputeRoutesPromise;
  } | null>(null);

  const originRef = useRef(origin);
  const destinationRef = useRef(destination);
  const onStatusChangeRef = useRef(onStatusChange);

  useEffect(() => {
    originRef.current = origin;
    destinationRef.current = destination;
    onStatusChangeRef.current = onStatusChange;
  });

  const originValue: string | google.maps.LatLngLiteral | null = origin
    ? origin.type === 'coords'
      ? origin.location
      : origin.address
    : null;
  const originKey = serializeEndpoint(originValue);
  const originLabel = origin?.label ?? '';
  const destinationKey = serializeEndpoint(destination);

  useEffect(() => {
    if (!originKey || !destinationKey) {
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
      lastFetchedKeyRef.current = null;
      inFlightRef.current = null;
      onStatusChangeRef.current({
        loading: false,
        error: null,
        summary: null,
        originMarkerPosition: null,
      });
      return;
    }

    if (!routesLib || !map) {
      polylinesRef.current.forEach((p) => p.setMap(null));
      return;
    }

    const requestKey = `${originKey}->${destinationKey}:${travelMode}`;
    if (lastFetchedKeyRef.current === requestKey) {
      polylinesRef.current.forEach((p) => {
        if (p.getMap() !== map) p.setMap(map);
      });
      return;
    }

    let cancelled = false;
    const reusesInFlight = inFlightRef.current?.key === requestKey;
    let activePromise: ComputeRoutesPromise;

    if (reusesInFlight && inFlightRef.current) {
      activePromise = inFlightRef.current.promise;
    } else {
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
      lastFetchedKeyRef.current = null;

      const currentOrigin = originRef.current;
      const sdkOrigin: string | google.maps.LatLngLiteral =
        currentOrigin?.type === 'coords'
          ? currentOrigin.location
          : (currentOrigin?.address ?? '');

      const request: google.maps.routes.ComputeRoutesRequest = {
        origin: sdkOrigin,
        destination: destinationRef.current,
        travelMode,
        fields: ['path', 'distanceMeters', 'durationMillis', 'viewport', 'legs'],
      };

      activePromise = routesLib.Route.computeRoutes(request);
      inFlightRef.current = { key: requestKey, promise: activePromise };
    }

    onStatusChangeRef.current({
      loading: true,
      error: null,
      summary: null,
      originMarkerPosition:
        originRef.current?.type === 'coords'
          ? originRef.current.location
          : null,
    });

    activePromise
      .then(({ routes }) => {
        if (cancelled) return;
        if (inFlightRef.current?.key === requestKey) {
          inFlightRef.current = null;
        }
        lastFetchedKeyRef.current = requestKey;

        if (!routes || routes.length === 0) {
          onStatusChangeRef.current({
            loading: false,
            error:
              'Não encontramos uma rota disponível para esse meio de transporte. Tente outro ponto de partida ou modo de deslocamento.',
            summary: null,
            originMarkerPosition: null,
          });
          return;
        }

        const primaryRoute = routes[0];
        const newPolylines = primaryRoute.createPolylines();
        newPolylines.forEach((polyline: google.maps.Polyline) => {
          polyline.setOptions({
            strokeColor: '#13297C',
            strokeOpacity: 0.92,
            strokeWeight: 6,
          });
          polyline.setMap(map);
        });
        polylinesRef.current = newPolylines;

        if (primaryRoute.viewport) {
          map.fitBounds(primaryRoute.viewport, {
            top: 48,
            right: 40,
            bottom: 48,
            left: 40,
          });
        }

        const firstLegStart = primaryRoute.legs?.[0]?.startLocation;
        const resolvedOriginCoords: google.maps.LatLngLiteral | null =
          originRef.current?.type === 'coords'
            ? originRef.current.location
            : firstLegStart
              ? {
                  lat: Number(firstLegStart.lat),
                  lng: Number(firstLegStart.lng),
                }
              : null;

        onStatusChangeRef.current({
          loading: false,
          error: null,
          summary: {
            distanceMeters: primaryRoute.distanceMeters ?? 0,
            durationMillis: primaryRoute.durationMillis ?? 0,
            travelMode,
            originLabel,
          },
          originMarkerPosition: resolvedOriginCoords,
        });
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        if (inFlightRef.current?.key === requestKey) {
          inFlightRef.current = null;
        }
        lastFetchedKeyRef.current = requestKey;

        if (isQuotaError(err)) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }

        console.error('Erro ao calcular rota:', err);
        onStatusChangeRef.current({
          loading: false,
          error:
            'Não foi possível traçar essa rota agora. Você pode ajustar o endereço de saída ou abrir a navegação direta no Google Maps.',
          summary: null,
          originMarkerPosition: null,
        });
      });

    return () => {
      cancelled = true;
    };
  }, [routesLib, map, originKey, originLabel, destinationKey, travelMode]);

  useEffect(() => {
    return () => {
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
    };
  }, []);

  return null;
}

const TRAVEL_MODES: Array<{
  mode: ClinicTravelMode;
  label: string;
  id: string;
  dataTrack: string;
  Icon: typeof Car;
}> = [
  {
    mode: 'DRIVING',
    label: 'Carro',
    id: 'btn-map-modo-carro',
    dataTrack: 'map_modo_carro',
    Icon: Car,
  },
  {
    mode: 'TRANSIT',
    label: 'Ônibus / Metrô',
    id: 'btn-map-modo-transporte',
    dataTrack: 'map_modo_transporte',
    Icon: Bus,
  },
  {
    mode: 'WALKING',
    label: 'A pé',
    id: 'btn-map-modo-ape',
    dataTrack: 'map_modo_ape',
    Icon: Footprints,
  },
];

function InteractiveMapWorkbench() {
  const [clinicPosition, setClinicPosition] =
    useState<google.maps.LatLngLiteral | null>(null);
  const [clinicFormattedAddress, setClinicFormattedAddress] = useState<string>(
    CLINIC_CONFIG.location.fullQueryAddress
  );
  const [infoWindowOpen, setInfoWindowOpen] = useState(true);

  const [originInput, setOriginInput] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [activeOrigin, setActiveOrigin] = useState<RouteOrigin | null>(null);
  const [travelMode, setTravelMode] = useState<ClinicTravelMode>('DRIVING');

  const [geoLoading, setGeoLoading] = useState(false);
  const [geoError, setGeoError] = useState<string | null>(null);

  const [routeLoading, setRouteLoading] = useState(false);
  const [routeError, setRouteError] = useState<string | null>(null);
  const [routeSummary, setRouteSummary] = useState<RouteSummary | null>(null);
  const [originMarkerPosition, setOriginMarkerPosition] =
    useState<google.maps.LatLngLiteral | null>(null);

  const formContainerRef = useRef<HTMLFormElement | null>(null);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (!showSuggestions) return;

    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      if (
        formContainerRef.current &&
        event.target instanceof Node &&
        !formContainerRef.current.contains(event.target)
      ) {
        setShowSuggestions(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setShowSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown, { passive: true });
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [showSuggestions]);

  const { suggestions, isLoading: autocompleteLoading, resetSession } =
    useAutocompleteSuggestions(showSuggestions ? originInput : '', 'pt-BR', 'BR');

  const handleClinicResolved = useCallback(
    (position: google.maps.LatLngLiteral, formattedAddress: string) => {
      setClinicPosition(position);
      setClinicFormattedAddress(formattedAddress);
    },
    []
  );

  const handleRouteStatusChange = useCallback(
    (status: {
      loading: boolean;
      error: string | null;
      summary: RouteSummary | null;
      originMarkerPosition: google.maps.LatLngLiteral | null;
    }) => {
      setRouteLoading(status.loading);
      setRouteError(status.error);
      setRouteSummary(status.summary);
      setOriginMarkerPosition(status.originMarkerPosition);
      if (status.summary) {
        setInfoWindowOpen(false);
      }
    },
    []
  );

  const handleSelectSuggestion = async (
    suggestion: google.maps.places.AutocompleteSuggestion
  ) => {
    const prediction = suggestion.placePrediction;
    if (!prediction) return;

    const label = prediction.text.text;
    setOriginInput(label);
    setShowSuggestions(false);
    setGeoError(null);
    trackEvent('map_selecionar_origem_sugestao');

    try {
      const place = prediction.toPlace();
      await place.fetchFields({
        fields: ['location', 'formattedAddress', 'displayName'],
      });
      if (!isMountedRef.current) return;
      resetSession();

      if (place.location) {
        setActiveOrigin({
          type: 'coords',
          location: {
            lat: place.location.lat(),
            lng: place.location.lng(),
          },
          label: place.formattedAddress || label,
        });
      } else {
        setActiveOrigin({
          type: 'address',
          address: label,
          label,
        });
      }
    } catch (err: unknown) {
      if (!isMountedRef.current) return;
      if (isQuotaError(err)) {
        window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
      }
      resetSession();
      setActiveOrigin({
        type: 'address',
        address: label,
        label,
      });
    }
  };

  const handleCalculateManualRoute = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleaned = originInput.trim();
    if (!cleaned) {
      setGeoError('Digite seu bairro ou endereço de partida para traçar a rota.');
      return;
    }

    setShowSuggestions(false);
    setGeoError(null);
    resetSession();
    trackEvent('cta_map_calcular_rota', { travel_mode: travelMode });

    const queryWithCity = /salvador/i.test(cleaned)
      ? cleaned
      : `${cleaned}, Salvador - BA`;

    setActiveOrigin({
      type: 'address',
      address: queryWithCity,
      label: cleaned,
    });
  };

  const handleUseMyLocation = () => {
    setGeoError(null);
    setShowSuggestions(false);
    trackEvent('cta_map_geolocalizacao');

    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGeoError(
        'Seu navegador não permite localizar sua posição automaticamente. Digite seu bairro ou endereço acima.'
      );
      return;
    }

    setGeoLoading(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        if (!isMountedRef.current) return;
        setGeoLoading(false);
        const coords: google.maps.LatLngLiteral = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };
        setOriginInput('Minha localização atual');
        setActiveOrigin({
          type: 'coords',
          location: coords,
          label: 'Minha localização atual',
        });
      },
      () => {
        if (!isMountedRef.current) return;
        setGeoLoading(false);
        setGeoError(
          'Não conseguimos acessar sua localização. Sem problemas: basta digitar seu bairro ou rua no campo acima.'
        );
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 }
    );
  };

  const handleClearRoute = () => {
    setOriginInput('');
    setActiveOrigin(null);
    setRouteSummary(null);
    setRouteError(null);
    setGeoError(null);
    setOriginMarkerPosition(null);
    setShowSuggestions(false);
    resetSession();
    trackEvent('map_limpar_rota');
  };

  const externalDirectionsUrl = buildExternalGoogleMapsDirectionsUrl(
    CLINIC_CONFIG.location.fullQueryAddress,
    activeOrigin
      ? activeOrigin.type === 'coords'
        ? activeOrigin.location
        : activeOrigin.address
      : null,
    travelMode
  );

  return (
    <div className="rounded-2xl border border-canvas-200 bg-white overflow-hidden shadow-sm">
      {/* Barra de planejamento de rota */}
      <div className="p-4 sm:p-5 bg-canvas-50 border-b border-canvas-200">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-ink-900">
            <RouteIcon className="w-4 h-4 text-brand-700 shrink-0" aria-hidden="true" />
            <span>Planeje como chegar à clínica</span>
          </div>

          <button
            type="button"
            id="btn-map-minha-localizacao"
            data-track="cta_map_geolocalizacao"
            onClick={handleUseMyLocation}
            disabled={geoLoading}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-800 hover:text-brand-950 disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap"
          >
            {geoLoading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" aria-hidden="true" />
            ) : (
              <LocateFixed className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            )}
            <span>{geoLoading ? 'Localizando...' : 'Usar minha localização'}</span>
          </button>
        </div>

        <form
          ref={formContainerRef}
          onSubmit={handleCalculateManualRoute}
          className="relative"
        >
          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <label htmlFor="input-map-origem" className="sr-only">
                Endereço ou bairro de partida em Salvador
              </label>
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-500"
                aria-hidden="true"
              />
              <input
                id="input-map-origem"
                type="text"
                value={originInput}
                onChange={(e) => {
                  setOriginInput(e.target.value);
                  setShowSuggestions(true);
                  if (geoError) setGeoError(null);
                }}
                onFocus={() => {
                  if (originInput.trim().length >= 3) setShowSuggestions(true);
                }}
                placeholder="Digite seu bairro ou rua de partida (ex.: Cabula, Paralela)"
                autoComplete="off"
                data-track="input_map_origem"
                className="w-full rounded-xl border border-canvas-200 bg-white pl-10 pr-9 py-2.5 text-sm text-ink-900 placeholder:text-ink-500/75 focus:border-brand-700 focus:outline-none focus:ring-2 focus:ring-brand-100"
              />
              {originInput && (
                <button
                  type="button"
                  onClick={handleClearRoute}
                  aria-label="Limpar endereço de partida"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-ink-500 hover:text-ink-900 cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              )}

              {/* Lista de sugestões do Places Autocomplete (New) */}
              {showSuggestions &&
                (autocompleteLoading || suggestions.length > 0) && (
                  <div
                    role="listbox"
                    aria-label="Sugestões de endereço"
                    className="absolute left-0 right-0 top-full z-30 mt-1.5 rounded-xl border border-canvas-200 bg-white shadow-lg overflow-hidden"
                  >
                    {autocompleteLoading && suggestions.length === 0 ? (
                      <div className="px-3.5 py-2.5 text-xs text-ink-500 flex items-center gap-2">
                        <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                        <span>Buscando endereços...</span>
                      </div>
                    ) : (
                      suggestions.slice(0, 5).map((suggestion) => {
                        const prediction = suggestion.placePrediction;
                        if (!prediction) return null;
                        return (
                          <button
                            key={prediction.placeId}
                            type="button"
                            role="option"
                            aria-selected={false}
                            onClick={() => handleSelectSuggestion(suggestion)}
                            className="w-full text-left px-3.5 py-2.5 text-sm text-ink-900 hover:bg-brand-50/70 transition-colors flex items-start gap-2.5 border-b last:border-b-0 border-canvas-200/70 cursor-pointer"
                          >
                            <MapPin
                              className="w-4 h-4 text-brand-700 mt-0.5 shrink-0"
                              aria-hidden="true"
                            />
                            <span className="leading-snug">
                              {prediction.text.text}
                            </span>
                          </button>
                        );
                      })
                    )}
                  </div>
                )}
            </div>

            <button
              type="submit"
              id="btn-map-calcular-rota"
              data-track="cta_map_calcular_rota"
              disabled={routeLoading}
              className="inline-flex items-center justify-center gap-2 bg-brand-800 hover:bg-brand-900 disabled:opacity-65 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {routeLoading ? (
                <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
              ) : (
                <Navigation className="w-4 h-4 shrink-0" aria-hidden="true" />
              )}
              <span>Traçar rota</span>
            </button>
          </div>
        </form>

        {/* Seletor de meio de transporte */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Meio de transporte">
            {TRAVEL_MODES.map(({ mode, label, id, dataTrack, Icon }) => {
              const isSelected = travelMode === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  id={id}
                  data-track={dataTrack}
                  aria-pressed={isSelected}
                  onClick={() => {
                    setTravelMode(mode);
                    trackEvent(dataTrack);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                    isSelected
                      ? 'bg-brand-800 text-white border-brand-800'
                      : 'bg-white text-ink-700 border-canvas-200 hover:border-brand-200 hover:text-brand-900'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>

          <p className="text-xs text-ink-500">
            Destino: <strong className="font-semibold text-ink-700">R. Bahia, 6-A · Tancredo Neves</strong>
          </p>
        </div>

        {(geoError || routeError) && (
          <div
            role="alert"
            className="mt-3 flex items-start gap-2 rounded-lg bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-900"
          >
            <AlertCircle className="w-4 h-4 text-amber-700 mt-0.5 shrink-0" aria-hidden="true" />
            <span>{geoError || routeError}</span>
          </div>
        )}
      </div>

      {/* Mapa Interativo Google Maps */}
      <div className="relative h-[380px] sm:h-[430px] w-full bg-canvas-100">
        <GoogleMap
          mapId="DEMO_MAP_ID"
          defaultCenter={SALVADOR_INITIAL_CENTER}
          defaultZoom={13}
          gestureHandling="greedy"
          streetViewControl={false}
          mapTypeControl={false}
          fullscreenControl={true}
          internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
          className="w-full h-full"
        >
          <ClinicPlaceResolver onResolved={handleClinicResolved} />

          <ClinicRouteLayer
            origin={activeOrigin}
            destination={
              clinicPosition ?? CLINIC_CONFIG.location.fullQueryAddress
            }
            travelMode={travelMode}
            onStatusChange={handleRouteStatusChange}
          />

          {clinicPosition && (
            <AdvancedMarker
              position={clinicPosition}
              title={CLINIC_CONFIG.clinicName}
              onClick={() => setInfoWindowOpen((prev) => !prev)}
            >
              <Pin
                background="#13297C"
                borderColor="#041763"
                glyphColor="#FFFFFF"
              />
            </AdvancedMarker>
          )}

          {clinicPosition && infoWindowOpen && (
            <InfoWindow
              position={clinicPosition}
              onCloseClick={() => setInfoWindowOpen(false)}
              pixelOffset={[0, -38]}
            >
              <div className="max-w-[230px] text-left font-sans pr-1">
                <p className="text-xs font-bold text-brand-900 leading-snug">
                  {CLINIC_CONFIG.clinicName}
                </p>
                <p className="mt-1 text-[11px] text-ink-700 leading-snug">
                  {clinicFormattedAddress}
                </p>
              </div>
            </InfoWindow>
          )}

          {originMarkerPosition && (
            <AdvancedMarker
              position={originMarkerPosition}
              title={activeOrigin?.label || 'Ponto de partida'}
            >
              <Pin
                background="#15803D"
                borderColor="#166534"
                glyphColor="#FFFFFF"
              />
            </AdvancedMarker>
          )}
        </GoogleMap>
      </div>

      {/* Resumo da rota calculada */}
      {routeSummary && (
        <div
          data-testid="route-summary"
          className="px-4 sm:px-5 py-3.5 bg-brand-50/70 border-t border-brand-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <span className="text-sm font-bold text-brand-950 tabular-nums">
              {formatDurationPtBr(routeSummary.durationMillis)}
            </span>
            <span className="text-sm font-medium text-brand-800 tabular-nums">
              {formatDistancePtBr(routeSummary.distanceMeters)}
            </span>
            <span className="text-xs text-ink-700 truncate max-w-[260px]">
              Saindo de {routeSummary.originLabel}
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <a
              href={externalDirectionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              id="btn-map-abrir-navegacao"
              data-track="cta_map_abrir_navegacao"
              onClick={() => trackEvent('cta_map_abrir_navegacao')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-800 hover:text-brand-950 whitespace-nowrap"
            >
              <Navigation className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Abrir passo a passo no Google Maps</span>
            </a>

            <button
              type="button"
              onClick={handleClearRoute}
              className="text-xs font-medium text-ink-500 hover:text-ink-900 cursor-pointer whitespace-nowrap"
            >
              Limpar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export function ClinicInteractiveMap() {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;

  if (!apiKey) {
    return (
      <div className="rounded-2xl border border-canvas-200 bg-canvas-50 p-6 sm:p-8 flex flex-col justify-between min-h-[380px]">
        <div>
          <p className="text-sm font-semibold text-ink-900">
            {CLINIC_CONFIG.location.streetLine} — {CLINIC_CONFIG.location.neighborhoodLine}
          </p>
          <p className="mt-2 text-sm text-ink-700 leading-relaxed">
            O mapa interativo está temporariamente indisponível, mas você pode traçar
            sua rota diretamente pelo Google Maps ou pelo Waze usando os botões ao lado.
          </p>
        </div>
        <a
          href={CLINIC_CONFIG.location.googleMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-6 inline-flex items-center justify-center gap-2 self-start bg-brand-800 hover:bg-brand-900 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-colors"
        >
          <Navigation className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Abrir rota no Google Maps</span>
        </a>
      </div>
    );
  }

  return (
    <APIProvider apiKey={apiKey} language="pt-BR" region="BR">
      <InteractiveMapWorkbench />
    </APIProvider>
  );
}

export default ClinicInteractiveMap;
