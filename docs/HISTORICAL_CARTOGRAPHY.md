# Historická kartografie – zdroje a stav integrace

## Zásada
Herní Voroného provincie v `GrandStrategy.tsx` jsou herní územní buňky. Nejsou to historické hranice a nesmějí být prezentovány jako přesná rekonstrukce. Moderní Natural Earth geometrie slouží pouze jako geografický podklad.

## První ověřený vektorový zdroj
**Vokurka, Michal; Dufková, Tereza (2026):** *Lands of the Bohemian Crown (Bohemia, Moravia, Silesia).* Zenodo, DOI: [10.5281/zenodo.18664927](https://doi.org/10.5281/zenodo.18664927). Licence: **CC BY 4.0**.

Doprovodná metodická studie: Vokurka, M.; Dufková, T. (2026), *Pre-modern Silesia and the problem of historical reconstruction maps*, Polish Cartographical Review 58, 43–55, DOI [10.2478/pcr-2026-0004](https://doi.org/10.2478/pcr-2026-0004).

Dataset obsahuje GIS vrstvy pro Slezsko a vybrané země Koruny české kolem roku 1400 (Čechy, Morava, Slezsko a obě Lužice). Autoři uvádějí, že rekonstrukce vychází z lokalizovaných sídel, historických pramenů a literatury a z agregace moderních správních jednotek. Výslovně upozorňují na nejistotu středověkého průběhu hranic a neúplnost rekonstrukce.

### Stav v aplikaci
- Zdroj je evidován v `client/src/data/historical-cartography.ts`.
- Jeho stránka je odkazována přímo z mapového panelu.
- **Geometrie zatím není importována ani zobrazována ve hře.** Důvodem je, že samotný shapefile není dostupný v pracovním prostředí pro bezpečnou konverzi a kontrolu; nesmí se proto nahrazovat ručně odhadnutými polygony.
- Zatím žádná z herních epoch (1066, 1214, 1419, 1618, 1648) nemá v aplikaci kompletní odborně ověřenou evropskou polygonovou vrstvu.

## Pravidla pro další integraci
1. Stáhnout kompletní sadu SHP/SHX/DBF/PRJ/CPG a ověřit kontrolní součty.
2. Zachovat původní zdrojová data a metadata; převod do GeoJSON provádět reprodukovatelným skriptem.
3. Zkontrolovat CRS, geometrii, názvy a atributy v DBF; zjednodušovat až po transformaci do mapového CRS.
4. Zachovat rozdíl mezi přímou správou Koruny a lenními/feudálními jednotkami; stejná barva sama o sobě neznamená stejnou správní příslušnost.
5. U každé epochy uvádět zdroj, datum, metodu, licenci a nejistotu. Nevyvozovat hranice z dnešních státních hranic.
6. Vektorovou rekonstrukci roku 1400 zobrazovat pouze jako vrstvu pro rok 1400, nikoli ji automaticky vydávat za stav v letech 1066, 1214, 1419, 1618 nebo 1648.

## Další zdrojové směry
- ČÚZK a Geolab UJEP: historické mapy českých zemí, včetně Klaudyánovy mapy (1518), Fabriciovy mapy Moravy (1569), Helwigovy mapy Slezska (1561), Aretinovy mapy Čech (1619) a Müllerových map (1716/1720). Tyto mapy jsou pramenným materiálem, nikoli automaticky hotovými vektorovými hranicemi.
- Euratlas: evropské historické vektorové vrstvy po stoletích; před použitím je nutné ověřit konkrétní licenci a podmínky distribuce.
