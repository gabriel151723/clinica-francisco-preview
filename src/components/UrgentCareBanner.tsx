import { ArrowRight, Clock, HeartPulse, MessageCircle } from 'lucide-react';
import { CLINIC_CONFIG } from '../config/clinic';
import { useClinicOpenStatus } from '../hooks/useClinicOpenStatus';
import { buildDirectWhatsAppUrl } from '../utils/triage';
import { trackEvent } from '../utils/tracking';

interface UrgentCareBannerProps {
  onUrgentShortcut: () => void;
}

export function UrgentCareBanner({ onUrgentShortcut }: UrgentCareBannerProps) {
  const clinicStatus = useClinicOpenStatus();

  const urgentWhatsappUrl = buildDirectWhatsAppUrl(
    'Olá! Estou com uma urgência odontológica (dor ou incômodo agora) e gostaria de verificar o encaixe mais próximo na Clínica Francisco Lemos.'
  );

  return (
    <section
      aria-label="Atendimento de urgência odontológica"
      className="bg-brand-950 text-white border-y border-brand-900"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-brand-100/90 mb-3">
              <span className="inline-flex items-center gap-1.5 font-semibold text-white">
                <HeartPulse className="w-4 h-4 text-amber-300 shrink-0" aria-hidden="true" />
                <span>Urgência odontológica</span>
              </span>
              <span aria-hidden="true" className="text-white/30">
                ·
              </span>
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <Clock className="w-3.5 h-3.5 text-brand-200 shrink-0" aria-hidden="true" />
                <span>{clinicStatus.summaryText}</span>
              </span>
            </div>

            <h2 className="font-display text-[clamp(1.65rem,2.8vw,2.35rem)] font-semibold text-white leading-[1.14] tracking-[-0.015em] [text-wrap:balance]">
              Está com dor de dente, inchaço ou dente quebrado{' '}
              <em className="italic font-medium text-brand-200">agora?</em>
            </h2>

            <p className="mt-2.5 text-sm sm:text-base text-brand-100/85 max-w-2xl leading-relaxed">
              {clinicStatus.isOpen
                ? 'Nossa equipe está atendendo agora em Tancredo Neves e prioriza encaixes rápidos para aliviar sua dor ainda hoje.'
                : 'Envie uma mensagem agora pelo WhatsApp — nossa recepção prioriza o seu retorno assim que abrirmos.'}
            </p>
          </div>

          <div className="lg:col-span-5 flex flex-col sm:flex-row lg:justify-end items-stretch sm:items-center gap-3">
            <a
              href={urgentWhatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              id="btn-urgencia-whatsapp"
              data-track="cta_urgencia_whatsapp"
              onClick={() => trackEvent('cta_urgencia_whatsapp')}
              className="inline-flex items-center justify-center gap-2 bg-wa-600 hover:bg-wa-700 text-white text-sm sm:text-base font-semibold px-5 py-3.5 rounded-xl transition-colors whitespace-nowrap shrink-0"
            >
              <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Falar urgente · {CLINIC_CONFIG.contact.displayPhone}</span>
            </a>

            <button
              type="button"
              id="btn-urgencia-triagem"
              data-track="cta_urgencia_triagem"
              onClick={() => {
                trackEvent('cta_urgencia_triagem');
                onUrgentShortcut();
              }}
              className="inline-flex items-center justify-center gap-1.5 bg-white/10 hover:bg-white/15 text-white border border-white/20 text-sm font-semibold px-4 py-3.5 rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>Triagem urgente</span>
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
