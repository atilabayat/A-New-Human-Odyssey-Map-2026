export type MarkerCategory = 'site' | 'encounter' | 'climate';

export type RegionFocusId =
  | 'global'
  | 'africa_levant'
  | 'eurasia'
  | 'sahul_sunda'
  | 'americas';

export interface AcademicCitation {
  authors: string;
  year: number;
  title: string;
  journal: string;
  referenceNote: string;
}

export interface AtlasPoint {
  id: string;
  accessionCode: string;
  title: string;
  guidepost: string;
  modernPlace: string;
  subtitle: string;
  category: MarkerCategory;
  coordinates: [number, number]; // [longitude, latitude]
  dateRangeKa: [number, number]; // [oldestKa, youngestKa]
  peakKa: number;
  ageDisplay: string;
  misStage: string;
  datingMethod: string;
  region: string;
  siteType: string;
  plainTakeaway: string;
  summary: string;
  academicAnalysis: string;
  assemblages: string[];
  genomicsNote: string;
  paleoclimateContext: string;
  citation: AcademicCitation;
  labelOffset?: [number, number];
}

export interface MigrationCorridor {
  id: string;
  label: string;
  sublabel: string;
  startKa: number; // appears at this time (older)
  endKa: number; // fully established by this time (younger)
  routeType: 'terrestrial' | 'coastal' | 'maritime';
  waypoints: [number, number][];
  summary: string;
}

export interface EpochChapter {
  id: string;
  number: string;
  title: string;
  rangeKa: [number, number];
  defaultKa: number;
  misLabel: string;
  headline: string;
  plainSummary: string;
  synopsis: string;
  keyDrivers: string[];
  focalRegion: RegionFocusId;
}

export interface ClimateState {
  ka: number;
  seaLevelM: number;
  tempAnomalyC: number;
  co2Ppm: number;
  iceVolumePct: number;
  mis: string;
  climateRegime: string;
}

export interface LayerVisibility {
  sites: boolean;
  encounters: boolean;
  climate: boolean;
  corridors: boolean;
  paleoShelves: boolean;
  iceSheets: boolean;
  modernBorders: boolean;
  graticule: boolean;
  guideposts: boolean;
}
