import React from 'react';
import { X, Crosshair, BookOpen, Dna, Compass } from 'lucide-react';
import { AtlasPoint } from '../types/atlas';

interface AcademicDossierProps {
  point: AtlasPoint;
  onClose: () => void;
  onJumpToPeak: (ka: number) => void;
}

export const AcademicDossier: React.FC<AcademicDossierProps> = ({
  point,
  onClose,
  onJumpToPeak,
}) => {
  const categoryLabel =
    point.category === 'site'
      ? 'Archaeological & Fossil Site'
      : point.category === 'encounter'
      ? 'Archaic Hominin Encounter'
      : 'Paleoclimate & Biogeographic Event';

  const accentTextColor =
    point.category === 'site'
      ? 'text-[#B45309]'
      : point.category === 'encounter'
      ? 'text-[#9F1239]'
      : 'text-[#1E3A8A]';

  return (
    <aside
      aria-label={`Academic dossier for ${point.title}`}
      className="flex h-full flex-col border border-[#1C1917]/15 bg-[#F7F4EE] text-[#1C1917]"
    >
      {/* Monograph Header */}
      <div className="flex items-start justify-between gap-4 border-b border-[#1C1917]/12 bg-[#EFEAE0] px-5 py-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-[#57534E]">
            <span className="font-medium text-[#1C1917]">{point.accessionCode}</span>
            <span aria-hidden="true">·</span>
            <span className={accentTextColor}>{categoryLabel}</span>
          </div>
          <h2 className="mt-1 font-serif text-2xl font-semibold leading-tight text-[#1C1917]">
            {point.title}
          </h2>
          <p className="mt-0.5 text-xs font-medium text-[#57534E]">{point.subtitle}</p>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close site monograph"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-sm border border-[#1C1917]/15 bg-[#F7F4EE] text-[#1C1917] hover:bg-white transition-colors"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Scrollable Monograph Body */}
      <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
        {/* Structured Museum Accession Metadata Grid */}
        <dl className="divide-y divide-[#1C1917]/10 border-y border-[#1C1917]/12 text-xs">
          <div className="flex items-baseline justify-between gap-4 py-2">
            <dt className="text-[#57534E]">Chronometric Age</dt>
            <dd className="font-mono font-medium tabular-nums text-[#1C1917] text-right">
              {point.ageDisplay}
            </dd>
          </div>
          <div className="flex items-baseline justify-between gap-4 py-2">
            <dt className="text-[#57534E]">Isotope Stage</dt>
            <dd className="font-mono tabular-nums text-[#1C1917] text-right">{point.misStage}</dd>
          </div>
          <div className="flex items-baseline justify-between gap-4 py-2">
            <dt className="text-[#57534E]">Modern Geography</dt>
            <dd className="text-[#1C1917] text-right font-medium">{point.modernPlace}</dd>
          </div>
          <div className="flex items-baseline justify-between gap-4 py-2">
            <dt className="text-[#57534E]">Region &amp; Context</dt>
            <dd className="text-[#1C1917] text-right">{point.region}</dd>
          </div>
          <div className="flex items-baseline justify-between gap-4 py-2">
            <dt className="text-[#57534E]">Coordinates</dt>
            <dd className="font-mono tabular-nums text-[#1C1917] text-right">
              {Math.abs(point.coordinates[1]).toFixed(2)}°{point.coordinates[1] >= 0 ? 'N' : 'S'},{' '}
              {Math.abs(point.coordinates[0]).toFixed(2)}°{point.coordinates[0] >= 0 ? 'E' : 'W'}
            </dd>
          </div>
          <div className="py-2">
            <dt className="text-[#57534E]">Dating Methodology</dt>
            <dd className="mt-0.5 text-[#1C1917] leading-relaxed">{point.datingMethod}</dd>
          </div>
        </dl>

        {/* Jump to Peak Horizon Button */}
        <button
          type="button"
          onClick={() => onJumpToPeak(point.peakKa)}
          className="flex w-full items-center justify-center gap-2 rounded-sm border border-[#1C1917]/20 bg-[#EFEAE0] px-3 py-2 text-xs font-semibold text-[#1C1917] hover:bg-[#1C1917] hover:text-[#F7F4EE] transition-colors"
        >
          <Crosshair className="h-3.5 w-3.5" />
          <span>Synchronize Map to Peak Horizon ({point.peakKa} ka)</span>
        </button>

        {/* Plain-Language Guidepost for Junior Readers */}
        <div className="border border-[#1C1917]/15 bg-[#EFEAE0]/75 p-3.5">
          <div className="flex items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-wider text-[#9A3412]">
            <span>At a Glance</span>
            <span>{point.guidepost}</span>
          </div>
          <p className="mt-1.5 text-sm leading-relaxed text-[#1C1917]">
            {point.plainTakeaway}
          </p>
        </div>

        {/* Curatorial Synthesis */}
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#57534E]">
            Academic Synthesis
          </h3>
          <p className="mt-1.5 text-sm leading-relaxed text-[#1C1917]">{point.summary}</p>
          <p className="mt-2.5 text-xs leading-relaxed text-[#44403C]">
            {point.academicAnalysis}
          </p>
        </div>

        {/* Material Assemblage */}
        <div className="border-t border-[#1C1917]/10 pt-4">
          <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#57534E]">
            <Compass className="h-3.5 w-3.5" />
            <span>Diagnostic Evidence &amp; Assemblages</span>
          </h3>
          <ul className="mt-2 space-y-1.5 text-xs text-[#1C1917]">
            {point.assemblages.map((item) => (
              <li key={item} className="flex items-baseline gap-2">
                <span className="font-mono text-[#9A3412]" aria-hidden="true">
                  —
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Paleogenomic & Paleoclimate Context */}
        <div className="space-y-3 border-t border-[#1C1917]/10 pt-4">
          <div>
            <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#57534E]">
              <Dna className="h-3.5 w-3.5" />
              <span>Paleogenomic Context</span>
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[#44403C]">{point.genomicsNote}</p>
          </div>
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#57534E]">
              Paleoenvironmental Regime
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[#44403C]">
              {point.paleoclimateContext}
            </p>
          </div>
        </div>

        {/* Primary Literature Citation */}
        <div className="border-t border-[#1C1917]/12 bg-[#EFEAE0]/70 p-3.5">
          <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#57534E]">
            <BookOpen className="h-3.5 w-3.5" />
            <span>Primary Peer-Reviewed Reference</span>
          </h3>
          <p className="mt-1.5 text-xs leading-relaxed text-[#1C1917]">
            <span className="font-semibold">{point.citation.authors}</span> ({point.citation.year}).{' '}
            <em>{point.citation.title}.</em>{' '}
            <span className="font-medium text-[#9A3412]">{point.citation.journal}</span>.
          </p>
          <p className="mt-1 font-mono text-[11px] text-[#57534E]">
            Method note: {point.citation.referenceNote}
          </p>
        </div>

        <div className="pt-1 pb-2 text-right">
          <a
            href="#guide"
            className="text-xs font-medium text-[#1E3A8A] hover:underline underline-offset-4"
          >
            Unfamiliar terms? Open Legend &amp; Glossary →
          </a>
        </div>
      </div>
    </aside>
  );
};
