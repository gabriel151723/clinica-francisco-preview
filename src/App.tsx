import { useEffect, useRef, useState } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { SpecialtiesSection } from './components/SpecialtiesSection';
import { FirstVisitSection } from './components/FirstVisitSection';
import { UrgentCareBanner } from './components/UrgentCareBanner';
import { SymptomTriageQuiz } from './components/SymptomTriageQuiz';
import { CredibilitySection } from './components/CredibilitySection';
import { FaqSection } from './components/FaqSection';
import { LocationSection } from './components/LocationSection';
import { Footer } from './components/Footer';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';
import { MobileStickyBar } from './components/MobileStickyBar';
import { CLINIC_CONFIG } from './config/clinic';
import { toggleSymptomSelection } from './utils/triage';
import { initAnalyticsFromConfig } from './utils/tracking';

export default function App() {
  const [triageStep, setTriageStep] = useState<1 | 2 | 3>(1);
  const [patientName, setPatientName] = useState('');
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [patientForId, setPatientForId] = useState('');
  const [preferredShiftId, setPreferredShiftId] = useState('');
  const [urgencyId, setUrgencyId] = useState('');
  const [triageNotes, setTriageNotes] = useState('');
  const [preselectedNote, setPreselectedNote] = useState<string | null>(null);
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);
  const nameInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    initAnalyticsFromConfig();

    // Sincroniza URL canônica, og:url e URL absoluta do card de compartilhamento
    const currentUrl = window.location.origin + window.location.pathname;
    const absoluteOgImage = `${window.location.origin}${CLINIC_CONFIG.images.ogShareCard}`;

    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = currentUrl;

    const ogUrl = document.querySelector<HTMLMetaElement>('meta[property="og:url"]');
    if (ogUrl) ogUrl.content = currentUrl;

    const ogImg = document.querySelector<HTMLMetaElement>('meta[property="og:image"]');
    if (ogImg) ogImg.content = absoluteOgImage;

    const twImg = document.querySelector<HTMLMetaElement>('meta[name="twitter:image"]');
    if (twImg) twImg.content = absoluteOgImage;
  }, []);

  useEffect(() => {
    const onQuotaExceeded = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => {
      window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
    };
  }, []);

  const scrollToTriage = (targetStep: 1 | 2 | 3 = 1) => {
    setTriageStep(targetStep);
    const triageEl = document.getElementById('triagem');
    if (triageEl) {
      triageEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    if (targetStep === 3) {
      window.setTimeout(() => {
        nameInputRef.current?.focus({ preventScroll: true });
      }, 350);
    }
  };

  const handleSelectSpecialty = (symptomId: string, specialtyTitle: string) => {
    setSelectedSymptoms((current) =>
      current.includes(symptomId) ? current : [...current, symptomId]
    );
    if (symptomId === 'dor_sensibilidade') {
      setUrgencyId('urgente');
    }
    if (specialtyTitle === 'Odontopediatria') {
      setPatientForId('filho');
    }
    setPreselectedNote(specialtyTitle);
    scrollToTriage(2);
  };

  const handleUrgentShortcut = () => {
    setSelectedSymptoms((current) =>
      current.includes('dor_sensibilidade')
        ? current
        : ['dor_sensibilidade', ...current]
    );
    setUrgencyId('urgente');
    setPreselectedNote('Urgência odontológica (dor ou incômodo agora)');
    scrollToTriage(3);
  };

  const handleToggleSymptom = (symptomId: string) => {
    setSelectedSymptoms((current) => toggleSymptomSelection(current, symptomId));
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-ink-900">
      {mapsQuotaExceeded && (
        <div
          role="alert"
          className="sticky top-0 z-[60] bg-amber-100 border-b border-amber-300 px-4 py-2.5 text-center text-xs sm:text-sm text-amber-950"
        >
          O mapa interativo atingiu o limite temporário de uso. Para manter o mapa e o
          cálculo de rotas sempre ativos, confira as opções de chave do Google Maps
          Platform:{' '}
          <a
            href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold underline hover:text-amber-900"
          >
            Saiba como resolver limites de cota
          </a>
          .
        </div>
      )}

      <Navbar />

      <main className="flex-1">
        <HeroSection
          onStartTriage={() => scrollToTriage(1)}
          onQuickIntent={handleSelectSpecialty}
        />
        <SpecialtiesSection onSelectSpecialty={handleSelectSpecialty} />
        <FirstVisitSection onStartTriage={() => scrollToTriage(1)} />
        <UrgentCareBanner onUrgentShortcut={handleUrgentShortcut} />
        <SymptomTriageQuiz
          step={triageStep}
          onStepChange={setTriageStep}
          patientName={patientName}
          onPatientNameChange={setPatientName}
          selectedSymptoms={selectedSymptoms}
          onToggleSymptom={handleToggleSymptom}
          patientForId={patientForId}
          onPatientForChange={setPatientForId}
          preferredShiftId={preferredShiftId}
          onPreferredShiftChange={setPreferredShiftId}
          urgencyId={urgencyId}
          onUrgencyChange={setUrgencyId}
          triageNotes={triageNotes}
          onTriageNotesChange={setTriageNotes}
          preselectedNote={preselectedNote}
          nameInputRef={nameInputRef}
        />
        <CredibilitySection />
        <FaqSection />
        <LocationSection />
      </main>

      <Footer />
      <FloatingWhatsApp />
      <MobileStickyBar onStartTriage={() => scrollToTriage(1)} />
    </div>
  );
}
