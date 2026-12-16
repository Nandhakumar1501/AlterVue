import React from 'react';

export type LogoVariant =
  | 'full'
  | 'navbar'
  | 'icon'
  | 'loading'
  | 'auth'
  | 'report';

interface AlterVueLogoProps {
  variant?: LogoVariant;
  className?: string;
  darkSurface?: boolean;
  size?: number;
}

const EMBLEM_SRC = '/brand/altervue-emblem.png';
const WORDMARK_SRC = '/brand/altervue-wordmark.png';
const WORDMARK_DARK_SRC = '/brand/altervue-wordmark-dark.png';

/**
 * Reusable AlterVue brand logo component using the exact cropped eagle emblem
 * and separate AlterVue wordmark image (with dark-mode variant) from the user's logo.
 */
export const EagleEmblem: React.FC<{
  size?: number;
  className?: string;
  animated?: boolean;
  darkSurface?: boolean;
}> = ({ size = 40, className = '', animated = false }) => (
  <img
    src={EMBLEM_SRC}
    alt=""
    aria-hidden="true"
    style={{ height: size, width: 'auto' }}
    className={`shrink-0 object-contain drop-shadow-[0_0_6px_rgba(255,255,255,0.65)] drop-shadow-[0_0_12px_rgba(255,102,0,0.45)] ${
      animated ? 'animate-pulse' : ''
    } ${className}`}
  />
);

const WordmarkImage: React.FC<{
  height: number;
  darkSurface?: boolean;
  className?: string;
}> = ({ height, darkSurface = false, className = '' }) => {
  if (darkSurface) {
    return (
      <img
        src={WORDMARK_DARK_SRC}
        alt="AlterVue"
        style={{ height, width: 'auto' }}
        className={`shrink-0 object-contain ${className}`}
      />
    );
  }

  return (
    <>
      <img
        src={WORDMARK_SRC}
        alt="AlterVue"
        style={{ height, width: 'auto' }}
        className={`shrink-0 object-contain dark:hidden ${className}`}
      />
      <img
        src={WORDMARK_DARK_SRC}
        alt="AlterVue"
        style={{ height, width: 'auto' }}
        className={`hidden shrink-0 object-contain dark:block ${className}`}
      />
    </>
  );
};

export const AlterVueLogo: React.FC<AlterVueLogoProps> = ({
  variant = 'navbar',
  className = '',
  darkSurface = false,
  size,
}) => {
  if (variant === 'icon') {
    return <EagleEmblem size={size ?? 36} className={className} darkSurface={darkSurface} />;
  }

  if (variant === 'loading') {
    const emblemSize = size ?? 76;
    return (
      <div className={`inline-flex flex-col items-center gap-3 ${className}`}>
        <div className="relative flex items-center justify-center">
          <div className="absolute inset-0 rounded-full bg-[#FF6600]/20 blur-md" />
          <EagleEmblem size={emblemSize} animated darkSurface={darkSurface} />
        </div>
        <WordmarkImage height={Math.round(emblemSize * 0.34)} darkSurface={darkSurface} />
      </div>
    );
  }

  if (variant === 'full' || variant === 'auth') {
    const emblemSize = size ?? (variant === 'auth' ? 88 : 68);
    const wordmarkHeight = Math.round(emblemSize * 0.34);
    return (
      <div className={`inline-flex flex-col items-center gap-2 ${className}`}>
        <EagleEmblem size={emblemSize} darkSurface={darkSurface} />
        <WordmarkImage height={wordmarkHeight} darkSurface={darkSurface} />
      </div>
    );
  }

  if (variant === 'report') {
    const emblemSize = size ?? 44;
    return (
      <div className={`inline-flex items-center gap-3 ${className}`}>
        <EagleEmblem size={emblemSize} darkSurface={darkSurface} />
        <div className="flex flex-col gap-0.5">
          <WordmarkImage
            height={Math.round(emblemSize * 0.48)}
            darkSurface={darkSurface}
            className="self-start"
          />
          <span className="text-[11px] font-medium tracking-wide text-[var(--av-text-secondary)]">
            One Website. Different Perspectives.
          </span>
        </div>
      </div>
    );
  }

  // Default: navbar
  const navEmblemSize = size ?? 38;
  return (
    <div className={`inline-flex items-center gap-2.5 ${className}`}>
      <EagleEmblem size={navEmblemSize} darkSurface={darkSurface} />
      <WordmarkImage height={Math.round(navEmblemSize * 0.56)} darkSurface={darkSurface} />
    </div>
  );
};
