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
      institution: "Ústav dějin AV ČR; Filosofický ústav AV ČR (spoluautorka také Strahovský klášter)",
      doi: "10.5281/zenodo.18664927",
      recordUrl: "https://zenodo.org/records/18664927",
      articleDoi: "10.2478/pcr-2026-0004",
      license: "CC BY 4.0",
      coverage: ["Čechy", "Morava", "Slezsko", "Horní a Dolní Lužice"],
      format: "ESRI Shapefile (SHP/SHX/DBF/PRJ/CPG)",
      primaryVectorFile: "CZLands1400.shp",
      primaryVectorFileSize: "6.4 MB",
      primaryVectorFileMd5: "3925442a56983b7c6c0f60bdcbea82e1",
      sourceMethod: "QGIS; LAU jednotky Eurostatu jako vstup, pro detail také česká katastrální území a polské obręby; přiřazení sídel k historickým územím podle starých map, pramenů a odborné literatury.",
      scale: "přibližně 1 : 3 000 000",
      governanceAttributes: ["přímá správa", "lenní / feudální vztah"],
      limitations: [
        "Rekonstrukce zachycuje vybrané země a politické jednotky kolem roku 1400, nikoli všechny evropské státy.",
        "Středověké hranice nebyly vždy lineární ani jednoznačné; autoři výslovně uvádějí zbytkovou nejistotu a nemožnost absolutní přesnosti.",
        "Autoři vycházeli z lokalizovaných geometrií sídel; agregovali současné obce a pro detail také katastrální území/obręby do historických jednotek. Některé hranice upravili podle historických informací a přírodních prvků. Nejde o přesné zaměření každé dobové hranice."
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
