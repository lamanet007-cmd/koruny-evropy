# Historická kartografie – zdroje a stav integrace

## Zásada
Herní Voroného provincie v `GrandStrategy.tsx` jsou herní územní buňky. Nejsou to historické hranice a nesmějí být prezentovány jako přesná rekonstrukce. Moderní Natural Earth geometrie slouží pouze jako geografický podklad.

## První ověřený vektorový zdroj
**Vokurka, Michal; Dufková, Tereza (2026):** *Lands of the Bohemian Crown (Bohemia, Moravia, Silesia).* Zenodo, DOI: [10.5281/zenodo.18664927](https://doi.org/10.5281/zenodo.18664927). Licence: **CC BY 4.0**.

Doprovodná metodická studie: Vokurka, M.; Dufková, T. (2026), *Pre-modern Silesia and the problem of historical reconstruction maps*, Polish Cartographical Review 58, 43–55, DOI [10.2478/pcr-2026-0004](https://doi.org/10.2478/pcr-2026-0004).

Dataset obsahuje GIS vrstvy pro Slezsko a vybrané země Koruny české kolem roku 1400 (Čechy, Morava, Slezsko a obě Lužice). Pro širší vrstvu zemí Koruny české je k dispozici `CZLands1400.shp` (6,4 MB; MD5 `3925442a56983b7c6c0f60bdcbea82e1`) a související SHX/DBF/PRJ/CPG soubory. Samostatná detailní vrstva Slezska je výrazně větší (SHP 156,3 MB; DBF 17,7 MB).\n\nMetodika podle studie: autoři pracovali v QGIS. Vstupem byly LAU geografické jednotky Eurostatu; pro vyšší detail použili česká katastrální území a polské obręby. Současné obce a menší jednotky agregovali do historických územně-politických celků podle starých map, pramenů a odborné literatury, s důrazem na lokalizaci sídel a jejich příslušnost. V některých místech hranice upravili podle historických informací a přírodních prvků. Mapa je přibližně v měřítku 1 : 3 000 000. Obsahuje také rozlišení přímé a lenní/feudální správy. Autoři upozorňují na nejistotu středověkého průběhu hranic a nemožnost absolutní přesnosti. Stejná barva různých polygonů sama o sobě neznamená jejich správní jednotu; příslušnost určuje číselné označení v původní mapě.

### Stav v aplikaci
- Zdroj je evidován v `client/src/data/historical-cartography.ts`.
- Připraven je reprodukovatelný importér `scripts/import-bohemian-crown-1400.py`, který načte soubory přes Zenodo API, ověří jejich velikosti a MD5 hlavního SHP a převede geometrii i atributy do GeoJSON. Návod je v `scripts/README-historical-gis.md`.
- Jeho stránka je odkazována přímo z mapového panelu.
- **Geometrie zatím není importována ani zobrazována ve hře.** Shapefile je veřejně dostupný na Zenodo. Připravený importér zatím nebyl v tomto běhu spuštěn, takže data nebyla stažena, převedena ani ověřena; nesmí se nahrazovat ručně odhadnutými polygony.
- Zatím žádná z herních epoch (1066, 1214, 1419, 1618, 1648) nemá v aplikaci kompletní odborně ověřenou evropskou polygonovou vrstvu.

## Pravidla pro další integraci
1. Spustit `python scripts/import-bohemian-crown-1400.py`; stáhnout kompletní sadu SHP/SHX/DBF/PRJ/CPG a ověřit kontrolní součty.
2. Stáhnout `CZLands1400.shp` a všechny soubory se stejným prefixem; ověřit MD5 vůči Zenodo. Zachovat původní zdrojová data a metadata; převod do GeoJSON provádět reprodukovatelným skriptem.
3. Zkontrolovat CRS (PRJ), geometrii, názvy a atributy v DBF; ověřit topologii a všechny kategorie přímé/lenní správy. Zjednodušovat až po transformaci do mapového CRS.
4. Zachovat rozdíl mezi přímou správou Koruny a lenními/feudálními jednotkami; stejná barva sama o sobě neznamená stejnou správní příslušnost.
5. U každé epochy uvádět zdroj, datum, metodu, licenci a nejistotu. Nevyvozovat hranice z dnešních státních hranic.
6. Vektorovou rekonstrukci roku 1400 zobrazovat pouze jako vrstvu pro rok 1400, nikoli ji automaticky vydávat za stav v letech 1066, 1214, 1419, 1618 nebo 1648.

## Další zdrojové směry
- ČÚZK a Geolab UJEP: historické mapy českých zemí, včetně Klaudyánovy mapy (1518), Fabriciovy mapy Moravy (1569), Helwigovy mapy Slezska (1561), Aretinovy mapy Čech (1619) a Müllerových map (1716/1720). Tyto mapy jsou pramenným materiálem, nikoli automaticky hotovými vektorovými hranicemi.
- Euratlas: evropské historické vektorové vrstvy po stoletích; před použitím je nutné ověřit konkrétní licenci a podmínky distribuce.
