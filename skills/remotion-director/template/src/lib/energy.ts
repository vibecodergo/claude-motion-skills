/**
 * energy.ts — presets de energía de edición.
 * cutsPerSecond: ritmo de cortes; flashEveryNBeats: flash cada N beats (0 = nunca);
 * shakeIntensityPx: amplitud de CameraShake; punchInScale: escala del PunchIn; grainOpacity.
 */
export type EnergyName = 'Calma' | 'Media' | 'Alta' | 'Katana';

export type Energy = {
  cutsPerSecond: number;
  flashEveryNBeats: number;
  shakeIntensityPx: number;
  punchInScale: number;
  grainOpacity: number;
};

export const ENERGY: Record<EnergyName, Energy> = {
  Calma: {cutsPerSecond: 0.4, flashEveryNBeats: 0, shakeIntensityPx: 0, punchInScale: 1.02, grainOpacity: 0.06},
  Media: {cutsPerSecond: 1, flashEveryNBeats: 8, shakeIntensityPx: 4, punchInScale: 1.05, grainOpacity: 0.1},
  Alta: {cutsPerSecond: 2, flashEveryNBeats: 4, shakeIntensityPx: 10, punchInScale: 1.09, grainOpacity: 0.16},
  Katana: {cutsPerSecond: 3.5, flashEveryNBeats: 2, shakeIntensityPx: 18, punchInScale: 1.14, grainOpacity: 0.22},
};
