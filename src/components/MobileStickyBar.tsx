import { CalendarCheck, MessageCircle } from 'lucide-react';
import { buildDirectWhatsAppUrl } from '../utils/triage';
import { trackEvent } from '../utils/tracking';

interface MobileStickyBarProps {
  onStartTriage: () => void;
}

export function MobileStickyBar({ onStartTriage }: MobileStickyBarProps) {
  const whatsappUrl = buildDirectWhatsAppUrl(
    'Olá! Estou no site da Clínica Odontológica Francisco Lemos (Ortolemos) pelo celular e gostaria de agendar uma consulta.'
  );

  return (
    <div
      role="region"
      aria-label="Atalhos rápidos de agendamento"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 h-14 bg-white/95 backdrop-blur-md border-t border-canvas-200 px-3 flex items-center gap-2.5 shadow-[0_-4px_18px_rgba(4,23,99,0.08)]"
    >
      <button
        type="button"
        id="btn-mobile-sticky-agendar"
        data-track="cta_mobile_sticky_agendar"
        onClick={() => {
          trackEvent('cta_mobile_sticky_agendar');
          onStartTriage();
        }}
        className="flex-1 h-10 inline-flex items-center justify-center gap-2 bg-brand-900 hover:bg-brand-950 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap"
      >
        <CalendarCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>Agendar</span>
      </button>

      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        id="btn-mobile-sticky-whatsapp"
        data-track="cta_mobile_sticky_whatsapp"
        onClick={() => trackEvent('cta_mobile_sticky_whatsapp')}
        className="flex-1 h-10 inline-flex items-center justify-center gap-2 bg-wa-600 hover:bg-wa-700 text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap"
      >
        <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>WhatsApp</span>
      </a>
    </div>
  );
}
