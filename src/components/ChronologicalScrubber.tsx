import React, { useMemo } from 'react';
import { Play, Pause, SkipBack, SkipForward } from 'lucide-react';
import { CLIMATE_CURVE_POINTS } from '../data/paleoclimate';
import { ClimateState, EpochChapter } from '../types/atlas';

export type TourDurationSec = 60 | 90 | 120 | 150 | 180;

const DURATION_OPTIONS: Array<{ seconds: TourDurationSec; label: string }> = [
  { seconds: 60, label: '1m' },
  { seconds: 90, label: '1.5m' },
  { seconds: 120, label: '2m' },
  { seconds: 150, label: '2.5m' },
  { seconds: 180, label: '3m' },
];

interface ChronologicalScrubberProps {
  currentKa: number;
  onChangeKa: (ka: number) => void;
  climateState: ClimateState;
  epochs: EpochChapter[];
  currentEpoch: EpochChapter;
  onSelectEpoch: (epoch: EpochChapter) => void;
  isPlaying: boolean;
  onTogglePlay: () => void;
  tourDurationSec: TourDurationSec;
  onChangeTourDuration: (seconds: TourDurationSec) => void;
}

const TICKS = [300, 250, 200, 150, 125, 100, 75, 50, 25, 0];

function formatDurationClock(totalSec: number): string {
  const clamped = Math.max(0, Math.round(totalSec));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export const ChronologicalScrubber: React.FC<ChronologicalScrubberProps> = ({
  currentKa,
  onChangeKa,
  climateState,
  epochs,
  currentEpoch,
  onSelectEpoch,
  isPlaying,
  onTogglePlay,
  tourDurationSec,
  onChangeTourDuration,
}) => {
  // Slider runs 0..300 left-to-right (0 = 300 ka, 300 = 0 ka Present)
  const sliderVal = Math.max(0, Math.min(300, 300 - currentKa));

  // Build SVG sea-level curve path across 0..1000 x 0..48
  const { seaLevelAreaPath, seaLevelLinePath } = useMemo(() => {
    const w = 1000;
    const h = 44;
    const mapX = (ka: number) => ((300 - ka) / 300) * w;
    // Sea level ranges roughly from -125m to +10m
    const mapY = (sl: number) => {
      const norm = (sl - -128) / (12 - -128);
      return h - Math.max(0.06, Math.min(0.94, norm)) * (h - 6) - 3;
    };

    const pts = CLIMATE_CURVE_POINTS.map((p) => `${mapX(p.ka).toFixed(1)},${mapY(p.seaLevelM).toFixed(1)}`);
    const line = `M ${pts.join(' L ')}`;
    const area = `${line} L ${w},${h} L 0,${h} Z`;
    return { seaLevelAreaPath: area, seaLevelLinePath: line };
  }, []);

  const currentEpochIdx = epochs.findIndex((e) => e.id === currentEpoch.id);

  const handleStepEpoch = (dir: -1 | 1) => {
    const nextIdx = Math.max(0, Math.min(epochs.length - 1, currentEpochIdx + dir));
    onSelectEpoch(epochs[nextIdx]);
  };

  const formattedYears =
    currentKa < 1
      ? 'Present Day'
      : `${Math.round(currentKa * 1000).toLocaleString('en-US')} years ago`;

  const activeLandBridges: string[] = [];
  if (climateState.seaLevelM <= -35) activeLandBridges.push('Doggerland');
  if (climateState.seaLevelM <= -42) activeLandBridges.push('Sundaland');
  if (climateState.seaLevelM <= -45) activeLandBridges.push('Beringia');
  if (climateState.seaLevelM <= -50) activeLandBridges.push('Sahul Shelf');

  return (
    <section
      aria-label="Chronological Timeline and Paleoclimate Controls"
      className="border border-[#1C1917]/15 bg-[#EFEAE0] px-4 py-3.5 sm:px-6"
    >
      {/* Top Row: Playback Controls + Live Chronology & Paleoclimate Readout */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-[#1C1917]/10">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => handleStepEpoch(-1)}
            disabled={currentEpochIdx <= 0}
            aria-label="Previous epoch"
            className="flex h-9 w-9 items-center justify-center rounded-sm border border-[#1C1917]/20 bg-[#F7F4EE] text-[#1C1917] hover:bg-white disabled:opacity-35 transition-colors"
          >
            <SkipBack className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onTogglePlay}
            className="flex h-9 items-center gap-2 rounded-sm bg-[#1C1917] px-4 text-xs font-semibold text-[#F7F4EE] hover:bg-[#9A3412] transition-colors whitespace-nowrap shrink-0"
          >
            {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            <span>{isPlaying ? 'Pause Tour' : 'Play Chronology'}</span>
          </button>

          <button
            type="button"
            onClick={() => handleStepEpoch(1)}
            disabled={currentEpochIdx >= epochs.length - 1}
            aria-label="Next epoch"
            className="flex h-9 w-9 items-center justify-center rounded-sm border border-[#1C1917]/20 bg-[#F7F4EE] text-[#1C1917] hover:bg-white disabled:opacity-35 transition-colors"
          >
            <SkipForward className="h-4 w-4" />
          </button>

          <div
            className="flex items-center rounded-sm border border-[#1C1917]/20 bg-[#F7F4EE] p-0.5"
            role="group"
            aria-label="Presentation duration"
          >
            <span className="hidden sm:inline px-2 text-[11px] font-medium text-[#57534E] whitespace-nowrap">
              Tour pace
            </span>
            {DURATION_OPTIONS.map((opt) => {
              const active = tourDurationSec === opt.seconds;
              return (
                <button
                  key={opt.seconds}
                  type="button"
                  onClick={() => onChangeTourDuration(opt.seconds)}
                  className={`rounded-xs px-2 py-1 font-mono text-xs tabular-nums transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#1C1917] font-semibold text-[#F7F4EE]'
                      : 'text-[#57534E] hover:text-[#1C1917]'
                  }`}
                  title={`Full 300 ka journey in ${opt.label}`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <span className="font-mono text-[11px] tabular-nums text-[#57534E] whitespace-nowrap">
            {formatDurationClock((currentKa / 300) * tourDurationSec)} left
          </span>
        </div>

        {/* Quantitative Paleoclimate & Horizon Strip */}
        <div className="flex flex-wrap items-baseline gap-x-6 gap-y-1.5">
          <div>
            <span className="block text-[11px] uppercase tracking-wider text-[#57534E]">
              Time Horizon
            </span>
            <div className="flex items-baseline gap-2">
              <span className="font-serif text-2xl font-semibold text-[#1C1917] tabular-nums">
                {formattedYears}
              </span>
              <span className="font-mono text-xs tabular-nums text-[#9A3412]">
                ({currentKa.toFixed(1)} ka BP)
              </span>
            </div>
          </div>

          <div className="hidden sm:block h-7 w-px bg-[#1C1917]/15" aria-hidden="true" />

          <div>
            <span className="block text-[11px] uppercase tracking-wider text-[#57534E]">
              Stage &amp; Sea Level
            </span>
            <div className="flex items-baseline gap-2 font-mono text-sm tabular-nums text-[#1C1917]">
              <span className="font-medium">{climateState.mis}</span>
              <span aria-hidden="true" className="text-[#57534E]">·</span>
              <span className={climateState.seaLevelM <= -40 ? 'font-semibold text-[#9A3412]' : ''}>
                {climateState.seaLevelM > 0 ? `+${climateState.seaLevelM}` : climateState.seaLevelM} m
              </span>
            </div>
          </div>

          <div className="hidden md:block h-7 w-px bg-[#1C1917]/15" aria-hidden="true" />

          <div className="hidden md:block">
            <span className="block text-[11px] uppercase tracking-wider text-[#57534E]">
              Global ΔT &amp; CO₂
            </span>
            <div className="flex items-baseline gap-2 font-mono text-sm tabular-nums text-[#1C1917]">
              <span>
                {climateState.tempAnomalyC > 0
                  ? `+${climateState.tempAnomalyC}`
                  : climateState.tempAnomalyC}{' '}
                °C
              </span>
              <span aria-hidden="true" className="text-[#57534E]">·</span>
              <span>{climateState.co2Ppm} ppm</span>
            </div>
          </div>

          {activeLandBridges.length > 0 && (
            <>
              <div className="hidden xl:block h-7 w-px bg-[#1C1917]/15" aria-hidden="true" />
              <div className="hidden xl:block">
                <span className="block text-[11px] uppercase tracking-wider text-[#57534E]">
                  Exposed Shelves
                </span>
                <span className="text-xs font-medium text-[#1C1917]">
                  {activeLandBridges.join(' · ')}
                </span>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Middle Row: Paleoclimate Sea-Level Sparkline + Precision Range Scrubber */}
      <div className="relative mt-3 pt-1">
        {/* Track Background + Sea Level Proxy Curve */}
        <div className="relative h-11 w-full overflow-hidden rounded-sm border border-[#1C1917]/15 bg-[#F7F4EE]">
          {/* Active Epoch Band */}
          <div
            className="absolute inset-y-0 bg-[#9A3412]/10 border-x border-[#9A3412]/25 pointer-events-none"
            style={{
              left: `${((300 - currentEpoch.rangeKa[0]) / 300) * 100}%`,
              width: `${((currentEpoch.rangeKa[0] - currentEpoch.rangeKa[1]) / 300) * 100}%`,
            }}
          />

          {/* Progress Fill up to current thumb */}
          <div
            className="absolute inset-y-0 left-0 bg-[#1C1917]/[0.06] pointer-events-none"
            style={{ width: `${(sliderVal / 300) * 100}%` }}
          />

          <svg
            viewBox="0 0 1000 44"
            preserveAspectRatio="none"
            className="absolute inset-0 h-full w-full pointer-events-none"
            aria-hidden="true"
          >
            <path d={seaLevelAreaPath} fill="#1E3A8A" fillOpacity={0.12} />
            <path d={seaLevelLinePath} fill="none" stroke="#1E3A8A" strokeWidth={1.5} strokeOpacity={0.65} />
          </svg>

          <span className="pointer-events-none absolute top-1 left-2 font-mono text-[10px] text-[#1E3A8A]/80">
            Sea Level Proxy (-122 m to +4 m)
          </span>

          <input
            type="range"
            min={0}
            max={300}
            step={0.1}
            value={sliderVal}
            onChange={(e) => onChangeKa(Number((300 - parseFloat(e.target.value)).toFixed(1)))}
            aria-label="Scrub time horizon from 300,000 years ago to present"
            className="odyssey-scrubber relative z-10 h-11 w-full"
          />
        </div>

        {/* Chronological Scale Ticks */}
        <div className="relative mt-1.5 h-5 w-full font-mono text-[11px] tabular-nums text-[#57534E]">
          {TICKS.map((tick) => {
            const pct = ((300 - tick) / 300) * 100;
            return (
              <button
                key={tick}
                type="button"
                onClick={() => onChangeKa(tick)}
                className="absolute -translate-x-1/2 hover:text-[#1C1917] transition-colors cursor-pointer"
                style={{
                  left: `${pct}%`,
                  transform:
                    tick === 300
                      ? 'translateX(0%)'
                      : tick === 0
                      ? 'translateX(-100%)'
                      : 'translateX(-50%)',
                }}
              >
                {tick === 0 ? 'Present' : `${tick} ka`}
              </button>
            );
          })}
        </div>
      </div>

      {/* Bottom Row: 6 Curated Epoch Chapter Buttons */}
      <div className="mt-3 grid grid-cols-2 gap-1.5 sm:grid-cols-3 lg:grid-cols-6">
        {epochs.map((ep) => {
          const isCurrent = ep.id === currentEpoch.id;
          return (
            <button
              key={ep.id}
              type="button"
              onClick={() => onSelectEpoch(ep)}
              className={`group text-left rounded-sm border px-2.5 py-2 transition-colors ${
                isCurrent
                  ? 'border-[#1C1917] bg-[#1C1917] text-[#F7F4EE]'
                  : 'border-[#1C1917]/15 bg-[#F7F4EE] text-[#1C1917] hover:border-[#1C1917]/40 hover:bg-white'
              }`}
            >
              <div className="flex items-center justify-between gap-1 font-mono text-[10px] tabular-nums opacity-75">
                <span>{ep.number}</span>
                <span>
                  {ep.rangeKa[0]}–{ep.rangeKa[1]} ka
                </span>
              </div>
              <div className="mt-0.5 truncate text-xs font-semibold">{ep.title}</div>
            </button>
          );
        })}
      </div>
    </section>
  );
};
