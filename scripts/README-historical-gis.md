# Import historické GIS vrstvy 1400

Tento importér připravuje ověřitelný vstup pro budoucí historickou vrstvu mapy. **Sám o sobě vrstvu do hry nezapíná**: po převodu je nutné zkontrolovat CRS, atributy, topologii a legendu původních jednotek.

## Spuštění

```bash
python -m pip install pyshp pyproj
python scripts/import-bohemian-crown-1400.py
```

Skript načte seznam souborů přímo z Zenodo API, stáhne SHP/SHX/DBF/PRJ/CPG, ověří velikosti a MD5 hlavního SHP a zachová původní atributy i geometrie v GeoJSON.

## Výstupy

- Původní soubory: `data/source/zenodo-18664927/`
- Převod: `client/public/data/historical/bohemian-crown-1400.geojson`

Výstupní GeoJSON zatím není importován do herního rendereru. Workflow jej po úspěšné validaci přiloží jako artefakt a při velikosti do 45 MiB se jej pokusí commitnout do repozitáře. Neprovádí se automatická generalizace, oprava hranic ani převod historických jednotek na dnešní herní provincie. Před nasazením je třeba určit transformaci CRS z přiloženého PRJ a zkontrolovat význam atributů.

## Zdroj a licence

Vokurka, M.; Dufková, T. (2026), *Lands of the Bohemian Crown (Bohemia, Moravia, Silesia)*, Zenodo, DOI [10.5281/zenodo.18664927](https://doi.org/10.5281/zenodo.18664927), CC BY 4.0. Při veřejném použití zachovat citaci autorů a zdroje.
