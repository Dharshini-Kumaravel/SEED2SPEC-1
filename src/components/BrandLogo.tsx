import React from 'react';
import seed2specLogo from '../assets/seed2spec-logo.jpg';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  framed?: boolean;
  className?: string;
}

/**
 * Displays the original SEED2SPEC brand logo asset without distortion or recreation.
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({
  size = 'md',
  framed = false,
  className = '',
}) => {
  const heightClass =
    size === 'sm' ? 'h-8' : size === 'lg' ? 'h-12 sm:h-14' : 'h-10';

  if (framed) {
    return (
      <div
        className={`inline-flex items-center justify-center rounded-xl bg-[#F6F8F9] px-2.5 py-1.5 shadow-xs border border-white/20 ${className}`}
      >
        <img
          src={seed2specLogo}
          alt="SEED2SPEC – From Ideas to Specifications"
          className={`${heightClass} w-auto object-contain select-none`}
        />
      </div>
    );
  }

  return (
    <img
      src={seed2specLogo}
      alt="SEED2SPEC – From Ideas to Specifications"
      className={`${heightClass} w-auto object-contain select-none ${className}`}
    />
  );
};
