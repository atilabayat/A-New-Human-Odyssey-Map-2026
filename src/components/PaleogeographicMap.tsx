import React, { useMemo, useRef, useState, useCallback, useEffect } from 'react';
import { geoNaturalEarth1, geoPath, geoGraticule10, geoArea, geoInterpolate } from 'd3-geo';
import { feature } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import type { Feature, FeatureCollection, Polygon, LineString } from 'geojson';
import land50m from 'world-atlas/land-50m.json';
import countries110m from 'world-atlas/countries-110m.json';
import { ZoomIn, ZoomOut, RotateCcw, Eye, EyeOff } from 'lucide-react';
import {
  AtlasPoint,
  ClimateState,
  EpochChapter,
  LayerVisibility,
  MigrationCorridor,
  RegionFocusId,
} from '../types/atlas';
import { PALEO_SHELVES, QUATERNARY_ICE_SHEETS } from '../data/paleogeography';

interface PaleogeographicMapProps {
  currentKa: number;
  climateState: ClimateState;
  currentEpoch: EpochChapter;
  points: AtlasPoint[];
  corridors: MigrationCorridor[];
  selectedPoint: AtlasPoint | null;
  onSelectPoint: (point: AtlasPoint) => void;
  layers: LayerVisibility;
  regionFocus: RegionFocusId;
  onRegionFocusChange: (region: RegionFocusId) => void;
  showAllEpochs: boolean;
  onToggleShowAllEpochs: () => void;
}

const SVG_WIDTH = 1400;
const SVG_HEIGHT = 720;

const REGION_TRANSFORMS: Record<RegionFocusId, { scale: number; tx: number; ty: number; label: string }> = {
  global: { scale: 1, tx: 0, ty: 0, label: 'Global' },
  africa_levant: { scale: 2.05, tx: 610, ty: -45, label: 'Africa & Levant' },
  eurasia: { scale: 1.85, tx: 340, ty: 185, label: 'Eurasia' },
  sahul_sunda: { scale: 2.2, tx: 165, ty: -140, label: 'Sahul & Sunda' },
  americas: { scale: 1.7, tx: -340, ty: 40, label: 'Beringia & Americas' },
};

const GEOGRAPHIC_GUIDEPOSTS: Array<{
  id: string;
  label: string;
  coordinates: [number, number];
  kind: 'region' | 'ocean';
}> = [
  { id: 'geo_africa', label: 'AFRICA', coordinates: [20, 4], kind: 'region' },
  { id: 'geo_europe', label: 'EUROPE', coordinates: [14, 50], kind: 'region' },
  { id: 'geo_middle_east', label: 'MIDDLE EAST', coordinates: [45, 29], kind: 'region' },
  { id: 'geo_india', label: 'INDIA', coordinates: [79, 21], kind: 'region' },
  { id: 'geo_siberia', label: 'SIBERIA', coordinates: [102, 62], kind: 'region' },
  { id: 'geo_east_asia', label: 'EAST ASIA', coordinates: [112, 34], kind: 'region' },
  { id: 'geo_australia', label: 'AUSTRALIA', coordinates: [134, -25], kind: 'region' },
  { id: 'geo_north_america', label: 'NORTH AMERICA', coordinates: [-102, 46], kind: 'region' },
  { id: 'geo_south_america', label: 'SOUTH AMERICA', coordinates: [-60, -14], kind: 'region' },
  { id: 'geo_indian_ocean', label: 'INDIAN OCEAN', coordinates: [78, -20], kind: 'ocean' },
  { id: 'geo_pacific_ocean', label: 'PACIFIC OCEAN', coordinates: [-158, 6], kind: 'ocean' },
  { id: 'geo_atlantic_ocean', label: 'ATLANTIC OCEAN', coordinates: [-10, -16], kind: 'ocean' },
];

const SAHARA_HUMID_POLYGON: Feature<Polygon> = {
  type: 'Feature',
  properties: {},
  geometry: {
    type: 'Polygon',
    coordinates: [[
      [-16.0, 29.5],
      [34.0, 30.5],
      [53.0, 25.0],
      [48.0, 14.0],
      [34.0, 11.0],
      [-15.0, 13.0],
      [-16.0, 29.5],
    ]],
  },
};

function ensureClockwiseFeature<T>(
  feat: Feature<Polygon, T>
): Feature<Polygon, T> {
  if (geoArea(feat.geometry) > 2 * Math.PI) {
    return {
      ...feat,
      geometry: {
        ...feat.geometry,
        coordinates: feat.geometry.coordinates.map((ring) => [...ring].reverse()),
      },
    };
  }
  return feat;
}

function densifyWaypoints(waypoints: [number, number][]): [number, number][] {
  if (waypoints.length < 2) return waypoints;
  const result: [number, number][] = [];
  for (let i = 0; i < waypoints.length - 1; i++) {
    const interp = geoInterpolate(waypoints[i], waypoints[i + 1]);
    const steps = 14;
    for (let s = 0; s < steps; s++) {
      result.push(interp(s / steps));
    }
  }
  result.push(waypoints[waypoints.length - 1]);
  return result;
}

export const PaleogeographicMap: React.FC<PaleogeographicMapProps> = ({
  currentKa,
  climateState,
  currentEpoch,
  points,
  corridors,
  selectedPoint,
  onSelectPoint,
  layers,
  regionFocus,
  onRegionFocusChange,
  showAllEpochs,
  onToggleShowAllEpochs,
}) => {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [hoveredCorridor, setHoveredCorridor] = useState<MigrationCorridor | null>(null);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Sync camera smoothly when region focus presets change
  useEffect(() => {
    const preset = REGION_TRANSFORMS[regionFocus];
    setZoom(preset.scale);
    setPan({ x: preset.tx, y: preset.ty });
  }, [regionFocus]);

  const projection = useMemo(() => {
    return geoNaturalEarth1()
      .rotate([-152, 0, 0])
      .fitExtent(
        [
          [20, 18],
          [SVG_WIDTH - 20, SVG_HEIGHT - 18],
        ],
        { type: 'Sphere' }
      );
  }, []);

  const pathGenerator = useMemo(() => geoPath(projection), [projection]);

  const { spherePath, graticulePath, landPath, countriesPath, saharaPath } = useMemo(() => {
    const landTopo = land50m as unknown as Topology<{ land: GeometryCollection }>;
    const landGeo = feature(landTopo, landTopo.objects.land);

    const countriesTopo = countries110m as unknown as Topology<{ countries: GeometryCollection }>;
    const countriesGeo = feature(countriesTopo, countriesTopo.objects.countries);

    const saharaFeature = ensureClockwiseFeature(SAHARA_HUMID_POLYGON);

    return {
      spherePath: pathGenerator({ type: 'Sphere' }) || '',
      graticulePath: pathGenerator(geoGraticule10()) || '',
      landPath: pathGenerator(landGeo) || '',
      countriesPath: pathGenerator(countriesGeo as FeatureCollection) || '',
      saharaPath: pathGenerator(saharaFeature) || '',
    };
  }, [pathGenerator]);

  const shelfPaths = useMemo(() => {
    return PALEO_SHELVES.features.map((rawFeat) => {
      const feat = ensureClockwiseFeature(rawFeat);
      const centroid = pathGenerator.centroid(feat);
      return {
        id: feat.properties.id,
        name: feat.properties.name,
        thresholdM: feat.properties.emergenceThresholdM,
        d: pathGenerator(feat) || '',
        centroid,
      };
    });
  }, [pathGenerator]);

  const iceSheetPaths = useMemo(() => {
    return QUATERNARY_ICE_SHEETS.features.map((rawFeat) => {
      const feat = ensureClockwiseFeature(rawFeat);
      const centroid = pathGenerator.centroid(feat);
      return {
        id: feat.properties.id,
        name: feat.properties.name,
        minIcePct: feat.properties.minIceVolumePct,
        d: pathGenerator(feat) || '',
        centroid,
      };
    });
  }, [pathGenerator]);

  const corridorPaths = useMemo(() => {
    return corridors.map((corridor) => {
      const dense = densifyWaypoints(corridor.waypoints);
      const lineString: LineString = {
        type: 'LineString',
        coordinates: dense,
      };
      const d = pathGenerator(lineString) || '';
      const lastPt = projection(corridor.waypoints[corridor.waypoints.length - 1]);
      const prevPt = projection(
        dense[Math.max(0, dense.length - 3)]
      );
      let angleDeg = 0;
      if (lastPt && prevPt) {
        angleDeg = (Math.atan2(lastPt[1] - prevPt[1], lastPt[0] - prevPt[0]) * 180) / Math.PI;
      }
      return {
        corridor,
        d,
        endPoint: lastPt,
        angleDeg,
      };
    });
  }, [corridors, pathGenerator, projection]);

  // Sahara/Arabia humid intensity during MIS 5 (130-75 ka) and Early Holocene (10.5-5.5 ka)
  const greenSaharaOpacity = useMemo(() => {
    if (currentKa >= 75 && currentKa <= 130) {
      if (currentKa >= 115 && currentKa <= 129) return 0.28;
      if (currentKa >= 92 && currentKa <= 104) return 0.22;
      if (currentKa >= 76 && currentKa <= 84) return 0.2;
      return 0.08;
    }
    if (currentKa >= 5.5 && currentKa <= 10.5) return 0.24;
    return 0;
  }, [currentKa]);

  const clampPan = useCallback((x: number, y: number, targetZoom: number) => {
    const maxPanX = (SVG_WIDTH * (targetZoom - 1)) / 2 + 180;
    const maxPanY = (SVG_HEIGHT * (targetZoom - 1)) / 2 + 120;
    return {
      x: Math.max(-maxPanX, Math.min(maxPanX, x)),
      y: Math.max(-maxPanY, Math.min(maxPanY, y)),
    };
  }, []);

  const handleZoomStep = (delta: number) => {
    setZoom((prev) => {
      const next = Math.max(1, Math.min(4.2, Number((prev + delta).toFixed(2))));
      setPan((p) => clampPan(p.x, p.y, next));
      return next;
    });
  };

  const handleResetView = () => {
    onRegionFocusChange('global');
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if ((e.target as Element).closest('[data-map-marker="true"]')) return;
    setIsDragging(true);
    dragStartRef.current = { x: e.clientX, y: e.clientY, panX: pan.x, panY: pan.y };
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!isDragging || !dragStartRef.current || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const scaleRatio = SVG_WIDTH / rect.width;
    const dx = (e.clientX - dragStartRef.current.x) * scaleRatio;
    const dy = (e.clientY - dragStartRef.current.y) * scaleRatio;
    setPan(clampPan(dragStartRef.current.panX + dx, dragStartRef.current.panY + dy, zoom));
  };

  const handlePointerUp = () => {
    setIsDragging(false);
    dragStartRef.current = null;
  };

  const handleWheel = (e: React.WheelEvent<SVGSVGElement>) => {
    if (!e.ctrlKey && Math.abs(e.deltaY) < 4) return;
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.25 : -0.25;
    handleZoomStep(delta);
  };

  // Compute transform centered on SVG center
  const mapTransform = `translate(${SVG_WIDTH / 2 + pan.x}, ${SVG_HEIGHT / 2 + pan.y}) scale(${zoom}) translate(${-SVG_WIDTH / 2}, ${-SVG_HEIGHT / 2})`;

  const visiblePoints = useMemo(() => {
    return points
      .filter((p) => {
        if (p.category === 'site' && !layers.sites) return false;
        if (p.category === 'encounter' && !layers.encounters) return false;
        if (p.category === 'climate' && !layers.climate) return false;
        if (!showAllEpochs && currentKa > p.dateRangeKa[0] + 10) return false;
        return true;
      })
      .map((p) => {
        const projected = projection(p.coordinates);
        const isActiveInWindow =
          currentKa <= p.dateRangeKa[0] + 8 && currentKa >= p.dateRangeKa[1] - 5;
        const isSelected = selectedPoint?.id === p.id;
        const isHovered = hoveredId === p.id;
        return {
          point: p,
          xy: projected,
          isActiveInWindow,
          isSelected,
          isHovered,
        };
      })
      .filter((item): item is typeof item & { xy: [number, number] } => Boolean(item.xy));
  }, [points, layers, showAllEpochs, currentKa, projection, selectedPoint, hoveredId]);

  const invScale = 1 / Math.pow(zoom, 0.72);

  return (
    <div
      ref={containerRef}
      className="relative w-full overflow-hidden rounded-sm border border-[#1C1917]/15 bg-[#0C1F2C] select-none"
      style={{ aspectRatio: '1400 / 720' }}
    >
      {/* Top-Left Region Focus Strip */}
      <div className="absolute top-3 left-3 z-20 flex flex-wrap items-center gap-1 rounded-sm border border-[#F7F4EE]/15 bg-[#122634]/90 p-1 backdrop-blur-sm">
        {(Object.keys(REGION_TRANSFORMS) as RegionFocusId[]).map((regId) => {
          const active = regionFocus === regId;
          return (
            <button
              key={regId}
              type="button"
              onClick={() => onRegionFocusChange(regId)}
              className={`px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 rounded-xs ${
                active
                  ? 'bg-[#F7F4EE] text-[#1C1917]'
                  : 'text-[#E7E2D8]/85 hover:text-white hover:bg-white/10'
              }`}
            >
              {REGION_TRANSFORMS[regId].label}
            </button>
          );
        })}
      </div>

      {/* Top-Right Zoom & Temporal Scope Controls */}
      <div className="absolute top-3 right-3 z-20 flex items-center gap-2">
        <button
          type="button"
          onClick={onToggleShowAllEpochs}
          className={`flex items-center gap-1.5 rounded-sm border px-2.5 py-1.5 text-xs font-medium backdrop-blur-sm transition-colors whitespace-nowrap shrink-0 ${
            showAllEpochs
              ? 'border-[#D97706]/70 bg-[#D97706]/90 text-white'
              : 'border-[#F7F4EE]/15 bg-[#122634]/90 text-[#F7F4EE]/90 hover:bg-[#1C384B]'
          }`}
          title="Toggle between chronological reveal and all-time catalog markers"
        >
          {showAllEpochs ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
          <span>{showAllEpochs ? 'All Eras Visible' : 'Chronological Reveal'}</span>
        </button>

        <div className="flex items-center rounded-sm border border-[#F7F4EE]/15 bg-[#122634]/90 backdrop-blur-sm">
          <button
            type="button"
            onClick={() => handleZoomStep(0.45)}
            aria-label="Zoom in"
            className="p-1.5 text-[#F7F4EE]/90 hover:bg-white/10 hover:text-white transition-colors"
          >
            <ZoomIn className="h-4 w-4" />
          </button>
          <span className="px-2 font-mono text-[11px] tabular-nums text-[#E7E2D8]/80 border-x border-[#F7F4EE]/10">
            {zoom.toFixed(1)}×
          </span>
          <button
            type="button"
            onClick={() => handleZoomStep(-0.45)}
            aria-label="Zoom out"
            className="p-1.5 text-[#F7F4EE]/90 hover:bg-white/10 hover:text-white transition-colors"
          >
            <ZoomOut className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleResetView}
            aria-label="Reset map view"
            className="p-1.5 text-[#F7F4EE]/90 hover:bg-white/10 hover:text-white border-l border-[#F7F4EE]/10 transition-colors"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Interactive Cartographic SVG */}
      <svg
        viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
        className={`h-full w-full ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        onWheel={handleWheel}
        role="img"
        aria-label="Interactive paleogeographic world map of human migration and climate history"
      >
        <defs>
          <radialGradient id="oceanBathymetry" cx="50%" cy="46%" r="65%">
            <stop offset="0%" stopColor="#16384D" />
            <stop offset="65%" stopColor="#0E2737" />
            <stop offset="100%" stopColor="#091A26" />
          </radialGradient>

          <pattern
            id="iceHatch"
            width="8"
            height="8"
            patternTransform="rotate(35)"
            patternUnits="userSpaceOnUse"
          >
            <line x1="0" y1="0" x2="0" y2="8" stroke="#9DB6C8" strokeWidth="1.1" strokeOpacity="0.45" />
          </pattern>

          <clipPath id="sphereClip">
            <path d={spherePath} />
          </clipPath>

          <filter id="markerShadow" x="-40%" y="-40%" width="180%" height="180%">
            <feDropShadow dx="0" dy="1.5" stdDeviation="2" floodColor="#07131C" floodOpacity="0.55" />
          </filter>
        </defs>

        <g
          transform={mapTransform}
          style={{
            transition: isDragging ? 'none' : 'transform 380ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          {/* Ocean Sphere */}
          <path d={spherePath} fill="url(#oceanBathymetry)" stroke="#294D63" strokeWidth={1.2} />

          <g clipPath="url(#sphereClip)">
            {/* Latitude / Longitude Graticule */}
            {layers.graticule && (
              <path
                d={graticulePath}
                fill="none"
                stroke="#7CB0CC"
                strokeOpacity={0.14}
                strokeWidth={0.65 * invScale}
              />
            )}

            {/* Continental Shelves (Submerged Bathymetry & Emergent Paleo-Land) */}
            {layers.paleoShelves &&
              shelfPaths.map((shelf) => {
                const isEmergent = climateState.seaLevelM <= shelf.thresholdM;
                const emergenceRatio = isEmergent
                  ? Math.min(1, 0.45 + (shelf.thresholdM - climateState.seaLevelM) / 55)
                  : 0;
                return (
                  <g key={shelf.id}>
                    {/* Always show subtle underwater continental shelf contour */}
                    <path
                      d={shelf.d}
                      fill="#1B465D"
                      fillOpacity={0.58}
                      stroke="#2D6A88"
                      strokeWidth={0.7 * invScale}
                      strokeOpacity={0.45}
                    />
                    {/* Emergent paleo-land when sea level drops */}
                    {isEmergent && (
                      <path
                        d={shelf.d}
                        fill="#C4B495"
                        fillOpacity={emergenceRatio * 0.88}
                        stroke="#9D8B6A"
                        strokeWidth={0.9 * invScale}
                        strokeDasharray={emergenceRatio < 0.7 ? '3 2' : undefined}
                      />
                    )}
                  </g>
                );
              })}

            {/* Modern Landmasses (Natural Earth 50m) */}
            <path
              d={landPath}
              fill="#DDD5C5"
              stroke="#A59B87"
              strokeWidth={0.65 * invScale}
            />

            {/* Green Sahara / Arabian Humid Savanna Overlay */}
            {greenSaharaOpacity > 0 && (
              <path
                d={saharaPath}
                fill="#5B8C5A"
                fillOpacity={greenSaharaOpacity}
                style={{ transition: 'fill-opacity 350ms ease' }}
              />
            )}

            {/* Optional Subtle Modern Country Reference Borders */}
            {layers.modernBorders && (
              <path
                d={countriesPath}
                fill="none"
                stroke="#57534E"
                strokeOpacity={0.22}
                strokeWidth={0.5 * invScale}
              />
            )}

            {/* Subtle Continent & Ocean Guidepost Labels for Junior Readers */}
            {layers.guideposts &&
              GEOGRAPHIC_GUIDEPOSTS.map((geo) => {
                const xy = projection(geo.coordinates);
                if (!xy) return null;
                return (
                  <text
                    key={geo.id}
                    x={xy[0]}
                    y={xy[1]}
                    textAnchor="middle"
                    fill={geo.kind === 'ocean' ? '#7CB0CC' : '#3F3424'}
                    fillOpacity={geo.kind === 'ocean' ? 0.34 : 0.42}
                    fontSize={(geo.kind === 'ocean' ? 9 : 10) * invScale}
                    fontFamily="Cormorant Garamond, Georgia, serif"
                    fontWeight={600}
                    letterSpacing="0.18em"
                    className="pointer-events-none"
                  >
                    {geo.label}
                  </text>
                );
              })}

            {/* Quaternary Ice Sheets */}
            {layers.iceSheets &&
              iceSheetPaths.map((sheet) => {
                if (climateState.iceVolumePct < sheet.minIcePct) return null;
                const ratio = Math.min(
                  1,
                  (climateState.iceVolumePct - sheet.minIcePct) / Math.max(15, 95 - sheet.minIcePct)
                );
                const iceOpacity = 0.3 + ratio * 0.62;
                const scaleFactor = 0.82 + ratio * 0.22;
                const [cx, cy] = sheet.centroid;
                return (
                  <g
                    key={sheet.id}
                    transform={`translate(${cx}, ${cy}) scale(${scaleFactor}) translate(${-cx}, ${-cy})`}
                    style={{ transition: 'opacity 300ms ease' }}
                  >
                    <path
                      d={sheet.d}
                      fill="#F3F7FA"
                      fillOpacity={iceOpacity}
                      stroke="#92AEBF"
                      strokeWidth={0.9 * invScale}
                    />
                    <path d={sheet.d} fill="url(#iceHatch)" fillOpacity={iceOpacity * 0.75} />
                  </g>
                );
              })}

            {/* Paleo-Shelf & Ice Sheet Cartographic Labels */}
            {layers.paleoShelves &&
              shelfPaths.map((shelf) => {
                const isEmergent = climateState.seaLevelM <= shelf.thresholdM;
                if (!isEmergent || Number.isNaN(shelf.centroid[0])) return null;
                if (
                  shelf.id === 'tasmania_bridge' ||
                  shelf.id === 'adriatic_plain' ||
                  shelf.id === 'beringia_west'
                ) {
                  return null;
                }
                const displayName =
                  shelf.id === 'beringia_east' ? 'BERINGIA' : shelf.name.toUpperCase();
                return (
                  <text
                    key={`${shelf.id}-lbl`}
                    x={shelf.centroid[0]}
                    y={shelf.centroid[1]}
                    textAnchor="middle"
                    fill="#3F3424"
                    fillOpacity={0.78}
                    fontSize={8.5 * invScale}
                    fontFamily="IBM Plex Mono, monospace"
                    letterSpacing="0.12em"
                    className="pointer-events-none"
                  >
                    {displayName}
                  </text>
                );
              })}

            {/* Migration Corridors */}
            {layers.corridors &&
              corridorPaths.map(({ corridor, d, endPoint, angleDeg }) => {
                if (!d) return null;
                const hasBegun = showAllEpochs || currentKa <= corridor.startKa + 2;
                if (!hasBegun) return null;

                const span = Math.max(1, corridor.startKa - corridor.endKa);
                const rawProgress = showAllEpochs
                  ? 1
                  : Math.max(0.08, Math.min(1, (corridor.startKa - currentKa) / span));
                const isAdvancing = !showAllEpochs && currentKa > corridor.endKa && currentKa <= corridor.startKa;
                const isHovered = hoveredCorridor?.id === corridor.id;

                const strokeColor =
                  corridor.routeType === 'maritime'
                    ? '#38BDF8'
                    : corridor.routeType === 'coastal'
                    ? '#D97706'
                    : '#292524';

                const activeGlowColor =
                  corridor.routeType === 'maritime'
                    ? '#BAE6FD'
                    : corridor.routeType === 'coastal'
                    ? '#FCD34D'
                    : '#F59E0B';

                return (
                  <g
                    key={corridor.id}
                    onMouseEnter={() => setHoveredCorridor(corridor)}
                    onMouseLeave={() => setHoveredCorridor(null)}
                    className="cursor-pointer"
                  >
                    {/* Subtle outer casing for legibility over terrain */}
                    <path
                      d={d}
                      fill="none"
                      stroke="#F7F4EE"
                      strokeOpacity={isHovered ? 0.85 : 0.48}
                      strokeWidth={(isAdvancing ? 4.4 : 3.2) * invScale}
                      strokeLinecap="round"
                      pathLength={1}
                      strokeDasharray={corridor.routeType === 'maritime' ? undefined : '1'}
                      strokeDashoffset={corridor.routeType === 'maritime' ? 0 : 1 - rawProgress}
                    />
                    <path
                      d={d}
                      fill="none"
                      stroke={isHovered || isAdvancing ? activeGlowColor : strokeColor}
                      strokeOpacity={isAdvancing ? 0.96 : isHovered ? 1 : 0.78}
                      strokeWidth={(isAdvancing ? 2.5 : 1.75) * invScale}
                      strokeLinecap="round"
                      strokeDasharray={
                        corridor.routeType === 'maritime'
                          ? `${4.5 * invScale} ${3.5 * invScale}`
                          : '1'
                      }
                      pathLength={corridor.routeType === 'maritime' ? undefined : 1}
                      strokeDashoffset={corridor.routeType === 'maritime' ? undefined : 1 - rawProgress}
                    />
                    {/* Directional arrowhead once established or nearly established */}
                    {rawProgress > 0.75 && endPoint && (
                      <polygon
                        points={`${-4.5 * invScale},${-3 * invScale} ${3.5 * invScale},0 ${-4.5 * invScale},${3 * invScale}`}
                        fill={isAdvancing || isHovered ? activeGlowColor : strokeColor}
                        stroke="#F7F4EE"
                        strokeWidth={0.6 * invScale}
                        transform={`translate(${endPoint[0]}, ${endPoint[1]}) rotate(${angleDeg})`}
                      />
                    )}
                  </g>
                );
              })}

            {/* Archaeological, Encounter & Paleoclimate Markers */}
            {visiblePoints.map(({ point, xy, isActiveInWindow, isSelected, isHovered }) => {
              const [x, y] = xy;
              const baseScale = isSelected ? 1.35 : isHovered ? 1.25 : isActiveInWindow ? 1 : 0.72;
              const s = invScale * baseScale;
              const opacity = isSelected || isHovered || isActiveInWindow || showAllEpochs ? 1 : 0.48;

              const color =
                point.category === 'site'
                  ? '#D97706'
                  : point.category === 'encounter'
                  ? '#BE123C'
                  : '#2563EB';

              const showLabel =
                isSelected ||
                isHovered ||
                (isActiveInWindow && (zoom >= 1.45 || point.id === 'jebel_irhoud' || point.id === 'omo_kibish' || point.id === 'madjedbebe' || point.id === 'encounter_denisova' || point.id === 'encounter_levant_neanderthal' || point.id === 'white_sands' || point.id === 'monte_verde' || point.id === 'climate_toba' || point.id === 'climate_green_sahara' || point.id === 'climate_beringia' || point.id === 'gobekli_tepe' || point.id === 'ust_ishim' || point.id === 'chauvet'));

              const offsetX = (point.labelOffset?.[0] ?? 10) * invScale;
              const offsetY = (point.labelOffset?.[1] ?? -8) * invScale;
              const anchorRight = offsetX < 0;

              return (
                <g
                  key={point.id}
                  data-map-marker="true"
                  transform={`translate(${x}, ${y})`}
                  opacity={opacity}
                  onMouseEnter={() => setHoveredId(point.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectPoint(point);
                  }}
                  className="cursor-pointer"
                  role="button"
                  tabIndex={0}
                  aria-label={`${point.title} (${point.ageDisplay})`}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectPoint(point);
                    }
                  }}
                >
                  {/* Selection Halo */}
                  {isSelected && (
                    <circle
                      r={13 * s}
                      fill="none"
                      stroke="#F7F4EE"
                      strokeWidth={1.6 * s}
                      strokeOpacity={0.9}
                    />
                  )}

                  {/* Accessible larger invisible hit target */}
                  <circle r={14 * invScale} fill="transparent" />

                  {/* Distinct geometric glyphs per category */}
                  {point.category === 'site' && (
                    <g filter="url(#markerShadow)">
                      <circle r={6.2 * s} fill={color} stroke="#F7F4EE" strokeWidth={1.6 * s} />
                      <circle r={2.1 * s} fill="#FFFBEB" />
                    </g>
                  )}

                  {point.category === 'encounter' && (
                    <g filter="url(#markerShadow)" transform="rotate(45)">
                      <rect
                        x={-5.2 * s}
                        y={-5.2 * s}
                        width={10.4 * s}
                        height={10.4 * s}
                        rx={1.4 * s}
                        fill={color}
                        stroke="#F7F4EE"
                        strokeWidth={1.5 * s}
                      />
                      <circle r={1.8 * s} fill="#FFE4E6" />
                    </g>
                  )}

                  {point.category === 'climate' && (
                    <g filter="url(#markerShadow)">
                      <polygon
                        points={`0,${-6.8 * s} ${6.2 * s},${4.5 * s} ${-6.2 * s},${4.5 * s}`}
                        fill={color}
                        stroke="#F7F4EE"
                        strokeWidth={1.5 * s}
                        strokeLinejoin="round"
                      />
                    </g>
                  )}

                  {/* Crisp leader line + museum guidepost label */}
                  {showLabel && (() => {
                    const primaryText = layers.guideposts ? point.guidepost : point.title;
                    const showSubline = isHovered || isSelected;
                    const subText = layers.guideposts
                      ? `${point.title} · ${point.ageDisplay}`
                      : `${point.guidepost} · ${point.ageDisplay}`;
                    const maxChars = showSubline
                      ? Math.max(primaryText.length * 1.05, subText.length * 0.88)
                      : primaryText.length * 1.05;
                    const boxW = Math.max(88, maxChars * 6.1 + 18) * invScale;
                    const boxH = (showSubline ? 30 : 18) * invScale;

                    return (
                      <g className="pointer-events-none">
                        <line
                          x1={0}
                          y1={0}
                          x2={offsetX}
                          y2={offsetY}
                          stroke="#F7F4EE"
                          strokeOpacity={0.65}
                          strokeWidth={0.85 * invScale}
                        />
                        <g transform={`translate(${offsetX}, ${offsetY})`}>
                          <rect
                            x={anchorRight ? -boxW : 0}
                            y={-10 * invScale}
                            width={boxW}
                            height={boxH}
                            rx={2 * invScale}
                            fill={isSelected ? '#1C1917' : '#122430'}
                            fillOpacity={0.93}
                            stroke={isSelected ? color : '#F7F4EE'}
                            strokeOpacity={isSelected ? 0.95 : 0.28}
                            strokeWidth={0.85 * invScale}
                          />
                          <text
                            x={anchorRight ? -7 * invScale : 7 * invScale}
                            y={2.5 * invScale}
                            textAnchor={anchorRight ? 'end' : 'start'}
                            fill="#F7F4EE"
                            fontSize={9.8 * invScale}
                            fontWeight={600}
                            fontFamily="Plus Jakarta Sans, sans-serif"
                          >
                            {primaryText}
                          </text>
                          {showSubline && (
                            <text
                              x={anchorRight ? -7 * invScale : 7 * invScale}
                              y={14 * invScale}
                              textAnchor={anchorRight ? 'end' : 'start'}
                              fill="#D6CEBE"
                              fontSize={8.2 * invScale}
                              fontFamily="IBM Plex Mono, monospace"
                            >
                              {subText}
                            </text>
                          )}
                        </g>
                      </g>
                    );
                  })()}
                </g>
              );
            })}
          </g>
        </g>
      </svg>

      {/* Bottom-Left Floating Corridor Hover Inspection Toast */}
      {hoveredCorridor && (
        <div className="pointer-events-none absolute bottom-4 left-4 z-20 max-w-sm rounded-sm border border-[#F7F4EE]/20 bg-[#122634]/95 px-3.5 py-2.5 text-[#F7F4EE] shadow-lg backdrop-blur-sm">
          <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-[#FCD34D]">
            <span>{hoveredCorridor.routeType} route</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              {hoveredCorridor.startKa}–{hoveredCorridor.endKa} ka
            </span>
          </div>
          <p className="mt-0.5 font-serif text-base font-semibold leading-tight">
            {hoveredCorridor.label}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-[#E7E2D8]/85">
            {hoveredCorridor.summary}
          </p>
        </div>
      )}

      {/* Bottom-Right Curatorial Epoch Callout Card (Upgraded Museum Kiosk Narrative Box) */}
      <div className="absolute bottom-4 right-4 z-20 hidden w-[340px] rounded-sm border border-[#F7F4EE]/18 bg-[#122430]/92 p-4 text-[#F7F4EE] shadow-xl backdrop-blur-sm lg:block">
        <div className="flex items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-wider text-[#D6CEBE]">
          <span>
            Epoch {currentEpoch.number} · {currentEpoch.misLabel}
          </span>
          <span className="tabular-nums text-[#FCD34D]">
            {currentEpoch.rangeKa[0]}–{currentEpoch.rangeKa[1]} ka
          </span>
        </div>
        <h2 className="mt-1 font-serif text-xl font-semibold leading-snug text-white">
          {currentEpoch.title}
        </h2>
        <p className="mt-1.5 text-xs leading-relaxed text-[#E7E2D8]/92">
          {layers.guideposts ? currentEpoch.plainSummary : currentEpoch.synopsis}
        </p>
      </div>
    </div>
  );
};
