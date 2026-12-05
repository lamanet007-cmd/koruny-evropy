# Map data and historical accuracy

## Geographic reference layer

The campaign map uses a bundled, simplified vector extract of Natural Earth:

- 1:10m Admin-0 country polygons for coastlines and present-day country outlines.
- 1:10m Rivers and Lake Centerlines for named major rivers, including the Elbe, Vltava, Oder, Morava and Danube.
- 1:50m Lakes for lake polygons.
- The extract is projected into a local equirectangular SVG viewBox covering longitude -13° to 36° and latitude 34° to 72°.
- Geometry is simplified before bundling so the map remains responsive on phones. The data is static and does not require a tile server or network request during play.

Natural Earth data is public domain. Sources:
- https://www.naturalearthdata.com/downloads/10m-cultural-vectors/
- https://www.naturalearthdata.com/downloads/10m-physical-vectors/
- https://www.naturalearthdata.com/downloads/50m-physical-vectors/

## Province locations

Campaign province markers use longitude/latitude reference points for the named settlement or regional centre. These are point markers, not surveyed province boundaries. The marker locations are kept separately in `europe-map.ts` so they can be corrected without editing the rendering code.

## Historical accuracy boundary

Natural Earth describes modern geography. Its present-day national borders must never be presented as the borders of 1066 or any other medieval year. The game map therefore labels this layer as a geographic reference and explicitly warns that modern state borders are not medieval borders.

The campaign's current province ownership and adjacency are game data. They are not yet a georeferenced reconstruction of medieval political boundaries. A later historical-boundary layer must use a source with clear reuse terms and documented historiography, and should record the date range and confidence of each boundary. Do not silently substitute modern administrative borders for medieval ones.

## Mobile rendering

The map is bundled as SVG path data, with no external map tiles. This avoids network dependencies during a campaign and keeps pinch zoom, touch panning and province selection available on mobile browsers.
