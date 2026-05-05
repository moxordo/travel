# travel

Interactive trip-planning maps. Self-contained static HTML — Leaflet + OpenStreetMap, no build step, no API key.

## Live

- **히로시마 4일 (5/14–5/17, 2026)** → https://moxordo.github.io/travel/

## Architecture

Strict separation between data and renderer:

```
trip.<city>.js   ← pure data (window.TRIP = {...}). No logic, no DOM.
app.js           ← trip-agnostic renderer. Reads window.TRIP only.
styles.css       ← layout + responsive panel.
index.html       ← shell, loads scripts in order.
```

To add a new trip: write `trip.<city>.js` with the same schema, change one `<script src>` line in `index.html`. The renderer is unchanged.

## Schema (abridged)

```js
window.TRIP = {
  meta: { title, subtitle, centerHint:[lat,lng], zoomHint, tileProvider },
  days: [
    { day, date, color, title,
      stops: [ { name, coords:[lat,lng], kind?, time?, cost?, note? } ] }
  ],
  layers: { food: { label, color, items:[...] }, ... },
  landmarks: [ { name, coords, tier:"major"|"minor"|"micro" } ],
  notes: [ { day?, title, body } ],
  transit: { "label": "value" },
};
```

`kind` values affect rendering: `"sight" | "food" | "shop" | "transit" | "ferry"`. Transit/ferry segments draw with dashed lines.

## Tile providers

- `carto-nolabels` (default) — clean basemap + Korean landmark overlay from data
- `carto-voyager` — bilingual (Latin + native script)
- `maptiler` — full multilingual labels (`{ type, key, style, language }`), needs free API key

## Run locally

```sh
python3 -m http.server 8000
# → http://localhost:8000
```

Or just open `index.html` directly in a browser (`file://` works — no fetch calls).

## KML export (Google My Maps)

```sh
node trip-to-kml.js > trip.kml
# Then: mymaps.google.com → Create new map → Import → upload trip.kml
```
