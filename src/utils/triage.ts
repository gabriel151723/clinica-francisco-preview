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

export interface SpecialtyItem {
  id: string;
  index: string;
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  highlights: string[];
  featured: boolean;
  linkedSymptomId: string;
  buttonId: string;
  dataTrack: string;
}

export interface CredibilityPillar {
  id: string;
  index: string;
  title: string;
  description: string;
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

export const SPECIALTIES: SpecialtyItem[] = [
  {
    id: 'ortodontia',
    index: '01.',
    slug: 'ortodontia',
    title: 'Ortodontia',
    subtitle: 'Especialidade Principal · Alinhamento e Conforto',
    description:
      'Cuidamos do alinhamento dos dentes e do equilíbrio da mordida em crianças, jovens e adultos — respeitando sua rotina e explicando cada avanço do tratamento com clareza.',
    highlights: [
      'Aparelhos metálicos, estéticos e autoligados escolhidos para o seu perfil',
      'Alinhadores transparentes com conforto e acompanhamento próximo',
      'Mais saúde para a mordida e segurança ao sorrir no dia a dia',
    ],
    featured: true,
    linkedSymptomId: 'ortodontia',
    buttonId: 'btn-esp-ortodontia',
    dataTrack: 'cta_especialidade_ortodontia',
  },
  {
    id: 'protese-dentaria',
    index: '02.',
    slug: 'protese_dentaria',
    title: 'Prótese Dentária',
    subtitle: 'Especialidade Principal · Reabilitação e Autoestima',
    description:
      'Sabemos o quanto a falta de um dente ou uma prótese mal ajustada afeta a alimentação e a confiança. Trabalhamos com cuidado artesanal para devolver firmeza, conforto e naturalidade.',
    highlights: [
      'Coroas em porcelana e próteses fixas com aspecto natural',
      'Próteses removíveis e totais ajustadas com atenção para não machucar',
      'Reabilitação pensada para você voltar a mastigar e sorrir sem receio',
    ],
    featured: true,
    linkedSymptomId: 'protese',
    buttonId: 'btn-esp-protese',
    dataTrack: 'cta_especialidade_protese',
  },
  {
    id: 'clinica-geral',
    index: '03.',
    slug: 'clinica_geral',
    title: 'Clínica Geral e Prevenção',
    subtitle: 'Cuidado contínuo e leve',
    description:
      'Consultas preventivas, limpeza suave e restaurações conservadoras para manter seu sorriso saudável o ano inteiro — sem deixar pequenos incômodos virarem dor.',
    highlights: ['Check-up preventivo', 'Limpeza cuidadosa'],
    featured: false,
    linkedSymptomId: 'limpeza_checkup',
    buttonId: 'btn-esp-clinica-geral',
    dataTrack: 'cta_especialidade_clinica_geral',
  },
  {
    id: 'estetica-dental',
    index: '04.',
    slug: 'estetica_dental',
    title: 'Estética Dental',
    subtitle: 'Harmonia com naturalidade',
    description:
      'Clareamento supervisionado e detalhes estéticos pensados para iluminar seu sorriso de maneira natural, respeitando a identidade do seu rosto.',
    highlights: ['Clareamento seguro', 'Facetas e restaurações estéticas'],
    featured: false,
    linkedSymptomId: 'estetica',
    buttonId: 'btn-esp-estetica',
    dataTrack: 'cta_especialidade_estetica',
  },
  {
    id: 'implantodontia',
    index: '05.',
    slug: 'implantodontia',
    title: 'Implantodontia',
    subtitle: 'Segurança ao mastigar',
    description:
      'Reposição segura de um ou mais dentes perdidos, planejada junto à prótese para que você recupere o prazer de comer e conversar com tranquilidade.',
    highlights: ['Implantes unitários e múltiplos', 'Planejamento integrado'],
    featured: false,
    linkedSymptomId: 'protese',
    buttonId: 'btn-esp-implantodontia',
    dataTrack: 'cta_especialidade_implantodontia',
  },
  {
    id: 'urgencia-odontologica',
    index: '06.',
    slug: 'urgencia_odontologica',
    title: 'Urgência Odontológica',
    subtitle: 'Acolhimento imediato',
    description:
      'Quando a dor aparece de repente ou um dente/prótese quebra, você não precisa esperar dias sofrendo. Priorizamos seu encaixe para trazer alívio seguro o quanto antes.',
    highlights: ['Alívio rápido da dor', 'Reparos emergenciais'],
    featured: false,
    linkedSymptomId: 'dor_sensibilidade',
    buttonId: 'btn-esp-urgencia',
    dataTrack: 'cta_especialidade_urgencia',
  },
];

export const CREDIBILITY_PILLARS: CredibilityPillar[] = [
  {
    id: 'atendimento-personalizado',
    index: '01.',
    title: 'Escuta genuína, sem pressa e sem julgamentos',
    description:
      'Não importa há quanto tempo você não vai ao dentista. Aqui você é ouvido com respeito, acolhido com empatia e atendido no seu próprio ritmo.',
  },
  {
    id: 'estrutura-moderna',
    index: '02.',
    title: 'Ambiente calmo, limpo e preparado para o seu conforto',
    description:
      'Cuidamos de cada detalhe do consultório — da biossegurança rigorosa ao clima tranquilo — para que a sua consulta seja leve do início ao fim.',
  },
  {
    id: 'clareza-tratamento',
    index: '03.',
    title: 'Explicações simples e transparência em cada etapa',
    description:
      'Sem termos difíceis nem surpresas. Você entende exatamente o que precisa ser feito, conhece as opções disponíveis e decide com total tranquilidade.',
  },
  {
    id: 'facilidade-contato',
    index: '04.',
    title: 'Atendimento próximo já no primeiro contato',
    description:
      'Com nossa triagem rápida, quando você chama no WhatsApp nossa equipe já sabe como ajudar e encontra o melhor horário para a sua rotina.',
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
