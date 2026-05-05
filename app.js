/* Trip-agnostic renderer. Reads only `window.TRIP` and renders whatever it finds —
   any number of days, any layer keys, any POIs. Swap trip.hiroshima.js for a different
   city and this file is unchanged. */

(function () {
  const trip = window.TRIP;
  if (!trip || !trip.days) {
    document.body.innerHTML =
      '<p style="padding:2rem;font-family:sans-serif">No TRIP data loaded.</p>';
    return;
  }

  // ─── Map init ──────────────────────────────────────────────────────
  const map = L.map("map", { zoomControl: true }).setView(
    trip.meta.centerHint,
    trip.meta.zoomHint
  );

  // Tile layer: choose by trip.meta.tileProvider.type
  //   "carto-nolabels"  → label-free basemap + we render our own Korean labels
  //   "carto-voyager"   → bilingual (Latin + native script)
  //   "maptiler"        → MapTiler streets style with `language` parameter (Korean, etc.) — needs key
  const tp = (trip.meta.tileProvider && trip.meta.tileProvider.type) || "carto-nolabels";
  if (tp === "maptiler") {
    const { key, style = "streets-v2", language = "ko" } = trip.meta.tileProvider;
    L.tileLayer(
      `https://api.maptiler.com/maps/${style}/{z}/{x}/{y}.png?key=${key}&language=${language}`,
      { attribution: '&copy; <a href="https://www.maptiler.com/">MapTiler</a> &copy; OpenStreetMap', maxZoom: 19 }
    ).addTo(map);
  } else {
    const variant = tp === "carto-voyager" ? "voyager_labels_under" : "voyager_nolabels";
    L.tileLayer(
      `https://{s}.basemaps.cartocdn.com/rastertiles/${variant}/{z}/{x}/{y}{r}.png`,
      { attribution: trip.meta.attribution || "", subdomains: "abcd", maxZoom: 19 }
    ).addTo(map);
  }

  // ─── Korean landmark overlay ──────────────────────────────────────
  // Renders text-only labels (no pin) at fixed coords, with tier-based zoom visibility.
  // Tiers: major (always), minor (z>=12), micro (z>=14).
  const landmarkLayer = L.layerGroup().addTo(map);
  (trip.landmarks || []).forEach((l) => {
    const tier = l.tier || "minor";
    const m = L.marker(l.coords, {
      icon: L.divIcon({
        html: `<span class="ko-label ko-label-${tier}">${escapeHtml(l.name)}</span>`,
        className: "",
        iconSize: [1, 1], // size=1 lets the inline-block span auto-size around the anchor
        iconAnchor: [0, 0],
      }),
      interactive: false,
      keyboard: false,
      pane: "shadowPane", // render below markers, above tiles
    });
    landmarkLayer.addLayer(m);
  });

  function applyLandmarkZoom() {
    const z = map.getZoom();
    document.querySelectorAll(".ko-label-minor").forEach((el) => {
      el.style.opacity = z >= 12 ? "1" : "0";
    });
    document.querySelectorAll(".ko-label-micro").forEach((el) => {
      el.style.opacity = z >= 14 ? "1" : "0";
    });
  }
  map.on("zoomend", applyLandmarkZoom);
  map.whenReady(applyLandmarkZoom);

  // ─── Icon factory ──────────────────────────────────────────────────
  // Day color comes from data; CSS only defines shape & shadow.
  function makeIcon({ color, n, kind, layerPin }) {
    const classes = ["poi-marker"];
    if (kind === "transit") classes.push("transit");
    if (kind === "ferry") classes.push("ferry");
    if (layerPin) classes.push("layer-pin");

    const label = layerPin
      ? ""
      : kind === "transit"
      ? "✈"
      : kind === "ferry"
      ? "⛴"
      : String(n);

    const size = layerPin ? 24 : 30;
    return L.divIcon({
      html: `<div class="${classes.join(" ")}" style="background:${color}">${label}</div>`,
      className: "", // suppress default leaflet-div-icon styles
      iconSize: [size, size],
      iconAnchor: [size / 2, size / 2],
      popupAnchor: [0, -size / 2],
    });
  }

  function popupHtml(stop) {
    const meta = [];
    if (stop.time) meta.push(`🕒 ${stop.time}`);
    if (stop.cost) meta.push(`💴 ${stop.cost}`);
    const [lat, lng] = stop.coords;
    const gmaps = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
    return `
      <div class="pop-name">${escapeHtml(stop.name)}</div>
      ${meta.length ? `<div class="pop-meta">${meta.join(" · ")}</div>` : ""}
      ${stop.note ? `<div class="pop-note">${escapeHtml(stop.note)}</div>` : ""}
      <div class="pop-actions">
        <a href="${gmaps}" target="_blank" rel="noopener">Google Maps ↗</a>
      </div>`;
  }

  function escapeHtml(s) {
    return String(s).replace(
      /[&<>"']/g,
      (c) =>
        ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])
    );
  }

  // ─── Build day layers (markers + connecting polylines) ─────────────
  const dayLayers = {}; // day# → L.LayerGroup
  const dayMarkers = {}; // day# → [L.Marker, ...]

  trip.days.forEach((d) => {
    const group = L.layerGroup();
    const markers = [];

    d.stops.forEach((stop, i) => {
      const m = L.marker(stop.coords, {
        icon: makeIcon({ color: d.color, n: i + 1, kind: stop.kind }),
      }).bindPopup(popupHtml(stop));
      group.addLayer(m);
      markers.push(m);
    });

    // Connecting polylines per segment — dashed when either endpoint is transit/ferry.
    for (let i = 0; i < d.stops.length - 1; i++) {
      const a = d.stops[i];
      const b = d.stops[i + 1];
      const isTransit =
        a.kind === "transit" ||
        a.kind === "ferry" ||
        b.kind === "transit" ||
        b.kind === "ferry";
      group.addLayer(
        L.polyline([a.coords, b.coords], {
          color: d.color,
          weight: isTransit ? 2.5 : 3.5,
          opacity: 0.65,
          dashArray: isTransit ? "6, 8" : null,
        })
      );
    }

    dayLayers[d.day] = group;
    dayMarkers[d.day] = markers;
    group.addTo(map);
  });

  // ─── Build optional toggleable layers (food, shopping, …) ─────────
  const layerGroups = {};
  Object.entries(trip.layers || {}).forEach(([key, layer]) => {
    const group = L.layerGroup();
    (layer.items || []).forEach((item) => {
      group.addLayer(
        L.marker(item.coords, {
          icon: makeIcon({ color: layer.color, kind: item.kind, layerPin: true }),
        }).bindPopup(popupHtml(item))
      );
    });
    layerGroups[key] = group;
    // Off by default — toggled from panel.
  });

  // ─── Side panel ────────────────────────────────────────────────────
  const panel = document.getElementById("panel");
  panel.innerHTML = `
    <header>
      <h1>${escapeHtml(trip.meta.title)}</h1>
      <p>${escapeHtml(trip.meta.subtitle)}</p>
    </header>
    <div id="day-blocks"></div>
    ${
      Object.keys(trip.layers || {}).length
        ? `<div class="section"><h2>레이어</h2><div class="layer-toggles" id="layer-toggles"></div></div>`
        : ""
    }
    ${
      trip.notes && trip.notes.length
        ? `<div class="section"><h2>메모</h2><div id="notes"></div></div>`
        : ""
    }
    ${
      trip.transit
        ? `<div class="section"><h2>이동 정보</h2><dl class="transit-list" id="transit"></dl></div>`
        : ""
    }`;

  // Render days
  const dayBlocksEl = document.getElementById("day-blocks");
  trip.days.forEach((d) => {
    const block = document.createElement("div");
    block.className = "day-block";
    block.dataset.day = d.day;
    block.innerHTML = `
      <div class="day-head">
        <span class="dot" style="background:${d.color}"></span>
        <span class="label">
          <div class="day-no">Day ${d.day} · ${escapeHtml(d.date || "")}</div>
          <div class="day-title">${escapeHtml(d.title || "")}</div>
        </span>
        <input type="checkbox" checked aria-label="Toggle Day ${d.day}">
      </div>
      <ul class="stop-list">
        ${d.stops
          .map((s, i) => {
            const meta = [];
            if (s.time) meta.push(`<span>🕒 ${escapeHtml(s.time)}</span>`);
            if (s.cost) meta.push(`<span>💴 ${escapeHtml(s.cost)}</span>`);
            return `
              <li data-day="${d.day}" data-idx="${i}">
                <span class="num" style="background:${d.color}">${i + 1}</span>
                <div class="stop-info">
                  <div class="stop-name">${escapeHtml(s.name)}</div>
                  ${meta.length ? `<div class="stop-meta">${meta.join("")}</div>` : ""}
                </div>
              </li>`;
          })
          .join("")}
      </ul>`;
    dayBlocksEl.appendChild(block);
  });

  // Render layer toggles
  const layerTogglesEl = document.getElementById("layer-toggles");
  if (layerTogglesEl) {
    Object.entries(trip.layers || {}).forEach(([key, layer]) => {
      const row = document.createElement("label");
      row.className = "layer-toggle";
      row.innerHTML = `
        <span class="swatch" style="background:${layer.color}"></span>
        <span>${escapeHtml(layer.label)} <small style="color:var(--ink-mute)">(${
        (layer.items || []).length
      })</small></span>
        <input type="checkbox" data-layer="${key}">`;
      layerTogglesEl.appendChild(row);
    });
  }

  // Render notes
  const notesEl = document.getElementById("notes");
  if (notesEl) {
    (trip.notes || []).forEach((n) => {
      const card = document.createElement("div");
      card.className = "note-card";
      card.innerHTML = `
        <div class="note-title">
          ${n.day ? `<span class="day-pill">Day ${n.day}</span>` : ""}
          <span>${escapeHtml(n.title)}</span>
        </div>
        <div class="note-body">${escapeHtml(n.body)}</div>`;
      notesEl.appendChild(card);
    });
  }

  // Render transit
  const transitEl = document.getElementById("transit");
  if (transitEl && trip.transit) {
    Object.entries(trip.transit).forEach(([k, v]) => {
      const dt = document.createElement("dt");
      dt.textContent = k;
      const dd = document.createElement("dd");
      dd.textContent = v;
      transitEl.append(dt, dd);
    });
  }

  // ─── Interactions ──────────────────────────────────────────────────
  let activeDay = null;

  // Click a stop → fly there, open popup
  panel.addEventListener("click", (e) => {
    const li = e.target.closest(".stop-list li");
    if (!li) return;
    const day = parseInt(li.dataset.day, 10);
    const idx = parseInt(li.dataset.idx, 10);
    const m = dayMarkers[day][idx];
    if (!m) return;
    if (!map.hasLayer(dayLayers[day])) {
      dayLayers[day].addTo(map);
      const cb = panel.querySelector(`.day-block[data-day="${day}"] input[type="checkbox"]`);
      if (cb) cb.checked = true;
    }
    map.flyTo(m.getLatLng(), 16, { duration: 0.6 });
    m.openPopup();
  });

  // Click a day header → fitBounds to that day, dim others. Click again → unset.
  panel.addEventListener("click", (e) => {
    const head = e.target.closest(".day-head");
    if (!head) return;
    if (e.target.tagName === "INPUT") return; // checkbox handled in change
    const block = head.closest(".day-block");
    const day = parseInt(block.dataset.day, 10);
    const dayObj = trip.days.find((d) => d.day === day);
    if (!dayObj) return;

    if (activeDay === day) {
      activeDay = null;
      document
        .querySelectorAll(".day-block")
        .forEach((b) => b.classList.remove("dim", "active"));
      fitAllDays();
    } else {
      activeDay = day;
      document.querySelectorAll(".day-block").forEach((b) => {
        const bd = parseInt(b.dataset.day, 10);
        b.classList.toggle("active", bd === day);
        b.classList.toggle("dim", bd !== day);
      });
      const bounds = L.latLngBounds(dayObj.stops.map((s) => s.coords));
      map.flyToBounds(bounds.pad(0.2), { duration: 0.7 });
    }
  });

  // Toggle day or layer visibility via checkbox
  panel.addEventListener("change", (e) => {
    if (e.target.type !== "checkbox") return;

    if (e.target.dataset.layer) {
      const key = e.target.dataset.layer;
      const grp = layerGroups[key];
      if (e.target.checked) grp.addTo(map);
      else map.removeLayer(grp);
      return;
    }

    const block = e.target.closest(".day-block");
    if (!block) return;
    const day = parseInt(block.dataset.day, 10);
    const grp = dayLayers[day];
    if (e.target.checked) grp.addTo(map);
    else map.removeLayer(grp);
  });

  // ─── Initial framing ───────────────────────────────────────────────
  function fitAllDays() {
    const coords = trip.days.flatMap((d) => d.stops.map((s) => s.coords));
    if (coords.length) map.flyToBounds(L.latLngBounds(coords).pad(0.1), { duration: 0.6 });
  }
  // Fit synchronously on first load (no animation)
  const initialCoords = trip.days.flatMap((d) => d.stops.map((s) => s.coords));
  if (initialCoords.length) map.fitBounds(L.latLngBounds(initialCoords).pad(0.1));

  // ─── Mobile bottom-sheet behavior ─────────────────────────────────
  const mql = window.matchMedia("(max-width: 768px)");
  function applyMobileMode() {
    if (mql.matches) {
      panel.classList.add("collapsed");
      const header = panel.querySelector("header");
      if (!header.dataset.bound) {
        header.addEventListener("click", () => panel.classList.toggle("collapsed"));
        header.dataset.bound = "1";
      }
    } else {
      panel.classList.remove("collapsed");
    }
    map.invalidateSize();
  }
  applyMobileMode();
  mql.addEventListener("change", applyMobileMode);
})();
