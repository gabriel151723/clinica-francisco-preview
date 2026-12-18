import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CLINIC_WHATSAPP_NUMBER,
  buildDirectWhatsAppUrl,
  buildTriageMessage,
  buildWhatsAppUrl,
  toggleSymptomSelection,
  validateTriageForm,
} from './triage.ts';
import {
  CLINIC_CONFIG,
  FIRST_VISIT_STEPS,
  PROCEDURES_CATALOG,
  formatFullAddressForCopy,
} from '../config/clinic.ts';
import {
  buildExternalGoogleMapsDirectionsUrl,
  formatDistancePtBr,
  formatDurationPtBr,
} from './routeFormatting.ts';
import { getSalvadorClinicStatus } from './clinicHours.ts';
import { filterProcedures, normalizeSearchText } from './procedureSearch.ts';

test('toggleSymptomSelection adds and removes symptom ids immutably', () => {
  const afterAdd = toggleSymptomSelection([], 'ortodontia');
  assert.deepEqual(afterAdd, ['ortodontia']);

  const afterSecond = toggleSymptomSelection(afterAdd, 'protese');
  assert.deepEqual(afterSecond, ['ortodontia', 'protese']);

  const afterRemove = toggleSymptomSelection(afterSecond, 'ortodontia');
  assert.deepEqual(afterRemove, ['protese']);
});

test('validateTriageForm rejects empty name and empty symptoms', () => {
  const result = validateTriageForm('   ', []);
  assert.equal(result.valid, false);
  assert.ok(result.nameError);
  assert.ok(result.symptomsError);
});

test('validateTriageForm passes when name and at least one known symptom are provided', () => {
  const result = validateTriageForm('Mariana Costa', ['ortodontia']);
  assert.equal(result.valid, true);
  assert.equal(result.nameError, null);
  assert.equal(result.symptomsError, null);
});

test('buildTriageMessage formats Portuguese message cleanly with selected symptoms in canonical order', () => {
  const msg = buildTriageMessage('  Carlos   Eduardo ', ['protese', 'ortodontia']);
  assert.equal(
    msg,
    'Olá! Meu nome é Carlos Eduardo. Vim pelo site da Clínica Francisco Lemos e gostaria de agendar uma consulta. Motivo do contato: Interesse em aparelho (Ortodontia), Prótese dentária ou reposição de dente.'
  );
});

test('buildTriageMessage includes patientFor, preferred shift, urgency, and notes when provided', () => {
  const msg = buildTriageMessage('Ana Paula Silva', ['dor_sensibilidade'], {
    patientForId: 'filho',
    preferredShiftId: 'manha',
    urgencyId: 'urgente',
    notes: '  Ele tem 8 anos e está com sensibilidade no molar  ',
  });
  assert.equal(
    msg,
    'Olá! Meu nome é Ana Paula Silva. Vim pelo site da Clínica Francisco Lemos e gostaria de agendar uma consulta. Motivo do contato: Dor de dente ou sensibilidade. Atendimento para: Para meu filho(a). Turno preferido: Manhã (08h às 12h). Urgência: Urgente — Dor ou incômodo agora. Observação: Ele tem 8 anos e está com sensibilidade no molar.'
  );
});

test('buildWhatsAppUrl encodes text safely for clinic WhatsApp number +55 71 8662-7822', () => {
  const msg = 'Olá! Teste & agendamento.';
  const url = buildWhatsAppUrl(msg);
  assert.equal(CLINIC_WHATSAPP_NUMBER, '557186627822');
  assert.equal(
    url,
    `https://wa.me/557186627822?text=${encodeURIComponent(msg)}`
  );
});

test('direct WhatsApp URL uses centralized real phone and encodes default greeting', () => {
  const url = buildDirectWhatsAppUrl();
  assert.ok(url.startsWith('https://wa.me/557186627822?text='));
  assert.ok(decodeURIComponent(url).includes('Clínica Odontológica Francisco Lemos'));
});

test('clinic config holds real WhatsApp, Dr. Lucas Lemos cleaned portrait, no 00000 CRO placeholder, and 12 procedures', () => {
  assert.equal(CLINIC_CONFIG.contact.whatsappNumber, '557186627822');
  assert.equal(CLINIC_CONFIG.contact.displayPhone, '(71) 8662-7822');
  assert.equal(CLINIC_CONFIG.doctor.name, 'Dr. Lucas Lemos');
  assert.equal(CLINIC_CONFIG.founder.name, 'Dr. Francisco Lemos');
  assert.equal(CLINIC_CONFIG.founder.cro, '');
  assert.equal(CLINIC_CONFIG.doctor.cro, '');
  assert.ok(CLINIC_CONFIG.images.doctorPortrait.includes('dr_lucas_clinic_portrait'));
  assert.equal(
    CLINIC_CONFIG.location.fullQueryAddress,
    'R. Bahia, 6-A - Tancredo Neves, Salvador - BA, 41205-000'
  );
  assert.equal(PROCEDURES_CATALOG.length, 12);
  assert.equal(
    PROCEDURES_CATALOG.filter((p) => Boolean(p.image) && Boolean(p.imageAlt)).length,
    12
  );
  assert.equal(FIRST_VISIT_STEPS.length, 3);
  assert.equal(CLINIC_CONFIG.images.ogShareCard, '/og-ortolemos.jpg');
  const copyAddress = formatFullAddressForCopy();
  assert.ok(copyAddress.includes('R. Bahia, 6-A'));
  assert.ok(copyAddress.includes('Tancredo Neves'));
  assert.ok(copyAddress.includes('41205-000'));
});

test('procedureSearch matches Brazilian Portuguese queries without accents and via symptom synonyms', () => {
  assert.equal(normalizeSearchText('  Prótese & Extração  '), 'protese & extracao');

  const sisoResults = filterProcedures(PROCEDURES_CATALOG, 'todos', 'dente do juízo');
  assert.equal(sisoResults.length, 1);
  assert.equal(sisoResults[0].id, 'cirurgia-siso');

  const childResults = filterProcedures(PROCEDURES_CATALOG, 'todos', 'crianca');
  assert.ok(childResults.some((p) => p.id === 'odontopediatria'));

  const gumResults = filterProcedures(PROCEDURES_CATALOG, 'todos', 'gengiva sangrando');
  assert.equal(gumResults.length, 1);
  assert.equal(gumResults[0].id, 'periodontia');

  const emptyResults = filterProcedures(PROCEDURES_CATALOG, 'todos', 'termoinexistente123');
  assert.equal(emptyResults.length, 0);
});

test('getSalvadorClinicStatus evaluates Salvador (UTC-3) schedule accurately', () => {
  // Wednesday 10:30 Salvador (13:30 UTC) -> Open until 18h
  const wedOpen = getSalvadorClinicStatus(new Date('2026-06-17T13:30:00Z'));
  assert.equal(wedOpen.isOpen, true);
  assert.equal(wedOpen.statusLabel, 'Aberto agora');
  assert.ok(wedOpen.summaryText.includes('18h'));

  // Friday 19:00 Salvador (22:00 UTC) -> Closed, opens Saturday 08h
  const friClosed = getSalvadorClinicStatus(new Date('2026-06-19T22:00:00Z'));
  assert.equal(friClosed.isOpen, false);
  assert.equal(friClosed.detailLabel, 'Abre sábado às 08h');

  // Saturday 09:15 Salvador (12:15 UTC) -> Open until 12h
  const satOpen = getSalvadorClinicStatus(new Date('2026-06-20T12:15:00Z'));
  assert.equal(satOpen.isOpen, true);
  assert.ok(satOpen.summaryText.includes('12h'));

  // Sunday 11:00 Salvador (14:00 UTC) -> Closed, opens Monday 08h
  const sunClosed = getSalvadorClinicStatus(new Date('2026-06-21T14:00:00Z'));
  assert.equal(sunClosed.isOpen, false);
  assert.equal(sunClosed.detailLabel, 'Abre segunda às 08h');
});

test('routeFormatting formats Brazilian Portuguese distance, duration, and external directions URLs', () => {
  assert.equal(formatDistancePtBr(850), '850 m');
  assert.equal(formatDistancePtBr(4320), '4,3 km');
  assert.equal(formatDurationPtBr(14 * 60000), '14 min');
  assert.equal(formatDurationPtBr(75 * 60000), '1 h 15 min');

  const url = buildExternalGoogleMapsDirectionsUrl(
    CLINIC_CONFIG.location.fullQueryAddress,
    'Shopping da Bahia, Salvador',
    'DRIVING'
  );
  assert.ok(url.startsWith('https://www.google.com/maps/dir/?'));
  assert.ok(url.includes('destination=R.+Bahia'));
  assert.ok(url.includes('travelmode=driving'));
});
