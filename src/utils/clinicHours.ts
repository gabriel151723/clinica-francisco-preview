export interface ClinicOpenStatus {
  isOpen: boolean;
  statusLabel: string;
  detailLabel: string;
  summaryText: string;
}

const WEEKDAY_MAP: Record<string, number> = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
};

/**
 * Calcula em tempo real se a Clínica Odontológica Francisco Lemos está aberta
 * considerando o fuso oficial de Salvador, BA (America/Bahia, UTC-3).
 * Horário: Segunda a Sexta 08h–18h | Sábado 08h–12h | Domingo fechado.
 */
export function getSalvadorClinicStatus(now: Date = new Date()): ClinicOpenStatus {
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Bahia',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

  const parts = formatter.formatToParts(now);
  const weekdayStr = parts.find((p) => p.type === 'weekday')?.value ?? 'Mon';
  const hourStr = parts.find((p) => p.type === 'hour')?.value ?? '08';
  const minuteStr = parts.find((p) => p.type === 'minute')?.value ?? '00';

  const dayOfWeek = WEEKDAY_MAP[weekdayStr] ?? 1;
  const hour = Number(hourStr) === 24 ? 0 : Number(hourStr);
  const minute = Number(minuteStr);
  const totalMinutes = hour * 60 + minute;

  const OPEN_MIN = 8 * 60; // 08:00
  const WEEKDAY_CLOSE_MIN = 18 * 60; // 18:00
  const SATURDAY_CLOSE_MIN = 12 * 60; // 12:00

  // Segunda a Sexta: 08h às 18h
  if (dayOfWeek >= 1 && dayOfWeek <= 5) {
    if (totalMinutes >= OPEN_MIN && totalMinutes < WEEKDAY_CLOSE_MIN) {
      return {
        isOpen: true,
        statusLabel: 'Aberto agora',
        detailLabel: 'Atendendo até às 18h em Salvador',
        summaryText: 'Aberto agora em Salvador · Até às 18h',
      };
    }

    if (totalMinutes < OPEN_MIN) {
      return {
        isOpen: false,
        statusLabel: 'Fechado agora',
        detailLabel: 'Abre hoje às 08h',
        summaryText: 'Fechado agora · Abre hoje às 08h',
      };
    }

    const nextDayText =
      dayOfWeek === 5 ? 'Abre sábado às 08h' : 'Abre amanhã às 08h';
    return {
      isOpen: false,
      statusLabel: 'Fechado agora',
      detailLabel: nextDayText,
      summaryText: `Fechado agora · ${nextDayText}`,
    };
  }

  // Sábado: 08h às 12h
  if (dayOfWeek === 6) {
    if (totalMinutes >= OPEN_MIN && totalMinutes < SATURDAY_CLOSE_MIN) {
      return {
        isOpen: true,
        statusLabel: 'Aberto agora',
        detailLabel: 'Atendendo hoje até às 12h em Salvador',
        summaryText: 'Aberto agora em Salvador · Até às 12h',
      };
    }

    if (totalMinutes < OPEN_MIN) {
      return {
        isOpen: false,
        statusLabel: 'Fechado agora',
        detailLabel: 'Abre hoje às 08h',
        summaryText: 'Fechado agora · Abre hoje às 08h',
      };
    }

    return {
      isOpen: false,
      statusLabel: 'Fechado agora',
      detailLabel: 'Abre segunda às 08h',
      summaryText: 'Fechado agora · Abre segunda às 08h',
    };
  }

  // Domingo
  return {
    isOpen: false,
    statusLabel: 'Fechado agora',
    detailLabel: 'Abre segunda às 08h',
    summaryText: 'Fechado agora · Abre segunda às 08h',
  };
}
