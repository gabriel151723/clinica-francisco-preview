import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Check, MessageCircle, Plus, Search, X } from 'lucide-react';
import {
  PROCEDURES_CATALOG,
  PROCEDURE_CATEGORIES,
  type ProcedureCategoryId,
  type ProcedureItem,
} from '../config/clinic';
import { filterProcedures } from '../utils/procedureSearch';
import { buildDirectWhatsAppUrl } from '../utils/triage';
import { trackEvent } from '../utils/tracking';

interface SpecialtiesSectionProps {
  onSelectSpecialty: (symptomId: string, specialtyTitle: string) => void;
}

export function SpecialtiesSection({ onSelectSpecialty }: SpecialtiesSectionProps) {
  const [activeCategory, setActiveCategory] = useState<ProcedureCategoryId>('todos');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProcedure, setSelectedProcedure] = useState<ProcedureItem | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!selectedProcedure) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSelectedProcedure(null);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [selectedProcedure]);

  const trimmedQuery = searchQuery.trim();
  const isSearching = trimmedQuery.length > 0;
  const filteredProcedures = useMemo(
    () => filterProcedures(PROCEDURES_CATALOG, activeCategory, searchQuery),
    [activeCategory, searchQuery]
  );

  // Na visão padrão ("Todos" sem busca), destacamos os 6 principais em cards amplos 4:3
  // e os outros 6 logo abaixo em cards horizontais também com fotografia clínica detalhada.
  // Quando há busca ou filtro por categoria, todos os resultados aparecem na grade visual principal.
  const isDefaultOverview = activeCategory === 'todos' && !isSearching;
  const primaryGridProcedures = isDefaultOverview
    ? filteredProcedures.filter((item) => item.featuredVisual)
    : filteredProcedures;
  const secondaryVisualProcedures = isDefaultOverview
    ? filteredProcedures.filter((item) => !item.featuredVisual)
    : [];

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    if (value.trim().length > 0 && activeCategory !== 'todos') {
      setActiveCategory('todos');
    }
  };

  const handleScheduleClick = (procedure: ProcedureItem) => {
    trackEvent(procedure.dataTrack, { specialty: procedure.title });
    setSelectedProcedure(null);
    onSelectSpecialty(procedure.linkedSymptomId, procedure.title);
  };

  return (
    <section
      id="especialidades"
      className="cv-auto py-20 lg:py-24 bg-canvas-50 scroll-mt-20"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Cabeçalho enxuto + Busca rápida */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs sm:text-sm font-semibold text-brand-700 tracking-tight mb-2.5">
              Odontologia completa · 12 áreas no mesmo consultório
            </p>
            <h2 className="font-display text-[clamp(1.9rem,3.3vw,2.85rem)] font-semibold text-ink-900 tracking-[-0.02em] leading-[1.1] [text-wrap:balance]">
              Tudo o que o seu sorriso precisa,{' '}
              <em className="italic font-medium text-brand-700">em um só consultório.</em>
            </h2>
          </div>

          {/* Campo de Busca Rápida por Sintoma ou Procedimento */}
          <div className="w-full lg:w-[390px] shrink-0">
            <label htmlFor="input-busca-tratamentos" className="sr-only">
              Buscar por sintoma ou procedimento
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-500"
                aria-hidden="true"
              />
              <input
                id="input-busca-tratamentos"
                type="search"
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
                placeholder="Buscar sintoma ou tratamento (ex: siso, canal)"
                data-track="busca_procedimentos"
                className="w-full rounded-xl border border-canvas-200 bg-white pl-10 pr-10 py-3 text-sm text-ink-900 placeholder:text-ink-500/80 focus:border-brand-700 focus:outline-none focus:ring-2 focus:ring-brand-100 transition-colors"
              />
              {isSearching && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Limpar busca de tratamentos"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-lg text-ink-500 hover:text-ink-900 hover:bg-canvas-100 flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Barra de Filtros por Categoria + Contador de Busca */}
        <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div
            role="tablist"
            aria-label="Filtrar procedimentos por área"
            className="flex flex-wrap lg:flex-nowrap items-center gap-1.5"
          >
            {PROCEDURE_CATEGORIES.map((category) => {
              const isActive = activeCategory === category.id;
              return (
                <button
                  key={category.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => {
                    setActiveCategory(category.id);
                    setSearchQuery('');
                    trackEvent('filtrar_procedimentos', { category: category.id });
                  }}
                  className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'bg-brand-900 text-white'
                      : 'bg-white text-ink-700 border border-canvas-200 hover:border-brand-200 hover:text-brand-900'
                  }`}
                >
                  {category.label}
                </button>
              );
            })}
          </div>

          {isSearching && (
            <p
              data-testid="procedure-search-status"
              aria-live="polite"
              className="text-xs sm:text-sm text-ink-700 tabular-nums"
            >
              {filteredProcedures.length === 1
                ? '1 tratamento encontrado'
                : `${filteredProcedures.length} tratamentos encontrados`}{' '}
              para <strong className="font-semibold text-ink-900">“{trimmedQuery}”</strong>
            </p>
          )}
        </div>

        {/* Estado Vazio de Busca com Conversão Direta no WhatsApp */}
        {filteredProcedures.length === 0 && (
          <div
            data-testid="procedure-search-empty"
            className="mt-10 rounded-2xl bg-white border border-canvas-200 p-8 sm:p-10 text-center max-w-2xl mx-auto"
          >
            <h3 className="font-display text-xl sm:text-2xl font-semibold text-ink-900">
              Não encontrou “{trimmedQuery}” na lista?
            </h3>
            <p className="mt-2 text-sm sm:text-base text-ink-700 leading-relaxed">
              Realizamos todos os procedimentos da odontologia geral na própria clínica.
              Envie sua dúvida direto no WhatsApp ou volte para ver todos os 12 tratamentos.
            </p>
            <div className="mt-6 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
              <a
                href={buildDirectWhatsAppUrl(
                  `Olá! Pesquisei por "${trimmedQuery}" no site da Clínica Francisco Lemos e gostaria de confirmar atendimento e horários.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackEvent('busca_vazia_whatsapp', { query: trimmedQuery })
                }
                className="inline-flex items-center justify-center gap-2 bg-wa-600 hover:bg-wa-700 text-white text-sm font-semibold px-5 py-3 rounded-xl transition-colors whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Confirmar no WhatsApp</span>
              </a>

              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setActiveCategory('todos');
                }}
                className="inline-flex items-center justify-center gap-2 bg-white hover:bg-canvas-50 text-ink-900 border border-canvas-200 text-sm font-semibold px-5 py-3 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Limpar busca</span>
              </button>
            </div>
          </div>
        )}

        {/* Grade Visual Principal: Fotografia Detalhada 4:3 */}
        {primaryGridProcedures.length > 0 && (
          <div
            data-testid="procedures-primary-grid"
            className="mt-9 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7"
          >
            {primaryGridProcedures.map((procedure) => {
              const imgFailed = failedImages[procedure.id];
              return (
                <article
                  key={procedure.id}
                  className="group flex flex-col rounded-2xl bg-white border border-canvas-200 hover:border-brand-300 hover:shadow-[0_14px_34px_-14px_rgba(13,31,107,0.18)] overflow-hidden transition-all duration-300 ease-out motion-safe:hover:-translate-y-1 motion-safe:hover:scale-[1.015]"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-brand-950">
                    {procedure.image && !imgFailed ? (
                      <img
                        src={procedure.image}
                        alt={procedure.imageAlt || procedure.title}
                        width={800}
                        height={600}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImages((prev) => ({
                            ...prev,
                            [procedure.id]: true,
                          }))
                        }
                        className="h-full w-full object-cover object-center transition-transform duration-500 ease-out motion-safe:group-hover:scale-[1.05]"
                      />
                    ) : (
                      <div className="h-full w-full flex items-center justify-center p-6 text-center text-white bg-gradient-to-br from-brand-800 to-brand-950">
                        <p className="font-display text-lg font-semibold">
                          {procedure.title}
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col p-6">
                    <p className="text-xs font-medium text-brand-700">
                      {procedure.categoryLabel}
                    </p>
                    <h3 className="mt-1.5 font-display text-xl sm:text-[22px] font-semibold text-ink-900 group-hover:text-brand-900 transition-colors duration-200 leading-snug">
                      {procedure.title}
                    </h3>
                    <p className="mt-2.5 text-sm text-ink-700 leading-relaxed flex-1">
                      {procedure.shortBenefit}
                    </p>

                    <div className="mt-5 pt-4 border-t border-canvas-200/80 flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedProcedure(procedure);
                          trackEvent('ver_detalhes_procedimento', {
                            procedure: procedure.id,
                          });
                        }}
                        className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-ink-700 hover:text-brand-900 transition-colors cursor-pointer py-1 whitespace-nowrap"
                      >
                        <Plus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>Ver detalhes</span>
                      </button>

                      <button
                        type="button"
                        id={procedure.buttonId}
                        data-track={procedure.dataTrack}
                        onClick={() => handleScheduleClick(procedure)}
                        className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-brand-800 hover:text-brand-950 transition-colors cursor-pointer py-1 whitespace-nowrap"
                      >
                        <span>Agendar</span>
                        <ArrowRight
                          className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5 shrink-0"
                          aria-hidden="true"
                        />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Demais 6 Procedimentos — agora todos com fotografia clínica própria em cards horizontais limpos */}
        {secondaryVisualProcedures.length > 0 && (
          <div className="mt-12 rounded-2xl bg-white border border-canvas-200 p-6 sm:p-8">
            <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 pb-6 border-b border-canvas-200">
              <h3 className="font-display text-xl sm:text-2xl font-semibold text-ink-900">
                Mais 6 procedimentos realizados na clínica
              </h3>
              <p className="text-xs sm:text-sm text-ink-500">
                Toque em qualquer tratamento para ver detalhes ou agendar
              </p>
            </div>

            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
              {secondaryVisualProcedures.map((procedure) => {
                const imgFailed = failedImages[procedure.id];
                return (
                  <article
                    key={procedure.id}
                    className="group flex flex-col sm:flex-row items-stretch gap-4 rounded-xl border border-canvas-200/90 hover:border-brand-300 hover:shadow-[0_12px_28px_-14px_rgba(13,31,107,0.16)] p-3.5 transition-all duration-300 ease-out motion-safe:hover:-translate-y-0.5 motion-safe:hover:scale-[1.012] bg-canvas-50/40 hover:bg-white"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedProcedure(procedure);
                        trackEvent('ver_detalhes_procedimento', {
                          procedure: procedure.id,
                        });
                      }}
                      aria-label={`Ver detalhes de ${procedure.title}`}
                      className="relative w-full sm:w-36 aspect-[4/3] rounded-lg overflow-hidden bg-brand-950 shrink-0 cursor-pointer"
                    >
                      {procedure.image && !imgFailed ? (
                        <img
                          src={procedure.image}
                          alt={procedure.imageAlt || procedure.title}
                          width={800}
                          height={600}
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setFailedImages((prev) => ({
                              ...prev,
                              [procedure.id]: true,
                            }))
                          }
                          className="h-full w-full object-cover object-center transition-transform duration-500 ease-out motion-safe:group-hover:scale-[1.06]"
                        />
                      ) : (
                        <div className="h-full w-full bg-brand-900" />
                      )}
                    </button>

                    <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
                      <div>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedProcedure(procedure);
                            trackEvent('ver_detalhes_procedimento', {
                              procedure: procedure.id,
                            });
                          }}
                          className="text-left font-display text-lg font-semibold text-ink-900 hover:text-brand-800 transition-colors cursor-pointer leading-snug"
                        >
                          {procedure.title}
                        </button>
                        <p className="mt-1 text-xs sm:text-sm text-ink-700 leading-relaxed">
                          {procedure.shortBenefit}
                        </p>
                      </div>

                      <div className="mt-3 pt-2.5 border-t border-canvas-200/80 flex items-center justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedProcedure(procedure);
                            trackEvent('ver_detalhes_procedimento', {
                              procedure: procedure.id,
                            });
                          }}
                          className="inline-flex items-center gap-1 text-xs font-medium text-ink-700 hover:text-brand-900 transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <Plus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>Detalhes</span>
                        </button>

                        <button
                          type="button"
                          id={procedure.buttonId}
                          data-track={procedure.dataTrack}
                          onClick={() => handleScheduleClick(procedure)}
                          className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-brand-800 hover:text-brand-950 transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <span>Agendar</span>
                          <ArrowRight
                            className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 shrink-0"
                            aria-hidden="true"
                          />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Modal Rápido de Detalhes do Procedimento (com foto em destaque nos 12 procedimentos) */}
      {selectedProcedure && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-procedure-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-950/60 backdrop-blur-xs"
          onClick={() => setSelectedProcedure(null)}
        >
          <div
            className="relative w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white border border-canvas-200 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {selectedProcedure.image && !failedImages[selectedProcedure.id] && (
              <div className="relative aspect-[16/9] w-full bg-brand-950 overflow-hidden">
                <img
                  src={selectedProcedure.image}
                  alt={selectedProcedure.imageAlt || selectedProcedure.title}
                  width={800}
                  height={600}
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover object-center"
                />
                <button
                  type="button"
                  onClick={() => setSelectedProcedure(null)}
                  aria-label="Fechar detalhes do procedimento"
                  className="absolute top-3 right-3 w-10 h-10 rounded-full bg-brand-950/80 hover:bg-brand-950 text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>
            )}

            <div className="p-6 sm:p-7">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold text-brand-700">
                    {selectedProcedure.categoryLabel}
                  </p>
                  <h3
                    id="modal-procedure-title"
                    className="mt-1 font-display text-2xl font-semibold text-ink-900"
                  >
                    {selectedProcedure.title}
                  </h3>
                </div>

                {(!selectedProcedure.image || failedImages[selectedProcedure.id]) && (
                  <button
                    type="button"
                    onClick={() => setSelectedProcedure(null)}
                    aria-label="Fechar detalhes do procedimento"
                    className="w-9 h-9 rounded-lg border border-canvas-200 text-ink-700 hover:bg-canvas-50 flex items-center justify-center cursor-pointer shrink-0"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}
              </div>

              <p className="mt-3 text-sm sm:text-base text-ink-700 leading-relaxed">
                {selectedProcedure.whatToExpect}
              </p>

              <div className="mt-5 pt-5 border-t border-canvas-200">
                <p className="text-xs font-semibold text-ink-900">
                  Quando é indicado
                </p>
                <ul className="mt-3 space-y-2 text-sm text-ink-700">
                  {selectedProcedure.indications.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <Check
                        className="w-4 h-4 text-brand-700 mt-0.5 shrink-0"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 pt-5 border-t border-canvas-200 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <a
                  href={buildDirectWhatsAppUrl(
                    `Olá! Vim pelo site da Clínica Francisco Lemos e gostaria de agendar uma avaliação para ${selectedProcedure.title}.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    trackEvent('modal_procedimento_whatsapp', {
                      procedure: selectedProcedure.id,
                    })
                  }
                  className="inline-flex items-center justify-center gap-2 bg-wa-600 hover:bg-wa-700 text-white text-sm font-semibold px-5 py-3 rounded-xl transition-colors whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Agendar no WhatsApp</span>
                </a>

                <button
                  type="button"
                  onClick={() => handleScheduleClick(selectedProcedure)}
                  className="inline-flex items-center justify-center gap-2 bg-white hover:bg-canvas-50 text-brand-900 border border-brand-200 text-sm font-semibold px-5 py-3 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Usar triagem rápida</span>
                  <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
