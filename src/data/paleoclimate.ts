import { ClimateState } from '../types/atlas';

interface ClimateControlPoint {
  ka: number;
  seaLevelM: number;
  tempAnomalyC: number;
  co2Ppm: number;
  iceVolumePct: number;
  mis: string;
  climateRegime: string;
}

/**
 * Synthesized Quaternary paleoclimate proxy profile (300 ka -> 0 ka)
 * Grounded in Spratt & Lisiecki (2016) sea-level stack, Lisiecki & Raymo (2005) LR04,
 * and EPICA Dome C atmospheric CO2 / temperature records.
 */
export const CLIMATE_CURVE_POINTS: ClimateControlPoint[] = [
  { ka: 300, seaLevelM: -48, tempAnomalyC: -1.8, co2Ppm: 235, iceVolumePct: 38, mis: 'MIS 9 / 8', climateRegime: 'Early Penultimate Transition' },
  { ka: 280, seaLevelM: -75, tempAnomalyC: -3.2, co2Ppm: 205, iceVolumePct: 58, mis: 'MIS 8', climateRegime: 'Glacial Stadial' },
  { ka: 255, seaLevelM: -82, tempAnomalyC: -3.5, co2Ppm: 198, iceVolumePct: 62, mis: 'MIS 8', climateRegime: 'Late MIS 8 Glacial' },
  { ka: 240, seaLevelM: -18, tempAnomalyC: -0.6, co2Ppm: 252, iceVolumePct: 16, mis: 'MIS 7e', climateRegime: 'MIS 7 Interglacial' },
  { ka: 225, seaLevelM: -42, tempAnomalyC: -1.6, co2Ppm: 228, iceVolumePct: 34, mis: 'MIS 7d', climateRegime: 'Interglacial Stadial' },
  { ka: 210, seaLevelM: -14, tempAnomalyC: -0.4, co2Ppm: 258, iceVolumePct: 14, mis: 'MIS 7c–a', climateRegime: 'Warm Interglacial Complex' },
  { ka: 190, seaLevelM: -68, tempAnomalyC: -2.9, co2Ppm: 208, iceVolumePct: 52, mis: 'MIS 6', climateRegime: 'Onset of MIS 6 Glaciation' },
  { ka: 160, seaLevelM: -98, tempAnomalyC: -4.1, co2Ppm: 194, iceVolumePct: 76, mis: 'MIS 6', climateRegime: 'Deep Glacial & African Megadroughts' },
  { ka: 140, seaLevelM: -120, tempAnomalyC: -4.6, co2Ppm: 189, iceVolumePct: 92, mis: 'MIS 6 Peak', climateRegime: 'Penultimate Glacial Maximum' },
  { ka: 128, seaLevelM: 4, tempAnomalyC: 1.4, co2Ppm: 282, iceVolumePct: 4, mis: 'MIS 5e', climateRegime: 'Eemian Interglacial & Green Sahara' },
  { ka: 118, seaLevelM: 2, tempAnomalyC: 1.0, co2Ppm: 274, iceVolumePct: 6, mis: 'MIS 5e', climateRegime: 'Late Last Interglacial' },
  { ka: 108, seaLevelM: -46, tempAnomalyC: -2.0, co2Ppm: 232, iceVolumePct: 36, mis: 'MIS 5d', climateRegime: 'Early Glacial Cooling' },
  { ka: 96, seaLevelM: -24, tempAnomalyC: -0.8, co2Ppm: 248, iceVolumePct: 22, mis: 'MIS 5c', climateRegime: 'Brørup Humid Interstadial' },
  { ka: 88, seaLevelM: -48, tempAnomalyC: -2.1, co2Ppm: 226, iceVolumePct: 38, mis: 'MIS 5b', climateRegime: 'Stadial Contraction' },
  { ka: 80, seaLevelM: -28, tempAnomalyC: -1.1, co2Ppm: 242, iceVolumePct: 24, mis: 'MIS 5a', climateRegime: 'Odderade Humid Window' },
  { ka: 74, seaLevelM: -56, tempAnomalyC: -2.8, co2Ppm: 215, iceVolumePct: 48, mis: 'MIS 5a / 4', climateRegime: 'Toba Eruption & MIS 4 Transition' },
  { ka: 65, seaLevelM: -82, tempAnomalyC: -3.6, co2Ppm: 198, iceVolumePct: 66, mis: 'MIS 4', climateRegime: 'MIS 4 Glacial Lowstand (Sahul Crossing)' },
  { ka: 55, seaLevelM: -64, tempAnomalyC: -2.7, co2Ppm: 212, iceVolumePct: 50, mis: 'MIS 3', climateRegime: 'Early MIS 3 Interstadial Oscillations' },
  { ka: 45, seaLevelM: -68, tempAnomalyC: -2.9, co2Ppm: 209, iceVolumePct: 54, mis: 'MIS 3', climateRegime: 'Dansgaard–Oeschger Mild Interstadials' },
  { ka: 35, seaLevelM: -78, tempAnomalyC: -3.3, co2Ppm: 204, iceVolumePct: 62, mis: 'MIS 3', climateRegime: 'Late MIS 3 Boreal Cooling' },
  { ka: 26, seaLevelM: -108, tempAnomalyC: -4.2, co2Ppm: 192, iceVolumePct: 85, mis: 'MIS 2', climateRegime: 'Expansion Toward Glacial Maximum' },
  { ka: 21, seaLevelM: -122, tempAnomalyC: -4.7, co2Ppm: 188, iceVolumePct: 100, mis: 'MIS 2 (LGM)', climateRegime: 'Last Glacial Maximum (Max Land Bridges)' },
  { ka: 16, seaLevelM: -102, tempAnomalyC: -3.6, co2Ppm: 202, iceVolumePct: 78, mis: 'MIS 2', climateRegime: 'Heinrich Stadial 1 / Early Deglaciation' },
  { ka: 14, seaLevelM: -74, tempAnomalyC: -1.7, co2Ppm: 238, iceVolumePct: 52, mis: 'Bølling–Allerød', climateRegime: 'Meltwater Pulse 1A Warming' },
  { ka: 12.2, seaLevelM: -62, tempAnomalyC: -2.9, co2Ppm: 224, iceVolumePct: 48, mis: 'Younger Dryas', climateRegime: 'Abrupt North Atlantic Cold Reversal' },
  { ka: 9, seaLevelM: -26, tempAnomalyC: -0.2, co2Ppm: 265, iceVolumePct: 16, mis: 'MIS 1 (Holocene)', climateRegime: 'Early Holocene African Humid Period' },
  { ka: 6, seaLevelM: -2, tempAnomalyC: 0.4, co2Ppm: 268, iceVolumePct: 6, mis: 'MIS 1 (Holocene)', climateRegime: 'Mid-Holocene Climatic Optimum' },
  { ka: 0, seaLevelM: 0, tempAnomalyC: 0.0, co2Ppm: 280, iceVolumePct: 5, mis: 'MIS 1 (Present)', climateRegime: 'Modern Interglacial Baseline' },
];

export function interpolateClimateState(ka: number): ClimateState {
  const clamped = Math.max(0, Math.min(300, ka));
  // Points are sorted descending by ka (300 -> 0)
  for (let i = 0; i < CLIMATE_CURVE_POINTS.length - 1; i++) {
    const older = CLIMATE_CURVE_POINTS[i];
    const younger = CLIMATE_CURVE_POINTS[i + 1];
    if (clamped <= older.ka && clamped >= younger.ka) {
      const span = older.ka - younger.ka || 1;
      const t = (older.ka - clamped) / span; // 0 at older, 1 at younger
      const closest = t < 0.5 ? older : younger;
      return {
        ka: clamped,
        seaLevelM: Math.round(older.seaLevelM + (younger.seaLevelM - older.seaLevelM) * t),
        tempAnomalyC: Number((older.tempAnomalyC + (younger.tempAnomalyC - older.tempAnomalyC) * t).toFixed(1)),
        co2Ppm: Math.round(older.co2Ppm + (younger.co2Ppm - older.co2Ppm) * t),
        iceVolumePct: Math.round(older.iceVolumePct + (younger.iceVolumePct - older.iceVolumePct) * t),
        mis: closest.mis,
        climateRegime: closest.climateRegime,
      };
    }
  }
  const last = CLIMATE_CURVE_POINTS[CLIMATE_CURVE_POINTS.length - 1];
  return { ...last, ka: clamped };
}
