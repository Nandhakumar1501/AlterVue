import React from 'react';
import { buildSvgColorMatrixValues } from '@altervue/simulation-engine';

interface SvgCvdFiltersProps {
  intensity?: number; // 0 to 100
}

export const SvgCvdFilters: React.FC<SvgCvdFiltersProps> = ({ intensity = 100 }) => {
  const norm = Math.max(0, Math.min(100, intensity)) / 100;
  return (
    <svg
      width="0"
      height="0"
      style={{ position: 'absolute', width: 0, height: 0, pointerEvents: 'none' }}
      aria-hidden="true"
    >
      <defs>
        <filter id="altervue-cvd-protanopia">
          <feColorMatrix type="matrix" values={buildSvgColorMatrixValues('protanopia', norm)} />
        </filter>
        <filter id="altervue-cvd-deuteranopia">
          <feColorMatrix type="matrix" values={buildSvgColorMatrixValues('deuteranopia', norm)} />
        </filter>
        <filter id="altervue-cvd-tritanopia">
          <feColorMatrix type="matrix" values={buildSvgColorMatrixValues('tritanopia', norm)} />
        </filter>
        <filter id="altervue-cvd-achromatopsia">
          <feColorMatrix type="matrix" values={buildSvgColorMatrixValues('achromatopsia', norm)} />
        </filter>
      </defs>
    </svg>
  );
};
