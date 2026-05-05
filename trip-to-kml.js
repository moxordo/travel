#!/usr/bin/env node
/* Convert window.TRIP (from trip.hiroshima.js) into a Google My Maps-ready KML.
   Usage:  node trip-to-kml.js > trip.kml
   Then:  mymaps.google.com → Create new map → Import → upload trip.kml */

const fs = require("fs");
const path = require("path");

// trip.*.js files do `window.TRIP = {...}` — fake a window so we can require them.
global.window = {};
const dataFile = process.argv[2] || "./trip.hiroshima.js";
require(path.resolve(dataFile));
const trip = global.window.TRIP;
if (!trip) {
  console.error(`No window.TRIP found in ${dataFile}`);
  process.exit(1);
}

const xmlEscape = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" }[c])
  );

// #rrggbb → KML aabbggrr
const toKmlColor = (hex, alpha = 0xff) => {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex || "");
  if (!m) return "ff808080";
  const h = m[1].toLowerCase();
  return (
    alpha.toString(16).padStart(2, "0") +
    h.slice(4, 6) +
    h.slice(2, 4) +
    h.slice(0, 2)
  );
};

// Use Google's white paddle icon — KML <color> tints it to the day's color.
// Putting "1.", "2." in the name preserves visit order even though paddle has no number.
const PIN_ICON = "https://maps.google.com/mapfiles/kml/paddle/wht-blank.png";
const FOOD_ICON = "https://maps.google.com/mapfiles/kml/pal2/icon32.png"; // fork
const SHOP_ICON = "https://maps.google.com/mapfiles/kml/pal3/icon21.png"; // shopping bag
const OPT_ICON  = "https://maps.google.com/mapfiles/kml/pal4/icon49.png"; // question mark area

const buildDescription = (s) => {
  const lines = [];
  if (s.time) lines.push(`🕒 ${s.time}`);
  if (s.cost) lines.push(`💴 ${s.cost}`);
  if (s.kind) lines.push(`📍 ${s.kind}`);
  if (s.note) lines.push(s.note);
  return lines.join("\n");
};

const styles = [];
const folders = [];

// Days
trip.days.forEach((d) => {
  const pinId = `day${d.day}-pin`;
  const lineId = `day${d.day}-line`;

  styles.push(`
    <Style id="${pinId}">
      <IconStyle>
        <color>${toKmlColor(d.color)}</color>
        <scale>1.15</scale>
        <Icon><href>${PIN_ICON}</href></Icon>
        <hotSpot x="32" y="1" xunits="pixels" yunits="pixels"/>
      </IconStyle>
      <LabelStyle><scale>0.9</scale></LabelStyle>
    </Style>
    <Style id="${lineId}">
      <LineStyle>
        <color>${toKmlColor(d.color, 0xb0)}</color>
        <width>4</width>
      </LineStyle>
    </Style>`);

  const placemarks = d.stops
    .map(
      (s, i) => `
      <Placemark>
        <name>${i + 1}. ${xmlEscape(s.name)}</name>
        <description>${xmlEscape(buildDescription(s))}</description>
        <styleUrl>#${pinId}</styleUrl>
        <Point><coordinates>${s.coords[1]},${s.coords[0]},0</coordinates></Point>
      </Placemark>`
    )
    .join("");

  const route =
    d.stops.length >= 2
      ? `
      <Placemark>
        <name>${xmlEscape(d.title)} — 동선</name>
        <styleUrl>#${lineId}</styleUrl>
        <LineString>
          <tessellate>1</tessellate>
          <coordinates>${d.stops
            .map((s) => `${s.coords[1]},${s.coords[0]},0`)
            .join(" ")}</coordinates>
        </LineString>
      </Placemark>`
      : "";

  folders.push(`
    <Folder>
      <name>Day ${d.day} · ${xmlEscape(d.title)} (${xmlEscape(d.date || "")})</name>
      <description>${xmlEscape(`${d.stops.length} stops`)}</description>${placemarks}${route}
    </Folder>`);
});

// Optional layers (food, shopping, etc.)
const layerIcons = { food: FOOD_ICON, shopping: SHOP_ICON, optional: OPT_ICON };
Object.entries(trip.layers || {}).forEach(([key, layer]) => {
  const id = `layer-${key}-pin`;
  const icon = layerIcons[key] || PIN_ICON;
  styles.push(`
    <Style id="${id}">
      <IconStyle>
        <color>${toKmlColor(layer.color)}</color>
        <scale>1.0</scale>
        <Icon><href>${icon}</href></Icon>
      </IconStyle>
    </Style>`);
  const items = (layer.items || [])
    .map(
      (it) => `
      <Placemark>
        <name>${xmlEscape(it.name)}</name>
        <description>${xmlEscape(buildDescription(it))}</description>
        <styleUrl>#${id}</styleUrl>
        <Point><coordinates>${it.coords[1]},${it.coords[0]},0</coordinates></Point>
      </Placemark>`
    )
    .join("");
  folders.push(`
    <Folder>
      <name>${xmlEscape(layer.label)}</name>${items}
    </Folder>`);
});

// Notes folder (as informational placemarks pinned to the related day's first stop, optional)
if (trip.notes && trip.notes.length) {
  const notes = trip.notes
    .filter((n) => n.day)
    .map((n) => {
      const day = trip.days.find((d) => d.day === n.day);
      if (!day || !day.stops.length) return "";
      const c = day.stops[0].coords;
      return `
      <Placemark>
        <name>📝 ${xmlEscape(n.title)}</name>
        <description>${xmlEscape(n.body)}</description>
        <Point><coordinates>${c[1]},${c[0]},0</coordinates></Point>
      </Placemark>`;
    })
    .join("");
  if (notes) {
    folders.push(`
    <Folder>
      <name>📝 메모</name>${notes}
    </Folder>`);
  }
}

const kml = `<?xml version="1.0" encoding="UTF-8"?>
<kml xmlns="http://www.opengis.net/kml/2.2">
  <Document>
    <name>${xmlEscape(trip.meta.title)}</name>
    <description>${xmlEscape(trip.meta.subtitle)}</description>${styles.join("")}${folders.join("")}
  </Document>
</kml>
`;

process.stdout.write(kml);
