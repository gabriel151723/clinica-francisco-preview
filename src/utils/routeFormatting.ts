export type ClinicTravelMode = 'DRIVING' | 'WALKING' | 'TRANSIT';

export interface RouteSummary {
  distanceMeters: number;
  durationMillis: number;
  travelMode: ClinicTravelMode;
  originLabel: string;
}

export function formatDistancePtBr(distanceMeters: number): string {
  if (!Number.isFinite(distanceMeters) || distanceMeters <= 0) {
    return '—';
  }
  if (distanceMeters < 1000) {
    return `${Math.round(distanceMeters)} m`;
  }
  const km = distanceMeters / 1000;
  return `${km.toFixed(1).replace('.', ',')} km`;
}

export function formatDurationPtBr(durationMillis: number): string {
  if (!Number.isFinite(durationMillis) || durationMillis <= 0) {
    return '—';
  }
  const totalMinutes = Math.max(1, Math.round(durationMillis / 60000));
  if (totalMinutes < 60) {
    return `${totalMinutes} min`;
  }
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  if (mins === 0) {
    return `${hours} h`;
  }
  return `${hours} h ${mins} min`;
}

export function buildExternalGoogleMapsDirectionsUrl(
  destinationAddress: string,
  origin?: string | { lat: number; lng: number } | null,
  travelMode: ClinicTravelMode = 'DRIVING'
): string {
  const modeParam =
    travelMode === 'WALKING'
      ? 'walking'
      : travelMode === 'TRANSIT'
        ? 'transit'
        : 'driving';

  const params = new URLSearchParams({
    api: '1',
    destination: destinationAddress,
    travelmode: modeParam,
  });

  if (typeof origin === 'string' && origin.trim().length > 0) {
    params.set('origin', origin.trim());
  } else if (origin && typeof origin === 'object') {
    params.set('origin', `${origin.lat},${origin.lng}`);
  }

  return `https://www.google.com/maps/dir/?${params.toString()}`;
}
