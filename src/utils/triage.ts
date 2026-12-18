import { CLINIC_CONFIG } from '../config/clinic';

export const CLINIC_WHATSAPP_NUMBER = CLINIC_CONFIG.contact.whatsappNumber;

export interface SymptomOption {
  id: string;
  slug: string;
  label: string;
  detail: string;
  elementId: string;
  dataTrack: string;
}

export interface TriageChoiceOption {
  id: string;
  label: string;
  shortHint: string;
  messageValue?: string;
  elementId: string;
  dataTrack: string;
}

export interface TriageAdditionalContext {
  patientForId?: string;
  preferredShiftId?: string;
  urgencyId?: string;
  notes?: string;
}

export const SYMPTOM_OPTIONS: SymptomOption[] = [
  {
    id: 'dor_sensibilidade',
    slug: 'dor_sensibilidade',
    label: 'Dor de dente ou sensibilidade',
    detail: 'Incômodo ao mastigar, sensibilidade ao frio/calor ou dor que precisa de alívio',
    elementId: 'opt-sintoma-dor-sensibilidade',
    dataTrack: 'select_sintoma_dor_sensibilidade',
  },
  {
    id: 'ortodontia',
    slug: 'ortodontia',
    label: 'Interesse em aparelho (Ortodontia)',
    detail: 'Alinhar o sorriso, melhorar a mordida ou retomar sua manutenção ortodôntica',
    elementId: 'opt-sintoma-ortodontia',
    dataTrack: 'select_sintoma_ortodontia',
  },
  {
    id: 'protese',
    slug: 'protese',
    label: 'Prótese dentária ou reposição de dente',
    detail: 'Voltar a mastigar e sorrir com firmeza, conforto e naturalidade',
    elementId: 'opt-sintoma-protese',
    dataTrack: 'select_sintoma_protese',
  },
  {
    id: 'limpeza_checkup',
    slug: 'limpeza_checkup',
    label: 'Limpeza, revisão ou check-up',
    detail: 'Cuidar da saúde bucal em dia com limpeza suave e prevenção tranquila',
    elementId: 'opt-sintoma-limpeza-checkup',
    dataTrack: 'select_sintoma_limpeza_checkup',
  },
  {
    id: 'estetica',
    slug: 'estetica',
    label: 'Estética (clareamento ou lentes)',
    detail: 'Valorizar a naturalidade do seu sorriso com segurança e equilíbrio',
    elementId: 'opt-sintoma-estetica',
    dataTrack: 'select_sintoma_estetica',
  },
  {
    id: 'outro_avaliacao',
    slug: 'outro_avaliacao',
    label: 'Outro motivo / Avaliação geral',
    detail: 'Quero conversar com calma, tirar dúvidas ou começar do zero sem pressa',
    elementId: 'opt-sintoma-outro-avaliacao',
    dataTrack: 'select_sintoma_outro_avaliacao',
  },
];

export const PATIENT_FOR_OPTIONS: TriageChoiceOption[] = [
  {
    id: 'mim',
    label: 'Para mim',
    shortHint: 'Atendimento individual',
    messageValue: 'Para mim mesmo(a)',
    elementId: 'opt-paciente-mim',
    dataTrack: 'select_paciente_mim',
  },
  {
    id: 'filho',
    label: 'Para filho(a)',
    shortHint: 'Criança ou adolescente',
    messageValue: 'Para meu filho(a)',
    elementId: 'opt-paciente-filho',
    dataTrack: 'select_paciente_filho',
  },
  {
    id: 'familiar',
    label: 'Para familiar',
    shortHint: 'Pai, mãe ou cônjuge',
    messageValue: 'Para um familiar',
    elementId: 'opt-paciente-familiar',
    dataTrack: 'select_paciente_familiar',
  },
];

export const PREFERRED_SHIFT_OPTIONS: TriageChoiceOption[] = [
  {
    id: 'manha',
    label: 'Manhã',
    shortHint: '08h às 12h',
    elementId: 'opt-turno-manha',
    dataTrack: 'select_turno_manha',
  },
  {
    id: 'tarde',
    label: 'Tarde',
    shortHint: '13h às 18h',
    elementId: 'opt-turno-tarde',
    dataTrack: 'select_turno_tarde',
  },
  {
    id: 'flexivel',
    label: 'Flexível',
    shortHint: 'Qualquer horário',
    elementId: 'opt-turno-flexivel',
    dataTrack: 'select_turno_flexivel',
  },
];

export const URGENCY_OPTIONS: TriageChoiceOption[] = [
  {
    id: 'rotina',
    label: 'Sem urgência',
    shortHint: 'Planejar com calma',
    elementId: 'opt-urgencia-rotina',
    dataTrack: 'select_urgencia_rotina',
  },
  {
    id: 'proximos_dias',
    label: 'Nos próximos dias',
    shortHint: 'Quero agendar esta semana',
    elementId: 'opt-urgencia-proximos-dias',
    dataTrack: 'select_urgencia_proximos_dias',
  },
  {
    id: 'urgente',
    label: 'Urgente',
    shortHint: 'Dor ou incômodo agora',
    elementId: 'opt-urgencia-urgente',
    dataTrack: 'select_urgencia_urgente',
  },
];

export interface TriageValidationResult {
  valid: boolean;
  nameError: string | null;
  symptomsError: string | null;
}

export function toggleSymptomSelection(
  currentIds: string[],
  symptomId: string
): string[] {
  if (currentIds.includes(symptomId)) {
    return currentIds.filter((id) => id !== symptomId);
  }
  return [...currentIds, symptomId];
}

export function validateTriageForm(
  patientName: string,
  selectedSymptomIds: string[]
): TriageValidationResult {
  const trimmedName = patientName.trim();
  const nameError =
    trimmedName.length < 2
      ? 'Como podemos chamar você? Informe seu nome para prepararmos seu atendimento.'
      : null;

  const validKnownSymptoms = selectedSymptomIds.filter((id) =>
    SYMPTOM_OPTIONS.some((opt) => opt.id === id)
  );
  const symptomsError =
    validKnownSymptoms.length === 0
      ? 'Marque pelo menos uma opção acima para que nossa equipe saiba como ajudar você.'
      : null;

  return {
    valid: nameError === null && symptomsError === null,
    nameError,
    symptomsError,
  };
}

export function buildTriageMessage(
  patientName: string,
  selectedSymptomIds: string[],
  context: TriageAdditionalContext = {}
): string {
  const cleanName = patientName.trim().replace(/\s+/g, ' ');
  const selectedLabels = SYMPTOM_OPTIONS.filter((option) =>
    selectedSymptomIds.includes(option.id)
  ).map((option) => option.label);

  const reasons = selectedLabels.join(', ');
  const segments = [
    `Olá! Meu nome é ${cleanName}. Vim pelo site da Clínica Francisco Lemos e gostaria de agendar uma consulta.`,
    `Motivo do contato: ${reasons}.`,
  ];

  const patientFor = PATIENT_FOR_OPTIONS.find(
    (item) => item.id === context.patientForId
  );
  if (patientFor) {
    segments.push(
      `Atendimento para: ${patientFor.messageValue ?? patientFor.label}.`
    );
  }

  const shift = PREFERRED_SHIFT_OPTIONS.find(
    (item) => item.id === context.preferredShiftId
  );
  if (shift) {
    segments.push(`Turno preferido: ${shift.label} (${shift.shortHint}).`);
  }

  const urgency = URGENCY_OPTIONS.find((item) => item.id === context.urgencyId);
  if (urgency) {
    segments.push(`Urgência: ${urgency.label} — ${urgency.shortHint}.`);
  }

  const cleanNotes = (context.notes ?? '').trim().replace(/\s+/g, ' ').slice(0, 240);
  if (cleanNotes) {
    const endsWithPunctuation = /[.!?]$/.test(cleanNotes);
    segments.push(
      `Observação: ${endsWithPunctuation ? cleanNotes : `${cleanNotes}.`}`
    );
  }

  return segments.join(' ');
}

export function buildWhatsAppUrl(
  message: string,
  phoneNumber: string = CLINIC_WHATSAPP_NUMBER
): string {
  const cleanPhone = phoneNumber.replace(/\D/g, '');
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
}

export function buildDirectWhatsAppUrl(
  contextMessage: string = 'Olá! Vim pelo site da Clínica Odontológica Francisco Lemos e gostaria de conversar para agendar minha avaliação.'
): string {
  return buildWhatsAppUrl(contextMessage, CLINIC_WHATSAPP_NUMBER);
}
