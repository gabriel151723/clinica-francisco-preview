import { useState, type FormEvent, type RefObject } from 'react';
import {
  Activity,
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  CheckCircle2,
  ClipboardList,
  Clock,
  Edit3,
  HeartPulse,
  MessageCircle,
  Shield,
  Smile,
  Sun,
  Users,
} from 'lucide-react';
import {
  PATIENT_FOR_OPTIONS,
  PREFERRED_SHIFT_OPTIONS,
  SYMPTOM_OPTIONS,
  URGENCY_OPTIONS,
  buildTriageMessage,
  buildWhatsAppUrl,
  validateTriageForm,
} from '../utils/triage';
import { trackEvent } from '../utils/tracking';

interface SymptomTriageQuizProps {
  step: 1 | 2 | 3;
  onStepChange: (step: 1 | 2 | 3) => void;
  patientName: string;
  onPatientNameChange: (name: string) => void;
  selectedSymptoms: string[];
  onToggleSymptom: (symptomId: string) => void;
  patientForId: string;
  onPatientForChange: (patientForId: string) => void;
  preferredShiftId: string;
  onPreferredShiftChange: (shiftId: string) => void;
  urgencyId: string;
  onUrgencyChange: (urgencyId: string) => void;
  triageNotes: string;
  onTriageNotesChange: (notes: string) => void;
  preselectedNote: string | null;
  nameInputRef: RefObject<HTMLInputElement | null>;
}

function getSymptomIcon(symptomId: string) {
  switch (symptomId) {
    case 'dor_sensibilidade':
      return HeartPulse;
    case 'ortodontia':
      return Smile;
    case 'protese':
      return Shield;
    case 'limpeza_checkup':
      return Activity;
    case 'estetica':
      return Sun;
    default:
      return ClipboardList;
  }
}

export function SymptomTriageQuiz({
  step,
  onStepChange,
  patientName,
  onPatientNameChange,
  selectedSymptoms,
  onToggleSymptom,
  patientForId,
  onPatientForChange,
  preferredShiftId,
  onPreferredShiftChange,
  urgencyId,
  onUrgencyChange,
  triageNotes,
  onTriageNotesChange,
  preselectedNote,
  nameInputRef,
}: SymptomTriageQuizProps) {
  const [nameError, setNameError] = useState<string | null>(null);
  const [symptomsError, setSymptomsError] = useState<string | null>(null);
  const [submittedState, setSubmittedState] = useState<{
    message: string;
    whatsappUrl: string;
  } | null>(null);

  const handleToggleOption = (symptomId: string, dataTrack: string) => {
    const isCurrentlySelected = selectedSymptoms.includes(symptomId);
    onToggleSymptom(symptomId);
    setSubmittedState(null);
    if (symptomsError) setSymptomsError(null);
    trackEvent(dataTrack, { selected: !isCurrentlySelected });
  };

  const handleNameChange = (value: string) => {
    onPatientNameChange(value);
    setSubmittedState(null);
    if (nameError && value.trim().length >= 2) {
      setNameError(null);
    }
  };

  const handleSelectPatientFor = (nextId: string, dataTrack: string) => {
    const nextValue = patientForId === nextId ? '' : nextId;
    onPatientForChange(nextValue);
    setSubmittedState(null);
    trackEvent(dataTrack, { selected: nextValue === nextId });
  };

  const handleSelectShift = (shiftId: string, dataTrack: string) => {
    const nextValue = preferredShiftId === shiftId ? '' : shiftId;
    onPreferredShiftChange(nextValue);
    setSubmittedState(null);
    trackEvent(dataTrack, { selected: nextValue === shiftId });
  };

  const handleSelectUrgency = (nextUrgencyId: string, dataTrack: string) => {
    const nextValue = urgencyId === nextUrgencyId ? '' : nextUrgencyId;
    onUrgencyChange(nextValue);
    setSubmittedState(null);
    trackEvent(dataTrack, { selected: nextValue === nextUrgencyId });
  };

  const handleNotesChange = (value: string) => {
    onTriageNotesChange(value.slice(0, 240));
    setSubmittedState(null);
  };

  const handleNextFromStep1 = () => {
    if (selectedSymptoms.length === 0) {
      setSymptomsError('Escolha pelo menos uma opção para continuar.');
      trackEvent('erro_validacao_triagem', { step: 1 });
      return;
    }
    setSymptomsError(null);
    onStepChange(2);
    trackEvent('triagem_passo_2');
  };

  const handleNextFromStep2 = () => {
    onStepChange(3);
    trackEvent('triagem_passo_3');
    window.setTimeout(() => {
      nameInputRef.current?.focus({ preventScroll: true });
    }, 100);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const validation = validateTriageForm(patientName, selectedSymptoms);
    setNameError(validation.nameError);
    setSymptomsError(validation.symptomsError);

    if (!validation.valid) {
      trackEvent('erro_validacao_triagem', {
        has_name_error: Boolean(validation.nameError),
        has_symptoms_error: Boolean(validation.symptomsError),
      });
      if (validation.symptomsError) {
        onStepChange(1);
        return;
      }
      if (validation.nameError && nameInputRef.current) {
        nameInputRef.current.focus();
      }
      return;
    }

    const message = buildTriageMessage(patientName, selectedSymptoms, {
      patientForId: patientForId || undefined,
      preferredShiftId: preferredShiftId || undefined,
      urgencyId: urgencyId || undefined,
      notes: triageNotes || undefined,
    });
    const whatsappUrl = buildWhatsAppUrl(message);

    trackEvent('submit_sintomas_whatsapp', {
      symptom_count: selectedSymptoms.length,
      patient_for: patientForId || 'nao_informado',
      preferred_shift: preferredShiftId || 'nao_informado',
      urgency: urgencyId || 'nao_informado',
      has_notes: triageNotes.trim().length > 0,
    });

    setSubmittedState({ message, whatsappUrl });

    const link = document.createElement('a');
    link.href = whatsappUrl;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const livePreviewMessage =
    selectedSymptoms.length > 0
      ? buildTriageMessage(patientName.trim() || '[Seu nome]', selectedSymptoms, {
          patientForId: patientForId || undefined,
          preferredShiftId: preferredShiftId || undefined,
          urgencyId: urgencyId || undefined,
          notes: triageNotes || undefined,
        })
      : '';

  return (
    <section
      id="triagem"
      className="py-20 lg:py-24 bg-white border-t border-canvas-200/80 scroll-mt-20"
    >
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-xl mx-auto">
          <p className="text-xs sm:text-sm font-semibold text-brand-700 tracking-tight mb-2.5">
            Triagem rápida · 30 segundos
          </p>
          <h2 className="font-display text-[clamp(1.9rem,3.3vw,2.75rem)] font-semibold text-ink-900 tracking-[-0.02em] leading-[1.1] [text-wrap:balance]">
            Agende sem burocracia em{' '}
            <em className="italic font-medium text-brand-700">3 toques.</em>
          </h2>
          <p className="mt-3 text-sm sm:text-base text-ink-700">
            Montamos sua mensagem pronta para o WhatsApp oficial da clínica.
          </p>
        </div>

        {/* Cartão Guiado em 3 Passos */}
        <div className="mt-10 rounded-2xl border border-canvas-200 bg-white overflow-hidden shadow-sm">
          {/* Topo em Azul-Marinho Profundo com Progresso Claro */}
          <div className="bg-brand-950 text-white px-6 sm:px-8 py-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 text-xs sm:text-sm font-medium">
              <span className="tabular-nums text-brand-100">
                {submittedState ? 'Concluído' : `Passo ${step} de 3`}
              </span>
              <span aria-hidden="true" className="text-white/30">
                ·
              </span>
              <span className="text-white font-semibold">
                {submittedState
                  ? 'Mensagem pronta'
                  : step === 1
                    ? 'O que você precisa?'
                    : step === 2
                      ? 'Paciente, urgência e turno'
                      : 'Seu nome e WhatsApp'}
              </span>
            </div>

            <div className="flex items-center gap-1.5" aria-hidden="true">
              {[1, 2, 3].map((idx) => (
                <span
                  key={idx}
                  className={`h-1.5 rounded-full transition-all duration-200 ${
                    submittedState || step >= idx
                      ? 'w-7 bg-white'
                      : 'w-4 bg-white/25'
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="p-6 sm:p-8 lg:p-9">
            {preselectedNote && !submittedState && (
              <div className="mb-6 pb-4 border-b border-canvas-200 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm text-brand-800">
                <span>
                  Pré-selecionado: <strong>{preselectedNote}</strong>
                </span>
                {step > 1 && (
                  <button
                    type="button"
                    onClick={() => onStepChange(1)}
                    className="font-semibold underline hover:text-brand-950 cursor-pointer"
                  >
                    Alterar motivo
                  </button>
                )}
              </div>
            )}

            {submittedState ? (
              <div
                data-testid="triage-confirmation"
                role="status"
                aria-live="polite"
              >
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-full bg-wa-50 text-wa-600 flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="font-display text-2xl font-semibold text-ink-900">
                      Sua mensagem está pronta
                    </h3>
                    <p className="mt-1 text-sm text-ink-700">
                      Se o WhatsApp não abriu automaticamente, toque no botão abaixo para
                      falar agora com a nossa recepção.
                    </p>
                  </div>
                </div>

                <div className="mt-6 rounded-xl bg-canvas-50 border border-canvas-200 p-5">
                  <p className="text-xs font-semibold text-ink-500 mb-2">
                    Mensagem preparada
                  </p>
                  <p
                    data-testid="triage-message-preview"
                    className="text-sm sm:text-base text-ink-900 leading-relaxed"
                  >
                    {submittedState.message}
                  </p>
                </div>

                <div className="mt-6 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  <a
                    href={submittedState.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    id="btn-quiz-open-whatsapp"
                    data-track="open_whatsapp_confirmado"
                    onClick={() => trackEvent('open_whatsapp_confirmado')}
                    className="inline-flex items-center justify-center gap-2 bg-wa-600 hover:bg-wa-700 text-white font-semibold text-base px-6 py-3.5 rounded-xl transition-colors whitespace-nowrap"
                  >
                    <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Abrir conversa no WhatsApp</span>
                    <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </a>

                  <button
                    type="button"
                    id="btn-quiz-editar"
                    data-track="edit_sintomas_quiz"
                    onClick={() => {
                      trackEvent('edit_sintomas_quiz');
                      setSubmittedState(null);
                      onStepChange(1);
                    }}
                    className="inline-flex items-center justify-center gap-2 bg-white hover:bg-canvas-50 text-ink-700 border border-canvas-200 font-medium text-sm px-5 py-3.5 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Edit3 className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Refazer escolhas</span>
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate>
                {/* PASSO 1: Seleção de sintomas / necessidades */}
                {step === 1 && (
                  <fieldset>
                    <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
                      <legend className="font-display text-xl sm:text-2xl font-semibold text-ink-900">
                        O que traz você à clínica?
                      </legend>
                      <span className="text-xs text-ink-500 tabular-nums">
                        {selectedSymptoms.length === 0
                          ? 'Pode marcar mais de uma opção'
                          : `${selectedSymptoms.length} selecionada(s)`}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {SYMPTOM_OPTIONS.map((option) => {
                        const isSelected = selectedSymptoms.includes(option.id);
                        const Icon = getSymptomIcon(option.id);

                        return (
                          <button
                            key={option.id}
                            type="button"
                            id={option.elementId}
                            data-track={option.dataTrack}
                            aria-pressed={isSelected}
                            onClick={() => handleToggleOption(option.id, option.dataTrack)}
                            className={`group text-left rounded-xl border p-4 transition-all duration-150 cursor-pointer flex items-center gap-3.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 ${
                              isSelected
                                ? 'border-brand-800 bg-brand-50/75 ring-1 ring-brand-800'
                                : 'border-canvas-200 bg-white hover:border-brand-200 hover:bg-canvas-50'
                            }`}
                          >
                            <div
                              className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                                isSelected
                                  ? 'bg-brand-900 text-white'
                                  : 'bg-canvas-100 text-brand-800'
                              }`}
                            >
                              <Icon className="w-4 h-4" aria-hidden="true" />
                            </div>

                            <span
                              className={`flex-1 text-sm font-semibold leading-snug ${
                                isSelected ? 'text-brand-950' : 'text-ink-900'
                              }`}
                            >
                              {option.label}
                            </span>

                            <div
                              aria-hidden="true"
                              className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                                isSelected
                                  ? 'bg-brand-900 border-brand-900 text-white'
                                  : 'border-canvas-200 bg-white'
                              }`}
                            >
                              {isSelected && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    {symptomsError && (
                      <p
                        id="erro-quiz-sintomas"
                        role="alert"
                        className="mt-3 flex items-center gap-1.5 text-sm font-medium text-red-700"
                      >
                        <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>{symptomsError}</span>
                      </p>
                    )}

                    <div className="mt-7 pt-5 border-t border-canvas-200 flex items-center justify-end">
                      <button
                        type="button"
                        id="btn-quiz-passo-1-avancar"
                        onClick={handleNextFromStep1}
                        className="inline-flex items-center justify-center gap-2 bg-brand-900 hover:bg-brand-950 text-white font-semibold text-sm sm:text-base px-6 py-3.5 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <span>Continuar</span>
                        <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                      </button>
                    </div>
                  </fieldset>
                )}

                {/* PASSO 2: Para quem é a consulta, Urgência e Turno */}
                {step === 2 && (
                  <div className="space-y-7">
                    <fieldset>
                      <div className="flex items-baseline justify-between gap-2 mb-3">
                        <legend className="font-display text-xl font-semibold text-ink-900 flex items-center gap-2">
                          <Users
                            className="w-4 h-4 text-brand-700 shrink-0"
                            aria-hidden="true"
                          />
                          <span>Para quem é a consulta?</span>
                        </legend>
                        <span className="text-xs text-ink-500">Opcional</span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        {PATIENT_FOR_OPTIONS.map((option) => {
                          const isSelected = patientForId === option.id;
                          return (
                            <button
                              key={option.id}
                              type="button"
                              id={option.elementId}
                              data-track={option.dataTrack}
                              aria-pressed={isSelected}
                              onClick={() =>
                                handleSelectPatientFor(option.id, option.dataTrack)
                              }
                              className={`rounded-xl border px-4 py-3.5 text-left transition-all duration-150 cursor-pointer ${
                                isSelected
                                  ? 'border-brand-800 bg-brand-50/80 ring-1 ring-brand-800'
                                  : 'border-canvas-200 bg-white hover:border-brand-200 hover:bg-canvas-50'
                              }`}
                            >
                              <span className="flex items-center justify-between gap-2 text-sm font-semibold text-ink-900">
                                <span>{option.label}</span>
                                {isSelected && (
                                  <Check
                                    className="w-4 h-4 text-brand-800 shrink-0"
                                    aria-hidden="true"
                                  />
                                )}
                              </span>
                              <span className="block mt-1 text-xs text-ink-500">
                                {option.shortHint}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </fieldset>

                    <fieldset>
                      <div className="flex items-baseline justify-between gap-2 mb-3">
                        <legend className="font-display text-xl font-semibold text-ink-900">
                          Qual é a urgência?
                        </legend>
                        <span className="text-xs text-ink-500">Opcional</span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        {URGENCY_OPTIONS.map((urgency) => {
                          const isSelected = urgencyId === urgency.id;
                          const isUrgentSelected = isSelected && urgency.id === 'urgente';
                          return (
                            <button
                              key={urgency.id}
                              type="button"
                              id={urgency.elementId}
                              data-track={urgency.dataTrack}
                              aria-pressed={isSelected}
                              onClick={() =>
                                handleSelectUrgency(urgency.id, urgency.dataTrack)
                              }
                              className={`rounded-xl border px-4 py-3.5 text-left transition-all duration-150 cursor-pointer ${
                                isUrgentSelected
                                  ? 'border-amber-600 bg-amber-50/80 ring-1 ring-amber-600'
                                  : isSelected
                                    ? 'border-brand-800 bg-brand-50/80 ring-1 ring-brand-800'
                                    : 'border-canvas-200 bg-white hover:border-brand-200 hover:bg-canvas-50'
                              }`}
                            >
                              <span className="flex items-center justify-between gap-2 text-sm font-semibold text-ink-900">
                                <span>{urgency.label}</span>
                                {isSelected && (
                                  <Check
                                    className={`w-4 h-4 shrink-0 ${
                                      isUrgentSelected
                                        ? 'text-amber-700'
                                        : 'text-brand-800'
                                    }`}
                                    aria-hidden="true"
                                  />
                                )}
                              </span>
                              <span className="block mt-1 text-xs text-ink-500">
                                {urgency.shortHint}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </fieldset>

                    <fieldset>
                      <div className="flex items-baseline justify-between gap-2 mb-3">
                        <legend className="font-display text-xl font-semibold text-ink-900 flex items-center gap-2">
                          <Clock
                            className="w-4 h-4 text-brand-700 shrink-0"
                            aria-hidden="true"
                          />
                          <span>Melhor turno para você?</span>
                        </legend>
                        <span className="text-xs text-ink-500">Opcional</span>
                      </div>

                      <div className="grid grid-cols-3 gap-3">
                        {PREFERRED_SHIFT_OPTIONS.map((shift) => {
                          const isSelected = preferredShiftId === shift.id;
                          return (
                            <button
                              key={shift.id}
                              type="button"
                              id={shift.elementId}
                              data-track={shift.dataTrack}
                              aria-pressed={isSelected}
                              onClick={() =>
                                handleSelectShift(shift.id, shift.dataTrack)
                              }
                              className={`rounded-xl border px-3.5 py-3 text-left transition-all duration-150 cursor-pointer ${
                                isSelected
                                  ? 'border-brand-800 bg-brand-50/80 ring-1 ring-brand-800'
                                  : 'border-canvas-200 bg-white hover:border-brand-200 hover:bg-canvas-50'
                              }`}
                            >
                              <span className="flex items-center justify-between gap-1 text-sm font-semibold text-ink-900">
                                <span>{shift.label}</span>
                                {isSelected && (
                                  <Check
                                    className="w-3.5 h-3.5 text-brand-800 shrink-0"
                                    aria-hidden="true"
                                  />
                                )}
                              </span>
                              <span className="block mt-0.5 text-xs text-ink-500 tabular-nums">
                                {shift.shortHint}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </fieldset>

                    <div className="pt-5 border-t border-canvas-200 flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => onStepChange(1)}
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-700 hover:text-ink-900 px-3 py-2.5 cursor-pointer"
                      >
                        <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>Voltar</span>
                      </button>

                      <button
                        type="button"
                        id="btn-quiz-passo-2-avancar"
                        onClick={handleNextFromStep2}
                        className="inline-flex items-center justify-center gap-2 bg-brand-900 hover:bg-brand-950 text-white font-semibold text-sm sm:text-base px-6 py-3.5 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <span>Último passo</span>
                        <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                )}

                {/* PASSO 3: Nome + Prévia + Botão Final WhatsApp */}
                {step === 3 && (
                  <div>
                    <label
                      htmlFor="input-quiz-nome"
                      className="block font-display text-xl sm:text-2xl font-semibold text-ink-900"
                    >
                      Como podemos chamar você?
                    </label>
                    <input
                      ref={nameInputRef}
                      id="input-quiz-nome"
                      name="patientName"
                      type="text"
                      autoComplete="name"
                      placeholder="Digite seu nome completo"
                      value={patientName}
                      onChange={(e) => handleNameChange(e.target.value)}
                      data-track="input_quiz_nome"
                      aria-invalid={Boolean(nameError)}
                      aria-describedby={nameError ? 'erro-quiz-nome' : undefined}
                      className={`mt-3 block w-full rounded-xl border px-4 py-3.5 text-base text-ink-900 placeholder:text-ink-500/70 transition-colors focus:outline-none focus:ring-2 ${
                        nameError
                          ? 'border-red-500 bg-red-50/30 focus:ring-red-200'
                          : 'border-canvas-200 bg-white focus:border-brand-700 focus:ring-brand-100'
                      }`}
                    />
                    {nameError && (
                      <p
                        id="erro-quiz-nome"
                        role="alert"
                        className="mt-2 flex items-center gap-1.5 text-sm font-medium text-red-700"
                      >
                        <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>{nameError}</span>
                      </p>
                    )}

                    <div className="mt-5">
                      <div className="flex items-baseline justify-between gap-2">
                        <label
                          htmlFor="input-quiz-observacoes"
                          className="block text-sm font-semibold text-ink-900"
                        >
                          Quer deixar alguma observação?
                        </label>
                        <span className="text-xs text-ink-500 tabular-nums">
                          {triageNotes.length > 0
                            ? `${triageNotes.length}/240`
                            : 'Opcional'}
                        </span>
                      </div>
                      <textarea
                        id="input-quiz-observacoes"
                        name="triageNotes"
                        rows={2}
                        maxLength={240}
                        placeholder="Ex.: tenho receio de dentista, dente lascado na frente ou prefiro sábado de manhã..."
                        value={triageNotes}
                        onChange={(e) => handleNotesChange(e.target.value)}
                        data-track="input_quiz_observacoes"
                        className="mt-2 block w-full rounded-xl border border-canvas-200 bg-white px-4 py-3 text-sm text-ink-900 placeholder:text-ink-500/70 transition-colors focus:border-brand-700 focus:outline-none focus:ring-2 focus:ring-brand-100 resize-none"
                      />
                    </div>

                    {livePreviewMessage && (
                      <div className="mt-5 rounded-xl bg-canvas-50 border border-canvas-200 p-4">
                        <p className="text-xs font-semibold text-ink-500 mb-1.5">
                          Prévia da mensagem para o WhatsApp
                        </p>
                        <p className="text-xs sm:text-sm text-ink-700 leading-relaxed">
                          {livePreviewMessage}
                        </p>
                      </div>
                    )}

                    <div className="mt-7 pt-5 border-t border-canvas-200 flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => onStepChange(2)}
                        className="inline-flex items-center justify-center gap-1.5 text-sm font-medium text-ink-700 hover:text-ink-900 px-3 py-2.5 cursor-pointer"
                      >
                        <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>Voltar</span>
                      </button>

                      <button
                        type="submit"
                        id="btn-quiz-submit"
                        data-track="submit_sintomas_whatsapp"
                        className="inline-flex items-center justify-center gap-2.5 bg-wa-600 hover:bg-wa-700 text-white font-semibold text-base px-6 py-3.5 rounded-xl transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-wa-600"
                      >
                        <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>Enviar e Agendar no WhatsApp</span>
                        <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                )}
              </form>
            )}
          </div>
        </div>

        {/* Aviso Obrigatório Discreto abaixo do Formulário */}
        <p className="mt-5 text-center text-xs sm:text-[13px] text-ink-500 leading-relaxed max-w-2xl mx-auto">
          Este questionário é apenas um apoio para agilizar seu atendimento inicial e não
          substitui uma avaliação ou diagnóstico odontológico. Seus dados são tratados com
          total privacidade.
        </p>
      </div>
    </section>
  );
}
