import { useState } from 'react';
import { ChevronDown, MessageCircle } from 'lucide-react';
import { FAQ_ITEMS } from '../config/clinic';
import { buildDirectWhatsAppUrl } from '../utils/triage';
import { trackEvent } from '../utils/tracking';

export function FaqSection() {
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0]?.id ?? null);

  const whatsappUrl = buildDirectWhatsAppUrl(
    'Olá! Tenho uma dúvida sobre os tratamentos da Clínica Odontológica Francisco Lemos e gostaria de conversar.'
  );

  const handleToggle = (id: string, slug: string) => {
    const willOpen = openId !== id;
    setOpenId(willOpen ? id : null);
    trackEvent(`toggle_faq_${slug}`, { expanded: willOpen });
  };

  return (
    <section
      id="duvidas"
      className="cv-auto py-20 lg:py-24 bg-canvas-50 border-t border-canvas-200/80 scroll-mt-20"
    >
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs sm:text-sm font-semibold text-brand-700 tracking-tight mb-2.5">
            Dúvidas rápidas
          </p>
          <h2 className="font-display text-[clamp(1.85rem,3vw,2.6rem)] font-semibold text-ink-900 tracking-[-0.02em] leading-[1.12] [text-wrap:balance]">
            Respostas diretas antes de você{' '}
            <em className="italic font-medium text-brand-700">agendar.</em>
          </h2>
        </div>

        <div className="mt-10 divide-y divide-canvas-200 border-y border-canvas-200 bg-white rounded-2xl px-6 sm:px-8">
          {FAQ_ITEMS.map((item) => {
            const isOpen = openId === item.id;
            const panelId = `panel-${item.id}`;
            const buttonId = `btn-${item.id}`;

            return (
              <div key={item.id} className="py-5">
                <h3 className="m-0">
                  <button
                    type="button"
                    id={buttonId}
                    data-track={`toggle_faq_${item.slug}`}
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => handleToggle(item.id, item.slug)}
                    className="w-full flex items-center justify-between gap-4 text-left text-base sm:text-[17px] font-semibold text-ink-900 hover:text-brand-800 transition-colors cursor-pointer py-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-700 rounded"
                  >
                    <span>{item.question}</span>
                    <ChevronDown
                      className={`w-5 h-5 text-brand-700 shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                </h3>

                {isOpen && (
                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={buttonId}
                    className="pt-3 pr-8 text-sm sm:text-[15px] text-ink-700 leading-relaxed"
                  >
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-sm text-ink-700">
          <p>Quer conversar sobre o seu caso com calma antes de agendar?</p>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            id="btn-faq-whatsapp"
            data-track="cta_faq_whatsapp"
            onClick={() => trackEvent('cta_faq_whatsapp')}
            className="inline-flex items-center justify-center gap-2 text-sm font-semibold text-brand-800 hover:text-brand-950 transition-colors whitespace-nowrap"
          >
            <MessageCircle className="w-4 h-4 text-wa-600 shrink-0" aria-hidden="true" />
            <span>Tirar dúvida no WhatsApp</span>
          </a>
        </div>
      </div>
    </section>
  );
}
