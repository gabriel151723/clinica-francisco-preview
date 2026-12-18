import { useSyncExternalStore } from 'react';
import { getSalvadorClinicStatus, type ClinicOpenStatus } from '../utils/clinicHours';

let currentStatus: ClinicOpenStatus = getSalvadorClinicStatus();
const listeners = new Set<() => void>();
let intervalId: number | null = null;

function refreshStatus(): void {
  const next = getSalvadorClinicStatus();
  if (
    next.isOpen !== currentStatus.isOpen ||
    next.summaryText !== currentStatus.summaryText ||
    next.detailLabel !== currentStatus.detailLabel
  ) {
    currentStatus = next;
    listeners.forEach((listener) => listener());
  }
}

function handleVisibilityChange(): void {
  if (typeof document !== 'undefined' && !document.hidden) {
    refreshStatus();
  }
}

function startSharedClock(): void {
  if (typeof window === 'undefined' || intervalId !== null) return;
  intervalId = window.setInterval(() => {
    if (typeof document !== 'undefined' && document.hidden) return;
    refreshStatus();
  }, 60_000);
  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', handleVisibilityChange);
  }
}

function stopSharedClock(): void {
  if (intervalId !== null) {
    window.clearInterval(intervalId);
    intervalId = null;
  }
  if (typeof document !== 'undefined') {
    document.removeEventListener('visibilitychange', handleVisibilityChange);
  }
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  if (listeners.size === 1) {
    startSharedClock();
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      stopSharedClock();
    }
  };
}

function getSnapshot(): ClinicOpenStatus {
  return currentStatus;
}

/**
 * Compartilha um único timer leve entre todos os componentes da página e
 * pausa atualizações quando a aba está em segundo plano (economia de bateria/CPU).
 */
export function useClinicOpenStatus(): ClinicOpenStatus {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}
