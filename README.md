# Abraham's pastoral places (draft)

Web map: Abraham's places (Gen 12-26), Lot, and where sheep and goat herding continues today.
Plain HTML + OpenLayers, no build step. Open `index.html` through any static server (e.g. `python3 -m http.server`).

- `glw4_density.js`: FAO GLW4 2020 sheep + goat density (10 km grid), 5 classes, clipped to land (Natural Earth land, public domain). CC BY 4.0, Gilbert et al.
- `features.js`: places, regions, line. Coordinates from Wikidata (CC0); Tel Haror from openbible.info.
- `layers.js`: Esri Charted Territory basemap with boundary lines, country/province labels and the country-colored tint removed. Esri attribution must stay visible.
- `?open=<name prefix>` opens a place popup (test/deep link).

Status: private draft, not published.
