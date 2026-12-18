import { useState } from 'react';

interface BrandLogoProps {
  variant?: 'navbar' | 'footer' | 'hero';
  className?: string;
}

export function BrandLogo({ variant = 'navbar', className = '' }: BrandLogoProps) {
  const [hasError, setHasError] = useState(false);

  const sizeClasses =
    variant === 'footer'
      ? 'w-[224px] h-[68px] rounded-xl'
      : variant === 'hero'
        ? 'w-[216px] h-[64px] rounded-xl'
        : 'w-[168px] sm:w-[192px] h-[52px] sm:h-[58px] rounded-lg';

  if (hasError) {
    return (
      <div
        className={`inline-flex items-center gap-2.5 bg-gradient-to-b from-brand-600 to-brand-950 px-3.5 text-white shrink-0 ${sizeClasses} ${className}`}
        aria-label="Dr. Francisco Lemos — Ortolemos Consultório Odontológico"
      >
        <svg
          viewBox="0 0 36 44"
          className="h-7 w-6 shrink-0 text-white"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M11 6C6.5 6 4 10 4 15.5C4 21 6.5 24 7.5 31C8.3 36.5 10 40 12.8 40C15 40 16.5 35.5 18 35.5C19.5 35.5 21 40 23.2 40C26 40 27.7 36.5 28.5 31C29.5 24 32 21 32 15.5C32 10 29.5 6 25 6C21.5 6 20 8.5 18 8.5C16 8.5 14.5 6 11 6Z"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <div className="leading-tight whitespace-nowrap">
          <span className="block text-[11px] font-bold tracking-tight">
            DR. FRANCISCO LEMOS
          </span>
          <span className="block text-[9px] font-medium text-brand-100">
            ORTOLEMOS · ODONTOLOGIA
          </span>
        </div>
      </div>
    );
  }

  const frameClasses =
    variant === 'footer'
      ? 'w-[236px] h-[72px] rounded-xl px-2.5 py-1'
      : variant === 'hero'
        ? 'w-[216px] h-[66px] rounded-xl px-2 py-1'
        : 'w-[172px] sm:w-[206px] h-[48px] sm:h-[58px] rounded-lg px-2 py-1';

  return (
    <div
      className={`relative overflow-hidden bg-[#13297C] shrink-0 flex items-center justify-center ${frameClasses} ${className}`}
    >
      <picture className="h-full w-full flex items-center justify-center">
        <source srcSet="/logo-ortolemos.webp" type="image/webp" />
        <img
          src="/logo-ortolemos.png"
          alt="Logo Dr. Francisco Lemos — Ortolemos Consultório Odontológico"
          width={460}
          height={144}
          loading={variant === 'footer' ? 'lazy' : 'eager'}
          decoding="async"
          fetchPriority={variant === 'navbar' ? 'high' : undefined}
          onError={() => setHasError(true)}
          className="h-full w-full object-contain object-center"
        />
      </picture>
    </div>
  );
}
