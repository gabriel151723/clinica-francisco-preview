import { Clock, MapPin, MessageCircle, Phone } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { CLINIC_CONFIG } from '../config/clinic';
import { buildDirectWhatsAppUrl } from '../utils/triage';
import { trackEvent } from '../utils/tracking';

export function Footer() {
  const whatsappUrl = buildDirectWhatsAppUrl(
    'Olá! Vim pelo rodapé do site da Clínica Odontológica Francisco Lemos e gostaria de informações sobre consultas.'
  );

  return (
    <footer className="bg-brand-950 text-white border-t border-brand-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          {/* Coluna 1: Marca e Responsável Técnico CRO */}
          <div className="lg:col-span-4">
            <a
              href="#inicio"
              id="link-footer-logo"
              data-track="footer_logo_inicio"
              onClick={() => trackEvent('footer_logo_inicio')}
              className="inline-block rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
              aria-label="Voltar ao início — Clínica Odontológica Francisco Lemos"
            >
              <BrandLogo variant="footer" className="border border-white/15" />
            </a>
            <p className="mt-4 text-sm text-brand-100/85 leading-relaxed max-w-xs">
              Clínica familiar há mais de 35 anos em Salvador, oferecendo odontologia
              completa com acolhimento e confiança.
            </p>
            <div className="mt-5 pt-4 border-t border-white/10 text-xs text-brand-100/80 space-y-1">
              <p className="font-semibold text-white">
                {CLINIC_CONFIG.founder.name} &amp; {CLINIC_CONFIG.doctor.name}
              </p>
              {CLINIC_CONFIG.founder.cro || CLINIC_CONFIG.founder.epao ? (
                <p className="tabular-nums">
                  {[CLINIC_CONFIG.founder.cro, CLINIC_CONFIG.founder.epao]
                    .filter(Boolean)
                    .join(' · ')}
                </p>
              ) : (
                <p>Tradição familiar em Salvador há mais de 35 anos</p>
              )}
            </div>
          </div>

          {/* Coluna 2: Localização */}
          <div className="lg:col-span-3">
            <h3 className="text-sm font-semibold text-white tracking-wide">
              Endereço
            </h3>
            <div className="mt-4 flex items-start gap-2.5 text-sm text-brand-100/85 leading-relaxed">
              <MapPin className="w-4 h-4 text-brand-200 mt-0.5 shrink-0" aria-hidden="true" />
              <address className="not-italic space-y-0.5">
                <span className="block">{CLINIC_CONFIG.location.streetLine}</span>
                <span className="block">{CLINIC_CONFIG.location.neighborhoodLine}</span>
                <span className="block">{CLINIC_CONFIG.location.zipLine}</span>
              </address>
            </div>
          </div>

          {/* Coluna 3: Horário de Funcionamento */}
          <div className="lg:col-span-2">
            <h3 className="text-sm font-semibold text-white tracking-wide">
              Horário
            </h3>
            <div className="mt-4 flex items-start gap-2.5 text-sm text-brand-100/85 leading-relaxed">
              <Clock className="w-4 h-4 text-brand-200 mt-0.5 shrink-0" aria-hidden="true" />
              <div className="space-y-1 tabular-nums">
                <p>Seg a Sex: 08h às 18h</p>
                <p>Sábado: 08h às 12h</p>
                <p className="text-xs text-brand-200/80 pt-1">
                  Atendimento com hora marcada
                </p>
              </div>
            </div>
          </div>

          {/* Coluna 4: Contato Direto WhatsApp */}
          <div className="lg:col-span-3">
            <h3 className="text-sm font-semibold text-white tracking-wide">
              Agendamento
            </h3>
            <div className="mt-4 space-y-3">
              <a
                href={CLINIC_CONFIG.contact.telHref}
                id="footer-link-telefone"
                data-track="cta_footer_telefone"
                onClick={() => trackEvent('cta_footer_telefone')}
                className="inline-flex items-center gap-2 text-sm text-brand-100/90 hover:text-white transition-colors tabular-nums"
              >
                <Phone className="w-4 h-4 text-brand-200 shrink-0" aria-hidden="true" />
                <span>{CLINIC_CONFIG.contact.displayPhone}</span>
              </a>
              <div>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  id="btn-footer-whatsapp"
                  data-track="cta_footer_whatsapp"
                  onClick={() => trackEvent('cta_footer_whatsapp')}
                  className="inline-flex items-center justify-center gap-2 bg-wa-600 hover:bg-wa-700 text-white text-sm font-semibold px-4 py-2.5 rounded-lg transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Agendar pelo WhatsApp</span>
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Barra Inferior Discreta (com respiro para barra mobile fixa e botão flutuante desktop) */}
        <div className="mt-12 pt-6 pb-20 md:pb-2 md:pr-36 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-brand-100/70">
          <p>
            © {new Date().getFullYear()} {CLINIC_CONFIG.clinicName} —{' '}
            {CLINIC_CONFIG.brandShortName}. Todos os direitos reservados.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-5">
            <a
              href="#inicio"
              id="footer-link-inicio"
              data-track="footer_nav_inicio"
              className="hover:text-white transition-colors"
            >
              Início
            </a>
            <a
              href="#especialidades"
              id="footer-link-especialidades"
              data-track="footer_nav_especialidades"
              className="hover:text-white transition-colors"
            >
              Especialidades
            </a>
            <a
              href="#triagem"
              id="footer-link-triagem"
              data-track="footer_nav_triagem"
              className="hover:text-white transition-colors"
            >
              Triagem Rápida
            </a>
            <a
              href="#clinica"
              id="footer-link-clinica"
              data-track="footer_nav_clinica"
              className="hover:text-white transition-colors"
            >
              A Clínica
            </a>
            <a
              href="#duvidas"
              id="footer-link-duvidas"
              data-track="footer_nav_duvidas"
              className="hover:text-white transition-colors"
            >
              Dúvidas
            </a>
            <a
              href="#localizacao"
              id="footer-link-localizacao"
              data-track="footer_nav_localizacao"
              className="hover:text-white transition-colors"
            >
              Localização
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
