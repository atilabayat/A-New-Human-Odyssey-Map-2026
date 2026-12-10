import React from 'react';
import { X } from 'lucide-react';
import { ATLAS_POINTS } from '../data/odysseyData';

interface ExhibitionMethodologyModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ExhibitionMethodologyModal: React.FC<ExhibitionMethodologyModalProps> = ({
  isOpen,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1917]/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="methodology-modal-title"
    >
      <div className="max-h-[88vh] w-full max-w-3xl overflow-y-auto border border-[#1C1917]/20 bg-[#F7F4EE] text-[#1C1917] shadow-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#1C1917]/15 bg-[#EFEAE0] px-6 py-4">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-wider text-[#57534E]">
              Curatorial Notes &amp; Geochronological Standards
            </p>
            <h2 id="methodology-modal-title" className="font-serif text-2xl font-semibold">
              Methodology, Paleoclimate Proxies &amp; Bibliography
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close methodology dialog"
            className="flex h-9 w-9 items-center justify-center rounded-sm border border-[#1C1917]/20 bg-[#F7F4EE] hover:bg-white transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-6 p-6 text-sm leading-relaxed">
          <div>
            <h3 className="font-serif text-xl font-semibold text-[#1C1917]">
              01. Cartographic Projection &amp; Sea-Level Reconstruction
            </h3>
            <p className="mt-2 text-[#44403C]">
              The exhibition employs a Natural Earth projection centered on 152°E so that Africa, Eurasia,
              Wallacea, Sahul, Beringia, and the Americas form an unbroken geographic continuum. Dynamic
              continental shelf polygons (Sundaland, Sahul, Beringia, Doggerland, Persian Gulf Oasis)
              emerge whenever global eustatic sea level drops below bathymetric shelf thresholds along the
              synthesized Spratt &amp; Lisiecki (2016) and LR04 benthic δ¹⁸O curve.
            </p>
          </div>

          <div className="border-t border-[#1C1917]/10 pt-5">
            <h3 className="font-serif text-xl font-semibold text-[#1C1917]">
              02. Chronometric Conventions
            </h3>
            <dl className="mt-3 grid gap-3 sm:grid-cols-2 text-xs">
              <div className="border border-[#1C1917]/12 bg-[#EFEAE0]/50 p-3">
                <dt className="font-mono font-semibold text-[#1C1917]">ka BP / cal yr BP</dt>
                <dd className="mt-1 text-[#44403C]">
                  Thousands of calibrated years before 1950 CE. Radiocarbon (AMS ¹⁴C) reaches ~50 ka;
                  older horizons rely on OSL, TL, ESR, U-series, and ⁴⁰Ar/³⁹Ar tephrochronology.
                </dd>
              </div>
              <div className="border border-[#1C1917]/12 bg-[#EFEAE0]/50 p-3">
                <dt className="font-mono font-semibold text-[#1C1917]">Marine Isotope Stages (MIS)</dt>
                <dd className="mt-1 text-[#44403C]">
                  Alternating warm interglacials (odd numbers: MIS 9, 7, 5e, 3, 1) and cold glacials
                  (even numbers: MIS 8, 6, 4, 2) derived from deep-sea benthic foraminifera oxygen isotopes.
                </dd>
              </div>
            </dl>
          </div>

          <div className="border-t border-[#1C1917]/10 pt-5">
            <h3 className="font-serif text-xl font-semibold text-[#1C1917]">
              03. Selected Primary Literature ({ATLAS_POINTS.length} Cataloged Records)
            </h3>
            <ul className="mt-3 divide-y divide-[#1C1917]/10 text-xs">
              {ATLAS_POINTS.map((pt) => (
                <li key={pt.id} className="py-2.5">
                  <span className="font-mono text-[11px] text-[#9A3412] mr-2">
                    [{pt.accessionCode}]
                  </span>
                  <span className="font-semibold">{pt.citation.authors}</span> ({pt.citation.year}).{' '}
                  {pt.citation.title}. <em>{pt.citation.journal}</em>.
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
