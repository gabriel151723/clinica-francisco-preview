import { MessageCircle } from 'lucide-react';
import { buildDirectWhatsAppUrl } from '../utils/triage';
import { trackEvent } from '../utils/tracking';

export function FloatingWhatsApp() {
  const whatsappUrl = buildDirectWhatsAppUrl(
    'Olá! Estou no site da Clínica Odontológica Francisco Lemos e gostaria de agendar uma consulta.'
  );

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      id="btn-float-whatsapp"
      data-track="cta_float_whatsapp"
      onClick={() => trackEvent('cta_float_whatsapp')}
      aria-label="Agendar consulta pelo WhatsApp"
      className="hidden md:inline-flex fixed bottom-5 right-5 z-40 animate-subtle-float items-center justify-center gap-2 bg-wa-600 hover:bg-wa-700 text-white h-12 px-4.5 rounded-full shadow-lg shadow-brand-950/15 transition-transform duration-150 hover:scale-[1.03] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-wa-600"
    >
      <MessageCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
      <span className="text-sm font-semibold whitespace-nowrap">
        WhatsApp
      </span>
    </a>
  );
}
