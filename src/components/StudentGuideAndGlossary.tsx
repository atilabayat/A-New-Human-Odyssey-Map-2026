import React, { useMemo, useState } from 'react';
import { Search, Compass, Clock, Layers, BookOpen } from 'lucide-react';
import {
  GLOSSARY_ENTRIES,
  GlossaryCategory,
  TIMESCALE_PRIMER,
} from '../data/glossaryData';

const CATEGORY_LABELS: Record<'all' | GlossaryCategory, string> = {
  all: 'All Terms',
  timescales: 'Timescales & Dating',
  paleogeography: 'Paleogeography & Climate',
  genomics: 'Genomics & Encounters',
  archaeology: 'Archaeology & Lithics',
};

const CATEGORY_DISPLAY: Record<GlossaryCategory, string> = {
  timescales: 'Timescales & Dating',
  paleogeography: 'Paleogeography & Climate',
  genomics: 'Genomics & Encounters',
  archaeology: 'Archaeology & Lithics',
};

export const StudentGuideAndGlossary: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState<'all' | GlossaryCategory>('all');
  const [searchTerm, setSearchTerm] = useState('');

  const filteredTerms = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return GLOSSARY_ENTRIES.filter((entry) => {
      if (activeCategory !== 'all' && entry.category !== activeCategory) return false;
      if (!q) return true;
      return (
        entry.term.toLowerCase().includes(q) ||
        (entry.abbreviation?.toLowerCase().includes(q) ?? false) ||
        entry.definition.toLowerCase().includes(q) ||
        entry.atlasRelevance.toLowerCase().includes(q)
      );
    });
  }, [activeCategory, searchTerm]);

  return (
    <section
      id="guide"
      className="scroll-mt-20 border-t border-[#1C1917]/15 pt-10 pb-8 space-y-10"
    >
      {/* Section Header */}
      <div className="max-w-3xl">
        <p className="font-mono text-xs uppercase tracking-wider text-[#57534E]">
          Student Primer · Cartographic Legend &amp; Vocabulary
        </p>
        <h2 className="mt-1 font-serif text-3xl font-semibold text-[#1C1917] sm:text-4xl">
          How to Read This Atlas &amp; Glossary of Terms
        </h2>
        <p className="mt-2.5 text-sm leading-relaxed text-[#44403C]">
          Designed for university survey courses and museum visitors alike, this reference guide
          explains how to operate the timeline, decode map symbols, and master the geochronological,
          climatic, and genetic vocabulary used throughout the exhibition.
        </p>
      </div>

      {/* Part 1: 4-Step Interactive User Guide */}
      <div>
        <h3 className="font-mono text-xs font-medium uppercase tracking-wider text-[#57534E]">
          01. Visitor &amp; Student User Guide
        </h3>
        <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          <div className="border border-[#1C1917]/15 bg-[#EFEAE0]/55 p-5">
            <div className="flex items-center gap-2 font-mono text-xs font-medium text-[#9A3412]">
              <Clock className="h-4 w-4" aria-hidden="true" />
              <span>Step 1 · Scrub Time</span>
            </div>
            <h4 className="mt-2 font-serif text-xl font-semibold text-[#1C1917]">
              Navigate 300,000 Years
            </h4>
            <p className="mt-2 text-xs leading-relaxed text-[#44403C]">
              Drag the bottom slider left-to-right from <strong>300 ka</strong> (oldest) to{' '}
              <strong>Present</strong>, press the Left/Right arrow keys, or click any of the six
              Epoch buttons. Watch the blue sea-level curve inside the track: deep troughs mark Ice
              Ages when oceans fell by ~120 meters.
            </p>
          </div>

          <div className="border border-[#1C1917]/15 bg-[#EFEAE0]/55 p-5">
            <div className="flex items-center gap-2 font-mono text-xs font-medium text-[#1E3A8A]">
              <Layers className="h-4 w-4" aria-hidden="true" />
              <span>Step 2 · Observe Coastlines</span>
            </div>
            <h4 className="mt-2 font-serif text-xl font-semibold text-[#1C1917]">
              Toggle Environmental Layers
            </h4>
            <p className="mt-2 text-xs leading-relaxed text-[#44403C]">
              Use the layer strip above the map to isolate <strong>Paleo-Shelves</strong> (tan land
              bridges exposed during low sea levels), <strong>Ice Sheets</strong> (hatched white
              glaciers), and migration routes. Use <strong>Chronological Reveal</strong> to watch
              sites appear in sequence or switch to <strong>All Eras Visible</strong>.
            </p>
          </div>

          <div className="border border-[#1C1917]/15 bg-[#EFEAE0]/55 p-5">
            <div className="flex items-center gap-2 font-mono text-xs font-medium text-[#B45309]">
              <Compass className="h-4 w-4" aria-hidden="true" />
              <span>Step 3 · Zoom Regions</span>
            </div>
            <h4 className="mt-2 font-serif text-xl font-semibold text-[#1C1917]">
              Focus on Key Corridors
            </h4>
            <p className="mt-2 text-xs leading-relaxed text-[#44403C]">
              Click regional presets in the top-left corner of the map (such as{' '}
              <em>Africa &amp; Levant</em> or <em>Sahul &amp; Sunda</em>), drag anywhere to pan,
              or zoom up to 4.2× to inspect closely clustered caves and coastal crossings. Hover
              over any route arrow to read its dispersal summary.
            </p>
          </div>

          <div className="border border-[#1C1917]/15 bg-[#EFEAE0]/55 p-5">
            <div className="flex items-center gap-2 font-mono text-xs font-medium text-[#9F1239]">
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              <span>Step 4 · Inspect Dossiers</span>
            </div>
            <h4 className="mt-2 font-serif text-xl font-semibold text-[#1C1917]">
              Open Site Monographs
            </h4>
            <p className="mt-2 text-xs leading-relaxed text-[#44403C]">
              Click any circular, diamond, or triangular marker to open its academic dossier with
              dating methods, stone/bone toolkits, ancient DNA evidence, and peer-reviewed
              citations. Use <em>Synchronize Map to Peak Horizon</em> to jump straight to that
              site’s primary era.
            </p>
          </div>
        </div>
      </div>

      {/* Part 2: Visual Cartographic Legend & Geological Timescale Primer */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Visual Cartographic Legend */}
        <div className="lg:col-span-5 border border-[#1C1917]/15 bg-white p-5">
          <h3 className="font-mono text-xs font-medium uppercase tracking-wider text-[#57534E]">
            02. Visual Map Legend
          </h3>
          <p className="mt-1 text-xs text-[#57534E]">
            Markers encode evidence categories using distinct geometric shapes as well as color.
          </p>

          <dl className="mt-4 divide-y divide-[#1C1917]/10 text-xs">
            <div className="flex items-center gap-3.5 py-2.5">
              <dt className="flex w-9 shrink-0 items-center justify-center">
                <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
                  <circle cx="12" cy="12" r="8" fill="#D97706" stroke="#1C1917" strokeWidth="1.5" />
                  <circle cx="12" cy="12" r="2.6" fill="#FFFBEB" />
                </svg>
              </dt>
              <dd>
                <span className="font-semibold text-[#1C1917]">Archaeological &amp; Fossil Site</span>
                <p className="text-[#57534E]">
                  Excavated hominin fossils, stone toolkits, burials, or early symbolic artifacts.
                </p>
              </dd>
            </div>

            <div className="flex items-center gap-3.5 py-2.5">
              <dt className="flex w-9 shrink-0 items-center justify-center">
                <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
                  <rect
                    x="5.5"
                    y="5.5"
                    width="13"
                    height="13"
                    rx="1.5"
                    transform="rotate(45 12 12)"
                    fill="#BE123C"
                    stroke="#1C1917"
                    strokeWidth="1.5"
                  />
                  <circle cx="12" cy="12" r="2" fill="#FFE4E6" />
                </svg>
              </dt>
              <dd>
                <span className="font-semibold text-[#1C1917]">Archaic Hominin Encounter</span>
                <p className="text-[#57534E]">
                  Genetic or fossil evidence of interbreeding with Neanderthals, Denisovans, or
                  archaic African lineages.
                </p>
              </dd>
            </div>

            <div className="flex items-center gap-3.5 py-2.5">
              <dt className="flex w-9 shrink-0 items-center justify-center">
                <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
                  <polygon
                    points="12,3.5 20.5,19 3.5,19"
                    fill="#2563EB"
                    stroke="#1C1917"
                    strokeWidth="1.5"
                    strokeLinejoin="round"
                  />
                </svg>
              </dt>
              <dd>
                <span className="font-semibold text-[#1C1917]">Paleoclimate &amp; Land-Bridge Event</span>
                <p className="text-[#57534E]">
                  Monsoon corridors, megadroughts, volcanic eruptions (Toba), or shelf emergence.
                </p>
              </dd>
            </div>

            <div className="flex items-center gap-3.5 py-2.5">
              <dt className="flex w-9 shrink-0 items-center justify-center">
                <span className="h-4 w-7 border border-[#9D8B6A] bg-[#C4B495]" aria-hidden="true" />
              </dt>
              <dd>
                <span className="font-semibold text-[#1C1917]">Exposed Pleistocene Continental Shelf</span>
                <p className="text-[#57534E]">
                  Dry land revealed when sea level falls below -35 m to -50 m (vs. dark blue
                  submerged shelf).
                </p>
              </dd>
            </div>

            <div className="flex items-center gap-3.5 py-2.5">
              <dt className="flex w-9 shrink-0 items-center justify-center">
                <span className="h-4 w-7 border border-[#92AEBF] bg-[#F3F7FA]" aria-hidden="true" />
              </dt>
              <dd>
                <span className="font-semibold text-[#1C1917]">Quaternary Ice Sheet</span>
                <p className="text-[#57534E]">
                  Continental glaciation expanding and contracting dynamically with global ice
                  volume.
                </p>
              </dd>
            </div>

            <div className="flex items-center gap-3.5 py-2.5">
              <dt className="flex w-9 shrink-0 items-center justify-center">
                <span className="h-4 w-7 border border-[#4E7A4D] bg-[#5B8C5A]/45" aria-hidden="true" />
              </dt>
              <dd>
                <span className="font-semibold text-[#1C1917]">Humid Savanna Corridor ("Green Sahara")</span>
                <p className="text-[#57534E]">
                  Temporary monsoonal greening across North Africa and Arabia during MIS 5 and Early
                  Holocene.
                </p>
              </dd>
            </div>
          </dl>
        </div>

        {/* Geological & Radiometric Timescale Primer */}
        <div className="lg:col-span-7 border border-[#1C1917]/15 bg-[#EFEAE0]/50 p-5 flex flex-col justify-between">
          <div>
            <h3 className="font-mono text-xs font-medium uppercase tracking-wider text-[#57534E]">
              03. Quaternary Timescale Primer
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[#44403C]">
              All dates in this exhibition use <strong className="font-mono">ka</strong> (thousands
              of years before 1950 CE). Note that timelines count downward toward today:{' '}
              <span className="font-mono">300 ka</span> is older than{' '}
              <span className="font-mono">50 ka</span>, and odd Marine Isotope Stages (MIS 9, 7, 5,
              3, 1) are warmer than even glacial stages (MIS 8, 6, 4, 2).
            </p>

            <div className="mt-4 space-y-3">
              {TIMESCALE_PRIMER.map((band) => (
                <div
                  key={band.id}
                  className="border border-[#1C1917]/12 bg-[#F7F4EE] p-3.5"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div className="flex items-baseline gap-2">
                      <span className="font-serif text-lg font-semibold text-[#1C1917]">
                        {band.epoch}
                      </span>
                      <span className="text-xs text-[#57534E]">· {band.subdivision}</span>
                    </div>
                    <div className="font-mono text-xs tabular-nums text-[#9A3412]">
                      {band.range} · {band.misSpan}
                    </div>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#44403C]">{band.summary}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Chronometric Uncertainty Explainer */}
          <div className="mt-4 border-t border-[#1C1917]/12 pt-3 text-xs text-[#57534E]">
            <span className="font-semibold text-[#1C1917]">Reading error margins (±): </span>
            A date written <span className="font-mono text-[#1C1917]">315 ± 34 ka</span> means
            statistical laboratory uncertainty places the true age most likely between 281,000 and
            349,000 years ago.
          </div>
        </div>
      </div>

      {/* Part 3: Searchable & Categorized Vocabulary Glossary */}
      <div>
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <h3 className="font-mono text-xs font-medium uppercase tracking-wider text-[#57534E]">
              04. Academic Vocabulary &amp; Key Concepts ({GLOSSARY_ENTRIES.length} Terms)
            </h3>
            <p className="mt-1 text-sm text-[#44403C]">
              Search or filter definitions for dating methods, paleogeography, genetics, and stone
              tool traditions.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex flex-wrap items-center gap-1 rounded-sm border border-[#1C1917]/15 bg-[#EFEAE0] p-1">
              {(Object.keys(CATEGORY_LABELS) as ('all' | GlossaryCategory)[]).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`rounded-xs px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    activeCategory === cat
                      ? 'bg-[#1C1917] text-[#F7F4EE]'
                      : 'text-[#57534E] hover:text-[#1C1917]'
                  }`}
                >
                  {CATEGORY_LABELS[cat]}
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
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search glossary terms..."
                aria-label="Search glossary terms"
                className="h-9 w-56 rounded-sm border border-[#1C1917]/20 bg-white pr-3 pl-8 text-xs text-[#1C1917] placeholder:text-[#78716C] focus:border-[#1C1917] focus:outline-none"
              />
            </div>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredTerms.map((item) => (
            <article
              key={item.id}
              className="flex flex-col justify-between border border-[#1C1917]/15 bg-white p-5"
            >
              <div>
                <div className="flex items-baseline justify-between gap-2 font-mono text-[11px] text-[#57534E]">
                  <span>{CATEGORY_DISPLAY[item.category]}</span>
                  {item.abbreviation && (
                    <span className="font-medium text-[#9A3412]">{item.abbreviation}</span>
                  )}
                </div>
                <h4 className="mt-1.5 font-serif text-xl font-semibold text-[#1C1917]">
                  {item.term}
                </h4>
                <p className="mt-2 text-xs leading-relaxed text-[#292524]">{item.definition}</p>
              </div>

              <div className="mt-3.5 border-t border-[#1C1917]/10 pt-2.5 text-[11px] leading-relaxed text-[#57534E]">
                <span className="font-semibold text-[#1C1917]">In this atlas: </span>
                {item.atlasRelevance}
              </div>
            </article>
          ))}
        </div>

        {filteredTerms.length === 0 && (
          <div className="mt-4 border border-[#1C1917]/15 bg-[#EFEAE0]/40 p-8 text-center text-sm text-[#57534E]">
            No glossary terms matched “{searchTerm}”. Clear the search field to browse all{' '}
            {GLOSSARY_ENTRIES.length} academic terms.
          </div>
        )}
      </div>
    </section>
  );
};
