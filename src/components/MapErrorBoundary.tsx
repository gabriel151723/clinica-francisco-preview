import { Component, type ErrorInfo, type ReactNode } from 'react';
import { Navigation } from 'lucide-react';
import { CLINIC_CONFIG } from '../config/clinic';

interface MapErrorBoundaryProps {
  children: ReactNode;
}

interface MapErrorBoundaryState {
  hasError: boolean;
}

/**
 * Isola falhas eventuais do SDK de mapas em dispositivos ou navegadores antigos
 * mantendo o endereço e os links diretos de rota sempre disponíveis.
 */
export class MapErrorBoundary extends Component<
  MapErrorBoundaryProps,
  MapErrorBoundaryState
> {
  state: MapErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): MapErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Erro ao renderizar mapa interativo:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="rounded-2xl border border-canvas-200 bg-canvas-50 p-6 sm:p-8 flex flex-col justify-between min-h-[380px]">
          <div>
            <p className="text-sm font-semibold text-ink-900">
              {CLINIC_CONFIG.location.streetLine} —{' '}
              {CLINIC_CONFIG.location.neighborhoodLine}
            </p>
            <p className="mt-2 text-sm text-ink-700 leading-relaxed">
              Não foi possível carregar o mapa interativo neste navegador, mas você pode
              traçar a rota diretamente pelo Google Maps ou Waze.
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

    return this.props.children;
  }
}
