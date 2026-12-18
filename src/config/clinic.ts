/**
 * Configuração Centralizada da Clínica Odontológica Francisco Lemos (Ortolemos).
 *
 * Atualize aqui os dados reais de contato, endereço, registro CRO-BA, convênios
 * e IDs de rastreamento (Google Tag Manager e Microsoft Clarity) para refletir em todo o site.
 */

export interface PatientStory {
  id: string;
  patientName: string;
  neighborhood: string;
  treatment: string;
  quote: string;
  outcome: string;
}

export interface FaqItem {
  id: string;
  slug: string;
  question: string;
  answer: string;
}

export type ProcedureCategoryId =
  | 'todos'
  | 'ortodontia'
  | 'reabilitacao'
  | 'estetica'
  | 'saude_cirurgia';

export interface ProcedureItem {
  id: string;
  title: string;
  category: Exclude<ProcedureCategoryId, 'todos'>;
  categoryLabel: string;
  shortBenefit: string;
  image?: string;
  imageAlt?: string;
  featuredVisual: boolean;
  indications: string[];
  whatToExpect: string;
  searchKeywords?: string[];
  linkedSymptomId: string;
  buttonId: string;
  dataTrack: string;
}

export const PROCEDURE_CATEGORIES: Array<{
  id: ProcedureCategoryId;
  label: string;
}> = [
  { id: 'todos', label: 'Todos (12)' },
  { id: 'ortodontia', label: 'Ortodontia' },
  { id: 'reabilitacao', label: 'Próteses & Implantes' },
  { id: 'estetica', label: 'Estética' },
  { id: 'saude_cirurgia', label: 'Saúde & Cirurgia' },
];

export const CLINIC_CONFIG = {
  clinicName: 'Clínica Odontológica Francisco Lemos',
  brandShortName: 'Ortolemos',
  heritage: {
    yearsBadge: '+35 anos',
    generationsLabel: '2 gerações',
    summaryLine:
      'Clínica familiar há mais de 35 anos em Salvador, unindo a experiência do Dr. Francisco Lemos à nova geração com o Dr. Lucas Lemos.',
  },
  founder: {
    name: 'Dr. Francisco Lemos',
    role: 'Fundador · Clínica Odontológica Francisco Lemos',
    // Preencha com os registros oficiais quando receber do cliente (ex.: 'CRO-BA 12345')
    cro: '' as string,
    epao: '' as string,
  },
  doctor: {
    name: 'Dr. Lucas Lemos',
    role: 'Cirurgião-Dentista · 2ª Geração Ortolemos',
    cro: '' as string,
    specialtiesSummary: 'Odontologia Completa · Tradição Familiar',
    bioLead:
      'Criado dentro de uma clínica que cuida de gerações em Salvador há mais de 35 anos, o Dr. Lucas Lemos dá continuidade ao legado do pai, Dr. Francisco Lemos, unindo técnica atualizada a um atendimento próximo e sem pressa.',
    bioBody:
      'Aqui você resolve tudo no mesmo lugar — da prevenção ao implante, do aparelho à urgência — sempre com explicações diretas e respeito ao seu tempo.',
    credentials: [
      'Clínica familiar com mais de 35 anos de história',
      'Atendimento completo em todas as áreas da odontologia',
      'Avaliação transparente antes de qualquer procedimento',
      'Acolhimento calmo para quem tem receio de dentista',
    ],
  },
  contact: {
    // WhatsApp oficial informado: +55 71 8662-7822
    whatsappNumber: '557186627822',
    displayPhone: '(71) 8662-7822',
    telHref: 'tel:+557186627822',
    email: 'contato@ortolemos.com.br',
  },
  location: {
    streetLine: 'R. Bahia, 6-A',
    neighborhoodLine: 'Tancredo Neves, Salvador – BA',
    zipLine: 'CEP 41205-000',
    fullQueryAddress: 'R. Bahia, 6-A - Tancredo Neves, Salvador - BA, 41205-000',
    landmark:
      'Na Rua Bahia, em Tancredo Neves — acesso prático de carro, aplicativo ou transporte público.',
    parkingInfo:
      'Fácil embarque e desembarque em frente à clínica, com atendimento pontual com hora marcada.',
    hoursWeekdays: 'Segunda a Sexta: 08h00 às 18h00',
    hoursSaturday: 'Sábado: 08h00 às 12h00',
    hoursNote: 'Hora marcada para você ser atendido sem longas esperas.',
    googleMapsUrl:
      'https://www.google.com/maps/dir/?api=1&destination=R.+Bahia%2C+6-A+-+Tancredo+Neves%2C+Salvador+-+BA%2C+41205-000',
    wazeUrl:
      'https://waze.com/ul?q=R.%20Bahia%2C%206-A%20-%20Tancredo%20Neves%2C%20Salvador%20-%20BA%2C%2041205-000&navigate=yes',
  },
  tracking: {
    // Preencha com os IDs reais quando publicar (ex.: 'GTM-XXXXXXX' e 'xxxxxxxxxx')
    gtmContainerId: '' as string,
    clarityProjectId: '' as string,
  },
  images: {
    // Retrato real do Dr. Lucas Lemos com fundo clínico limpo
    doctorPortrait: '/src/assets/images/dr_lucas_clinic_portrait_1797614257834.jpg',
    clinicRoom: '/src/assets/images/hero_clinic_interior_1797611555662.jpg',
    receptionLounge: '/src/assets/images/clinic_reception_lounge_1797611557331.jpg',
    procOrtodontia: '/src/assets/images/proc_ortodontia_1797613447681.jpg',
    procProtese: '/src/assets/images/proc_protese_1797613461543.jpg',
    procImplantes: '/src/assets/images/proc_implantes_1797613451036.jpg',
    procEstetica: '/src/assets/images/proc_estetica_1797613451324.jpg',
    procUrgenciaCanal: '/src/assets/images/proc_urgencia_canal_1797613452330.jpg',
    procPrevencao: '/src/assets/images/proc_prevencao_1797613453604.jpg',
    procCirurgiaSiso: '/src/assets/images/proc_cirurgia_siso_1797615054132.jpg',
    procPeriodontia: '/src/assets/images/proc_periodontia_1797615055625.jpg',
    procRestauracoes: '/src/assets/images/proc_restauracoes_1797615056944.jpg',
    procBruxismoAtm: '/src/assets/images/proc_bruxismo_atm_1797615057405.jpg',
    procOdontopediatria: '/src/assets/images/proc_odontopediatria_1797615059966.jpg',
    procReabilitacaoOral: '/src/assets/images/proc_reabilitacao_oral_1797615058731.jpg',
    ogShareCard: '/og-ortolemos.jpg',
  },
} as const;

export const PROCEDURES_CATALOG: ProcedureItem[] = [
  {
    id: 'ortodontia',
    title: 'Ortodontia & Alinhadores',
    category: 'ortodontia',
    categoryLabel: 'Ortodontia',
    shortBenefit:
      'Aparelhos metálicos, estéticos, autoligados e alinhadores invisíveis para todas as idades.',
    image: CLINIC_CONFIG.images.procOrtodontia,
    imageAlt:
      'Alinhadores ortodônticos transparentes e modelo de aparelho estético em bandeja clínica',
    featuredVisual: true,
    indications: [
      'Dentes tortos, apinhados ou com espaços',
      'Mordida cruzada, aberta ou desconforto ao mastigar',
      'Manutenção ou retomada de tratamento ortodôntico',
    ],
    whatToExpect:
      'Avaliamos sua mordida com calma e indicamos o aparelho mais confortável para sua rotina, com previsibilidade em cada manutenção.',
    searchKeywords: [
      'aparelho',
      'invisalign',
      'alinhador',
      'dente torto',
      'mordida',
      'manutencao',
      'braquete',
    ],
    linkedSymptomId: 'ortodontia',
    buttonId: 'btn-esp-ortodontia',
    dataTrack: 'cta_especialidade_ortodontia',
  },
  {
    id: 'protese',
    title: 'Prótese Dentária',
    category: 'reabilitacao',
    categoryLabel: 'Próteses & Implantes',
    shortBenefit:
      'Coroas em porcelana, próteses fixas e removíveis feitas sob medida para conforto real.',
    image: CLINIC_CONFIG.images.procProtese,
    imageAlt:
      'Coroas dentárias em porcelana e prótese fixa artesanal com acabamento natural',
    featuredVisual: true,
    indications: [
      'Reposição de um ou mais dentes perdidos',
      'Troca de prótese antiga frouxa ou que machuca',
      'Dentes quebrados ou desgastados que precisam de reforço',
    ],
    whatToExpect:
      'Fazemos provas cuidadosas de cor, encaixe e mordida até você mastigar, falar e sorrir com firmeza e naturalidade.',
    searchKeywords: [
      'dentadura',
      'ponte',
      'coroa',
      'porcelana',
      'roete',
      'falta dente',
      'protese fixa',
      'protese movel',
    ],
    linkedSymptomId: 'protese',
    buttonId: 'btn-esp-protese',
    dataTrack: 'cta_especialidade_protese',
  },
  {
    id: 'implantes',
    title: 'Implantes Dentários',
    category: 'reabilitacao',
    categoryLabel: 'Próteses & Implantes',
    shortBenefit:
      'Solução fixa e definitiva para voltar a mastigar qualquer alimento sem insegurança.',
    image: CLINIC_CONFIG.images.procImplantes,
    imageAlt:
      'Implante dentário de titânio com coroa cerâmica natural sobre bandeja clínica',
    featuredVisual: true,
    indications: [
      'Perda unitária ou múltipla de dentes',
      'Substituição definitiva da dentadura por protocolo fixo',
      'Quem busca estabilidade igual à de um dente natural',
    ],
    whatToExpect:
      'Planejamento detalhado da raiz ao dente final, com cirurgia segura, anestesia confortável e acompanhamento pós-operatório próximo.',
    searchKeywords: [
      'pino',
      'protocolo',
      'dente fixo',
      'perdi dente',
      'implantodontia',
      'titanio',
    ],
    linkedSymptomId: 'protese',
    buttonId: 'btn-esp-implantodontia',
    dataTrack: 'cta_especialidade_implantodontia',
  },
  {
    id: 'estetica',
    title: 'Clareamento, Lentes & Facetas',
    category: 'estetica',
    categoryLabel: 'Estética',
    shortBenefit:
      'Clareamento supervisionado e facetas naturais que iluminam o sorriso sem exageros.',
    image: CLINIC_CONFIG.images.procEstetica,
    imageAlt:
      'Sorriso natural saudável com escala de cor odontológica em ambiente iluminado',
    featuredVisual: true,
    indications: [
      'Dentes amarelados ou manchados pelo tempo',
      'Correção de formato, lascas ou pequenos espaços',
      'Harmonização estética com aspecto natural',
    ],
    whatToExpect:
      'Respeitamos a anatomia do seu rosto e a saúde do esmalte para entregar um sorriso bonito e natural — nunca artificial.',
    searchKeywords: [
      'clarear',
      'amarelo',
      'mancha',
      'lente de contato',
      'faceta',
      'sorriso',
      'branco',
    ],
    linkedSymptomId: 'estetica',
    buttonId: 'btn-esp-estetica',
    dataTrack: 'cta_especialidade_estetica',
  },
  {
    id: 'canal-urgencia',
    title: 'Canal (Endodontia) & Urgência',
    category: 'saude_cirurgia',
    categoryLabel: 'Saúde, Canal & Cirurgia',
    shortBenefit:
      'Atendimento ágil para dor de dente aguda, fraturas e tratamento de canal sem sofrimento.',
    image: CLINIC_CONFIG.images.procUrgenciaCanal,
    imageAlt:
      'Consultório odontológico moderno preparado para endodontia e atendimento de urgência',
    featuredVisual: true,
    indications: [
      'Dor forte, latejante ou inchaço',
      'Dente quebrado ou restauração que caiu',
      'Sensibilidade intensa ao quente, frio ou ao morder',
    ],
    whatToExpect:
      'Priorizamos encaixes para urgência e utilizamos técnicas modernas de anestesia para aliviar a dor já no primeiro atendimento.',
    searchKeywords: [
      'dor de dente',
      'latejando',
      'inchaco',
      'quebrou',
      'emergencia',
      'sensibilidade',
      'endodontia',
      'canal',
    ],
    linkedSymptomId: 'dor_sensibilidade',
    buttonId: 'btn-esp-urgencia',
    dataTrack: 'cta_especialidade_urgencia',
  },
  {
    id: 'prevencao-familia',
    title: 'Limpeza, Prevenção & Família',
    category: 'saude_cirurgia',
    categoryLabel: 'Saúde, Canal & Cirurgia',
    shortBenefit:
      'Check-up completo, remoção de tártaro e acompanhamento preventivo para adultos e crianças.',
    image: CLINIC_CONFIG.images.procPrevencao,
    imageAlt:
      'Atendimento familiar acolhedor com avaliação odontológica preventiva em tablet',
    featuredVisual: true,
    indications: [
      'Revisão semestral e limpeza profissional suave',
      'Prevenção de cáries, tártaro e mau hálito',
      'Cuidado odontológico de toda a família no mesmo lugar',
    ],
    whatToExpect:
      'Consulta leve e educativa para manter seus dentes saudáveis o ano todo e evitar tratamentos complexos no futuro.',
    searchKeywords: [
      'tartaro',
      'profilaxia',
      'checkup',
      'revisao',
      'mau halito',
      'clinica geral',
      'limpar',
    ],
    linkedSymptomId: 'limpeza_checkup',
    buttonId: 'btn-esp-clinica-geral',
    dataTrack: 'cta_especialidade_clinica_geral',
  },
  // Demais 6 procedimentos da odontologia completa — todos com fotografia clínica própria
  {
    id: 'cirurgia-siso',
    title: 'Cirurgia Oral & Extração de Siso',
    category: 'saude_cirurgia',
    categoryLabel: 'Saúde, Canal & Cirurgia',
    shortBenefit:
      'Remoção segura de sisos inclusos e pequenas cirurgias com recuperação acompanhada.',
    image: CLINIC_CONFIG.images.procCirurgiaSiso,
    imageAlt:
      'Exame panorâmico digital em tablet e instrumentais cirúrgicos estéreis em consultório moderno',
    featuredVisual: false,
    indications: [
      'Sisos nascendo tortos, inflamando ou empurrando outros dentes',
      'Raízes residuais ou indicações cirúrgicas preventivas',
    ],
    whatToExpect:
      'Procedimento planejado por exame de imagem, anestesia eficaz e orientações claras para um pós-operatório tranquilo.',
    searchKeywords: [
      'dente do juizo',
      'extrair',
      'arrancar dente',
      'siso inflamado',
      'raiz',
      'cirurgia',
    ],
    linkedSymptomId: 'dor_sensibilidade',
    buttonId: 'btn-esp-cirurgia',
    dataTrack: 'cta_especialidade_cirurgia',
  },
  {
    id: 'periodontia',
    title: 'Periodontia (Saúde da Gengiva)',
    category: 'saude_cirurgia',
    categoryLabel: 'Saúde, Canal & Cirurgia',
    shortBenefit:
      'Tratamento de gengiva inflamada, sangramento ao escovar e retração gengival.',
    image: CLINIC_CONFIG.images.procPeriodontia,
    imageAlt:
      'Ultrassom periodontal suave e espelho clínico em bandeja branca sob iluminação natural',
    featuredVisual: false,
    indications: [
      'Sangramento frequente ao escovar ou passar fio dental',
      'Gengiva inchada, retração ou dentes com mobilidade',
    ],
    whatToExpect:
      'Raspagem delicada e plano de controle para proteger a base que sustenta seus dentes.',
    searchKeywords: [
      'gengiva sangrando',
      'gengivite',
      'dente mole',
      'raspagem',
      'retracao',
      'inchada',
    ],
    linkedSymptomId: 'limpeza_checkup',
    buttonId: 'btn-esp-periodontia',
    dataTrack: 'cta_especialidade_periodontia',
  },
  {
    id: 'restauracoes',
    title: 'Restaurações Estéticas em Resina',
    category: 'estetica',
    categoryLabel: 'Estética',
    shortBenefit:
      'Tratamento de cáries e troca de restaurações antigas escuras na cor natural do dente.',
    image: CLINIC_CONFIG.images.procRestauracoes,
    imageAlt:
      'Resinas compostas em tons naturais de esmalte e fotopolimerizador clínico em bandeja de mármore',
    featuredVisual: false,
    indications: [
      'Cáries iniciais ou profundas',
      'Substituição de amálgamas antigos ou resinas manchadas',
    ],
    whatToExpect:
      'Reconstrução fiel da anatomia do dente para mastigar bem e deixar o acabamento imperceptível.',
    searchKeywords: [
      'carie',
      'obturacao',
      'amalgama',
      'dente lascado',
      'resina',
      'buraco no dente',
    ],
    linkedSymptomId: 'estetica',
    buttonId: 'btn-esp-restauracoes',
    dataTrack: 'cta_especialidade_restauracoes',
  },
  {
    id: 'bruxismo-atm',
    title: 'Placa de Bruxismo & ATM',
    category: 'ortodontia',
    categoryLabel: 'Ortodontia',
    shortBenefit:
      'Alívio para quem range os dentes, acorda com dor na mandíbula ou sofre com desgaste.',
    image: CLINIC_CONFIG.images.procBruxismoAtm,
    imageAlt:
      'Placa miorrelaxante transparente sob medida ao lado de modelo dentário sobre bandeja clínica',
    featuredVisual: false,
    indications: [
      'Dor de cabeça ou cansaço facial ao acordar',
      'Estalos na mandíbula e dentes desgastados',
    ],
    whatToExpect:
      'Placa miorrelaxante rígida sob medida e ajuste oclusal para proteger seus dentes e relaxar a musculatura.',
    searchKeywords: [
      'ranger dentes',
      'apertamento',
      'mandibula',
      'estalo',
      'dor de cabeca',
      'placa para dormir',
      'dtm',
    ],
    linkedSymptomId: 'dor_sensibilidade',
    buttonId: 'btn-esp-bruxismo',
    dataTrack: 'cta_especialidade_bruxismo',
  },
  {
    id: 'odontopediatria',
    title: 'Odontopediatria',
    category: 'saude_cirurgia',
    categoryLabel: 'Saúde, Canal & Cirurgia',
    shortBenefit:
      'Cuidado paciente e lúdico para crianças crescerem sem medo de ir ao dentista.',
    image: CLINIC_CONFIG.images.procOdontopediatria,
    imageAlt:
      'Criança sorrindo relaxada na cadeira odontológica durante orientação lúdica de escovação',
    featuredVisual: false,
    indications: [
      'Primeiras consultas preventivas e aplicação de flúor',
      'Acompanhamento da troca dos dentes de leite',
    ],
    whatToExpect:
      'Atendimento leve que respeita o tempo da criança e orienta os pais com simplicidade.',
    searchKeywords: [
      'crianca',
      'infantil',
      'filho',
      'filha',
      'dente de leite',
      'fluor',
      'pediatra',
    ],
    linkedSymptomId: 'limpeza_checkup',
    buttonId: 'btn-esp-odontopediatria',
    dataTrack: 'cta_especialidade_odontopediatria',
  },
  {
    id: 'reabilitacao-oral',
    title: 'Reabilitação Oral Completa',
    category: 'reabilitacao',
    categoryLabel: 'Próteses & Implantes',
    shortBenefit:
      'Planejamento integrado unindo prótese, implante, estética e mordida em um plano único.',
    image: CLINIC_CONFIG.images.procReabilitacaoOral,
    imageAlt:
      'Modelo de reabilitação oral completa e coroas cerâmicas artesanais em bancada clínica',
    featuredVisual: false,
    indications: [
      'Casos que precisam restaurar vários dentes e a altura da mordida',
      'Pacientes que querem resolver tudo com um só acompanhamento',
    ],
    whatToExpect:
      'Etapas organizadas do início ao fim para devolver função mastigatória, conforto e autoestima.',
    searchKeywords: [
      'varios dentes',
      'arcada completa',
      'mastigacao',
      'desgaste',
      'tratamento completo',
    ],
    linkedSymptomId: 'protese',
    buttonId: 'btn-esp-reabilitacao',
    dataTrack: 'cta_especialidade_reabilitacao',
  },
];

export interface FirstVisitStep {
  number: string;
  title: string;
  reassuranceTag: string;
  description: string;
}

export const FIRST_VISIT_STEPS: FirstVisitStep[] = [
  {
    number: '01',
    title: 'Conversa calma antes da cadeira',
    reassuranceTag: 'Sem julgamentos',
    description:
      'Primeiro ouvimos sua história, seus incômodos e até seus receios — não importa há quanto tempo você não vai ao dentista.',
  },
  {
    number: '02',
    title: 'Avaliação clara, sem dor nem sustos',
    reassuranceTag: 'Sem procedimento surpresa',
    description:
      'Examinamos com tranquilidade e mostramos exatamente o que encontramos em linguagem simples, sem termos complicados.',
  },
  {
    number: '03',
    title: 'Plano transparente no seu ritmo',
    reassuranceTag: 'Você decide cada passo',
    description:
      'Você sai sabendo o caminho completo, prioridades e condições — e só começa quando se sentir seguro e confortável.',
  },
];

export const PATIENT_STORIES: PatientStory[] = [
  {
    id: 'relato-fernanda',
    patientName: 'Fernanda Ribeiro',
    neighborhood: 'Tancredo Neves',
    treatment: 'Ortodontia',
    quote:
      'Adiei colocar aparelho por anos com medo de doer. Fui recebida com tanta calma que perdi todo o receio já na primeira consulta.',
    outcome: 'Sorriso alinhado sem sustos',
  },
  {
    id: 'relato-antonio',
    patientName: 'Antônio Carlos Menezes',
    neighborhood: 'Cabula',
    treatment: 'Prótese Fixa',
    quote:
      'Minha família trata na Ortolemos há anos. Ajustaram minha prótese nos mínimos detalhes — voltei a comer com segurança.',
    outcome: 'Mastigação firme e natural',
  },
  {
    id: 'relato-camila',
    patientName: 'Camila Nogueira',
    neighborhood: 'Narandiba',
    treatment: 'Urgência e Prevenção',
    quote:
      'Cheguei com dor forte e trauma de dentista. Resolveram rápido, sem julgamento, e hoje faço minha revisão sem medo.',
    outcome: 'Dor aliviada no mesmo dia',
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-primeira-avaliacao',
    slug: 'primeira_avaliacao',
    question: 'Na primeira consulta já precisa fazer procedimento?',
    answer:
      'Não. Primeiro conversamos, examinamos com calma e mostramos exatamente o que precisa ser feito. Você só inicia quando se sentir seguro e de acordo com o plano.',
  },
  {
    id: 'faq-sensibilidade-dor',
    slug: 'sensibilidade_dor',
    question: 'Tenho medo de dentista ou de sentir dor. Como vocês atendem?',
    answer:
      'Sem pressa e avisando cada passo. Usamos técnicas suaves de anestesia e respeitamos pausas sempre que você precisar — muitos pacientes chegam travados e saem aliviados.',
  },
  {
    id: 'faq-urgencia',
    slug: 'urgencia_agendamento',
    question: 'Estou com dor de dente hoje. Consigo encaixe rápido?',
    answer:
      'Sim. Chame no WhatsApp (71) 8662-7822 ou marque "Urgente" na triagem acima que nossa recepção prioriza o horário mais próximo para aliviar seu incômodo.',
  },
  {
    id: 'faq-tudo-no-mesmo-lugar',
    slug: 'odontologia_completa',
    question: 'Vocês fazem todos os procedimentos na própria clínica?',
    answer:
      'Sim. Realizamos odontologia completa — de limpeza, canal e siso até ortodontia, implantes, próteses e estética — evitando que você precise rodar vários consultórios.',
  },
  {
    id: 'faq-pagamento-convenios',
    slug: 'convenios_pagamento',
    question: 'Como funcionam valores, parcelamento e atendimento?',
    answer:
      'Apresentamos tudo com total transparência na avaliação, com opções facilitadas de pagamento. Se quiser confirmar alguma condição específica antes de vir, basta mandar um oi no nosso WhatsApp.',
  },
];

export function formatFullAddressForCopy(): string {
  const { streetLine, neighborhoodLine, zipLine } = CLINIC_CONFIG.location;
  return `${CLINIC_CONFIG.clinicName} (${CLINIC_CONFIG.brandShortName}) — ${streetLine}, ${neighborhoodLine}, ${zipLine}`;
}
