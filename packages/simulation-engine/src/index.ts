import type { SimulationMode } from '@altervue/shared';

export interface SimulationMetadata {
  mode: SimulationMode;
  label: string;
  shortDescription: string;
  algorithm: string;
  limitations: string;
  supportsIntensity: boolean;
}

export const SIMULATION_DISCLAIMER =
  'These simulations are educational approximations. Individual visual experiences vary.';

export const SIMULATION_METADATA: Record<SimulationMode, SimulationMetadata> = {
  original: {
    mode: 'original',
    label: 'Original View',
    shortDescription: 'Unmodified captured view of the website.',
    algorithm: 'Identity pass-through (no transformation).',
    limitations: 'Represents baseline rendered output only.',
    supportsIntensity: false,
  },
  protanopia: {
    mode: 'protanopia',
    label: 'Protanopia (Red-Blind)',
    shortDescription: 'Reduced sensitivity to long-wavelength (red) light.',
    algorithm:
      'Machado et al. (2009) / Viénot sRGB 3x3 colour-vision deficiency transformation matrix.',
    limitations:
      'Linear sRGB matrix approximation; does not account for individual cone photopigment variations or display calibration.',
    supportsIntensity: true,
  },
  deuteranopia: {
    mode: 'deuteranopia',
    label: 'Deuteranopia (Green-Blind)',
    shortDescription: 'Reduced sensitivity to medium-wavelength (green) light.',
    algorithm:
      'Machado et al. (2009) / Viénot sRGB 3x3 colour-vision deficiency transformation matrix.',
    limitations:
      'Linear sRGB matrix approximation; actual perception varies between anomalous trichromacy and dichromacy.',
    supportsIntensity: true,
  },
  tritanopia: {
    mode: 'tritanopia',
    label: 'Tritanopia (Blue-Yellow)',
    shortDescription: 'Reduced sensitivity to short-wavelength (blue) light.',
    algorithm:
      'Brettel / Machado sRGB 3x3 tritanopia approximation matrix.',
    limitations:
      'Approximates blue-yellow confusion axes in sRGB; real-world tritanopia varies with ambient lighting.',
    supportsIntensity: true,
  },
  achromatopsia: {
    mode: 'achromatopsia',
    label: 'Achromatopsia Approximation',
    shortDescription: 'Grayscale representation with no colour differentiation.',
    algorithm:
      'ITU-R BT.709 relative luminance weights (0.2126 R + 0.7152 G + 0.0722 B).',
    limitations:
      'Does not simulate photophobia or reduced visual acuity often associated with rod monochromacy.',
    supportsIntensity: true,
  },
  reduced_acuity: {
    mode: 'reduced_acuity',
    label: 'Reduced Visual Acuity',
    shortDescription: 'Adjustable Gaussian blur simulating refractive or acuity loss.',
    algorithm: 'CSS Gaussian blur filter (0px to 8px).',
    limitations:
      'Uniform blur approximates mild-to-moderate acuity loss; does not replicate astigmatism or keratoconus.',
    supportsIntensity: true,
  },
  reduced_contrast: {
    mode: 'reduced_contrast',
    label: 'Reduced Contrast Sensitivity',
    shortDescription: 'Simulates difficulty distinguishing low-contrast foreground and background.',
    algorithm: 'CSS contrast reduction filter (100% down to 25%).',
    limitations:
      'Uniform contrast compression; does not model spatial frequency sensitivity curves.',
    supportsIntensity: true,
  },
  peripheral_restriction: {
    mode: 'peripheral_restriction',
    label: 'Peripheral Vision Restriction',
    shortDescription: 'Adjustable central visible field simulating tunnel vision.',
    algorithm: 'Radial vignette mask restricting peripheral field around cursor/centre.',
    limitations:
      'Static/cursor-centered circular mask; real visual field loss is often irregular.',
    supportsIntensity: true,
  },
  central_obstruction: {
    mode: 'central_obstruction',
    label: 'Central Vision Obstruction',
    shortDescription: 'Configurable central scotoma following simulated viewing position.',
    algorithm: 'Radial central opacity/blur mask positioned at simulated gaze coordinates.',
    limitations:
      'Approximates central scotoma; real macular conditions involve dynamic fixation shifts.',
    supportsIntensity: true,
  },
  glare_sensitivity: {
    mode: 'glare_sensitivity',
    label: 'Glare & Light Sensitivity',
    shortDescription: 'Safe, non-flashing brightness and washed-out glare simulation.',
    algorithm: 'Static CSS brightness/contrast washout (strictly non-flashing for safety).',
    limitations:
      'Approximates veiling glare on bright surfaces without causing discomfort or flashing.',
    supportsIntensity: true,
  },
  magnification: {
    mode: 'magnification',
    label: 'Text & Layout Magnification',
    shortDescription: 'Zoom levels from 100% to 400% to inspect reflow and clipping.',
    algorithm: 'CSS transform / viewport scaling at 100%, 125%, 150%, 200%, 300%, 400%.',
    limitations:
      'Visual zoom on screenshot; interactive reflow testing is available on the NovaCart demo.',
    supportsIntensity: false,
  },
  color_inversion: {
    mode: 'color_inversion',
    label: 'Colour Inversion',
    shortDescription: 'Inverted polarity view used by many low-vision users.',
    algorithm: 'CSS invert(100%) hue-rotate(180deg) smart inversion approximation.',
    limitations:
      'OS-level inversion implementations differ across Windows, macOS, iOS, and Android.',
    supportsIntensity: false,
  },
};

// 3x3 colour transformation matrices (row-major) for 100% severity
const CVD_MATRICES: Record<
  'protanopia' | 'deuteranopia' | 'tritanopia' | 'achromatopsia',
  number[]
> = {
  protanopia: [
    0.152286, 1.052583, -0.204868,
    0.114503, 0.786281, 0.099216,
    -0.003882, -0.048116, 1.051998,
  ],
  deuteranopia: [
    0.367322, 0.860646, -0.227968,
    0.280085, 0.672501, 0.047413,
    -0.011820, 0.042940, 0.968881,
  ],
  tritanopia: [
    1.255528, -0.076749, -0.178779,
    -0.078411, 0.930809, 0.147602,
    0.004733, 0.691367, 0.303900,
  ],
  achromatopsia: [
    0.2126, 0.7152, 0.0722,
    0.2126, 0.7152, 0.0722,
    0.2126, 0.7152, 0.0722,
  ],
};

const IDENTITY_3X3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];

/**
 * Interpolates between Identity and target 3x3 CVD matrix for intensity in [0, 1].
 * Returns a 20-element SVG feColorMatrix string.
 */
export function buildSvgColorMatrixValues(
  mode: 'protanopia' | 'deuteranopia' | 'tritanopia' | 'achromatopsia',
  intensity = 1
): string {
  const clamped = Math.max(0, Math.min(1, intensity));
  const target = CVD_MATRICES[mode];
  const m = target.map((val, idx) => IDENTITY_3X3[idx] * (1 - clamped) + val * clamped);
  return [
    m[0].toFixed(4), m[1].toFixed(4), m[2].toFixed(4), '0', '0',
    m[3].toFixed(4), m[4].toFixed(4), m[5].toFixed(4), '0', '0',
    m[6].toFixed(4), m[7].toFixed(4), m[8].toFixed(4), '0', '0',
    '0', '0', '0', '1', '0',
  ].join(' ');
}

export interface SimulationStyleOptions {
  mode: SimulationMode;
  intensity?: number; // 0 to 100
  blurPx?: number;
  contrastPercent?: number;
  glareIntensity?: number; // 0 to 100
  invertColors?: boolean;
}

export function getSimulationCssFilter(options: SimulationStyleOptions): string {
  const intensity = Math.max(0, Math.min(100, options.intensity ?? 100)) / 100;
  switch (options.mode) {
    case 'protanopia':
    case 'deuteranopia':
    case 'tritanopia':
    case 'achromatopsia':
      return `url(#altervue-cvd-${options.mode})`;
    case 'reduced_acuity': {
      const blur = options.blurPx ?? Number((intensity * 4.5).toFixed(2));
      return `blur(${blur}px)`;
    }
    case 'reduced_contrast': {
      const contrast = options.contrastPercent ?? Math.round(100 - intensity * 65);
      return `contrast(${contrast}%)`;
    }
    case 'glare_sensitivity': {
      const glare = options.glareIntensity ?? Math.round(intensity * 100);
      const brightness = 100 + Math.round(glare * 0.45);
      const contrast = 100 - Math.round(glare * 0.25);
      return `brightness(${brightness}%) contrast(${contrast}%)`;
    }
    case 'color_inversion':
      return 'invert(100%) hue-rotate(180deg)';
    default:
      return options.invertColors ? 'invert(100%) hue-rotate(180deg)' : 'none';
  }
}
