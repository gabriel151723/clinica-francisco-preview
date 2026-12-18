import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Car,
  Check,
  Clock,
  Copy,
  MapPin,
  Navigation,
  Phone,
} from 'lucide-react';
import { CLINIC_CONFIG, formatFullAddressForCopy } from '../config/clinic';
import { useClinicOpenStatus } from '../hooks/useClinicOpenStatus';
import { trackEvent } from '../utils/tracking';
import { MapErrorBoundary } from './MapErrorBoundary';

// Code-splitting: o SDK do Google Maps só é baixado quando o visitante chega perto de #localizacao
const LazyClinicInteractiveMap = lazy(() => import('./ClinicInteractiveMap'));

function copyTextFallback(text: string): boolean {
  if (typeof document === 'undefined') return false;
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  textarea.style.pointerEvents = 'none';
  document.body.appendChild(textarea);
  textarea.select();
  let success = false;
  try {
    success = document.execCommand('copy');
  } catch {
    success = false;
  }
  document.body.removeChild(textarea);
  return success;
}

export function LocationSection() {
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'error'>('idle');
  const [shouldLoadMap, setShouldLoadMap] = useState(
    () => typeof window !== 'undefined' && window.location.hash === '#localizacao'
  );
  const mapTriggerRef = useRef<HTMLDivElement | null>(null);
  const copyTimerRef = useRef<number | null>(null);
  const clinicStatus = useClinicOpenStatus();

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (shouldLoadMap) return;

    const onHashChange = () => {
      if (window.location.hash === '#localizacao') {
        setShouldLoadMap(true);
      }
    };
    window.addEventListener('hashchange', onHashChange);

    const target = mapTriggerRef.current;
    if (!target || typeof IntersectionObserver === 'undefined') {
      setShouldLoadMap(true);
      return () => window.removeEventListener('hashchange', onHashChange);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldLoadMap(true);
          observer.disconnect();
        }
      },
      { rootMargin: '420px 0px' }
    );

    observer.observe(target);
    return () => {
      observer.disconnect();
      window.removeEventListener('hashchange', onHashChange);
    };
  }, [shouldLoadMap]);

  const handleCopyAddress = async () => {
    const fullAddress = formatFullAddressForCopy();
    trackEvent('copy_clinic_address');

    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }

    let ok = false;
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(fullAddress);
        ok = true;
      } else {
        ok = copyTextFallback(fullAddress);
      }
    } catch {
      ok = copyTextFallback(fullAddress);
    }

    setCopyStatus(ok ? 'copied' : 'error');
    copyTimerRef.current = window.setTimeout(() => {
      setCopyStatus('idle');
      copyTimerRef.current = null;
    }, 3000);
  };

  return (
    <section
      id="localizacao"
      className="cv-auto py-20 lg:py-24 bg-white border-t border-canvas-200/80 scroll-mt-20"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10">
          <p className="text-xs sm:text-sm font-semibold text-brand-700 tracking-tight mb-2.5">
            Onde estamos · Tancredo Neves, Salvador
          </p>
          <h2 className="font-display text-[clamp(1.9rem,3.3vw,2.75rem)] font-semibold text-ink-900 tracking-[-0.02em] leading-[1.1] [text-wrap:balance]">
            Trace sua rota até a{' '}
            <em className="italic font-medium text-brand-700">nossa recepção.</em>
          </h2>
          <p className="mt-3 text-sm sm:text-base text-ink-700">
            Digite seu bairro ou use sua localização para ver o trajeto até a Rua Bahia, 6-A.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Coluna Esquerda: Mapa Interativo Google Maps (carregamento sob demanda) */}
          <div ref={mapTriggerRef} className="lg:col-span-7">
            {shouldLoadMap ? (
              <MapErrorBoundary>
                <Suspense
                  fallback={
                    <div
                      aria-busy="true"
                      className="rounded-2xl border border-canvas-200 bg-canvas-50 min-h-[530px] flex flex-col items-center justify-center p-8 text-center"
                    >
                      <MapPin
                        className="w-6 h-6 text-brand-700 mb-2.5 animate-pulse"
                        aria-hidden="true"
                      />
                      <p className="text-sm font-semibold text-ink-900">
                        Carregando mapa interativo de Tancredo Neves...
                      </p>
                      <p className="mt-1 text-xs text-ink-500">
                        R. Bahia, 6-A · Salvador – BA
                      </p>
                    </div>
                  }
                >
                  <LazyClinicInteractiveMap />
                </Suspense>
              </MapErrorBoundary>
            ) : (
              <div className="rounded-2xl border border-canvas-200 bg-canvas-50 min-h-[530px] flex flex-col items-center justify-center p-8 text-center">
                <MapPin className="w-7 h-7 text-brand-700 mb-3" aria-hidden="true" />
                <p className="font-display text-xl font-semibold text-ink-900">
                  R. Bahia, 6-A · Tancredo Neves
                </p>
                <p className="mt-1.5 text-sm text-ink-700 max-w-sm">
                  O mapa interativo com cálculo de rotas carrega automaticamente ao chegar
                  aqui para manter o site ultraleve no seu celular.
                </p>
                <button
                  type="button"
                  onClick={() => setShouldLoadMap(true)}
                  className="mt-5 inline-flex items-center gap-2 bg-brand-800 hover:bg-brand-900 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition-colors cursor-pointer"
                >
                  <Navigation className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Carregar mapa interativo</span>
                </button>
              </div>
            )}
          </div>

          {/* Coluna Direita: Endereço detalhado, horário e atalhos de chegada */}
          <div className="lg:col-span-5 flex flex-col justify-between rounded-2xl bg-canvas-50 border border-canvas-200 p-6 sm:p-8">
            <div className="space-y-6">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-brand-700 mt-0.5 shrink-0" aria-hidden="true" />
                <div>
                  <p className="text-xs font-semibold text-brand-700">
                    Endereço da clínica
                  </p>
                  <p className="mt-1 text-base font-bold text-ink-900">
                    {CLINIC_CONFIG.location.streetLine}
                  </p>
                  <p className="text-sm text-ink-700 mt-0.5">
                    {CLINIC_CONFIG.location.neighborhoodLine} · {CLINIC_CONFIG.location.zipLine}
                  </p>
                  <p className="text-xs text-ink-500 mt-1.5 leading-relaxed">
                    {CLINIC_CONFIG.location.landmark}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 pt-5 border-t border-canvas-200">
                <Car className="w-5 h-5 text-brand-700 mt-0.5 shrink-0" aria-hidden="true" />
                <div>
                  <p className="text-sm font-semibold text-ink-900">
                    Chegada e acesso
                  </p>
                  <p className="text-sm text-ink-700 mt-0.5 leading-relaxed">
                    {CLINIC_CONFIG.location.parkingInfo}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 pt-5 border-t border-canvas-200">
                <Clock className="w-5 h-5 text-brand-700 mt-0.5 shrink-0" aria-hidden="true" />
                <div className="tabular-nums">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <p className="text-sm font-semibold text-ink-900">
                      Horário de atendimento
                    </p>
                    <span aria-hidden="true" className="text-canvas-200">
                      ·
                    </span>
                    <span
                      className={`text-xs font-semibold ${
                        clinicStatus.isOpen ? 'text-wa-700' : 'text-ink-500'
                      }`}
                    >
                      {clinicStatus.statusLabel} ({clinicStatus.detailLabel})
                    </span>
                  </div>
                  <p className="text-sm text-ink-700 mt-1">
                    {CLINIC_CONFIG.location.hoursWeekdays}
                  </p>
                  <p className="text-sm text-ink-700">
                    {CLINIC_CONFIG.location.hoursSaturday}
                  </p>
                  <p className="text-xs text-ink-500 mt-1.5 leading-relaxed">
                    {CLINIC_CONFIG.location.hoursNote}
                  </p>
                </div>
              </div>
            </div>

            {/* Ações práticas de rota e contato */}
            <div className="mt-8 pt-6 border-t border-canvas-200 flex flex-wrap items-center gap-2.5">
              <a
                href={CLINIC_CONFIG.location.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                id="btn-loc-google-maps"
                data-track="cta_loc_google_maps"
                onClick={() => trackEvent('cta_loc_google_maps')}
                className="inline-flex items-center justify-center gap-2 bg-brand-800 hover:bg-brand-900 text-white text-sm font-semibold px-4 py-2.5 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <Navigation className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Abrir no Google Maps</span>
              </a>

              <a
                href={CLINIC_CONFIG.location.wazeUrl}
                target="_blank"
                rel="noopener noreferrer"
                id="btn-loc-waze"
                data-track="cta_loc_waze"
                onClick={() => trackEvent('cta_loc_waze')}
                className="inline-flex items-center justify-center gap-2 bg-white hover:bg-canvas-100 text-ink-900 border border-canvas-200 text-sm font-semibold px-4 py-2.5 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <span>Abrir no Waze</span>
              </a>

              <button
                type="button"
                id="btn-loc-copiar-endereco"
                data-track="copy_clinic_address"
                onClick={handleCopyAddress}
                className="inline-flex items-center justify-center gap-2 bg-white hover:bg-canvas-100 text-ink-700 border border-canvas-200 text-sm font-medium px-4 py-2.5 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {copyStatus === 'copied' ? (
                  <>
                    <Check className="w-4 h-4 text-wa-600 shrink-0" aria-hidden="true" />
                    <span className="text-wa-700 font-semibold">Endereço copiado</span>
                  </>
                ) : copyStatus === 'error' ? (
                  <>
                    <AlertCircle className="w-4 h-4 text-amber-700 shrink-0" aria-hidden="true" />
                    <span className="text-amber-900 font-medium">Selecione para copiar</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Copiar endereço</span>
                  </>
                )}
              </button>

              <a
                href={CLINIC_CONFIG.contact.telHref}
                id="btn-loc-telefone"
                data-track="cta_loc_telefone"
                onClick={() => trackEvent('cta_loc_telefone')}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-800 hover:text-brand-950 px-1 py-2 whitespace-nowrap tabular-nums"
              >
                <Phone className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{CLINIC_CONFIG.contact.displayPhone}</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
