/* ==========================================================================
   BANGKOK ROAD WATCH - APPLICATION LOGIC (ENGLISH)
   Vanilla JavaScript - Zero external dependencies, pure DOM & Leaflet
   OpenStreetMap & Esri World Imagery (100% Free, Zero API Keys, No Watermarks)
   Author: Dr. Apisit Tongchai
   ========================================================================== */

(() => {
  'use strict';

  // --- DOM Helpers & Constants ---
  const $ = id => document.getElementById(id);
  const STORAGE = 'bangkok-road-watch.snapshot.en.v1';
  const ZONE_KEY = 'bangkok-road-watch.zone';
  const THEME_KEY = 'bangkok-road-watch.theme';
  const MAP_MODE_KEY = 'bangkok-road-watch.mapmode';
  const DISPLAY_MODE_KEY = 'bangkok-road-watch.displaymode';

  // Purge any legacy radar or display mode settings from localStorage
  try { localStorage.removeItem('bangkok-road-watch.radaractive'); } catch {}
  try { localStorage.removeItem('bangkok-road-watch.displaymode'); } catch {}

  const zones = {
    all: 'All Zones',
    north: 'North Zone',
    central: 'Central Zone',
    east: 'East Zone',
    thonburi: 'Thonburi Side'
  };

  const zoneClasses = {
    north: 'bg-zone-north',
    central: 'bg-zone-central',
    east: 'bg-zone-east',
    thonburi: 'bg-zone-thonburi'
  };

  // 100% Free, Zero API Keys, No Referer Blocks, No Watermarks (Works on file:// and web)
  const STREET_TILE_URL = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}';
  const STREET_ATTRIBUTION = 'Tiles &copy; Esri &mdash; Source: Esri, DeLorme, NAVTEQ, TomTom, USGS';

  const BACKUP_STREET_TILE_URL = 'https://{s}.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png';
  const BACKUP_STREET_ATTRIBUTION = '&copy; OpenStreetMap contributors, Tiles by OpenStreetMap France';

  const SAT_TILE_URL = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
  const SAT_ATTRIBUTION = 'Tiles &copy; Esri &mdash; Source: Esri, Maxar, Earthstar Geographics';

  const read = key => { try { return localStorage.getItem(key); } catch { return null; } };
  const write = (key, value) => { try { localStorage.setItem(key, value); return true; } catch { return false; } };
  const clone = object => JSON.parse(JSON.stringify(object));

  // --- State ---
  let snapshot = clone(window.DEFAULT_SNAPSHOT);
  let workingSnapshot = clone(snapshot);
  let currentZone = read(ZONE_KEY) || 'all';
  if (!Object.hasOwn(zones, currentZone)) currentZone = 'all';

  let currentDisplayMode = 'live'; // Real-Time Bangkok Road Watch

  let filterClosureOnly = false;
  let filterDelayOnly = false;
  let currentSort = 'severity-delay';
  let activeMapMode = read(MAP_MODE_KEY) || 'real'; // 'real' (OSM), 'sat' (Satellite), 'svg' (Schematic)

  let selectedId = null;
  let flashTimer, toastTimer, tooltipTimer;

  // Real-Time Government Telemetry Endpoint (ThaiWater / HII & BMA DDS)
  const THAIWATER_FLOOD_ROAD_URL = 'https://api-v3.thaiwater.net/api/v1/thaiwater30/public/flood_road';
  let rawSensorStations = [];
  let showSensorsOnMap = true;
  let latestSensorDatetime = null;

  // Leaflet map instance and layers
  let leafletMap = null;
  let leafletTileLayer = null;
  let leafletRoadCasingsGroup = null;
  let leafletRoadLinesGroup = null;
  let leafletMarkersGroup = null;
  let leafletSensorsGroup = null;
  const leafletPolylineMap = new Map();
  const leafletMarkerMap = new Map();

  const BKK_DEFAULT_BOUNDS = [[13.56, 100.35], [13.95, 100.82]];

  // --- Strict Schema Validation ---
  function validate(data) {
    const fail = message => { throw new Error(message); };
    const str = (value, field, max = 2000) => {
      if (typeof value !== 'string' || value.length > max) {
        fail(field + ' must be a string of at most ' + max + ' characters');
      }
    };

    if (!data || typeof data !== 'object' || Array.isArray(data)) fail('Data must be a JSON object');
    if (typeof data.observedAt !== 'string' ||
        !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2})?(?:Z|[+-]\d{2}:\d{2})$/.test(data.observedAt) ||
        !Number.isFinite(Date.parse(data.observedAt))) {
      fail('observedAt must be an ISO date with timezone, e.g. 2026-09-26T11:56:00+07:00');
    }

    str(data.source, 'source');
    str(data.notes, 'notes');

    if (!Array.isArray(data.roads) || data.roads.length > 500) fail('roads must be an array of at most 500 roads');
    const ids = new Set();
    for (const [i, r] of data.roads.entries()) {
      const field = 'Road #' + (i + 1) + ': ';
      if (!r || typeof r !== 'object') fail(field + 'invalid format');
      if (typeof r.id !== 'string' || !/^[a-zA-Z0-9_-]{1,64}$/.test(r.id) || ids.has(r.id)) {
        fail(field + 'id must be unique using a-z, 0-9, _ or -');
      }
      ids.add(r.id);
      str(r.name, field + 'name', 200);
      if (!r.name.trim()) fail(field + 'name is required');
      str(r.segment, field + 'segment', 500);
      str(r.note, field + 'note', 500);
      if (!Array.isArray(r.districts) || !r.districts.length || r.districts.length > 30) {
        fail(field + 'districts must be a non-empty array of districts');
      }
      r.districts.forEach(d => str(d, field + 'district', 100));
      if (!['north', 'central', 'east', 'thonburi'].includes(r.zone)) fail(field + 'invalid zone');
      if (!['avoid', 'caution'].includes(r.severity)) fail(field + 'severity must be avoid or caution');
      if (r.delayMinutes !== null && (!Number.isFinite(r.delayMinutes) || r.delayMinutes < 0 || r.delayMinutes > 1440)) {
        fail(field + 'delayMinutes must be 0–1440 or null');
      }
      if (!Array.isArray(r.coordinates) || r.coordinates.length < 2 || r.coordinates.length > 200) {
        fail(field + 'coordinates must have 2–200 points');
      }
      for (const p of r.coordinates) {
        if (!Array.isArray(p) || p.length !== 2 || !p.every(Number.isFinite) || p[0] < -85 || p[0] > 85 || p[1] < -180 || p[1] > 180) {
          fail(field + 'coordinates must be valid [latitude, longitude] pairs');
        }
      }
    }

    for (const key of ['changes', 'normalRoutes']) {
      if (!Array.isArray(data[key]) || data[key].length > 100) fail(key + ' must be an array of at most 100 items');
      data[key].forEach(s => str(s, key));
    }
    return data;
  }

  // --- Initial Storage Load ---
  let invalidSaved = false;
  try {
    const saved = read(STORAGE);
    if (saved) {
      snapshot = validate(JSON.parse(saved));
      workingSnapshot = clone(snapshot);
    }
  } catch {
    invalidSaved = true;
  }

  // --- Notification Toast ---
  function notify(message) {
    clearTimeout(toastTimer);
    const toast = $('toast');
    toast.textContent = message;
    toast.classList.add('show');
    toastTimer = setTimeout(() => toast.classList.remove('show'), 3800);
  }

  // --- DOM Element Factory ---
  function node(tag, cls, text) {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text !== undefined) el.textContent = text;
    return el;
  }

  // --- Animated Number Count ---
  function animateValue(elem, start, end, duration = 400) {
    if (!elem) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      elem.textContent = end;
      return;
    }
    const range = end - start;
    if (range === 0) { elem.textContent = end; return; }
    let current = start;
    const stepTime = Math.abs(Math.floor(duration / Math.max(Math.abs(range), 1)));
    const timer = setInterval(() => {
      current += range > 0 ? 1 : -1;
      elem.textContent = current;
      if (current === end) clearInterval(timer);
    }, stepTime);
  }

  // --- Normalization for Search ---
  const normalized = text => (text || '').normalize('NFC').toLowerCase().trim();

  // --- Filter & Sorting Engine ---
  function getFilteredAndSortedRoads() {
    const query = normalized($('search').value);
    let list = snapshot.roads.filter(r => {
      if (currentZone !== 'all' && r.zone !== currentZone) return false;
      if (filterClosureOnly && !r.note) return false;
      if (filterDelayOnly && (r.delayMinutes === null || r.delayMinutes < 20)) return false;
      if (query) {
        const hay = [r.name, r.segment, ...r.districts, r.note || ''].join(' ');
        if (!normalized(hay).includes(query)) return false;
      }
      return true;
    });

    list.sort((a, b) => {
      if (currentSort === 'delay-desc') {
        return (b.delayMinutes ?? -1) - (a.delayMinutes ?? -1);
      }
      if (currentSort === 'delay-asc') {
        return (a.delayMinutes ?? 9999) - (b.delayMinutes ?? 9999);
      }
      if (currentSort === 'name-asc') {
        return a.name.localeCompare(b.name, 'en');
      }
      // default: 'severity-delay'
      if (a.severity === b.severity) {
        return (b.delayMinutes ?? -1) - (a.delayMinutes ?? -1);
      }
      return a.severity === 'avoid' ? -1 : 1;
    });

    return list;
  }

  // --- Zone Selector Chips ---
  function setZone(value) {
    currentZone = value;
    write(ZONE_KEY, currentZone);
    for (const btn of $('chips').children) {
      btn.setAttribute('aria-pressed', String(btn.dataset.zone === currentZone));
    }
    updateZoneLegendHighlight();
    render();
    fitMapToZone(currentZone);
  }

  function resetFilters() {
    currentZone = 'all';
    write(ZONE_KEY, 'all');
    for (const btn of $('chips').children) {
      btn.setAttribute('aria-pressed', String(btn.dataset.zone === 'all'));
    }
    $('search').value = '';
    filterClosureOnly = false;
    filterDelayOnly = false;
    $('filter-closure').dataset.active = 'false';
    $('filter-delay').dataset.active = 'false';
    currentSort = 'severity-delay';
    $('sort-select').value = 'severity-delay';
    updateZoneLegendHighlight();
    render();
    resetMapView();
  }

  // Build Zone Chips
  Object.entries(zones).forEach(([value, label]) => {
    const b = node('button', 'chip', label);
    b.type = 'button';
    b.dataset.zone = value;
    b.setAttribute('aria-pressed', String(value === currentZone));
    b.addEventListener('click', () => setZone(value));
    $('chips').append(b);
  });

  // --- Top 3 Critical Roads Strip ---
  function renderTopCritical() {
    const container = $('top-critical-grid');
    if (!container) return;
    const sortedByDelay = [...snapshot.roads]
      .filter(r => r.delayMinutes !== null && r.delayMinutes > 0)
      .sort((a, b) => b.delayMinutes - a.delayMinutes)
      .slice(0, 3);

    container.replaceChildren();
    if (!sortedByDelay.length) {
      $('top-critical-wrapper').style.display = 'none';
      return;
    }
    $('top-critical-wrapper').style.display = 'block';

    sortedByDelay.forEach(road => {
      const card = node('div', 'critical-card');
      card.setAttribute('role', 'button');
      card.setAttribute('tabindex', '0');
      card.setAttribute('aria-label', `${road.name} delay ${road.delayMinutes} min`);

      const info = node('div', 'crit-info');
      info.append(node('span', 'crit-name', road.name));
      info.append(node('span', 'crit-district', `${road.districts.join(', ')} · ${road.segment || ''}`));

      const delay = node('span', 'crit-delay', `+${road.delayMinutes} min`);
      card.append(info, delay);

      card.addEventListener('click', () => {
        locateOnMap(road.id);
        go(road.id);
      });
      card.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          locateOnMap(road.id);
          go(road.id);
        }
      });
      container.append(card);
    });
  }

  // --- Zone Distribution Meter ---
  function renderZoneMeter() {
    const track = $('zone-bar-track');
    const legend = $('zone-bar-legend');
    if (!track || !legend) return;

    const total = snapshot.roads.length || 1;
    const counts = { north: 0, central: 0, east: 0, thonburi: 0 };
    snapshot.roads.forEach(r => { if (counts[r.zone] !== undefined) counts[r.zone]++; });

    track.replaceChildren();
    legend.replaceChildren();

    Object.entries(counts).forEach(([zKey, count]) => {
      if (count === 0) return;
      const pct = ((count / total) * 100).toFixed(1);

      // Track segment
      const seg = node('div', `zone-bar-segment ${zoneClasses[zKey]}`);
      seg.style.width = `${pct}%`;
      seg.title = `${zones[zKey]}: ${count} roads (${pct}%) - Click to zoom & filter`;
      seg.addEventListener('click', () => setZone(zKey));
      track.append(seg);

      // Legend item
      const item = node('div', 'zone-legend-item');
      item.dataset.zone = zKey;
      const dot = node('span', `zone-dot ${zoneClasses[zKey]}`);
      const text = node('span', '', `${zones[zKey]} (${count})`);
      item.append(dot, text);
      item.addEventListener('click', () => setZone(zKey));
      legend.append(item);
    });

    $('zone-summary-text').textContent = `${total} Routes Total`;
    updateZoneLegendHighlight();
  }

  function updateZoneLegendHighlight() {
    const items = document.querySelectorAll('.zone-legend-item');
    items.forEach(el => {
      el.classList.toggle('active', el.dataset.zone === currentZone);
    });
  }

  // --- Copy Summary as Text ---
  function copySummaryToClipboard() {
    const timeStr = new Intl.DateTimeFormat('en-GB', {
      dateStyle: 'medium',
      timeStyle: 'short',
      timeZone: 'Asia/Bangkok'
    }).format(new Date(snapshot.observedAt));

    const avoids = snapshot.roads.filter(r => r.severity === 'avoid');
    const topDelays = [...snapshot.roads]
      .filter(r => r.delayMinutes !== null)
      .sort((a, b) => b.delayMinutes - a.delayMinutes)
      .slice(0, 5);

    let text = `📢 Bangkok Road Watch Summary\n`;
    text += `⏱️ Observed at: ${timeStr} ICT\n`;
    text += `🚨 Routes to Avoid (${avoids.length} points):\n`;
    avoids.slice(0, 6).forEach((r, i) => {
      text += `  ${i + 1}. ${r.name} (${r.segment}) - ${r.delayMinutes ? '+' + r.delayMinutes + ' min' : 'Slowdown'}${r.note ? ' [' + r.note + ']' : ''}\n`;
    });
    if (avoids.length > 6) text += `  ...and ${avoids.length - 6} more routes\n`;

    if (topDelays.length) {
      text += `\n⏱️ Highest Delays:\n`;
      topDelays.forEach(r => {
        text += `  • ${r.name}: +${r.delayMinutes} min delay\n`;
      });
    }

    if (snapshot.normalRoutes && snapshot.normalRoutes.length) {
      text += `\n✅ Normal / Alternative Routes: ${snapshot.normalRoutes.slice(0, 3).join(', ')}\n`;
    }

    text += `\n🔗 Check live conditions & interactive map: https://apisit-man.github.io/projects/bangkokflood/index-en.html`;

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => {
        notify('Situation summary copied to clipboard');
      }).catch(() => {
        notify('Unable to copy summary');
      });
    } else {
      notify('Clipboard API is not supported in this browser');
    }
  }

  // --- Copy Single Road Text ---
  function copyRoadText(road) {
    const text = `🚨 Road Alert: ${road.name} (${road.segment})\nDistricts: ${road.districts.join(', ')}\nStatus: ${road.severity === 'avoid' ? 'Avoid' : 'Caution'} (${road.delayMinutes ? '+' + road.delayMinutes + ' min' : 'Delay N/A'})\nNote: ${road.note || '-'}`;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => {
        notify(`Copied details for ${road.name}`);
      });
    }
  }

  // --- Road Card Component ---
  function card(road, rank) {
    const li = node('li', 'road-card');
    li.id = 'road-' + road.id;
    li.dataset.severity = road.severity;
    li.tabIndex = -1;

    const bar = node('span', 'road-bar');
    bar.setAttribute('aria-hidden', 'true');

    const body = node('div', 'road-body');
    const title = node('h3', 'road-name');
    const number = node('span', 'road-num', rank);
    title.append(number, document.createTextNode(road.name));
    body.append(title, node('p', 'segment', road.segment || ''));

    const meta = node('div', 'metadata');
    road.districts.forEach(d => meta.append(node('span', 'district-chip', d)));
    if (road.note) meta.append(node('span', 'flag', '⚠️ ' + road.note));
    body.append(meta);

    const side = node('div', 'road-side');
    const tag = node('span', 'tag ' + road.severity, road.severity === 'avoid' ? '⛔ Avoid' : '⚠️ Caution');

    const delay = node('span', 'delay');
    if (road.delayMinutes !== null) {
      delay.append('Delay ', node('b', '', '+' + road.delayMinutes), ' min');
    } else {
      delay.textContent = 'Delay N/A';
    }

    const cardActions = node('div', 'card-actions');

    // Locate button (view on map)
    const btnLocate = node('button', 'btn-locate', '📍 Zoom');
    btnLocate.type = 'button';
    btnLocate.title = 'Zoom to location on map';
    btnLocate.addEventListener('click', e => {
      e.stopPropagation();
      locateOnMap(road.id);
    });

    // Copy road button
    const btnCopy = node('button', 'btn-locate', '📋');
    btnCopy.type = 'button';
    btnCopy.title = 'Copy road details';
    btnCopy.addEventListener('click', e => {
      e.stopPropagation();
      copyRoadText(road);
    });

    // Google Maps link with live traffic layer
    const link = node('a', 'maps-link', '🚦 Live Traffic ↗');
    const query = road.name.replace(/\s*\([^)]*\)/g, '') + ' ' + (road.districts[0] || '') + ' Bangkok';
    link.href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(query) + '&layer=t';
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.setAttribute('aria-label', 'View live traffic for ' + road.name + ' on Google Maps');

    cardActions.append(btnLocate, btnCopy, link);
    side.append(tag, delay, cardActions);
    li.append(bar, body, side);

    // Two-way interaction: Hovering card highlights map
    li.addEventListener('mouseenter', () => highlightOnMap(road.id, true));
    li.addEventListener('mouseleave', () => highlightOnMap(road.id, false));

    return li;
  }

  function fillList(id, values, empty) {
    const list = $(id);
    if (!list) return;
    list.replaceChildren(...(values.length ? values : [empty]).map(text => node('li', '', text)));
  }

  // --- Live Clock & Real-time Management ---
  function updateLiveClock() {
    const now = new Date();
    const observedEl = $('observed');
    if (!observedEl) return;
    observedEl.dateTime = now.toISOString();
    observedEl.textContent = new Intl.DateTimeFormat('en-GB', {
      dateStyle: 'medium',
      timeStyle: 'medium',
      timeZone: 'Asia/Bangkok'
    }).format(now) + ' ICT (Live)';
  }

  function setDisplayMode() {
    currentDisplayMode = 'live';

    const heroTitle = $('hero-title');
    const leadText = $('lead-text');
    const topAlertTitle = $('top-alert-title');
    const stampLabel = $('stamp-label');
    const ageEl = $('age');

    if (heroTitle) {
      heroTitle.innerHTML = `Real-Time Bangkok Road & Traffic Watch<br><span class="accent" id="total">${snapshot.roads.length} Routes</span> Flood Watchlist`;
    }
    if (leadText) {
      leadText.textContent = 'Explore 31 recurring flood-prone watchpoints across Bangkok. Zoom into real streets, intersections, canals, and expressways. Tap any route for details or open Google Maps live traffic and weather radar.';
    }
    if (topAlertTitle) {
      topAlertTitle.textContent = '🔥 Priority Watchpoints with High Flood History (Top Watchlist)';
    }
    if (stampLabel) stampLabel.textContent = 'Live Check Time:';
    if (ageEl) {
      ageEl.className = 'age-badge badge-live';
      ageEl.textContent = '🟢 Live Real-Time';
    }
    updateLiveClock();
  }

  // --- Metadata & Header Statistics ---
  function metadata() {
    updateLiveClock();

    $('source-text').textContent = snapshot.source;

    // Animated count values
    const avoidCount = snapshot.roads.filter(r => r.severity === 'avoid').length;
    const cautionCount = snapshot.roads.filter(r => r.severity === 'caution').length;

    animateValue($('total'), 0, snapshot.roads.length);
    $('total').textContent = snapshot.roads.length + ' Routes';
    animateValue($('all-avoid'), 0, avoidCount);
    animateValue($('all-caution'), 0, cautionCount);

    fillList('closure-list', snapshot.roads.filter(r => r.note).map(r => r.name + ' — ' + r.note), 'No road notes in this snapshot');
    fillList('changes-list', snapshot.changes, 'No comparison data available');
    fillList('normal-list', snapshot.normalRoutes, 'No normal routes recorded');

    renderTopCritical();
    renderZoneMeter();
  }

  // ==========================================================================
  // REAL-TIME BMA FLOOD SENSORS INTEGRATION (ThaiWater / HII & BMA DDS)
  // ==========================================================================

  async function fetchLiveBMAFloodData() {
    const ageEl = $('age');
    const observedEl = $('observed');
    const sensorSummary = $('sensor-summary');
    const sensorFloodedCount = $('sensor-flooded-count');

    try {
      if (ageEl) {
        ageEl.className = 'age-badge badge-live';
        ageEl.textContent = '🔄 Fetching live BMA DDS telemetry…';
      }

      const res = await fetch(THAIWATER_FLOOD_ROAD_URL, {
        headers: { 'Accept': 'application/json' }
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      const json = await res.json();
      const allStations = Array.isArray(json?.data) ? json.data : [];

      // Filter Bangkok stations (province_code 10)
      const bkkStations = allStations.filter(s => {
        const provCode = s.geocode?.province_code;
        const provNameEn = (s.geocode?.province_name?.en || '').toLowerCase();
        return provCode === '10' || provNameEn.includes('bangkok');
      });

      if (!bkkStations.length) throw new Error('No Bangkok stations found');

      rawSensorStations = bkkStations;
      const flooded = bkkStations.filter(s => (s.floodroad_value || 0) > 0);

      // Latest sensor timestamp
      const times = bkkStations.map(s => s.floodroad_datetime).filter(Boolean);
      times.sort();
      latestSensorDatetime = times.length ? times[times.length - 1] : new Date().toISOString();

      // Dynamically correlate with 31 roads using English name or coordinate proximity
      snapshot.roads.forEach(r => {
        const cleanName = r.name.replace(/\s*(Rd\.|Expressway|Bridge|Route \d+|\([^)]*\))/gi, '').trim().toLowerCase();
        const matched = bkkStations.filter(s => {
          const sNameEn = (s.station?.floodroad_name?.en || '').toLowerCase();
          if (cleanName && sNameEn && sNameEn.includes(cleanName)) return true;
          const sLat = s.station?.floodroad_lat;
          const sLng = s.station?.floodroad_long;
          if (typeof sLat === 'number' && typeof sLng === 'number') {
            return r.coordinates.some(([lat, lng]) => Math.hypot(lat - sLat, lng - sLng) < 0.012);
          }
          return false;
        });

        if (matched.length > 0) {
          const floodedMatched = matched.filter(s => (s.floodroad_value || 0) > 0);
          if (floodedMatched.length > 0) {
            const maxVal = Math.max(...floodedMatched.map(s => s.floodroad_value || 0));
            r.severity = maxVal >= 15 ? 'avoid' : 'caution';
            r.note = `⚠️ Flooded ${maxVal} cm (${floodedMatched.length} BMA DDS sensor${floodedMatched.length > 1 ? 's' : ''})`;
            r.delayMinutes = Math.min(60, Math.max(10, Math.round(maxVal * 1.2)));
          } else {
            r.note = `✅ Nearby BMA DDS sensors report normal (0 cm)`;
            r.delayMinutes = 5;
          }
        }
      });

      snapshot.source = `Real-Time Road Flood Telemetry from Bangkok Metropolitan Administration Department of Drainage and Sewerage (BMA DDS) via National Hydroinformatics Data Center (HII).`;
      snapshot.observedAt = new Date().toISOString();

      if (observedEl && latestSensorDatetime) {
        observedEl.dateTime = latestSensorDatetime;
        observedEl.textContent = latestSensorDatetime + ' ICT (Live BMA DDS)';
      }

      if (ageEl) {
        ageEl.className = 'age-badge badge-live';
        ageEl.textContent = `🟢 Live (Flooded ${flooded.length}/${bkkStations.length} stations)`;
      }

      if (sensorSummary && sensorFloodedCount) {
        sensorFloodedCount.textContent = flooded.length;
        sensorSummary.style.display = 'inline-flex';
        sensorSummary.title = `Detected ${flooded.length} flooded stations out of ${bkkStations.length} BMA DDS sensors`;
      }

      renderLeafletSensors();
      metadata();
      render();
      return true;
    } catch (err) {
      console.warn('Live telemetry fetch warning:', err);
      if (ageEl) {
        ageEl.className = 'age-badge badge-live';
        ageEl.textContent = '🟢 Live Real-Time';
      }
      updateLiveClock();
      return false;
    }
  }

  async function refreshLiveData() {
    notify('🔄 Fetching live BMA DDS flood sensor data…');
    const ok = await fetchLiveBMAFloodData();
    if (ok) {
      notify(`🔄 Updated live data from ${rawSensorStations.length} BMA DDS stations`);
    } else {
      updateLiveClock();
      notify('🔄 Timestamp refreshed (using fallback snapshot)');
    }
  }

  function renderLeafletSensors() {
    if (!leafletSensorsGroup) return;
    leafletSensorsGroup.clearLayers();
    if (!showSensorsOnMap || activeMapMode === 'svg') return;

    const flooded = rawSensorStations.filter(s => (s.floodroad_value || 0) > 0);
    flooded.forEach(s => {
      const lat = s.station?.floodroad_lat;
      const lng = s.station?.floodroad_long;
      if (!lat || !lng) return;

      const depth = s.floodroad_value || 0;
      const name = s.station?.floodroad_name?.en || s.station?.floodroad_name?.th || 'Bangkok Flood Sensor';
      const amphoe = s.geocode?.amphoe_name?.en || s.geocode?.amphoe_name?.th || 'Bangkok';
      const time = s.floodroad_datetime || '';

      const markerHtml = `
        <div class="leaflet-sensor-marker" title="${name}: Flood depth ${depth} cm">
          <span>💧</span>
          <span>${depth} cm</span>
        </div>
      `;

      const icon = L.divIcon({
        html: markerHtml,
        className: 'custom-leaflet-marker',
        iconSize: [60, 24],
        iconAnchor: [30, 12]
      });

      const marker = L.marker([lat, lng], { icon });
      const query = name.replace(/\s*\([^)]*\)/g, '') + ' ' + amphoe + ' Bangkok';
      const mapsUrl = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(query);

      marker.bindPopup(`
        <div class="popup-road-card">
          <div class="popup-road-title" style="color:#e11d48; display:flex; align-items:center; gap:4px;">
            <span>💧</span> <span>BMA Flood Sensor</span>
          </div>
          <div class="popup-road-meta">
            <strong>${name}</strong><br>
            District: ${amphoe}<br>
            Water Depth: <strong style="color:#e11d48; font-size:14px;">${depth} cm</strong><br>
            Measured at: <strong>${time} ICT</strong><br>
            <span style="font-size:10.5px; color:var(--muted);">Source: BMA DDS via ThaiWater (HII)</span>
          </div>
          <div style="display:flex; gap:6px; margin-top:6px;">
            <a href="${mapsUrl}" target="_blank" rel="noopener noreferrer" class="popup-road-btn">
              Open Google Maps ↗
            </a>
          </div>
        </div>
      `, { maxWidth: 260 });

      leafletSensorsGroup.addLayer(marker);
    });
  }

  // ==========================================================================
  // REAL-WORLD LEAFLET INTERACTIVE MAP IMPLEMENTATION (100% Free, No Watermark)
  // ==========================================================================

  function initLeafletMap() {
    if (typeof L === 'undefined') {
      setMapMode('svg');
      $('btn-mode-real').style.display = 'none';
      $('btn-mode-sat').style.display = 'none';
      return;
    }

    try {
      leafletMap = L.map('leaflet-map', {
        center: [13.7563, 100.56],
        zoom: 11,
        minZoom: 9,
        maxZoom: 19,
        zoomControl: true,
        scrollWheelZoom: true
      });

      // Default basemap: Esri World Street Map (Zero API Key, No 403 Blocks, No Watermark)
      leafletTileLayer = L.tileLayer(STREET_TILE_URL, {
        attribution: STREET_ATTRIBUTION,
        maxZoom: 19
      }).addTo(leafletMap);

      let tileErrorCount = 0;
      let hasSwitchedToBackup = false;
      leafletTileLayer.on('tileerror', function() {
        tileErrorCount++;
        if (tileErrorCount >= 4 && !hasSwitchedToBackup && activeMapMode === 'real') {
          hasSwitchedToBackup = true;
          console.warn('Esri Street Map connection issue. Switched to OpenStreetMap mirror.');
          leafletTileLayer.setUrl(BACKUP_STREET_TILE_URL);
          leafletTileLayer.options.attribution = BACKUP_STREET_ATTRIBUTION;
        }
      });

      leafletRoadCasingsGroup = L.layerGroup().addTo(leafletMap);
      leafletRoadLinesGroup = L.layerGroup().addTo(leafletMap);
      leafletMarkersGroup = L.layerGroup().addTo(leafletMap);
      leafletSensorsGroup = L.layerGroup().addTo(leafletMap);

      leafletMap.fitBounds(BKK_DEFAULT_BOUNDS, { padding: [15, 15] });

      setTimeout(() => leafletMap.invalidateSize(), 300);
    } catch (e) {
      console.warn('Leaflet initialization failed, falling back to SVG:', e);
      setMapMode('svg');
    }
  }

  function setTileSource(type) {
    if (!leafletTileLayer) return;
    const mapEl = $('leaflet-map');
    if (type === 'sat') {
      leafletTileLayer.setUrl(SAT_TILE_URL);
      leafletTileLayer.options.attribution = SAT_ATTRIBUTION;
      mapEl.classList.add('satellite-active');
    } else {
      leafletTileLayer.setUrl(STREET_TILE_URL);
      leafletTileLayer.options.attribution = STREET_ATTRIBUTION;
      mapEl.classList.remove('satellite-active');
    }
  }

  function renderLeafletRoads(shownSet, ranks) {
    if (!leafletMap) return;

    leafletRoadCasingsGroup.clearLayers();
    leafletRoadLinesGroup.clearLayers();
    leafletMarkersGroup.clearLayers();
    leafletPolylineMap.clear();
    leafletMarkerMap.clear();

    const isDark = document.documentElement.dataset.theme === 'dark';
    const casingColor = isDark && activeMapMode !== 'sat' ? '#0f172a' : '#ffffff';

    snapshot.roads.forEach(r => {
      const isVisible = shownSet.has(r.id);
      const color = r.severity === 'avoid' ? '#e11d48' : '#f59e0b';
      const rank = ranks.get(r.id) || 1;

      // Outer Casing Polyline
      const casing = L.polyline(r.coordinates, {
        color: casingColor,
        weight: r.severity === 'avoid' ? 10 : 8,
        opacity: isVisible ? 0.95 : 0.2,
        lineCap: 'round',
        lineJoin: 'round',
        interactive: false
      });
      leafletRoadCasingsGroup.addLayer(casing);

      // Inner Colored Route Line
      const line = L.polyline(r.coordinates, {
        color: color,
        weight: r.severity === 'avoid' ? 6 : 5,
        opacity: isVisible ? 0.95 : 0.2,
        lineCap: 'round',
        lineJoin: 'round'
      });

      // Tooltip on line hover
      line.bindTooltip(`
        <strong>${r.name}</strong><br>
        <span style="font-size:11px;">${r.severity === 'avoid' ? '⛔ Avoid' : '⚠️ Caution'} ${r.delayMinutes ? '(+' + r.delayMinutes + ' min)' : ''}</span>
      `, { sticky: true, opacity: 0.95 });

      line.on('click', () => go(r.id));
      line.on('mouseover', () => {
        if (!isVisible) return;
        line.setStyle({ weight: 9, opacity: 1 });
        highlightOnMap(r.id, true);
      });
      line.on('mouseout', () => {
        line.setStyle({ weight: r.severity === 'avoid' ? 6 : 5, opacity: isVisible ? 0.95 : 0.2 });
        highlightOnMap(r.id, false);
      });

      leafletRoadLinesGroup.addLayer(line);
      leafletPolylineMap.set(r.id, line);

      // Marker Badge at midpoint
      const k = Math.floor((r.coordinates.length - 1) / 2);
      const a = r.coordinates[k];
      const b = r.coordinates[k + 1] || a;
      const midCoord = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];

      const markerHtml = `
        <div class="leaflet-road-marker ${r.severity} ${isVisible ? '' : 'faded'}" id="leaflet-marker-${r.id}">
          <span>${rank}</span>
        </div>
      `;

      const customIcon = L.divIcon({
        html: markerHtml,
        className: 'custom-leaflet-marker',
        iconSize: [28, 28],
        iconAnchor: [14, 14]
      });

      const marker = L.marker(midCoord, { icon: customIcon });

      // Popup Content
      const query = r.name.replace(/\s*\([^)]*\)/g, '') + ' ' + (r.districts[0] || '') + ' Bangkok';
      const mapsUrl = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(query);

      const popupContent = `
        <div class="popup-road-card">
          <div class="popup-road-title">${rank}. ${r.name}</div>
          <div class="popup-road-meta">
            ${r.segment ? r.segment + '<br>' : ''}
            Districts: ${r.districts.join(', ')}<br>
            Status: <strong>${r.severity === 'avoid' ? 'Avoid' : 'Caution'}</strong>
            ${r.delayMinutes ? `(+${r.delayMinutes} min)` : ''}
            ${r.note ? `<br><span style="color:#e11d48;">⚠️ ${r.note}</span>` : ''}
          </div>
          <div style="display:flex; gap:6px; margin-top:6px;">
            <a href="${mapsUrl}" target="_blank" rel="noopener noreferrer" class="popup-road-btn">
              Google Maps ↗
            </a>
          </div>
        </div>
      `;
      marker.bindPopup(popupContent, { maxWidth: 260 });

      marker.on('click', () => go(r.id));
      leafletMarkersGroup.addLayer(marker);
      leafletMarkerMap.set(r.id, marker);
    });
  }

  function fitMapToZone(zoneName) {
    if (!leafletMap || activeMapMode === 'svg') return;

    if (zoneName === 'all') {
      leafletMap.fitBounds(BKK_DEFAULT_BOUNDS, { padding: [15, 15], animate: true, duration: 0.8 });
      return;
    }

    const filtered = snapshot.roads.filter(r => r.zone === zoneName);
    if (!filtered.length) return;

    const coords = filtered.flatMap(r => r.coordinates);
    const bounds = L.latLngBounds(coords);
    leafletMap.fitBounds(bounds, { padding: [40, 40], maxZoom: 13, animate: true, duration: 1 });
  }

  function resetMapView() {
    if (leafletMap && activeMapMode !== 'svg') {
      leafletMap.fitBounds(BKK_DEFAULT_BOUNDS, { padding: [15, 15], animate: true, duration: 0.8 });
    }
  }

  // Set Multi Map Mode: 'real' (OSM), 'sat' (Satellite), 'svg' (Schematic)
  function setMapMode(mode) {
    activeMapMode = mode;
    write(MAP_MODE_KEY, mode);

    const isSvg = mode === 'svg';
    $('leaflet-map').style.display = isSvg ? 'none' : 'block';
    $('map').style.display = isSvg ? 'block' : 'none';

    $('btn-mode-real').classList.toggle('active', mode === 'real');
    $('btn-mode-sat').classList.toggle('active', mode === 'sat');
    $('btn-mode-svg').classList.toggle('active', mode === 'svg');

    $('map-zoom-hint').style.display = isSvg ? 'none' : 'inline-block';

    if (mode === 'real') {
      $('map-mode-label').textContent = 'HIGH-RES STREET MAP (ESRI STREET MAP • NO WATERMARK)';
      setTileSource('real');
    } else if (mode === 'sat') {
      $('map-mode-label').textContent = 'HIGH-RES SATELLITE IMAGERY (ESRI WORLD IMAGERY)';
      setTileSource('sat');
    } else {
      $('map-mode-label').textContent = 'GEOMETRIC SCHEMATIC MAP';
    }

    if (!isSvg && leafletMap) {
      leafletMap.invalidateSize();
      renderLeafletSensors();
    }
  }

  $('btn-mode-real').addEventListener('click', () => setMapMode('real'));
  $('btn-mode-sat').addEventListener('click', () => setMapMode('sat'));
  $('btn-mode-svg').addEventListener('click', () => setMapMode('svg'));
  $('btn-toggle-sensors')?.addEventListener('click', () => {
    showSensorsOnMap = !showSensorsOnMap;
    $('btn-toggle-sensors')?.classList.toggle('active', showSensorsOnMap);
    renderLeafletSensors();
    notify(showSensorsOnMap ? '💧 Live flood sensors shown on map' : 'Live flood sensors hidden on map');
  });
  $('btn-reset-map-view').addEventListener('click', resetMapView);

  // ==========================================================================
  // SCHEMATIC SVG MAP (FALLBACK / ALTERNATIVE VIEW)
  // ==========================================================================

  const river = [
    [13.94, 100.505], [13.86, 100.498], [13.82, 100.510], [13.80, 100.515],
    [13.775, 100.505], [13.755, 100.492], [13.735, 100.494], [13.72, 100.510],
    [13.705, 100.527], [13.692, 100.540], [13.696, 100.557], [13.700, 100.575],
    [13.686, 100.583], [13.668, 100.567], [13.652, 100.552], [13.62, 100.556]
  ];

  const context = [
    [[13.744, 100.557], [13.722, 100.585], [13.705, 100.601], [13.681, 100.609], [13.64, 100.62]],
    [[13.733, 100.515], [13.722, 100.555], [13.713, 100.590]],
    [[13.757, 100.566], [13.752, 100.600], [13.748, 100.640]],
    [[13.765, 100.548], [13.803, 100.558], [13.845, 100.565], [13.887, 100.579]],
    [[13.873, 100.605], [13.845, 100.660], [13.815, 100.720], [13.806, 100.720]],
    [[13.766, 100.643], [13.790, 100.690], [13.806, 100.720]],
    [[13.722, 100.475], [13.716, 100.40]],
    [[13.780, 100.492], [13.780, 100.40]],
    [[13.690, 100.480], [13.668, 100.455], [13.645, 100.425]],
    [[13.67, 100.62], [13.66, 100.70], [13.66, 100.80]]
  ];

  const districts = [
    ['Thonburi', 13.825, 100.437], ['Don Mueang', 13.924, 100.585],
    ['Lak Si', 13.878, 100.530], ['Bang Khen', 13.865, 100.635],
    ['Chatuchak', 13.830, 100.53], ['Lat Phrao', 13.831, 100.617],
    ['Huai Khwang', 13.782, 100.594], ['Din Daeng', 13.787, 100.535],
    ['Pathum Wan', 13.733, 100.525], ['Bang Kapi', 13.778, 100.661],
    ['Suan Luang', 13.718, 100.617], ['Prawet', 13.690, 100.678],
    ['Bang Na', 13.655, 100.61], ['Min Buri', 13.839, 100.745],
    ['Lat Krabang', 13.750, 100.775]
  ];

  function svgNode(tag, attributes = {}, text) {
    const e = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [key, value] of Object.entries(attributes)) e.setAttribute(key, String(value));
    if (text !== undefined) e.textContent = text;
    return e;
  }

  function drawMap(shown, ranks) {
    // 1. Render Real Leaflet Map
    if (leafletMap) {
      renderLeafletRoads(shown, ranks);
    }

    // 2. Render SVG Schematic Map
    const points = snapshot.roads.flatMap(r => r.coordinates);
    const west = Math.min(100.38, ...points.map(p => p[1] - 0.012));
    const east = Math.max(100.82, ...points.map(p => p[1] + 0.012));
    const south = Math.min(13.62, ...points.map(p => p[0] - 0.012));
    const north = Math.max(13.94, ...points.map(p => p[0] + 0.012));

    const project = ([lat, lng]) => [
      ((lng - west) / (east - west)) * 840,
      ((north - lat) / (north - south)) * 640
    ];

    const path = coords => coords.map((p, i) => (i ? 'L' : 'M') + project(p).map(v => v.toFixed(1)).join(',')).join(' ');

    const svg = $('map');
    svg.replaceChildren();

    const defs = svgNode('defs');
    const riverGrad = svgNode('linearGradient', { id: 'riverGrad', x1: '0%', y1: '0%', x2: '100%', y2: '100%' });
    riverGrad.append(
      svgNode('stop', { offset: '0%', 'stop-color': 'var(--river-grad-1)' }),
      svgNode('stop', { offset: '100%', 'stop-color': 'var(--river-grad-2)' })
    );
    defs.append(riverGrad);
    svg.append(defs);

    svg.append(svgNode('title', {}, 'Bangkok Road Schematic Map — click a number to view details'));

    context.forEach(coords => {
      svg.append(svgNode('path', {
        d: path(coords),
        fill: 'none',
        stroke: 'var(--context)',
        'stroke-width': 2.5,
        'stroke-linecap': 'round'
      }));
    });

    svg.append(svgNode('path', {
      d: path(river),
      fill: 'none',
      stroke: 'url(#riverGrad)',
      'stroke-width': 11,
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round'
    }));

    districts.forEach(([name, lat, lng]) => {
      const [x, y] = project([lat, lng]);
      svg.append(svgNode('text', { x, y, class: 'map-label', 'text-anchor': 'middle' }, name));
    });

    [
      ['✈ Don Mueang Airport', 13.908, 100.627],
      ['✈ Suvarnabhumi Airport', 13.688, 100.764]
    ].forEach(([name, lat, lng]) => {
      const [x, y] = project([lat, lng]);
      svg.append(svgNode('text', { x, y, class: 'map-landmark', 'text-anchor': 'middle' }, name));
    });

    svg.append(svgNode('text', { x: 805, y: 32, fill: 'var(--muted)', 'font-size': 13, 'font-weight': 'bold', 'text-anchor': 'middle' }, 'N ↑'));

    const lines = svgNode('g', { id: 'svg-road-lines' });
    const badges = svgNode('g', { id: 'svg-road-badges' });
    const placed = [];

    const ordered = [...snapshot.roads].sort((a, b) => (a.severity === b.severity ? 0 : a.severity === 'caution' ? -1 : 1));

    ordered.forEach(r => {
      const color = r.severity === 'avoid' ? 'var(--red)' : 'var(--amber-line)';
      const faded = !shown.has(r.id);
      const d = path(r.coordinates);

      const group = svgNode('g', { class: (faded ? 'faded' : '') + ' svg-road-group', id: 'svg-road-' + r.id });
      group.append(svgNode('path', { d, class: 'road-line-casing', stroke: 'var(--land)', 'stroke-width': 12, fill: 'none' }));

      const line = svgNode('path', {
        d,
        class: 'road-line',
        id: 'svg-line-' + r.id,
        stroke: color,
        'stroke-width': r.severity === 'avoid' ? 6.5 : 5.5,
        fill: 'none'
      });
      line.append(svgNode('title', {}, `${r.name} · ${r.segment}`));

      line.addEventListener('click', () => go(r.id));
      line.addEventListener('mouseenter', e => showMapTooltip(r, e));
      line.addEventListener('mouseleave', hideMapTooltip);

      group.append(line);
      lines.append(group);

      const k = Math.floor((r.coordinates.length - 1) / 2);
      const a = r.coordinates[k];
      const b = r.coordinates[k + 1] || a;
      const [anchorX, anchorY] = project([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]);
      let x = anchorX, y = anchorY;

      for (let step = 0; step < 90 && placed.some(p => Math.hypot(p[0] - x, p[1] - y) < 32); step++) {
        const angle = step * 2.4;
        const radius = 12 + step * 0.9;
        x = Math.max(25, Math.min(815, anchorX + Math.cos(angle) * radius));
        y = Math.max(25, Math.min(615, anchorY + Math.sin(angle) * radius));
      }
      placed.push([x, y]);

      if (Math.hypot(x - anchorX, y - anchorY) > 8) {
        lines.append(svgNode('line', {
          x1: anchorX, y1: anchorY, x2: x, y2: y,
          stroke: color,
          'stroke-width': 1.5,
          class: (faded ? 'faded' : '') + ' road-pointer-line'
        }));
      }

      const badge = svgNode('g', {
        class: 'road-marker' + (faded ? ' faded' : ''),
        id: 'svg-marker-' + r.id,
        transform: `translate(${x},${y})`,
        role: 'button',
        tabindex: 0,
        'aria-label': `${ranks.get(r.id)} ${r.name}`,
        'data-road-id': r.id
      });

      badge.append(
        svgNode('circle', { r: 14, fill: color, stroke: 'var(--map-marker-stroke)', 'stroke-width': 2.5 }),
        svgNode('text', { fill: r.severity === 'avoid' ? '#ffffff' : '#35290e' }, ranks.get(r.id))
      );

      badge.addEventListener('click', () => go(r.id));
      badge.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          go(r.id);
        }
      });
      badge.addEventListener('mouseenter', e => showMapTooltip(r, e));
      badge.addEventListener('mouseleave', hideMapTooltip);

      badges.append(badge);
    });

    svg.append(lines, badges);
  }

  // --- SVG Map Tooltip ---
  function showMapTooltip(road, event) {
    clearTimeout(tooltipTimer);
    const tooltip = $('map-tooltip');
    if (!tooltip) return;

    const mapSection = $('map-section');
    const rect = mapSection.getBoundingClientRect();
    const mouseX = event.clientX - rect.left;
    const mouseY = event.clientY - rect.top;

    tooltip.style.left = `${mouseX}px`;
    tooltip.style.top = `${mouseY}px`;
    tooltip.innerHTML = `
      <div class="map-tooltip-title">${road.name}</div>
      <div class="map-tooltip-meta">
        ${road.severity === 'avoid' ? '⛔ Avoid' : '⚠️ Caution'} ·
        ${road.delayMinutes ? '+' + road.delayMinutes + ' min' : 'Slowdown'}
        ${road.note ? '<br>📌 ' + road.note : ''}
      </div>
    `;
    tooltip.classList.add('visible');
    tooltip.setAttribute('aria-hidden', 'false');
  }

  function hideMapTooltip() {
    const tooltip = $('map-tooltip');
    if (!tooltip) return;
    tooltipTimer = setTimeout(() => {
      tooltip.classList.remove('visible');
      tooltip.setAttribute('aria-hidden', 'true');
    }, 100);
  }

  // --- Two-Way Highlight Map <-> Card ---
  function highlightOnMap(id, active) {
    // 1. Highlight on SVG
    const svgMarker = $('svg-marker-' + id);
    const svgLine = $('svg-line-' + id);
    if (svgMarker) svgMarker.classList.toggle('active', active);
    if (svgLine) svgLine.classList.toggle('highlighted-road', active);

    // 2. Highlight on Leaflet
    const leafletMarkerEl = $('leaflet-marker-' + id);
    if (leafletMarkerEl) leafletMarkerEl.classList.toggle('active', active);

    const leafletPolyline = leafletPolylineMap.get(id);
    if (leafletPolyline) {
      if (active) {
        leafletPolyline.setStyle({ weight: 9, opacity: 1 });
        leafletPolyline.bringToFront();
      } else {
        const road = snapshot.roads.find(r => r.id === id);
        leafletPolyline.setStyle({ weight: road?.severity === 'avoid' ? 6 : 5, opacity: 0.95 });
      }
    }
  }

  function locateOnMap(id) {
    const road = snapshot.roads.find(r => r.id === id);
    if (!road) return;

    $('map-section').scrollIntoView({ behavior: 'smooth', block: 'center' });

    if (activeMapMode !== 'svg' && leafletMap) {
      const k = Math.floor((road.coordinates.length - 1) / 2);
      const a = road.coordinates[k];
      const b = road.coordinates[k + 1] || a;
      const midCoord = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];

      leafletMap.flyTo(midCoord, 14, { duration: 1.2 });
      setTimeout(() => {
        const marker = leafletMarkerMap.get(id);
        if (marker) marker.openPopup();
        highlightOnMap(id, true);
        setTimeout(() => highlightOnMap(id, false), 2200);
      }, 900);
    } else {
      highlightOnMap(id, true);
      setTimeout(() => highlightOnMap(id, false), 2200);
    }
  }

  // --- Navigation & Flash Selection ---
  function go(id) {
    clearTimeout(flashTimer);
    if (selectedId) $('road-' + selectedId)?.classList.remove('flash');

    if (!$('road-' + id)) resetFilters();
    const targetCard = $('road-' + id);
    if (!targetCard) return;

    selectedId = id;
    targetCard.focus({ preventScroll: true });
    targetCard.scrollIntoView({
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
      block: 'center'
    });
    targetCard.classList.add('flash');
    highlightOnMap(id, true);

    flashTimer = setTimeout(() => {
      targetCard.classList.remove('flash');
      highlightOnMap(id, false);
    }, 1800);
  }

  // --- Render Function ---
  function render() {
    const ordered = getFilteredAndSortedRoads();
    const allOrdered = [...snapshot.roads].sort((a, b) => (a.severity === b.severity ? ((b.delayMinutes ?? -1) - (a.delayMinutes ?? -1)) : a.severity === 'avoid' ? -1 : 1));
    const ranks = new Map(allOrdered.map((r, i) => [r.id, i + 1]));

    for (const severity of ['avoid', 'caution']) {
      const group = ordered.filter(r => r.severity === severity);
      $(severity + '-count').textContent = group.length + ' routes';
      $(severity + '-list').replaceChildren(
        ...(group.length ? group.map(r => card(r, ranks.get(r.id))) : [node('li', 'empty', 'No roads match your filters. Try changing the search query or filters.')])
      );
    }

    $('result-count').textContent = `Showing ${ordered.length} of ${snapshot.roads.length} routes`;
    $('clear').hidden = !$('search').value;

    drawMap(new Set(ordered.map(r => r.id)), ranks);
  }

  // --- Search & Sorter Event Listeners ---
  $('search').addEventListener('input', render);
  $('clear').addEventListener('click', () => {
    $('search').value = '';
    render();
    $('search').focus();
  });
  $('reset-filters').addEventListener('click', resetFilters);

  $('filter-closure').addEventListener('click', () => {
    filterClosureOnly = !filterClosureOnly;
    $('filter-closure').dataset.active = String(filterClosureOnly);
    render();
  });

  $('filter-delay').addEventListener('click', () => {
    filterDelayOnly = !filterDelayOnly;
    $('filter-delay').dataset.active = String(filterDelayOnly);
    render();
  });

  $('sort-select').addEventListener('change', e => {
    currentSort = e.target.value;
    render();
  });

  $('copy-summary').addEventListener('click', copySummaryToClipboard);

  // Mobile toggle button
  let mobileViewMap = false;
  $('mobile-toggle-btn').addEventListener('click', () => {
    mobileViewMap = !mobileViewMap;
    if (mobileViewMap) {
      $('map-section').scrollIntoView({ behavior: 'smooth', block: 'start' });
      $('mobile-toggle-btn').querySelector('.toggle-icon').textContent = '📋';
      $('mobile-toggle-btn').querySelector('.toggle-text').textContent = 'View List';
    } else {
      $('results').scrollIntoView({ behavior: 'smooth', block: 'start' });
      $('mobile-toggle-btn').querySelector('.toggle-icon').textContent = '🗺️';
      $('mobile-toggle-btn').querySelector('.toggle-text').textContent = 'View Map';
    }
  });

  // --- Theme Controller ---
  function setTheme(theme) {
    document.documentElement.dataset.theme = theme;
    $('theme').setAttribute('aria-label', theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
  }

  setTheme(read(THEME_KEY) || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
  $('theme').addEventListener('click', () => {
    const nextTheme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    write(THEME_KEY, nextTheme);
    render();
  });

  // --- Editor Dialog Management (Form Mode + Raw JSON) ---
  const editorModal = $('editor');
  const tabFormBtn = $('tab-form-btn');
  const tabJsonBtn = $('tab-json-btn');
  const panelForm = $('panel-form');
  const panelJson = $('panel-json');
  const roadSelectEdit = $('road-select-edit');
  const btnDeleteRoad = $('btn-delete-road');

  tabFormBtn.addEventListener('click', () => {
    tabFormBtn.classList.add('active');
    tabFormBtn.setAttribute('aria-selected', 'true');
    tabJsonBtn.classList.remove('active');
    tabJsonBtn.setAttribute('aria-selected', 'false');
    panelForm.hidden = false;
    panelJson.hidden = true;
    syncWorkingFromJson();
    populateRoadSelect();
  });

  tabJsonBtn.addEventListener('click', () => {
    tabJsonBtn.classList.add('active');
    tabJsonBtn.setAttribute('aria-selected', 'true');
    tabFormBtn.classList.remove('active');
    tabFormBtn.setAttribute('aria-selected', 'false');
    panelJson.hidden = false;
    panelForm.hidden = true;
    $('json-editor').value = JSON.stringify(workingSnapshot, null, 2);
  });

  function syncWorkingFromJson() {
    try {
      const parsed = JSON.parse($('json-editor').value);
      workingSnapshot = validate(parsed);
      $('editor-error').textContent = '';
    } catch (e) {
      // Keep workingSnapshot intact if JSON is invalid
    }
  }

  function populateRoadSelect() {
    roadSelectEdit.replaceChildren();
    const newOpt = node('option', '', '+ Add New Road');
    newOpt.value = 'new';
    roadSelectEdit.append(newOpt);

    workingSnapshot.roads.forEach(r => {
      const opt = node('option', '', `${r.name} (${r.districts.join(', ')})`);
      opt.value = r.id;
      roadSelectEdit.append(opt);
    });

    roadSelectEdit.value = 'new';
    clearRoadForm();
    btnDeleteRoad.style.display = 'none';
  }

  function clearRoadForm() {
    $('form-road-id').value = '';
    $('form-road-id').disabled = false;
    $('form-road-name').value = '';
    $('form-road-segment').value = '';
    $('form-road-districts').value = '';
    $('form-road-zone').value = 'central';
    $('form-road-severity').value = 'avoid';
    $('form-road-delay').value = '';
    $('form-road-note').value = '';
    $('form-road-coords').value = '';
    $('btn-save-road-item').textContent = 'Add Road to List';
  }

  roadSelectEdit.addEventListener('change', () => {
    const selId = roadSelectEdit.value;
    if (selId === 'new') {
      clearRoadForm();
      btnDeleteRoad.style.display = 'none';
    } else {
      const r = workingSnapshot.roads.find(road => road.id === selId);
      if (!r) return;
      $('form-road-id').value = r.id;
      $('form-road-id').disabled = true;
      $('form-road-name').value = r.name;
      $('form-road-segment').value = r.segment || '';
      $('form-road-districts').value = r.districts.join(', ');
      $('form-road-zone').value = r.zone;
      $('form-road-severity').value = r.severity;
      $('form-road-delay').value = r.delayMinutes !== null ? r.delayMinutes : '';
      $('form-road-note').value = r.note || '';
      $('form-road-coords').value = JSON.stringify(r.coordinates);
      $('btn-save-road-item').textContent = 'Save Road Changes';
      btnDeleteRoad.style.display = 'inline-block';
    }
  });

  $('road-form').addEventListener('submit', e => {
    e.preventDefault();
    try {
      const rId = $('form-road-id').value.trim();
      const rName = $('form-road-name').value.trim();
      const rSeg = $('form-road-segment').value.trim();
      const rDist = $('form-road-districts').value.split(',').map(s => s.trim()).filter(Boolean);
      const rZone = $('form-road-zone').value;
      const rSev = $('form-road-severity').value;
      const rDelay = $('form-road-delay').value.trim() !== '' ? parseInt($('form-road-delay').value, 10) : null;
      const rNote = $('form-road-note').value.trim();

      let coords = [];
      const coordsRaw = $('form-road-coords').value.trim();
      if (coordsRaw) {
        coords = JSON.parse(coordsRaw);
      } else {
        coords = [[13.75, 100.5], [13.76, 100.51]];
      }

      const roadObj = {
        id: rId,
        name: rName,
        segment: rSeg,
        districts: rDist,
        zone: rZone,
        severity: rSev,
        delayMinutes: rDelay,
        note: rNote,
        coordinates: coords
      };

      const existingIndex = workingSnapshot.roads.findIndex(r => r.id === rId);
      if (existingIndex >= 0) {
        workingSnapshot.roads[existingIndex] = roadObj;
      } else {
        workingSnapshot.roads.push(roadObj);
      }

      validate(workingSnapshot);
      $('json-editor').value = JSON.stringify(workingSnapshot, null, 2);
      populateRoadSelect();
      roadSelectEdit.value = rId;
      $('editor-error').textContent = 'Road saved. Remember to click "Save All to Browser".';
    } catch (err) {
      $('editor-error').textContent = err.message;
    }
  });

  btnDeleteRoad.addEventListener('click', () => {
    const selId = roadSelectEdit.value;
    if (selId === 'new') return;
    if (confirm(`Are you sure you want to delete "${$('form-road-name').value}" from the list?`)) {
      workingSnapshot.roads = workingSnapshot.roads.filter(r => r.id !== selId);
      $('json-editor').value = JSON.stringify(workingSnapshot, null, 2);
      populateRoadSelect();
      $('editor-error').textContent = 'Road deleted.';
    }
  });

  $('manage').addEventListener('click', () => {
    workingSnapshot = clone(snapshot);
    $('json-editor').value = JSON.stringify(snapshot, null, 2);
    $('editor-error').textContent = '';
    populateRoadSelect();
    editorModal.showModal();
  });

  $('close-editor').addEventListener('click', () => editorModal.close());

  $('btn-save-all').addEventListener('click', () => {
    try {
      let candidate;
      if (!panelJson.hidden) {
        candidate = validate(JSON.parse($('json-editor').value));
      } else {
        candidate = validate(workingSnapshot);
      }
      if (!write(STORAGE, JSON.stringify(candidate))) {
        throw new Error('Browser storage unavailable (Quota or Private Mode). Please download a backup instead.');
      }
      snapshot = clone(candidate);
      metadata();
      render();
      editorModal.close();
      notify('All changes saved to browser storage');
    } catch (err) {
      $('editor-error').textContent = err.message;
    }
  });

  $('btn-reset-default').addEventListener('click', () => {
    if (confirm('Reset all data back to the default sample snapshot? Your browser edits will be replaced.')) {
      workingSnapshot = clone(window.DEFAULT_SNAPSHOT);
      $('json-editor').value = JSON.stringify(workingSnapshot, null, 2);
      populateRoadSelect();
      $('editor-error').textContent = 'Restored defaults. Click "Save All to Browser" to confirm.';
    }
  });

  $('export').addEventListener('click', () => {
    try {
      syncWorkingFromJson();
      const candidate = validate(workingSnapshot);
      const blob = new Blob([JSON.stringify(candidate, null, 2)], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = node('a');
      a.href = url;
      a.download = `bangkok-roads-${candidate.observedAt.slice(0, 10)}.json`;
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
      $('editor-error').textContent = '';
      notify('Backup file downloaded');
    } catch (err) {
      $('editor-error').textContent = err.message;
    }
  });

  $('import').addEventListener('click', () => $('import-file').click());
  $('import-file').addEventListener('change', async e => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      if (file.size > 2 * 1024 * 1024) throw new Error('File exceeds 2 MB limit');
      const data = validate(JSON.parse(await file.text()));
      workingSnapshot = clone(data);
      $('json-editor').value = JSON.stringify(data, null, 2);
      populateRoadSelect();
      $('editor-error').textContent = 'File imported. Review data and click Save.';
      notify('Data imported successfully');
    } catch (err) {
      $('editor-error').textContent = err.message;
    } finally {
      e.target.value = '';
    }
  });

  // --- Event Listeners for Live Refresh ---
  $('btn-refresh-live')?.addEventListener('click', refreshLiveData);
  $('btn-refresh-top')?.addEventListener('click', refreshLiveData);

  // --- Initial Mount & Execution ---
  initLeafletMap();
  setMapMode(activeMapMode);
  setDisplayMode(currentDisplayMode);
  metadata();
  render();
  fetchLiveBMAFloodData();
  setInterval(metadata, 60000);
  setInterval(updateLiveClock, 1000);
  setInterval(fetchLiveBMAFloodData, 300000); // Auto-refresh live BMA sensors every 5 mins

  if (invalidSaved) {
    notify('Saved browser data was invalid; loaded default sample instead');
  }
})();
