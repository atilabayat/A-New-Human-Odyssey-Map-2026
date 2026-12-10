import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  Area,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceArea,
  ReferenceLine,
} from 'recharts';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { interpolateClimateState } from '../data/paleoclimate';
import { ClimateState } from '../types/atlas';

interface PaleoclimateTelemetryChartProps {
  currentKa: number;
  onChangeKa: (ka: number) => void;
  climateState: ClimateState;
}

interface ChartDatum extends ClimateState {
  timelinePos: number; // 0 (300 ka) -> 300 (0 ka Present)
}

interface MisBand {
  id: string;
  label: string;
  startKa: number;
  endKa: number;
  regime: 'glacial' | 'interglacial' | 'stadial';
}

const MIS_BANDS: MisBand[] = [
  { id: 'mis9', label: 'MIS 9', startKa: 300, endKa: 280, regime: 'interglacial' },
  { id: 'mis8', label: 'MIS 8', startKa: 280, endKa: 243, regime: 'glacial' },
  { id: 'mis7', label: 'MIS 7', startKa: 243, endKa: 191, regime: 'interglacial' },
  { id: 'mis6', label: 'MIS 6', startKa: 191, endKa: 130, regime: 'glacial' },
  { id: 'mis5', label: 'MIS 5', startKa: 130, endKa: 71, regime: 'interglacial' },
  { id: 'mis4', label: 'MIS 4', startKa: 71, endKa: 57, regime: 'glacial' },
  { id: 'mis3', label: 'MIS 3', startKa: 57, endKa: 29, regime: 'stadial' },
  { id: 'mis2', label: 'MIS 2', startKa: 29, endKa: 11.7, regime: 'glacial' },
  { id: 'mis1', label: 'MIS 1', startKa: 11.7, endKa: 0, regime: 'interglacial' },
];

const X_TICKS = [0, 50, 100, 150, 175, 200, 225, 250, 275, 300];

interface CustomTooltipProps {
  active?: boolean;
  payload?: ReadonlyArray<{ payload?: unknown }>;
}

const CustomClimateTooltip: React.FC<CustomTooltipProps> = ({
  active,
  payload,
}) => {
  if (!active || !payload || payload.length === 0) return null;
  const datum = payload[0]?.payload as ChartDatum | undefined;
  if (!datum) return null;

  return (
    <div className="min-w-[230px] border border-[#1C1917]/25 bg-[#F7F4EE]/98 p-3 text-xs text-[#1C1917] shadow-lg">
      <div className="flex items-baseline justify-between gap-3 border-b border-[#1C1917]/12 pb-1.5">
        <span className="font-mono font-semibold tabular-nums">
          {datum.ka === 0 ? 'Present (0 ka)' : `${datum.ka.toFixed(1)} ka BP`}
        </span>
        <span className="font-mono text-[11px] font-medium text-[#9A3412]">{datum.mis}</span>
      </div>
      <p className="mt-1.5 font-medium text-[#44403C]">{datum.climateRegime}</p>
      <dl className="mt-2 space-y-1 font-mono text-[11px] tabular-nums">
        <div className="flex justify-between gap-4">
          <dt className="text-[#1E3A8A]">Sea Level</dt>
          <dd className="font-semibold">
            {datum.seaLevelM > 0 ? `+${datum.seaLevelM}` : datum.seaLevelM} m
          </dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-[#9A3412]">Temp Anomaly</dt>
          <dd className="font-semibold">
            {datum.tempAnomalyC > 0 ? `+${datum.tempAnomalyC}` : datum.tempAnomalyC} °C
          </dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-[#57534E]">Atmospheric CO₂</dt>
          <dd>{datum.co2Ppm} ppm</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-[#57534E]">Global Ice Vol.</dt>
          <dd>{datum.iceVolumePct}%</dd>
        </div>
      </dl>
      <p className="mt-2 border-t border-[#1C1917]/10 pt-1.5 text-[10px] text-[#57534E]">
        Click chart to synchronize map to this horizon
      </p>
    </div>
  );
};

export const PaleoclimateTelemetryChart: React.FC<PaleoclimateTelemetryChartProps> = ({
  currentKa,
  onChangeKa,
  climateState,
}) => {
  const [showSeaLevel, setShowSeaLevel] = useState(true);
  const [showTemp, setShowTemp] = useState(true);
  const [showMisBands, setShowMisBands] = useState(true);
  const [isExpanded, setIsExpanded] = useState(true);

  const chartData = useMemo<ChartDatum[]>(() => {
    const kaSet = new Set<number>();
    for (let k = 300; k >= 0; k -= 2) {
      kaSet.add(k);
    }
    [233, 210, 140, 128, 118, 74, 65, 21, 14, 12.2, 11.7, 0].forEach((k) => kaSet.add(k));
    const sortedAscPos = Array.from(kaSet)
      .sort((a, b) => b - a) // 300 down to 0
      .map((ka) => {
        const state = interpolateClimateState(ka);
        return {
          ...state,
          timelinePos: Number((300 - ka).toFixed(1)),
        };
      });
    return sortedAscPos;
  }, []);

  const currentPos = Math.max(0, Math.min(300, 300 - currentKa));

  return (
    <section
      aria-label="Quaternary Temperature and Sea-Level Curve"
      className="border border-[#1C1917]/15 bg-[#F7F4EE]"
    >
      {/* Header & Series Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1C1917]/12 bg-[#EFEAE0]/70 px-4 py-2.5 sm:px-6">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
          <h3 className="font-serif text-lg font-semibold text-[#1C1917]">
            Quaternary Paleoclimate &amp; MIS Curve
          </h3>
          <span className="font-mono text-[11px] text-[#57534E]">
            {climateState.mis} · {climateState.climateRegime}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowSeaLevel((prev) => (!prev || showTemp ? !prev : prev))}
            className={`flex items-center gap-1.5 rounded-sm border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              showSeaLevel
                ? 'border-[#1E3A8A]/40 bg-white text-[#1E3A8A]'
                : 'border-transparent bg-[#E3DDD0] text-[#57534E] opacity-75'
            }`}
          >
            <span className="inline-block h-2 w-2 bg-[#1E3A8A]" aria-hidden="true" />
            <span>Sea Level (m)</span>
          </button>

          <button
            type="button"
            onClick={() => setShowTemp((prev) => (!prev || showSeaLevel ? !prev : prev))}
            className={`flex items-center gap-1.5 rounded-sm border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              showTemp
                ? 'border-[#9A3412]/40 bg-white text-[#9A3412]'
                : 'border-transparent bg-[#E3DDD0] text-[#57534E] opacity-75'
            }`}
          >
            <span className="inline-block h-2 w-2 bg-[#9A3412]" aria-hidden="true" />
            <span>Temp ΔT (°C)</span>
          </button>

          <button
            type="button"
            onClick={() => setShowMisBands((prev) => !prev)}
            className={`rounded-sm border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              showMisBands
                ? 'border-[#1C1917]/30 bg-white text-[#1C1917]'
                : 'border-transparent bg-[#E3DDD0] text-[#57534E] opacity-75'
            }`}
          >
            MIS Bands
          </button>

          <button
            type="button"
            onClick={() => setIsExpanded((prev) => !prev)}
            aria-expanded={isExpanded}
            className="ml-1 flex items-center gap-1 rounded-sm border border-[#1C1917]/20 bg-[#F7F4EE] px-2.5 py-1 text-xs font-medium text-[#1C1917] hover:bg-white transition-colors whitespace-nowrap shrink-0"
          >
            <span>{isExpanded ? 'Collapse' : 'Expand'}</span>
            {isExpanded ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </div>

      {/* Interactive Recharts ComposedChart */}
      {isExpanded && (
        <div className="px-2 pt-3 pb-2 sm:px-4">
          <div className="h-[225px] w-full cursor-crosshair">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                data={chartData}
                margin={{ top: 18, right: 16, left: 6, bottom: 4 }}
                onClick={(state) => {
                  if (state && state.activeLabel !== undefined) {
                    const pos = Number(state.activeLabel);
                    if (!Number.isNaN(pos)) {
                      const nextKa = Math.max(0, Math.min(300, 300 - pos));
                      onChangeKa(Number(nextKa.toFixed(1)));
                    }
                  }
                }}
              >
                <defs>
                  <linearGradient id="seaLevelFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#1E3A8A" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#1E3A8A" stopOpacity={0.03} />
                  </linearGradient>
                </defs>

                <CartesianGrid
                  stroke="#1C1917"
                  strokeOpacity={0.08}
                  strokeDasharray="3 3"
                  vertical={false}
                />

                {/* Marine Isotope Stage Shaded Bands */}
                {showMisBands &&
                  MIS_BANDS.map((band) => {
                    const x1 = 300 - band.startKa;
                    const x2 = 300 - band.endKa;
                    const fill =
                      band.regime === 'glacial'
                        ? '#1E3A8A'
                        : band.regime === 'interglacial'
                        ? '#B45309'
                        : '#57534E';
                    const fillOpacity =
                      band.regime === 'glacial'
                        ? 0.06
                        : band.regime === 'interglacial'
                        ? 0.055
                        : 0.03;

                    return (
                      <ReferenceArea
                        key={band.id}
                        yAxisId={showSeaLevel ? 'seaLevel' : 'temp'}
                        x1={x1}
                        x2={x2}
                        fill={fill}
                        fillOpacity={fillOpacity}
                        ifOverflow="extendDomain"
                        label={{
                          value: band.label,
                          position: 'insideTop',
                          fill: '#57534E',
                          fontSize: 10,
                          fontFamily: 'IBM Plex Mono, monospace',
                        }}
                      />
                    );
                  })}

                <XAxis
                  dataKey="timelinePos"
                  type="number"
                  domain={[0, 300]}
                  ticks={X_TICKS}
                  tickFormatter={(v: number) => (v === 300 ? 'Present' : `${300 - v} ka`)}
                  tick={{
                    fontSize: 11,
                    fill: '#57534E',
                    fontFamily: 'IBM Plex Mono, monospace',
                  }}
                  stroke="#1C1917"
                  strokeOpacity={0.2}
                />

                {showSeaLevel && (
                  <YAxis
                    yAxisId="seaLevel"
                    orientation="left"
                    domain={[-135, 18]}
                    ticks={[-120, -90, -60, -45, -30, 0]}
                    tickFormatter={(v: number) => `${v}m`}
                    width={46}
                    tick={{
                      fontSize: 11,
                      fill: '#1E3A8A',
                      fontFamily: 'IBM Plex Mono, monospace',
                    }}
                    stroke="#1E3A8A"
                    strokeOpacity={0.35}
                  />
                )}

                {showTemp && (
                  <YAxis
                    yAxisId="temp"
                    orientation="right"
                    domain={[-5.5, 2.2]}
                    ticks={[-5, -4, -3, -2, -1, 0, 1, 2]}
                    tickFormatter={(v: number) => `${v > 0 ? `+${v}` : v}°`}
                    width={42}
                    tick={{
                      fontSize: 11,
                      fill: '#9A3412',
                      fontFamily: 'IBM Plex Mono, monospace',
                    }}
                    stroke="#9A3412"
                    strokeOpacity={0.35}
                  />
                )}

                {/* Land Bridge Emergence Threshold Reference (-45 m) */}
                {showSeaLevel && (
                  <ReferenceLine
                    yAxisId="seaLevel"
                    y={-45}
                    stroke="#1E3A8A"
                    strokeOpacity={0.4}
                    strokeDasharray="4 4"
                    label={{
                      value: 'Land-bridge threshold (-45 m)',
                      position: 'insideBottomLeft',
                      fill: '#1E3A8A',
                      fontSize: 10,
                      fontFamily: 'IBM Plex Mono, monospace',
                    }}
                  />
                )}

                {/* Modern Baseline 0°C / 0m */}
                {showSeaLevel && (
                  <ReferenceLine
                    yAxisId="seaLevel"
                    y={0}
                    stroke="#1C1917"
                    strokeOpacity={0.2}
                    strokeDasharray="2 2"
                  />
                )}

                <Tooltip
                  content={(props) => (
                    <CustomClimateTooltip active={props.active} payload={props.payload} />
                  )}
                  cursor={{ stroke: '#1C1917', strokeWidth: 1, strokeOpacity: 0.3 }}
                />

                {showSeaLevel && (
                  <Area
                    yAxisId="seaLevel"
                    type="monotone"
                    dataKey="seaLevelM"
                    name="Sea Level (m)"
                    stroke="#1E3A8A"
                    strokeWidth={2}
                    fill="url(#seaLevelFill)"
                    isAnimationActive={false}
                  />
                )}

                {showTemp && (
                  <Line
                    yAxisId="temp"
                    type="monotone"
                    dataKey="tempAnomalyC"
                    name="Temp Anomaly (°C)"
                    stroke="#9A3412"
                    strokeWidth={1.85}
                    dot={false}
                    activeDot={{ r: 4, fill: '#9A3412', stroke: '#F7F4EE', strokeWidth: 1.5 }}
                    isAnimationActive={false}
                  />
                )}

                {/* Active Synchronized Time Cursor */}
                <ReferenceLine
                  yAxisId={showSeaLevel ? 'seaLevel' : 'temp'}
                  x={currentPos}
                  stroke="#1C1917"
                  strokeWidth={2}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-1 flex flex-wrap items-center justify-between gap-2 px-2 text-[11px] text-[#57534E]">
            <span>
              Warm interglacial intervals (amber bands) opened Saharan–Arabian corridors; cold
              glacial troughs (blue bands) exposed Sundaland, Sahul, and Beringia.
            </span>
            <span className="font-mono">Click anywhere on the graph to jump to that horizon</span>
          </div>
        </div>
      )}
    </section>
  );
};
