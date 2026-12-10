import React, { useState, useMemo, useEffect, useCallback } from 'react';
import {
  Play,
  Pause,
  Search,
  Layers,
  BookOpen,
  ArrowUpRight,
} from 'lucide-react';
import {
  ATLAS_POINTS,
  EPOCH_CHAPTERS,
  MIGRATION_CORRIDORS,
} from './data/odysseyData';
import { interpolateClimateState } from './data/paleoclimate';
import {
  AtlasPoint,
  EpochChapter,
  LayerVisibility,
  MarkerCategory,
  RegionFocusId,
} from './types/atlas';
import { PaleogeographicMap } from './components/PaleogeographicMap';
import {
  ChronologicalScrubber,
  TourDurationSec,
} from './components/ChronologicalScrubber';
import { AcademicDossier } from './components/AcademicDossier';
import { ExhibitionMethodologyModal } from './components/ExhibitionMethodologyModal';
import { StudentGuideAndGlossary } from './components/StudentGuideAndGlossary';
import { PaleoclimateTelemetryChart } from './components/PaleoclimateTelemetryChart';

export default function App() {
  // Start at 300 ka (Pan-African Origins — earliest chronological beginning)
  const [currentKa, setCurrentKa] = useState<number>(300);
  const [selectedPoint, setSelectedPoint] = useState<AtlasPoint | null>(null);
  const [regionFocus, setRegionFocus] = useState<RegionFocusId>('global');
  const [showAllEpochs, setShowAllEpochs] = useState<boolean>(false);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [tourDurationSec, setTourDurationSec] = useState<TourDurationSec>(120);
  const [isMethodologyOpen, setIsMethodologyOpen] = useState<boolean>(false);

  const [layers, setLayers] = useState<LayerVisibility>({
    sites: true,
    encounters: true,
    climate: true,
    corridors: true,
    paleoShelves: true,
    iceSheets: true,
    modernBorders: false,
    graticule: true,
    guideposts: true,
  });

  // Catalogue filtering state
  const [catalogFilter, setCatalogFilter] = useState<'all' | MarkerCategory>('all');
  const [catalogQuery, setCatalogQuery] = useState<string>('');

  const climateState = useMemo(() => interpolateClimateState(currentKa), [currentKa]);

  const currentEpoch = useMemo<EpochChapter>(() => {
    const found = EPOCH_CHAPTERS.find(
      (ep) => currentKa <= ep.rangeKa[0] && currentKa >= ep.rangeKa[1]
    );
    return found ?? EPOCH_CHAPTERS[EPOCH_CHAPTERS.length - 1];
  }, [currentKa]);

  // Smoothly advance chronological tour from 300 ka -> 0 ka over the selected 1–3 min duration
  useEffect(() => {
    if (!isPlaying) return;
    let lastTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const dtSec = (now - lastTime) / 1000;
      if (dtSec >= 0.05) {
        lastTime = now;
        const rateKaPerSec = 300 / tourDurationSec;
        setCurrentKa((prev) => {
          const next = prev - rateKaPerSec * Math.min(0.25, dtSec);
          if (next <= 0.05) {
            setIsPlaying(false);
            return 0;
          }
          return Number(next.toFixed(2));
        });
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [isPlaying, tourDurationSec]);

  // Keyboard navigation for kiosk / desktop accessibility
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        document.activeElement instanceof HTMLInputElement ||
        document.activeElement instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        setIsPlaying(false);
        setCurrentKa((prev) => Number(Math.max(0, prev - 5).toFixed(1)));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setIsPlaying(false);
        setCurrentKa((prev) => Number(Math.min(300, prev + 5).toFixed(1)));
      } else if (e.key === 'Escape') {
        setSelectedPoint(null);
        setIsMethodologyOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleToggleLayer = (key: keyof LayerVisibility) => {
    setLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSelectEpoch = useCallback((epoch: EpochChapter) => {
    setIsPlaying(false);
    setCurrentKa(epoch.defaultKa);
    setRegionFocus(epoch.focalRegion);
  }, []);

  const handleTogglePlay = () => {
    if (!isPlaying && currentKa <= 1) {
      setCurrentKa(300);
    }
    setIsPlaying((prev) => !prev);
  };

  const handleJumpToPoint = (point: AtlasPoint) => {
    setIsPlaying(false);
    setSelectedPoint(point);
    setCurrentKa(point.peakKa);
    const atlasEl = document.getElementById('atlas');
    atlasEl?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const filteredCatalog = useMemo(() => {
    const q = catalogQuery.trim().toLowerCase();
    return ATLAS_POINTS.filter((pt) => {
      if (catalogFilter !== 'all' && pt.category !== catalogFilter) return false;
      if (!q) return true;
      return (
        pt.title.toLowerCase().includes(q) ||
        pt.guidepost.toLowerCase().includes(q) ||
        pt.modernPlace.toLowerCase().includes(q) ||
        pt.subtitle.toLowerCase().includes(q) ||
        pt.region.toLowerCase().includes(q) ||
        pt.summary.toLowerCase().includes(q) ||
        pt.accessionCode.toLowerCase().includes(q)
      );
    }).sort((a, b) => b.peakKa - a.peakKa);
  }, [catalogFilter, catalogQuery]);

  return (
    <div className="min-h-screen bg-[#F7F4EE] text-[#1C1917] flex flex-col">
      {/* Strict 3-Zone Top Navigation Bar */}
      <header className="sticky top-0 z-30 border-b border-[#1C1917]/15 bg-[#F7F4EE]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
          {/* Zone 1: Single-element brand wordmark */}
          <a
            href="#atlas"
            className="font-serif text-2xl font-semibold tracking-tight text-[#1C1917] whitespace-nowrap shrink-0"
          >
            The Human Odyssey
          </a>

          {/* Zone 2: Concise single-line navigation links */}
          <nav
            aria-label="Exhibition sections"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#57534E]"
          >
            <a
              href="#atlas"
              className="hover:text-[#1C1917] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Atlas
            </a>
            <a
              href="#epochs"
              className="hover:text-[#1C1917] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Epochs
            </a>
            <a
              href="#catalogue"
              className="hover:text-[#1C1917] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Catalogue
            </a>
            <a
              href="#guide"
              className="hover:text-[#1C1917] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              User Guide
            </a>
            <button
              type="button"
              onClick={() => setIsMethodologyOpen(true)}
              className="hover:text-[#1C1917] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Methodology
            </button>
          </nav>

          {/* Zone 3: Single primary action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleTogglePlay}
              className="flex items-center gap-2 rounded-sm bg-[#1C1917] px-4 py-2 text-xs font-semibold text-[#F7F4EE] hover:bg-[#9A3412] transition-colors whitespace-nowrap shrink-0"
            >
              {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              <span>{isPlaying ? 'Pause Tour' : 'Guided Tour'}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1600px] flex-1 px-4 py-5 sm:px-6 space-y-6">
        {/* Exhibition Title Lead & Cartographic Layer Toolbar */}
        <section id="atlas" className="scroll-mt-20 space-y-3">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between border-b border-[#1C1917]/12 pb-3">
            <div className="max-w-3xl">
              <p className="font-mono text-xs uppercase tracking-wider text-[#57534E]">
                Quaternary Paleogeography · 300,000 BP – Present
              </p>
              <h1
                className="mt-1 font-serif text-3xl font-semibold tracking-tight text-[#1C1917] sm:text-4xl"
                style={{ textWrap: 'balance' }}
              >
                Dispersal, Climate Dynamics &amp; Hominin Encounters
              </h1>
            </div>

            {/* Interactive Layer & Legend Filter Controls */}
            <div
              className="flex flex-wrap items-center gap-1.5"
              role="group"
              aria-label="Map layer toggles"
            >
              <button
                type="button"
                onClick={() => handleToggleLayer('sites')}
                className={`flex items-center gap-2 rounded-sm border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  layers.sites
                    ? 'border-[#1C1917]/30 bg-white text-[#1C1917]'
                    : 'border-transparent bg-[#EFEAE0] text-[#57534E] opacity-70 hover:opacity-100'
                }`}
              >
                <span
                  className="inline-block h-2.5 w-2.5 rounded-full bg-[#D97706] ring-2 ring-[#D97706]/25"
                  aria-hidden="true"
                />
                <span>Archaeological Sites</span>
              </button>

              <button
                type="button"
                onClick={() => handleToggleLayer('encounters')}
                className={`flex items-center gap-2 rounded-sm border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  layers.encounters
                    ? 'border-[#1C1917]/30 bg-white text-[#1C1917]'
                    : 'border-transparent bg-[#EFEAE0] text-[#57534E] opacity-70 hover:opacity-100'
                }`}
              >
                <span
                  className="inline-block h-2.5 w-2.5 rotate-45 bg-[#BE123C]"
                  aria-hidden="true"
                />
                <span>Archaic Encounters</span>
              </button>

              <button
                type="button"
                onClick={() => handleToggleLayer('climate')}
                className={`flex items-center gap-2 rounded-sm border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  layers.climate
                    ? 'border-[#1C1917]/30 bg-white text-[#1C1917]'
                    : 'border-transparent bg-[#EFEAE0] text-[#57534E] opacity-70 hover:opacity-100'
                }`}
              >
                <svg className="h-3 w-3 text-[#2563EB]" viewBox="0 0 12 12" aria-hidden="true">
                  <polygon points="6,1 11,10.5 1,10.5" fill="currentColor" />
                </svg>
                <span>Climate Events</span>
              </button>

              <span className="hidden sm:inline-block h-4 w-px bg-[#1C1917]/15 mx-1" aria-hidden="true" />

              <button
                type="button"
                onClick={() => handleToggleLayer('corridors')}
                className={`flex items-center gap-1.5 rounded-sm border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  layers.corridors
                    ? 'border-[#1C1917]/30 bg-white text-[#1C1917]'
                    : 'border-transparent bg-[#EFEAE0] text-[#57534E] opacity-70 hover:opacity-100'
                }`}
              >
                <Layers className="h-3.5 w-3.5" />
                <span>Routes</span>
              </button>

              <button
                type="button"
                onClick={() => handleToggleLayer('paleoShelves')}
                className={`rounded-sm border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  layers.paleoShelves
                    ? 'border-[#1C1917]/30 bg-white text-[#1C1917]'
                    : 'border-transparent bg-[#EFEAE0] text-[#57534E] opacity-70 hover:opacity-100'
                }`}
              >
                Paleo-Shelves
              </button>

              <button
                type="button"
                onClick={() => handleToggleLayer('iceSheets')}
                className={`rounded-sm border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  layers.iceSheets
                    ? 'border-[#1C1917]/30 bg-white text-[#1C1917]'
                    : 'border-transparent bg-[#EFEAE0] text-[#57534E] opacity-70 hover:opacity-100'
                }`}
              >
                Ice Sheets
              </button>

              <button
                type="button"
                onClick={() => handleToggleLayer('modernBorders')}
                className={`rounded-sm border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  layers.modernBorders
                    ? 'border-[#1C1917]/30 bg-white text-[#1C1917]'
                    : 'border-transparent bg-[#EFEAE0] text-[#57534E] opacity-70 hover:opacity-100'
                }`}
              >
                Borders
              </button>

              <button
                type="button"
                onClick={() => handleToggleLayer('guideposts')}
                className={`rounded-sm border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  layers.guideposts
                    ? 'border-[#1C1917]/30 bg-white text-[#1C1917]'
                    : 'border-transparent bg-[#EFEAE0] text-[#57534E] opacity-70 hover:opacity-100'
                }`}
                title="Toggle familiar region names and plain-English marker guideposts"
              >
                Guideposts
              </button>
            </div>
          </div>

          {/* Primary Map + Academic Dossier Split */}
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-12 items-stretch">
            <div className={selectedPoint ? 'xl:col-span-8' : 'xl:col-span-12'}>
              <PaleogeographicMap
                currentKa={currentKa}
                climateState={climateState}
                currentEpoch={currentEpoch}
                points={ATLAS_POINTS}
                corridors={MIGRATION_CORRIDORS}
                selectedPoint={selectedPoint}
                onSelectPoint={setSelectedPoint}
                layers={layers}
                regionFocus={regionFocus}
                onRegionFocusChange={setRegionFocus}
                showAllEpochs={showAllEpochs}
                onToggleShowAllEpochs={() => setShowAllEpochs((prev) => !prev)}
              />
            </div>

            {selectedPoint && (
              <div className="xl:col-span-4 xl:max-h-[700px] overflow-hidden">
                <AcademicDossier
                  point={selectedPoint}
                  onClose={() => setSelectedPoint(null)}
                  onJumpToPeak={(ka) => {
                    setIsPlaying(false);
                    setCurrentKa(ka);
                  }}
                />
              </div>
            )}
          </div>

          {/* Cartographic Route Key & Hint Strip */}
          <div className="flex flex-wrap items-center justify-between gap-3 px-1 text-xs text-[#57534E]">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
              <span className="flex items-center gap-2">
                <span className="inline-block h-0.5 w-5 bg-[#292524]" aria-hidden="true" />
                <span>Terrestrial dispersal</span>
              </span>
              <span className="flex items-center gap-2">
                <span className="inline-block h-0.5 w-5 bg-[#D97706]" aria-hidden="true" />
                <span>Littoral / coastal corridor</span>
              </span>
              <span className="flex items-center gap-2">
                <span
                  className="inline-block h-0.5 w-5 border-b-2 border-dashed border-[#0284C7]"
                  aria-hidden="true"
                />
                <span>Planned maritime crossing</span>
              </span>
              <span className="flex items-center gap-2">
                <span
                  className="inline-block h-2.5 w-3.5 border border-[#9D8B6A] bg-[#C4B495]"
                  aria-hidden="true"
                />
                <span>Exposed continental shelf</span>
              </span>
              <span className="flex items-center gap-2">
                <span
                  className="inline-block h-2.5 w-3.5 border border-[#92AEBF] bg-[#F3F7FA]"
                  aria-hidden="true"
                />
                <span>Quaternary ice sheet</span>
              </span>
            </div>

            <span className="font-mono text-[11px] text-[#57534E]">
              Select any marker for site monograph · Drag map to pan · Arrow keys scrub time
            </span>
          </div>

          {/* Precision Chronological Scrubber */}
          <ChronologicalScrubber
            currentKa={currentKa}
            onChangeKa={(ka) => {
              setIsPlaying(false);
              setCurrentKa(ka);
            }}
            climateState={climateState}
            epochs={EPOCH_CHAPTERS}
            currentEpoch={currentEpoch}
            onSelectEpoch={handleSelectEpoch}
            isPlaying={isPlaying}
            onTogglePlay={handleTogglePlay}
            tourDurationSec={tourDurationSec}
            onChangeTourDuration={setTourDurationSec}
          />

          {/* Interactive Recharts Quaternary MIS Temperature & Sea-Level Graph */}
          <PaleoclimateTelemetryChart
            currentKa={currentKa}
            onChangeKa={(ka) => {
              setIsPlaying(false);
              setCurrentKa(ka);
            }}
            climateState={climateState}
          />
        </section>

        {/* Exhibition Monograph Panel: Active Epoch Synthesis */}
        <section
          id="epochs"
          className="scroll-mt-20 border-t border-[#1C1917]/15 pt-8 pb-4"
        >
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="flex flex-wrap items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#57534E]">
                <span>Epoch {currentEpoch.number}</span>
                <span aria-hidden="true">·</span>
                <span>{currentEpoch.misLabel}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums text-[#9A3412]">
                  {currentEpoch.rangeKa[0]}–{currentEpoch.rangeKa[1]} ka BP
                </span>
              </div>
              <h2 className="mt-2 font-serif text-3xl font-semibold text-[#1C1917] sm:text-4xl">
                {currentEpoch.title}: {currentEpoch.headline}
              </h2>
              <p className="mt-3 max-w-2xl border border-[#1C1917]/12 bg-[#EFEAE0]/60 px-4 py-3 text-sm leading-relaxed text-[#1C1917]">
                <span className="font-mono text-[11px] uppercase tracking-wider text-[#9A3412] mr-2">
                  In Plain Terms ·
                </span>
                {currentEpoch.plainSummary}
              </p>
              <p className="mt-3.5 max-w-2xl text-base leading-relaxed text-[#292524]">
                {currentEpoch.synopsis}
              </p>
            </div>

            <div className="lg:col-span-5 border border-[#1C1917]/12 bg-[#EFEAE0]/60 p-5">
              <h3 className="font-mono text-xs font-medium uppercase tracking-wider text-[#57534E]">
                Key Paleoanthropological &amp; Climatic Findings
              </h3>
              <ul className="mt-3 divide-y divide-[#1C1917]/10 text-sm leading-relaxed text-[#1C1917]">
                {currentEpoch.keyDrivers.map((driver) => (
                  <li key={driver} className="py-2.5 first:pt-0 last:pb-0">
                    {driver}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Filterable Academic Site, Encounter & Paleoclimate Catalogue */}
        <section
          id="catalogue"
          className="scroll-mt-20 border-t border-[#1C1917]/15 pt-8 pb-8"
        >
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="font-mono text-xs uppercase tracking-wider text-[#57534E]">
                Exhibition Accession Index
              </p>
              <h2 className="mt-1 font-serif text-3xl font-semibold text-[#1C1917]">
                Sites, Encounters &amp; Paleoclimate Archive
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* Segmented Filter Control */}
              <div className="flex items-center gap-1 rounded-sm border border-[#1C1917]/15 bg-[#EFEAE0] p-1">
                {(
                  [
                    { id: 'all', label: 'All Records' },
                    { id: 'site', label: 'Sites' },
                    { id: 'encounter', label: 'Encounters' },
                    { id: 'climate', label: 'Climate' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setCatalogFilter(tab.id)}
                    className={`rounded-xs px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      catalogFilter === tab.id
                        ? 'bg-[#1C1917] text-[#F7F4EE]'
                        : 'text-[#57534E] hover:text-[#1C1917]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="relative">
                <Search
                  className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#57534E]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={catalogQuery}
                  onChange={(e) => setCatalogQuery(e.target.value)}
                  placeholder="Filter by site, region, taxon..."
                  aria-label="Filter exhibition records"
                  className="h-9 w-56 rounded-sm border border-[#1C1917]/20 bg-white pr-3 pl-8 text-xs text-[#1C1917] placeholder:text-[#78716C] focus:border-[#1C1917] focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredCatalog.map((pt) => {
              const isSelected = selectedPoint?.id === pt.id;
              const categoryText =
                pt.category === 'site'
                  ? 'Archaeological Site'
                  : pt.category === 'encounter'
                  ? 'Archaic Encounter'
                  : 'Paleoclimate Event';

              const accentBar =
                pt.category === 'site'
                  ? 'text-[#B45309]'
                  : pt.category === 'encounter'
                  ? 'text-[#9F1239]'
                  : 'text-[#1E3A8A]';

              return (
                <button
                  key={pt.id}
                  type="button"
                  onClick={() => handleJumpToPoint(pt)}
                  className={`group flex flex-col justify-between text-left border p-5 transition-colors ${
                    isSelected
                      ? 'border-[#1C1917] bg-white'
                      : 'border-[#1C1917]/15 bg-[#F7F4EE] hover:border-[#1C1917]/40 hover:bg-white'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 font-mono text-[11px] text-[#57534E]">
                      <span>
                        {pt.accessionCode} · <span className={accentBar}>{categoryText}</span>
                      </span>
                      <span className="tabular-nums font-medium text-[#1C1917]">
                        {pt.ageDisplay}
                      </span>
                    </div>

                    <h3 className="mt-2 font-serif text-xl font-semibold text-[#1C1917] group-hover:text-[#9A3412] transition-colors">
                      {pt.title}
                    </h3>
                    <p className="mt-0.5 text-xs font-medium text-[#9A3412]">
                      {pt.guidepost} <span className="text-[#57534E] font-normal">· {pt.modernPlace}</span>
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-[#44403C] line-clamp-3">
                      {pt.summary}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-[#1C1917]/10 pt-3 text-xs text-[#57534E]">
                    <span className="truncate pr-2">
                      {pt.citation.authors} ({pt.citation.year})
                    </span>
                    <span className="flex items-center gap-1 font-medium text-[#1C1917] shrink-0">
                      Inspect <ArrowUpRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {filteredCatalog.length === 0 && (
            <div className="mt-6 border border-[#1C1917]/15 bg-[#EFEAE0]/40 p-8 text-center text-sm text-[#57534E]">
              No exhibition records matched “{catalogQuery}”. Clear the filter to view all{' '}
              {ATLAS_POINTS.length} cataloged sites, encounters, and paleoclimate events.
            </div>
          )}
        </section>

        {/* Student User Guide, Visual Legend & Vocabulary Glossary */}
        <StudentGuideAndGlossary />
      </main>

      {/* Quiet Institutional Footer */}
      <footer className="border-t border-[#1C1917]/15 bg-[#EFEAE0] px-4 py-5 sm:px-6">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-4 text-xs text-[#57534E]">
          <div>
            <span className="font-serif text-sm font-semibold text-[#1C1917]">
              The Human Odyssey
            </span>
            <span className="mx-2" aria-hidden="true">
              ·
            </span>
            <span>
              Cartographic &amp; Paleoanthropological Exhibition Atlas (300 ka – Present)
            </span>
          </div>
          <button
            type="button"
            onClick={() => setIsMethodologyOpen(true)}
            className="flex items-center gap-1.5 font-medium text-[#1C1917] hover:text-[#9A3412] transition-colors"
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span>View Dating Methods &amp; Full Bibliography</span>
          </button>
        </div>
      </footer>

      <ExhibitionMethodologyModal
        isOpen={isMethodologyOpen}
        onClose={() => setIsMethodologyOpen(false)}
      />
    </div>
  );
}
