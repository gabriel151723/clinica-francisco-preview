import { useState } from 'react';
import {
  ArrowDownRight,
  ArrowRight,
  Clock,
  HeartPulse,
  MessageCircle,
} from 'lucide-react';
import { CLINIC_CONFIG } from '../config/clinic';
import { useClinicOpenStatus } from '../hooks/useClinicOpenStatus';
import { buildDirectWhatsAppUrl } from '../utils/triage';
import { trackEvent } from '../utils/tracking';

interface HeroSectionProps {
  onStartTriage: () => void;
  onQuickIntent: (symptomId: string, label: string) => void;
}

const QUICK_INTENTS = [
  {
    symptomId: 'dor_sensibilidade',
    label: 'Estou com dor agora',
    track: 'hero_atalho_dor',
    urgent: true,
  },
  {
    symptomId: 'ortodontia',
    label: 'Quero colocar aparelho',
    track: 'hero_atalho_ortodontia',
    urgent: false,
  },
  {
    symptomId: 'protese',
    label: 'Prótese ou implante',
    track: 'hero_atalho_protese',
    urgent: false,
  },
  {
    symptomId: 'limpeza_checkup',
    label: 'Limpeza e revisão',
    track: 'hero_atalho_limpeza',
    urgent: false,
  },
];

export function HeroSection({ onStartTriage, onQuickIntent }: HeroSectionProps) {
  const [portraitFailed, setPortraitFailed] = useState(false);
  const clinicStatus = useClinicOpenStatus();

  const whatsappUrl = buildDirectWhatsAppUrl(
    'Olá! Vim pelo site da Clínica Odontológica Francisco Lemos (Ortolemos) e gostaria de agendar uma avaliação.'
  );

  return (
    <section id="inicio" className="pt-20 sm:pt-28 lg:pt-32 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-14 sm:pb-16 lg:pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
          {/* Coluna Esquerda: Autoridade de +35 anos + Status ao vivo + Ação imediata */}
          <div className="lg:col-span-7 flex flex-col justify-center">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm mb-4">
              <span className="font-semibold text-brand-700 tracking-tight">
                Clínica familiar há mais de 35 anos · Salvador, BA
              </span>
              <span aria-hidden="true" className="hidden sm:inline text-canvas-200">
                /
              </span>
              <span
                data-testid="hero-clinic-status"
                className={`inline-flex items-center gap-1.5 font-medium tabular-nums ${
                  clinicStatus.isOpen ? 'text-wa-700' : 'text-ink-500'
                }`}
              >
                <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{clinicStatus.summaryText}</span>
              </span>
            </div>

            <h1 className="font-display text-[clamp(2.4rem,4.5vw,3.9rem)] font-semibold text-ink-900 leading-[1.06] tracking-[-0.02em] [text-wrap:balance]">
              Odontologia completa com a{' '}
              <em className="italic font-medium text-brand-700">confiança</em>{' '}
              que atravessa gerações.
            </h1>

            <p className="mt-6 text-base sm:text-lg text-ink-700 leading-relaxed max-w-xl">
              Da prevenção à urgência, do aparelho ao implante — tudo no mesmo lugar,
              unindo os mais de 35 anos de tradição do{' '}
              <strong className="font-semibold text-ink-900">
                {CLINIC_CONFIG.founder.name}
              </strong>{' '}
              ao cuidado próximo do{' '}
              <strong className="font-semibold text-ink-900">
                {CLINIC_CONFIG.doctor.name}
              </strong>
              .
            </p>

            {/* CTAs Principais */}
            <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5">
              <button
                type="button"
                id="btn-hero-triagem"
                data-track="cta_hero_triagem"
                onClick={() => {
                  trackEvent('cta_hero_triagem');
                  onStartTriage();
                }}
                className="inline-flex items-center justify-center gap-2.5 bg-brand-900 hover:bg-brand-950 text-white font-semibold text-base px-7 py-4 rounded-xl transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700"
              >
                <span>Agendar em 30 segundos</span>
                <ArrowDownRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </button>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                id="btn-hero-whatsapp"
                data-track="cta_hero_whatsapp"
                onClick={() => trackEvent('cta_hero_whatsapp')}
                className="inline-flex items-center justify-center gap-2.5 bg-white hover:bg-canvas-50 text-ink-900 border border-canvas-200 hover:border-brand-200 font-semibold text-base px-6 py-4 rounded-xl transition-colors duration-150 whitespace-nowrap shrink-0 tabular-nums focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700"
              >
                <MessageCircle className="w-4 h-4 text-wa-600 shrink-0" aria-hidden="true" />
                <span>WhatsApp {CLINIC_CONFIG.contact.displayPhone}</span>
              </a>
            </div>

            {/* Atalhos rápidos de 1 clique — com destaque gentil para urgência */}
            <div className="mt-9 pt-6 border-t border-canvas-200">
              <p className="text-xs font-medium text-ink-500 mb-3">
                Ir direto ao que você precisa agora:
              </p>
              <div className="flex flex-wrap gap-2">
                {QUICK_INTENTS.map((item) => (
                  <button
                    key={item.symptomId}
                    type="button"
                    data-track={item.track}
                    onClick={() => {
                      trackEvent(item.track);
                      onQuickIntent(item.symptomId, item.label);
                    }}
                    className={`group inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium px-3.5 py-2 rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                      item.urgent
                        ? 'text-amber-950 bg-amber-50 hover:bg-amber-100/80 border-amber-300/90 font-semibold'
                        : 'text-ink-900 bg-canvas-50 hover:bg-brand-50 hover:text-brand-900 border-canvas-200 hover:border-brand-200'
                    }`}
                  >
                    {item.urgent && (
                      <HeartPulse
                        className="w-3.5 h-3.5 text-amber-700 shrink-0"
                        aria-hidden="true"
                      />
                    )}
                    <span>{item.label}</span>
                    <ArrowRight
                      className={`w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform ${
                        item.urgent
                          ? 'text-amber-800'
                          : 'text-ink-500 group-hover:text-brand-800'
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Coluna Direita: Retrato Editorial Clínico do Dr. Lucas Lemos */}
          <div className="lg:col-span-5 flex">
            <figure className="relative w-full aspect-[3/4] sm:aspect-[4/4.6] lg:aspect-auto lg:min-h-[520px] rounded-2xl overflow-hidden bg-canvas-100 border border-canvas-200 shadow-sm">
              {!portraitFailed ? (
                <img
                  src={CLINIC_CONFIG.images.doctorPortrait}
                  alt={`${CLINIC_CONFIG.doctor.name}, cirurgião-dentista da 2ª geração da ${CLINIC_CONFIG.clinicName}`}
                  width={720}
                  height={960}
                  loading="eager"
                  decoding="async"
                  fetchPriority="high"
                  referrerPolicy="no-referrer"
                  onError={() => setPortraitFailed(true)}
                  className="absolute inset-0 h-full w-full object-cover object-top"
                />
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center bg-brand-950 text-white">
                  <p className="font-display text-2xl font-semibold">
                    {CLINIC_CONFIG.doctor.name}
                  </p>
                  <p className="mt-2 text-sm text-brand-100">
                    {CLINIC_CONFIG.doctor.role}
                  </p>
                </div>
              )}

              {/* Scrim medido na base garantindo contraste WCAG AAA para a legenda */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-brand-950/95 via-brand-950/65 to-transparent"
              />

              <figcaption className="relative z-10 h-full flex flex-col justify-end p-6 sm:p-7 text-white">
                <p className="text-xs font-medium text-brand-100/90 tracking-wide">
                  {CLINIC_CONFIG.doctor.role}
                </p>
                <p className="mt-1 font-display text-2xl font-semibold tracking-tight text-white">
                  {CLINIC_CONFIG.doctor.name}
                </p>
                <p className="mt-1 text-xs sm:text-sm text-brand-100/85">
                  {CLINIC_CONFIG.clinicName} · {CLINIC_CONFIG.brandShortName}
                </p>
              </figcaption>
            </figure>
          </div>
        </div>
      </div>

      {/* Faixa Institucional Azul-Marinho Profundo — Destaque imediato dos +35 anos */}
      <div className="bg-brand-950 text-white border-y border-brand-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-0 lg:divide-x lg:divide-white/15">
            <div className="lg:pr-8">
              <p className="font-display text-2xl sm:text-3xl font-semibold text-white tabular-nums">
                +35 anos
              </p>
              <p className="mt-1 text-xs sm:text-sm text-brand-100/80 leading-snug">
                Cuidando de famílias em Salvador
              </p>
            </div>

            <div className="lg:px-8">
              <p className="font-display text-2xl sm:text-3xl font-semibold text-white">
                2 gerações
              </p>
              <p className="mt-1 text-xs sm:text-sm text-brand-100/80 leading-snug">
                Dr. Francisco &amp; Dr. Lucas Lemos
              </p>
            </div>

            <div className="lg:px-8">
              <p className="font-display text-2xl sm:text-3xl font-semibold text-white">
                100% completa
              </p>
              <p className="mt-1 text-xs sm:text-sm text-brand-100/80 leading-snug">
                Todos os procedimentos no mesmo lugar
              </p>
            </div>

            <div className="lg:pl-8">
              <p className="font-display text-2xl sm:text-3xl font-semibold text-white">
                Tancredo Neves
              </p>
              <p className="mt-1 text-xs sm:text-sm text-brand-100/80 leading-snug">
                R. Bahia, 6-A · Hora marcada sem espera
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
