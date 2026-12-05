#!/usr/bin/env python3
"""Download, verify, reproject and convert the Zenodo 1400 Bohemian Crown GIS layer.

Usage:
  python -m pip install pyshp
  python scripts/import-bohemian-crown-1400.py

The source shapefile is preserved under data/source/zenodo-18664927/.
The full-precision GeoJSON is written to client/public/data/historical/bohemian-crown-1400.geojson.
A topology-preserving generalized display copy is written beside it for efficient map rendering.
"""
from __future__ import annotations

import hashlib
import json
import os
import pathlib
import urllib.request

DISPLAY_TOLERANCE_DEGREES = 0.0008

RECORD_ID = "18664927"
SOURCE_NAME = "CZLands1400"
EXPECTED_SHP_MD5 = "3925442a56983b7c6c0f60bdcbea82e1"
ROOT = pathlib.Path(__file__).resolve().parents[1]
SOURCE_DIR = ROOT / "data" / "source" / f"zenodo-{RECORD_ID}"
OUTPUT = ROOT / "client" / "public" / "data" / "historical" / "bohemian-crown-1400.geojson"
WEB_OUTPUT = ROOT / "client" / "public" / "data" / "historical" / "bohemian-crown-1400-web.geojson"
REQUIRED = [".shp", ".shx", ".dbf", ".prj", ".cpg"]


def download(url: str, destination: pathlib.Path) -> None:
    request = urllib.request.Request(url, headers={"User-Agent": "KorunyEvropy-HistoricalGIS/1.0"})
    with urllib.request.urlopen(request, timeout=90) as response, destination.open("wb") as target:
        while True:
            chunk = response.read(1024 * 1024)
            if not chunk:
                break
            target.write(chunk)


def main() -> None:
    try:
        import shapefile
        from pyproj import CRS, Transformer
        import shapely
        from shapely.geometry import shape, mapping
    except ImportError as exc:
        raise SystemExit("Chybí GIS závislosti. Nainstalujte je: python -m pip install pyshp pyproj shapely") from exc

    SOURCE_DIR.mkdir(parents=True, exist_ok=True)
    api_url = f"https://zenodo.org/api/records/{RECORD_ID}"
    with urllib.request.urlopen(api_url, timeout=45) as response:
        record = json.load(response)

    available = {item["key"]: item for item in record.get("files", [])}
    for suffix in REQUIRED:
        filename = SOURCE_NAME + suffix
        if filename not in available:
            raise SystemExit(f"V Zenodo záznamu chybí povinný soubor {filename}")
        target = SOURCE_DIR / filename
        if not target.exists() or target.stat().st_size != available[filename]["size"]:
            download(available[filename]["links"]["self"], target)
        if target.stat().st_size != available[filename]["size"]:
            raise SystemExit(f"Nesouhlasí velikost staženého souboru {filename}")

    shp_path = SOURCE_DIR / f"{SOURCE_NAME}.shp"
    digest = hashlib.md5(shp_path.read_bytes()).hexdigest()
    if digest != EXPECTED_SHP_MD5:
        raise SystemExit(f"MD5 SHP nesouhlasí: {digest}; očekáváno {EXPECTED_SHP_MD5}")

    projection_text = (SOURCE_DIR / f"{SOURCE_NAME}.prj").read_text(encoding="utf-8")
    source_crs = CRS.from_wkt(projection_text)
    transformer = Transformer.from_crs(source_crs, CRS.from_epsg(4326), always_xy=True)

    def reproject_coordinates(value):
        if isinstance(value, (list, tuple)) and len(value) >= 2 and isinstance(value[0], (int, float)) and isinstance(value[1], (int, float)):
            x, y = transformer.transform(value[0], value[1])
            return [x, y, *value[2:]]
        if isinstance(value, (list, tuple)):
            return [reproject_coordinates(item) for item in value]
        raise ValueError(f"Neočekávaná souřadnice v geometrii: {value!r}")

    reader = shapefile.Reader(str(shp_path), encoding="utf-8")
    fields = [field[0] for field in reader.fields[1:]]
    features = []
    for shape_record in reader.iterShapeRecords():
        geometry = shape_record.shape.__geo_interface__
        if not geometry or geometry.get("type") == "Null":
            continue
        geometry = dict(geometry)
        geometry["coordinates"] = reproject_coordinates(geometry["coordinates"])
        properties = dict(zip(fields, shape_record.record))
        features.append({"type": "Feature", "geometry": geometry, "properties": properties})

    if not features:
        raise SystemExit("Shapefile neobsahuje žádné platné geometrie")

    collection = {
        "type": "FeatureCollection",
        "name": "bohemian-crown-1400",
        "metadata": {
            "source": f"https://zenodo.org/records/{RECORD_ID}",
            "doi": "10.5281/zenodo.18664927",
            "license": "CC BY 4.0",
            "authors": ["Michal Vokurka", "Tereza Dufková"],
            "sourceFile": f"{SOURCE_NAME}.shp",
            "sourceMd5": digest,
            "featureCount": len(features),
            "sourceCrs": source_crs.to_string(),
            "sourceCrsWkt": source_crs.to_wkt(),
            "outputCrs": "EPSG:4326",
            "geometryNote": "Původní geometrie a atributy; souřadnice pouze reprojektovány do WGS84, bez generalizace a bez interpretace hranic."
        },
        "features": features
    }
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    temporary = OUTPUT.with_suffix(".geojson.tmp")
    temporary.write_text(json.dumps(collection, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    temporary.replace(OUTPUT)

    # Build a compact browser layer while preserving shared polygon boundaries.
    geometries = [shape(feature["geometry"]) for feature in features]
    if not shapely.coverage_is_valid(geometries):
        raise SystemExit("Zdrojové polygony netvoří validní coverage; odmítám automatickou generalizaci.")
    simplified = shapely.coverage_simplify(
        geometries, tolerance=DISPLAY_TOLERANCE_DEGREES, simplify_boundary=True
    )
    display_features = [
        {"type": "Feature", "geometry": mapping(geometry), "properties": feature["properties"]}
        for feature, geometry in zip(features, simplified)
    ]
    display_collection = {
        **collection,
        "name": "bohemian-crown-1400-web",
        "metadata": {
            **collection["metadata"],
            "geometryNote": (
                "Kartografická kopie pro vykreslení; sdílené hranice zachovány pomocí "
                "topology-preserving coverage simplification. Plná geometrie je v "
                "bohemian-crown-1400.geojson."
            ),
            "displayGeneralizationToleranceDegrees": DISPLAY_TOLERANCE_DEGREES,
            "displaySimplification": "shapely.coverage_simplify"
        },
        "features": display_features
    }
    web_temporary = WEB_OUTPUT.with_suffix(".geojson.tmp")
    web_temporary.write_text(
        json.dumps(display_collection, ensure_ascii=False, separators=(",", ":")), encoding="utf-8"
    )
    web_temporary.replace(WEB_OUTPUT)
    print(f"OK: {len(features)} prvků -> {OUTPUT}")
    print(f"Optimalizovaná mapa -> {WEB_OUTPUT}")
    print(f"Zdrojové CRS: {source_crs.to_string()}; výstupní CRS: EPSG:4326")
    print(f"Generalizace: {DISPLAY_TOLERANCE_DEGREES}°; počet polygonů: {len(simplified)}")


if __name__ == "__main__":
    main()
