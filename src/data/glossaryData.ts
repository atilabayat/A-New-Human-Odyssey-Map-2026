export type GlossaryCategory =
  | 'timescales'
  | 'paleogeography'
  | 'genomics'
  | 'archaeology';

export interface GlossaryEntry {
  id: string;
  term: string;
  abbreviation?: string;
  category: GlossaryCategory;
  definition: string;
  atlasRelevance: string;
}

export interface TimescaleBand {
  id: string;
  epoch: string;
  subdivision: string;
  range: string;
  misSpan: string;
  summary: string;
}

export const TIMESCALE_PRIMER: TimescaleBand[] = [
  {
    id: 'chibanian',
    epoch: 'Middle Pleistocene',
    subdivision: 'Chibanian Stage',
    range: '774 – 129 ka',
    misSpan: 'MIS 19 – MIS 6',
    summary:
      'Encompasses the pan-African emergence of Homo sapiens (Jebel Irhoud ~315 ka, Omo I ~233 ka), early Middle Stone Age innovation, and the severe MIS 6 glaciation.',
  },
  {
    id: 'late_pleistocene',
    epoch: 'Late Pleistocene',
    subdivision: 'Tarantian / Upper Pleistocene',
    range: '129 – 11.7 ka',
    misSpan: 'MIS 5e – MIS 2',
    summary:
      'Begins with the warm Eemian interglacial (MIS 5e), spans the main ~60–50 ka Out-of-Africa expansion, Sahul crossing, archaic admixture, and peaks in cold at the Last Glacial Maximum (~21 ka).',
  },
  {
    id: 'holocene',
    epoch: 'Holocene Epoch',
    subdivision: 'Post-Glacial Interglacial',
    range: '11.7 ka – Present',
    misSpan: 'MIS 1',
    summary:
      'Follows the abrupt Younger Dryas cold reversal. Rapid warming and meltwater flooded continental shelves (Beringia, Doggerland, Sundaland) as agriculture and Polynesian voyaging unfolded.',
  },
];

export const GLOSSARY_ENTRIES: GlossaryEntry[] = [
  // TIMESCALES & DATING
  {
    id: 'ka_bp',
    term: 'Kiloannum Before Present',
    abbreviation: 'ka / ka BP',
    category: 'timescales',
    definition:
      'A unit equal to 1,000 years ago. In archaeology and Quaternary geology, "Present" (BP) is standardized to the year 1950 CE—before atmospheric nuclear weapons testing altered global radiocarbon ratios.',
    atlasRelevance:
      'The timeline scrubber spans 300 ka (300,000 years ago) on the left to 0 ka (Present) on the right.',
  },
  {
    id: 'cal_yr_bp',
    term: 'Calibrated Years Before Present',
    abbreviation: 'cal yr BP',
    category: 'timescales',
    definition:
      'Radiocarbon (¹⁴C) ages adjusted against independent calibration curves (such as tree rings, corals, and lake varves) because atmospheric ¹⁴C production has fluctuated over Earth history.',
    atlasRelevance:
      'Sites younger than ~50 ka (such as Ust’-Ishim, Bacho Kiro, and White Sands) report calibrated ¹⁴C dates.',
  },
  {
    id: 'mis',
    term: 'Marine Isotope Stage',
    abbreviation: 'MIS',
    category: 'timescales',
    definition:
      'Global climate cycles inferred from oxygen isotope ratios (δ¹⁸O) preserved in deep-sea foraminifera shells. Odd numbers (MIS 1, 3, 5, 7, 9) mark warmer interglacials or interstadials; even numbers (MIS 2, 4, 6, 8) mark cold glacial stages when heavy ¹⁶O-depleted ice built up on land.',
    atlasRelevance:
      'Every time step in the telemetry bar and every site dossier lists its corresponding MIS climate stage.',
  },
  {
    id: 'osl',
    term: 'Optically Stimulated Luminescence',
    abbreviation: 'OSL',
    category: 'timescales',
    definition:
      'A trapped-charge dating technique measuring when buried quartz or feldspar sand grains were last exposed to sunlight. Essential for dating sediments older than the ~50 ka radiocarbon limit.',
    atlasRelevance:
      'Used to date Pinnacle Point, Blombos Cave, Madjedbebe (~65 ka), and Lake Mungo (~42 ka).',
  },
  {
    id: 'ams_14c',
    term: 'Accelerator Mass Spectrometry Radiocarbon',
    abbreviation: 'AMS ¹⁴C',
    category: 'timescales',
    definition:
      'High-precision radiocarbon dating that counts ¹⁴C atoms directly in milligram-sized organic samples (bone collagen, charcoal, seeds). Reliable back to ~50–55 ka.',
    atlasRelevance:
      'Dates Upper Paleolithic burials, Chauvet charcoal art, White Sands pollen/seeds, and Göbekli Tepe.',
  },
  {
    id: 'u_series',
    term: 'Uranium-Series & ESR Dating',
    abbreviation: 'U-Th / ESR',
    category: 'timescales',
    definition:
      'Uranium-series measures radioactive decay of uranium into thorium in carbonates (stalagmites, corals) or tooth enamel; Electron Spin Resonance (ESR) measures accumulated radiation damage in tooth crystals over 10,000 to >500,000 years.',
    atlasRelevance:
      'Key to dating Misliya (~185 ka), Apidima (~210 ka), Al Wusta (~85 ka), and Jebel Irhoud.',
  },
  {
    id: 'ar_ar',
    term: 'Argon–Argon Tephrochronology',
    abbreviation: '⁴⁰Ar/³⁹Ar',
    category: 'timescales',
    definition:
      'Radiometric dating of potassium-bearing volcanic minerals (sanidine, pumice) in volcanic ash layers (tephra) bracketing fossil horizons, often accurate across hundreds of thousands to millions of years.',
    atlasRelevance:
      'Dated the Shala volcanic tuff above Omo I (~233 ka) and the Younger Toba eruption (~73.9 ka).',
  },

  // PALEOGEOGRAPHY & CLIMATE
  {
    id: 'eustatic_sea_level',
    term: 'Eustatic Sea Level & Continental Shelves',
    abbreviation: 'msl anomaly',
    category: 'paleogeography',
    definition:
      'Global changes in ocean volume caused by the growth and melting of continental ice sheets. During glacial maxima, locked-up water lowered oceans by up to 122 meters, turning shallow coastal shelves into dry plains.',
    atlasRelevance:
      'Move the slider to ~21 ka or ~140 ka to watch Sahul, Sundaland, Beringia, and Doggerland emerge above sea level.',
  },
  {
    id: 'sahul',
    term: 'Sahul',
    category: 'paleogeography',
    definition:
      'The Pleistocene paleocontinent uniting modern Australia, New Guinea, and Tasmania whenever global sea level dropped more than ~50 meters below present.',
    atlasRelevance:
      'Settled by ~65 ka (Madjedbebe); remained separated from Sundaland by deep Wallacean ocean trenches.',
  },
  {
    id: 'sundaland',
    term: 'Sundaland',
    category: 'paleogeography',
    definition:
      'The vast exposed lowland shelf connecting the Malay Peninsula, Sumatra, Java, and Borneo to mainland Southeast Asia during Pleistocene lowstands.',
    atlasRelevance:
      'Formed a continuous terrestrial corridor supporting sites like Niah Cave before Holocene sea-level rise flooded the Java Sea.',
  },
  {
    id: 'wallacea',
    term: 'Wallacea',
    category: 'paleogeography',
    definition:
      'The biogeographic zone of deep-water islands (Sulawesi, Lombok, Flores, Timor) between Sundaland and Sahul that never connected by land bridges even at maximum glaciation.',
    atlasRelevance:
      'Proves early humans (~65 ka) built seaworthy watercraft capable of planned open-ocean voyages.',
  },
  {
    id: 'beringia',
    term: 'Beringia & the Beringian Standstill',
    category: 'paleogeography',
    definition:
      'The 1,000-km-wide unglaciated steppe-tundra plain linking Siberia and Alaska when sea level dropped below -45 m. The "Standstill" model proposes ancestral Native Americans lived isolated here for millennia during the LGM before moving south.',
    atlasRelevance:
      'Visible as a broad land bridge connecting Asia and North America between ~35 ka and ~11 ka.',
  },
  {
    id: 'doggerland',
    term: 'Doggerland',
    category: 'paleogeography',
    definition:
      'The submerged prehistoric landscape beneath today’s North Sea and English Channel that connected Great Britain to continental Europe until ~8.2 ka.',
    atlasRelevance:
      'Emerges during glacial intervals and disappears rapidly during Early Holocene Meltwater Pulses.',
  },
  {
    id: 'lgm',
    term: 'Last Glacial Maximum',
    abbreviation: 'LGM (~21 ka)',
    category: 'paleogeography',
    definition:
      'The peak cold phase of the last Ice Age (~26–19 ka), when kilometer-thick Laurentide and Fennoscandian ice sheets covered much of North America and northern Europe, global temperatures averaged ~4.7°C cooler, and sea level stood -122 m lower.',
    atlasRelevance:
      'Select Epoch 05 ("Glacial Maximum & Beringia") to inspect maximum ice extent and exposed shelves.',
  },
  {
    id: 'green_sahara',
    term: 'Green Sahara & Orbital Precession',
    category: 'paleogeography',
    definition:
      'Periodic 21,000-year wobbles in Earth’s rotational axis (precession) intensified summer African and Arabian monsoons, transforming hyper-arid deserts into savanna corridors filled with mega-lakes.',
    atlasRelevance:
      'Shaded in subtle sage green on the map during MIS 5e/5c/5a (130–75 ka) and the Early Holocene.',
  },
  {
    id: 'younger_dryas',
    term: 'Younger Dryas',
    abbreviation: 'YD (12.9 – 11.7 ka)',
    category: 'paleogeography',
    definition:
      'An abrupt millennium-long return to near-glacial cold across the North Atlantic just as Earth was warming out of the Ice Age, likely triggered by meltwater disrupting ocean circulation.',
    atlasRelevance:
      'Directly preceded the stabilization of Holocene climates and the earliest Neolithic monuments (Göbekli Tepe).',
  },

  // GENOMICS & ENCOUNTERS
  {
    id: 'introgression',
    term: 'Archaic Introgression (Admixture)',
    category: 'genomics',
    definition:
      'The incorporation of genetic material from one hominin lineage into another through interbreeding and subsequent backcrossing. Modern non-Africans carry ~1.8–2.4% Neanderthal DNA, while Indigenous Australians and Melanesians additionally carry ~3–6% Denisovan DNA.',
    atlasRelevance:
      'Represented by crimson diamond markers across Southwest Asia, Romania (Oase), Siberia (Denisova), and Africa.',
  },
  {
    id: 'adna_zooms',
    term: 'Ancient DNA & ZooMS',
    abbreviation: 'aDNA / ZooMS',
    category: 'genomics',
    definition:
      'Ancient DNA extracts degraded genetic sequences from Pleistocene bone or cave sediment; ZooMS (Zooarchaeology by Mass Spectrometry) rapidly screens tiny undiagnostic bone fragments by collagen peptide fingerprints to identify rare human remains.',
    atlasRelevance:
      'ZooMS identified the earliest Upper Paleolithic Homo sapiens fragments at Bacho Kiro Cave (~45 ka).',
  },
  {
    id: 'epas1',
    term: 'Adaptive Introgression (e.g., EPAS1)',
    category: 'genomics',
    definition:
      'Natural selection retaining beneficial archaic alleles after interbreeding. A classic example is the Denisovan-derived EPAS1 gene variant, which regulates hemoglobin response to low oxygen at high altitude in modern Tibetans.',
    atlasRelevance:
      'Documented in the Denisova Cave and Eastern Eurasian encounter dossiers.',
  },
  {
    id: 'haplogroups',
    term: 'Lineages, Clades & Basal Splits',
    category: 'genomics',
    definition:
      'Genetic family trees reconstructed from uniparental markers (mitochondrial DNA passed maternally, Y-chromosomes paternally) and whole nuclear genomes. A "basal" lineage branched off early before later populations diversified.',
    atlasRelevance:
      'Ust’-Ishim (~45 ka) represents a basal Eurasian lineage near the split between European and East Asian ancestries.',
  },

  // ARCHAEOLOGY & LITHICS
  {
    id: 'msa',
    term: 'Middle Stone Age',
    abbreviation: 'MSA',
    category: 'archaeology',
    definition:
      'The African archaeological period (~300–30 ka) parallel to the European Middle Paleolithic, characterized by prepared-core points, hafted projectiles, heat-treated stone, shell beads, and ochre pigments.',
    atlasRelevance:
      'Associated with Jebel Irhoud, Omo I, Herto, Pinnacle Point, and Blombos Cave.',
  },
  {
    id: 'levallois',
    term: 'Levallois Prepared-Core Technique',
    category: 'archaeology',
    definition:
      'A sophisticated flintknapping method where stoneworkers carefully shaped a stone core like a tortoise shell before striking off a predetermined flake or point of exact size and shape.',
    atlasRelevance:
      'Shared across early Homo sapiens sites from Morocco (Jebel Irhoud) to the Levant (Misliya) and Arabia (Al Wusta).',
  },
  {
    id: 'iup',
    term: 'Initial & Early Upper Paleolithic',
    abbreviation: 'IUP / Aurignacian',
    category: 'archaeology',
    definition:
      'Eurasian blade-based stone, bone, and antler toolkits emerging ~47–35 ka, accompanied by perforated tooth pendants, ivory figurines, and cave paintings (Chauvet).',
    atlasRelevance:
      'Marks the sustained expansion of Homo sapiens across Eurasia during MIS 3.',
  },
  {
    id: 'kelp_highway',
    term: 'Pacific "Kelp Highway" Hypothesis',
    category: 'archaeology',
    definition:
      'The model proposing that early Americans traveled southward from Beringia along productive Pacific nearshore kelp forests rich in fish, shellfish, and sea mammals before interior ice-free corridors opened.',
    atlasRelevance:
      'Explains coastal-adapted sites like Monte Verde II (~14.5 ka) in Chile containing nine species of marine seaweed.',
  },
];
