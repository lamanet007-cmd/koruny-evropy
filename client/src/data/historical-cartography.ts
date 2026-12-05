/**
 * Provenance registry for historical political geography used by Koruny Evropy.
 *
 * IMPORTANT: these records describe available source material, not geometry already
 * shipped in the game. A source must be downloaded, transformed and validated before
 * it can be rendered as an in-game historical border layer.
 */
export const HISTORICAL_CARTOGRAPHY = {
  status: "research",
  availableVectorReconstructions: [
    {
      id: "bohemian-crown-1400",
      label: "Země Koruny české kolem roku 1400",
      year: 1400,
      authors: "Michal Vokurka; Tereza Dufková",
      institution: "Akademie věd České republiky",
      doi: "10.5281/zenodo.18664927",
      recordUrl: "https://zenodo.org/records/18664927",
      articleDoi: "10.2478/pcr-2026-0004",
      license: "CC BY 4.0",
      coverage: ["Čechy", "Morava", "Slezsko", "Horní a Dolní Lužice"],
      format: "ESRI Shapefile (SHP/SHX/DBF/PRJ/CPG)",
      limitations: [
        "Rekonstrukce zachycuje vybrané země a politické jednotky kolem roku 1400, nikoli všechny evropské státy.",
        "Středověké hranice nebyly vždy lineární ani jednoznačné; autoři výslovně uvádějí zbytkovou nejistotu.",
        "Geometrie vychází z agregace moderních správních jednotek a historického přiřazení sídel; nejde o přesný průběh každé dobové hranice."
      ],
      integration: "not-imported"
    }
  ],
  scenarioCoverage: [
    { year: 1066, status: "missing" },
    { year: 1214, status: "missing" },
    { year: 1419, status: "missing" },
    { year: 1618, status: "missing" },
    { year: 1648, status: "missing" }
  ]
} as const;
