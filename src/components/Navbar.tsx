import { useEffect, useState } from 'react';
import { Menu, MessageCircle, X } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { buildDirectWhatsAppUrl } from '../utils/triage';
import { trackEvent } from '../utils/tracking';

interface NavLinkItem {
  href: string;
  label: string;
  id: string;
  dataTrack: string;
}

const NAV_LINKS: NavLinkItem[] = [
  { href: '#inicio', label: 'Início', id: 'nav-link-inicio', dataTrack: 'nav_inicio' },
  {
    href: '#especialidades',
    label: 'Procedimentos',
    id: 'nav-link-especialidades',
    dataTrack: 'nav_especialidades',
  },
  {
    href: '#triagem',
    label: 'Triagem',
    id: 'nav-link-triagem',
    dataTrack: 'nav_triagem',
  },
  {
    href: '#clinica',
    label: 'História',
    id: 'nav-link-clinica',
    dataTrack: 'nav_clinica',
  },
  {
    href: '#localizacao',
    label: 'Localização',
    id: 'nav-link-localizacao',
    dataTrack: 'nav_localizacao',
  },
];

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const whatsappUrl = buildDirectWhatsAppUrl(
    'Olá! Vim pelo site da Clínica Odontológica Francisco Lemos e gostaria de agendar uma consulta.'
  );

  useEffect(() => {
    if (!mobileMenuOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };

    const onResize = () => {
      if (window.innerWidth >= 1024) {
        setMobileMenuOpen(false);
      }
    };

    document.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResize);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
    };
  }, [mobileMenuOpen]);

  return (
    <header className="fixed top-0 inset-x-0 z-50 bg-white sm:bg-white/95 sm:backdrop-blur-sm border-b border-canvas-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 sm:h-[76px] flex items-center justify-between gap-6 lg:gap-8">
        {/* Zona 1: Logo oficial da clínica */}
        <a
          href="#inicio"
          id="link-navbar-logo"
          data-track="nav_logo_inicio"
          onClick={() => {
            setMobileMenuOpen(false);
            trackEvent('nav_logo_inicio');
          }}
          className="inline-flex items-center shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-700 rounded-lg"
          aria-label="Clínica Odontológica Francisco Lemos — Ir para o início"
        >
          <BrandLogo variant="navbar" />
        </a>

        {/* Zona 2: Links de navegação limpa (Desktop) */}
        <nav
          aria-label="Navegação principal"
          className="hidden lg:flex items-center gap-8"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.id}
              href={item.href}
              id={item.id}
              data-track={item.dataTrack}
              onClick={() => trackEvent(item.dataTrack)}
              className="text-sm font-medium text-ink-700 hover:text-brand-800 transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:border-brand-700 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-700"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zona 3: Ação primária de agendamento + menu mobile */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            id="btn-navbar-whatsapp"
            data-track="cta_navbar_whatsapp"
            onClick={() => trackEvent('cta_navbar_whatsapp')}
            className="hidden sm:inline-flex items-center gap-2 bg-wa-600 hover:bg-wa-700 text-white text-sm font-semibold px-4 py-2.5 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-wa-600"
          >
            <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Agendar no WhatsApp</span>
          </a>

          <button
            type="button"
            id="btn-navbar-menu-toggle"
            data-track="toggle_navbar_mobile"
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileMenuOpen ? 'Fechar menu de navegação' : 'Abrir menu de navegação'}
            onClick={() => {
              setMobileMenuOpen((prev) => !prev);
              trackEvent('toggle_navbar_mobile');
            }}
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-canvas-200 text-ink-900 hover:bg-canvas-50 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Menu Mobile */}
      {mobileMenuOpen && (
        <div
          id="mobile-nav-drawer"
          className="lg:hidden bg-white border-t border-canvas-200 px-4 pt-3 pb-5 shadow-md"
        >
          <nav aria-label="Navegação mobile" className="flex flex-col space-y-1">
            {NAV_LINKS.map((item) => (
              <a
                key={`${item.id}-mobile`}
                href={item.href}
                id={`${item.id}-mobile`}
                data-track={`${item.dataTrack}_mobile`}
                onClick={() => {
                  setMobileMenuOpen(false);
                  trackEvent(`${item.dataTrack}_mobile`);
                }}
                className="px-3 py-3 text-base font-medium text-ink-900 hover:bg-canvas-50 hover:text-brand-800 rounded-lg transition-colors"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="mt-4 pt-4 border-t border-canvas-200">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              id="btn-navbar-whatsapp-mobile"
              data-track="cta_navbar_whatsapp_mobile"
              onClick={() => {
                setMobileMenuOpen(false);
                trackEvent('cta_navbar_whatsapp_mobile');
              }}
              className="w-full inline-flex items-center justify-center gap-2 bg-wa-600 hover:bg-wa-700 text-white text-sm font-semibold px-4 py-3 rounded-lg transition-colors"
            >
              <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Agendar no WhatsApp</span>
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
