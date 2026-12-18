/**
 * Utilitário de Tracking para Google Tag Manager (dataLayer) e Microsoft Clarity.
 *
 * Os IDs podem ser inseridos diretamente no index.html ou centralizados em
 * `src/config/clinic.ts` (`CLINIC_CONFIG.tracking`). Todos os cliques e envios
 * com atributos `id` e `data-track` enviam eventos estruturados ao dataLayer.
 */

import { CLINIC_CONFIG } from '../config/clinic';

declare global {
  interface Window {
    dataLayer?: Array<Record<string, unknown>>;
    clarity?: (command: string, key: string, value?: string) => void;
  }
}

let trackingInitialized = false;

export function initAnalyticsFromConfig(): void {
  if (typeof window === 'undefined' || trackingInitialized) {
    return;
  }
  trackingInitialized = true;

  const { gtmContainerId, clarityProjectId } = CLINIC_CONFIG.tracking;

  if (gtmContainerId && gtmContainerId.startsWith('GTM-')) {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
    const gtmScript = document.createElement('script');
    gtmScript.async = true;
    gtmScript.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(gtmContainerId)}`;
    document.head.appendChild(gtmScript);
  }

  if (clarityProjectId && clarityProjectId.trim().length > 0) {
    const clarityScript = document.createElement('script');
    clarityScript.async = true;
    clarityScript.src = `https://www.clarity.ms/tag/${encodeURIComponent(clarityProjectId.trim())}`;
    document.head.appendChild(clarityScript);
  }
}

export function trackEvent(
  eventName: string,
  payload: Record<string, string | number | boolean> = {}
): void {
  if (typeof window === 'undefined') {
    return;
  }

  if (Array.isArray(window.dataLayer)) {
    window.dataLayer.push({
      event: eventName,
      ...payload,
    });
  }

  if (typeof window.clarity === 'function') {
    window.clarity('set', 'last_interaction', eventName);
  }
}
