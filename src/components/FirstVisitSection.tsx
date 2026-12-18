import { ArrowDownRight, ShieldCheck } from 'lucide-react';
import { FIRST_VISIT_STEPS } from '../config/clinic';
import { trackEvent } from '../utils/tracking';

interface FirstVisitSectionProps {
  onStartTriage: () => void;
}

export function FirstVisitSection({ onStartTriage }: FirstVisitSectionProps) {
  return (
    <section
      id="primeira-consulta"
      aria-labelledby="heading-primeira-consulta"
      className="cv-auto py-20 lg:py-24 bg-white border-t border-canvas-200/80 scroll-mt-20"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end">
          <div className="lg:col-span-7">
            <p className="text-xs sm:text-sm font-semibold text-brand-700 tracking-tight mb-2.5">
              Sua primeira visita · Sem pressa e sem sustos
            </p>
            <h2
              id="heading-primeira-consulta"
              className="font-display text-[clamp(1.9rem,3.3vw,2.85rem)] font-semibold text-ink-900 tracking-[-0.02em] leading-[1.1] [text-wrap:balance]"
            >
              Como é a primeira consulta para quem{' '}
              <em className="italic font-medium text-brand-700">
                tem receio de dentista.
              </em>
            </h2>
          </div>

          <div className="lg:col-span-5 lg:pb-1">
            <p className="text-sm sm:text-base text-ink-700 leading-relaxed">
              Sabemos que dar o primeiro passo costuma ser a parte mais difícil. Por isso,
              sua avaliação inicial é pensada para ser leve, transparente e totalmente no
              seu tempo.
            </p>
          </div>
        </div>

        {/* 3 Etapas Editoriais Numeradas (Tipografia + Linhas Claras, Zero Caixas Pesadas) */}
        <ol className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-10">
          {FIRST_VISIT_STEPS.map((step) => (
            <li
              key={step.number}
              className="flex flex-col pt-6 border-t-2 border-brand-900/15"
            >
              <div className="flex items-baseline justify-between gap-3">
                <span className="font-display text-4xl sm:text-[42px] font-semibold text-brand-800/90 leading-none tabular-nums">
                  {step.number}
                </span>
                <span className="text-xs font-semibold text-brand-700">
                  {step.reassuranceTag}
                </span>
              </div>

              <h3 className="mt-5 font-display text-xl sm:text-[22px] font-semibold text-ink-900 leading-snug">
                {step.title}
              </h3>

              <p className="mt-3 text-sm sm:text-[15px] text-ink-700 leading-relaxed">
                {step.description}
              </p>
            </li>
          ))}
        </ol>

        {/* Faixa de Garantia + Ação Direta para Triagem */}
        <div className="mt-12 rounded-2xl bg-canvas-50 border border-canvas-200 px-6 sm:px-8 py-6 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="flex items-start gap-3.5">
            <ShieldCheck
              className="w-5 h-5 text-brand-800 mt-0.5 shrink-0"
              aria-hidden="true"
            />
            <div>
              <p className="text-sm sm:text-base font-semibold text-ink-900">
                Nada é feito sem sua explicação e autorização prévia.
              </p>
              <p className="mt-0.5 text-xs sm:text-sm text-ink-700">
                Se você tem sensibilidade ou trauma de experiências passadas, basta avisar
                na triagem que reservamos tempo extra com calma.
              </p>
            </div>
          </div>

          <button
            type="button"
            id="btn-primeira-consulta-agendar"
            data-track="cta_primeira_consulta_triagem"
            onClick={() => {
              trackEvent('cta_primeira_consulta_triagem');
              onStartTriage();
            }}
            className="inline-flex items-center justify-center gap-2 bg-brand-900 hover:bg-brand-950 text-white text-sm font-semibold px-5 py-3.5 rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>Agendar minha avaliação</span>
            <ArrowDownRight className="w-4 h-4 shrink-0" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
