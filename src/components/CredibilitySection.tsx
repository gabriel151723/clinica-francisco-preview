import { useState } from 'react';
import { ArrowUpRight, Check } from 'lucide-react';
import { CLINIC_CONFIG, PATIENT_STORIES } from '../config/clinic';
import { buildDirectWhatsAppUrl } from '../utils/triage';
import { trackEvent } from '../utils/tracking';

export function CredibilitySection() {
  const [clinicImgFailed, setClinicImgFailed] = useState(false);
  const [loungeImgFailed, setLoungeImgFailed] = useState(false);

  const whatsappUrl = buildDirectWhatsAppUrl(
    'Olá! Gostaria de agendar uma avaliação com o Dr. Lucas Lemos na Clínica Francisco Lemos (Ortolemos).'
  );

  return (
    <section
      id="clinica"
      className="cv-auto py-20 lg:py-24 bg-canvas-50 border-t border-canvas-200/80 scroll-mt-20"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Bloco 1: Legado Familiar de +35 anos — Composição fotográfica de estrutura clínica */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
            <figure className="relative min-h-[240px] lg:min-h-[270px] rounded-2xl overflow-hidden bg-brand-950 border border-canvas-200">
              {!clinicImgFailed ? (
                <img
                  src={CLINIC_CONFIG.images.clinicRoom}
                  alt="Sala clínica moderna da Clínica Odontológica Francisco Lemos em Salvador"
                  width={642}
                  height={860}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  onError={() => setClinicImgFailed(true)}
                  className="absolute inset-0 h-full w-full object-cover object-center"
                />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center p-6 text-center text-white">
                  <p className="font-display text-lg font-semibold">
                    {CLINIC_CONFIG.clinicName}
                  </p>
                </div>
              )}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-brand-950/85 via-brand-950/35 to-transparent"
              />
              <figcaption className="relative z-10 h-full flex items-end p-4 sm:p-5 text-white">
                <p className="text-xs sm:text-sm font-medium text-white/95">
                  Consultório equipado para odontologia completa com biossegurança rigorosa.
                </p>
              </figcaption>
            </figure>

            <figure className="relative min-h-[200px] lg:min-h-[200px] rounded-2xl overflow-hidden bg-brand-950 border border-canvas-200">
              {!loungeImgFailed ? (
                <img
                  src={CLINIC_CONFIG.images.receptionLounge}
                  alt="Recepção acolhedora da Clínica Odontológica Francisco Lemos em Salvador"
                  width={860}
                  height={480}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  onError={() => setLoungeImgFailed(true)}
                  className="absolute inset-0 h-full w-full object-cover object-center"
                />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center p-6 text-center text-white">
                  <p className="font-display text-lg font-semibold">
                    Recepção acolhedora
                  </p>
                </div>
              )}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-brand-950/85 via-brand-950/35 to-transparent"
              />
              <figcaption className="relative z-10 h-full flex items-end p-4 sm:p-5 text-white">
                <p className="text-xs sm:text-sm font-medium text-white/95">
                  Recepção tranquila com hora marcada em Tancredo Neves.
                </p>
              </figcaption>
            </figure>
          </div>

          <div className="lg:col-span-7 flex flex-col justify-center">
            <p className="text-xs sm:text-sm font-semibold text-brand-700 tracking-tight mb-2.5">
              Nossa história · Mais de 35 anos em Salvador
            </p>
            <h2 className="font-display text-[clamp(1.9rem,3.3vw,2.75rem)] font-semibold text-ink-900 tracking-[-0.02em] leading-[1.1] [text-wrap:balance]">
              Uma clínica de{' '}
              <em className="italic font-medium text-brand-700">família</em>, feita para
              cuidar da sua.
            </h2>

            <p className="mt-5 text-base text-ink-700 leading-relaxed">
              {CLINIC_CONFIG.doctor.bioLead}
            </p>
            <p className="mt-3 text-base text-ink-700 leading-relaxed">
              {CLINIC_CONFIG.doctor.bioBody}
            </p>

            <ul className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm font-medium text-ink-900">
              {CLINIC_CONFIG.doctor.credentials.map((credential) => (
                <li key={credential} className="flex items-start gap-2.5">
                  <Check
                    className="w-4 h-4 text-brand-700 mt-0.5 shrink-0"
                    aria-hidden="true"
                  />
                  <span className="leading-snug">{credential}</span>
                </li>
              ))}
            </ul>

            <div className="mt-8 pt-6 border-t border-canvas-200 flex flex-wrap items-center justify-between gap-4">
              <div className="text-xs sm:text-sm text-ink-500">
                <strong className="font-semibold text-ink-900">
                  {CLINIC_CONFIG.founder.name}
                </strong>{' '}
                &amp;{' '}
                <strong className="font-semibold text-ink-900">
                  {CLINIC_CONFIG.doctor.name}
                </strong>
              </div>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                id="btn-clinica-whatsapp"
                data-track="cta_clinica_whatsapp"
                onClick={() => trackEvent('cta_clinica_whatsapp')}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-800 hover:text-brand-950 border-b border-brand-800/35 hover:border-brand-950 pb-0.5 transition-colors whitespace-nowrap"
              >
                <span>Agendar avaliação no WhatsApp</span>
                <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>

        {/* Bloco 2: Relatos Curtos e Diretos (sem textão) */}
        <div className="mt-16 pt-14 border-t border-canvas-200">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <p className="text-xs sm:text-sm font-semibold text-brand-700 tracking-tight mb-2">
                Quem já passou por aqui
              </p>
              <h3 className="font-display text-2xl sm:text-3xl font-semibold text-ink-900 tracking-[-0.02em] leading-tight">
                Confiança construída de geração em geração.
              </h3>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
            {PATIENT_STORIES.map((story) => (
              <figure
                key={story.id}
                className="flex flex-col justify-between rounded-2xl bg-white border border-canvas-200 p-6"
              >
                <div>
                  <p className="text-xs font-semibold text-brand-700">
                    {story.treatment} · {story.neighborhood}
                  </p>
                  <blockquote className="mt-3 text-sm sm:text-[15px] text-ink-900 leading-relaxed">
                    “{story.quote}”
                  </blockquote>
                </div>

                <figcaption className="mt-5 pt-4 border-t border-canvas-200/80 flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-ink-900">
                    {story.patientName}
                  </span>
                  <span className="text-xs font-medium text-brand-700 text-right">
                    {story.outcome}
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
