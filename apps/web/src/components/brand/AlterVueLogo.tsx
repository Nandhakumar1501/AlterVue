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

/**
 * Reusable AlterVue brand logo component preserving the finalized #52 design:
 * Flying black eagle with bright orange circular sun, white head, golden-orange beak,
 * orange eye, extended black wings, and italic AlterVue wordmark with highlighted orange V.
 */
export const EagleEmblem: React.FC<{
  size?: number;
  className?: string;
  animated?: boolean;
}> = ({ size = 40, className = '', animated = false }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 120 120"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`shrink-0 ${animated ? 'animate-pulse' : ''} ${className}`}
    aria-hidden="true"
  >
    {/* Bright Orange Circular Sun */}
    <circle cx="60" cy="60" r="46" fill="#FF6600" />
    {/* Extended Black Wings & Tail */}
    <path
      d="M12 36 C24 46, 38 50, 54 54 C60 55, 67 55, 74 52 C88 47, 100 40, 110 28 C104 44, 94 55, 80 62 C92 60, 102 55, 108 48 C99 61, 86 68, 70 70 C58 72, 48 72, 38 80 L30 92 L28 80 L19 88 L23 76 L13 78 L24 68 C14 60, 8 48, 12 36 Z"
      fill="#101010"
      stroke="#FFFFFF"
      strokeWidth="2.4"
      strokeLinejoin="round"
    />
    {/* White Eagle Head */}
    <path
      d="M56 46 C61 42, 71 42, 77 46 C78 49, 76 53, 72 54 C66 56, 59 55, 55 52 Z"
      fill="#FFFFFF"
      stroke="#101010"
      strokeWidth="1.5"
    />
    {/* Orange & Golden Detailed Beak */}
    <path
      d="M76 46 C82 47, 86 51, 84 56 C81 53, 77 52, 74 52 Z"
      fill="#FFB020"
      stroke="#101010"
      strokeWidth="1.4"
      strokeLinejoin="round"
    />
    {/* Orange Eagle Eye */}
    <circle cx="71.5" cy="47.5" r="1.9" fill="#FF6600" />
    <circle cx="71.5" cy="47.5" r="0.8" fill="#101010" />
  </svg>
);

export const AlterVueLogo: React.FC<AlterVueLogoProps> = ({
  variant = 'navbar',
  className = '',
  darkSurface = false,
  size,
}) => {
  if (variant === 'icon') {
    return <EagleEmblem size={size ?? 36} className={className} />;
  }

  if (variant === 'loading') {
    return (
      <div className={`inline-flex flex-col items-center gap-3 ${className}`}>
        <div className="relative flex items-center justify-center">
          <div className="absolute inset-0 rounded-full bg-[#FF6600]/20 blur-md" />
          <EagleEmblem size={size ?? 72} animated />
        </div>
        <span
          className={`font-heading text-2xl font-extrabold italic tracking-tight ${
            darkSurface ? 'text-white' : 'text-[#101010] dark:text-white'
          }`}
        >
          Alter<span className="text-[#FF6600]">V</span>ue
        </span>
      </div>
    );
  }

  if (variant === 'full' || variant === 'auth') {
    const emblemSize = size ?? (variant === 'auth' ? 88 : 64);
    return (
      <div className={`inline-flex flex-col items-center gap-2 ${className}`}>
        <EagleEmblem size={emblemSize} />
        <span
          className={`font-heading text-3xl font-extrabold italic tracking-tight leading-none ${
            darkSurface ? 'text-white' : 'text-[#101010] dark:text-white'
          }`}
        >
          Alter<span className="text-[#FF6600]">V</span>ue
        </span>
      </div>
    );
  }

  if (variant === 'report') {
    return (
      <div className={`inline-flex items-center gap-3 ${className}`}>
        <EagleEmblem size={size ?? 44} />
        <div className="flex flex-col">
          <span className="font-heading text-2xl font-extrabold italic tracking-tight text-[#101010] leading-none">
            Alter<span className="text-[#FF6600]">V</span>ue
          </span>
          <span className="text-[11px] font-medium tracking-wide text-[#525252]">
            One Website. Different Perspectives.
          </span>
        </div>
      </div>
    );
  }

  // Default: navbar
  return (
    <div className={`inline-flex items-center gap-2.5 ${className}`}>
      <EagleEmblem size={size ?? 36} />
      <span
        className={`font-heading text-xl font-extrabold italic tracking-tight leading-none ${
          darkSurface ? 'text-white' : 'text-[#101010] dark:text-white'
        }`}
      >
        Alter<span className="text-[#FF6600]">V</span>ue
      </span>
    </div>
  );
};
