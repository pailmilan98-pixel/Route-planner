// ===================================================
//  Esküvői Útvonaltervező — app.js
//  Closures: 2026-05-16 & 2026-05-30 (same schedule)
// ===================================================

// --- Data -----------------------------------------------------------

const CITIES = {
  'Budapest':  { lat: 47.4979, lng: 19.0402 },
  'Dombóvár':  { lat: 46.3728, lng: 18.1347 },
  'Kaposvár':  { lat: 46.3597, lng: 17.7963 },
  'Miskolc':   { lat: 48.1035, lng: 20.7784 },
  'Pécs':      { lat: 46.0727, lng: 18.2330 },
  'Szekszárd': { lat: 46.3556, lng: 18.7067 },
  'Szigetvár': { lat: 46.0408, lng: 17.8011 },
};

const DESTINATIONS = {
  mariagyud: { lat: 45.8827, lng: 18.1508, name: 'Máriagyűd' },
  villany:   { lat: 45.8667, lng: 18.4544, name: 'Villány'   },
};

// Approximate distances (kerülőútvonallal)
const DISTANCES = {
  'Budapest':  { mariagyud: '~215 km', villany: '~205 km' },
  'Miskolc':   { mariagyud: '~345 km', villany: '~335 km' },
  'Szekszárd': { mariagyud: '~95 km',  villany: '~85 km'  },
  'Dombóvár':  { mariagyud: '~115 km', villany: '~110 km' },
  'Pécs':      { mariagyud: '~55 km',  villany: '~60 km'  },
  'Szigetvár': { mariagyud: '~80 km',  villany: '~90 km'  },
  'Kaposvár':  { mariagyud: '~125 km', villany: '~135 km' },
};

// Google Maps waypoints that route around the closed Pécs–Villány road.
// Key logic:
//   - Budapest / Miskolc / Szekszárd / Dombóvár → M6 corridor → Bóly → destination
//   - Pécs → east side detour via Nagyharsány (avoids 57-es south)
//   - Szigetvár / Kaposvár → through Pécs, then same east detour
const GMAPS_WAYPOINTS = {
  'Budapest':  {
    mariagyud: 'Bóly, Magyarország|Nagyharsány, Magyarország',
    villany:   'Bóly, Magyarország',
  },
  'Miskolc':   {
    mariagyud: 'Bóly, Magyarország|Nagyharsány, Magyarország',
    villany:   'Bóly, Magyarország',
  },
  'Szekszárd': {
    mariagyud: 'Bóly, Magyarország|Nagyharsány, Magyarország',
    villany:   'Bóly, Magyarország',
  },
  'Dombóvár':  {
    mariagyud: 'Bóly, Magyarország|Nagyharsány, Magyarország',
    villany:   'Bóly, Magyarország',
  },
  'Pécs':      {
    mariagyud: 'Nagyharsány, Magyarország',
    villany:   'Nagyharsány, Magyarország',
  },
  'Szigetvár': {
    mariagyud: 'Pécs, Magyarország|Nagyharsány, Magyarország',
    villany:   'Pécs, Magyarország|Nagyharsány, Magyarország',
  },
  'Kaposvár':  {
    mariagyud: 'Pécs, Magyarország|Nagyharsány, Magyarország',
    villany:   'Pécs, Magyarország|Nagyharsány, Magyarország',
  },
};

// Approximate polyline coordinates [lat, lng] for Leaflet display.
// Routes go via Bóly / Nagyharsány to avoid the closed Pécs–Villány road.
const ROUTE_POLYLINES = {
  'Budapest': {
    mariagyud: [
      [47.498, 19.040], [46.979, 18.938], [46.356, 18.707],
      [45.991, 18.527], [45.853, 18.397], [45.883, 18.151],
    ],
    villany: [
      [47.498, 19.040], [46.979, 18.938], [46.356, 18.707],
      [45.991, 18.527], [45.867, 18.454],
    ],
  },
  'Miskolc': {
    mariagyud: [
      [48.104, 20.778], [47.498, 19.040], [46.979, 18.938],
      [46.356, 18.707], [45.991, 18.527], [45.853, 18.397], [45.883, 18.151],
    ],
    villany: [
      [48.104, 20.778], [47.498, 19.040], [46.979, 18.938],
      [46.356, 18.707], [45.991, 18.527], [45.867, 18.454],
    ],
  },
  'Szekszárd': {
    mariagyud: [
      [46.356, 18.707], [45.991, 18.527], [45.853, 18.397], [45.883, 18.151],
    ],
    villany: [
      [46.356, 18.707], [45.991, 18.527], [45.867, 18.454],
    ],
  },
  'Dombóvár': {
    mariagyud: [
      [46.373, 18.135], [46.250, 18.350], [45.991, 18.527],
      [45.853, 18.397], [45.883, 18.151],
    ],
    villany: [
      [46.373, 18.135], [46.250, 18.350], [45.991, 18.527], [45.867, 18.454],
    ],
  },
  'Pécs': {
    mariagyud: [
      [46.073, 18.233], [46.030, 18.400], [45.920, 18.450],
      [45.853, 18.397], [45.883, 18.151],
    ],
    villany: [
      [46.073, 18.233], [46.030, 18.400], [45.920, 18.450],
      [45.853, 18.397], [45.867, 18.454],
    ],
  },
  'Szigetvár': {
    mariagyud: [
      [46.041, 17.801], [46.073, 18.233], [46.030, 18.400],
      [45.920, 18.450], [45.853, 18.397], [45.883, 18.151],
    ],
    villany: [
      [46.041, 17.801], [46.073, 18.233], [46.030, 18.400],
      [45.920, 18.450], [45.853, 18.397], [45.867, 18.454],
    ],
  },
  'Kaposvár': {
    mariagyud: [
      [46.360, 17.796], [46.200, 18.000], [46.073, 18.233],
      [46.030, 18.400], [45.920, 18.450], [45.853, 18.397], [45.883, 18.151],
    ],
    villany: [
      [46.360, 17.796], [46.200, 18.000], [46.073, 18.233],
      [46.030, 18.400], [45.920, 18.450], [45.853, 18.397], [45.867, 18.454],
    ],
  },
};

const DATE_LABELS = {
  '2026-05-16': '2026. május 16. – Tour de Hongrie, 4. szakasz (Mohács–Pécs)',
  '2026-05-30': '2026. május 30. – Helyi kerékpáros verseny',
};

// --- State ----------------------------------------------------------

let selectedOrigin = '';
let selectedDate   = '';
let mapMariagyud   = null;
let mapVillany     = null;
let layersMariagyud = [];
let layersVillany   = [];

// --- DOM refs -------------------------------------------------------

const originSelect   = document.getElementById('origin');
const planBtn        = document.getElementById('plan-btn');
const warningSection = document.getElementById('warning-section');
const resultsSection = document.getElementById('results-section');
const warningDateEl  = document.getElementById('warning-date');

// --- Event listeners ------------------------------------------------

originSelect.addEventListener('change', () => {
  selectedOrigin = originSelect.value;
  updatePlanBtn();
});

document.querySelectorAll('.date-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.date-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    selectedDate = btn.dataset.date;
    updatePlanBtn();
  });
});

planBtn.addEventListener('click', planRoute);

function updatePlanBtn() {
  planBtn.disabled = !(selectedOrigin && selectedDate);
}

// --- Route planning -------------------------------------------------

function planRoute() {
  if (!selectedOrigin || !selectedDate) return;

  // Warning banner
  warningDateEl.textContent = 'Érintett nap: ' + DATE_LABELS[selectedDate];
  warningSection.classList.remove('hidden');
  resultsSection.classList.remove('hidden');

  // Distances
  const dist = DISTANCES[selectedOrigin];
  document.getElementById('dist-mariagyud').textContent = dist.mariagyud;
  document.getElementById('dist-villany').textContent   = dist.villany;

  // Google Maps links
  const wp = GMAPS_WAYPOINTS[selectedOrigin];
  document.getElementById('link-mariagyud').href =
    buildGMapsUrl(selectedOrigin, 'Máriagyűd, Magyarország', wp.mariagyud);
  document.getElementById('link-villany').href =
    buildGMapsUrl(selectedOrigin, 'Villány, Magyarország', wp.villany);

  // Maps
  initMaps();
  updateMap('mariagyud', selectedOrigin);
  updateMap('villany',   selectedOrigin);

  // Scroll
  warningSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function buildGMapsUrl(origin, destination, waypoints) {
  const params = new URLSearchParams({
    api:         '1',
    origin:      origin,
    destination: destination,
    travelmode:  'driving',
    waypoints:   waypoints,
  });
  return 'https://www.google.com/maps/dir/?' + params.toString();
}

// --- Leaflet maps ---------------------------------------------------

function initMaps() {
  if (!mapMariagyud) {
    mapMariagyud = L.map('map-mariagyud', { zoomControl: true });
    addTiles(mapMariagyud);
  }
  if (!mapVillany) {
    mapVillany = L.map('map-villany', { zoomControl: true });
    addTiles(mapVillany);
  }
}

function addTiles(map) {
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© <a href="https://openstreetmap.org" target="_blank">OpenStreetMap</a>',
    maxZoom: 18,
  }).addTo(map);
}

function makePinIcon(bgColor, label) {
  return L.divIcon({
    className: '',
    html: `
      <div style="
        position:relative;
        width:30px; height:38px;
      ">
        <div style="
          width:30px; height:30px;
          background:${bgColor};
          border:2px solid white;
          border-radius:50% 50% 50% 0;
          transform:rotate(-45deg);
          box-shadow:0 2px 6px rgba(0,0,0,0.4);
          display:flex; align-items:center; justify-content:center;
        ">
          <span style="
            transform:rotate(45deg);
            color:white;
            font-size:12px;
            font-weight:700;
            font-family:sans-serif;
          ">${label}</span>
        </div>
      </div>`,
    iconSize:   [30, 38],
    iconAnchor: [15, 38],
    popupAnchor:[0, -40],
  });
}

function clearLayers(map, layers) {
  layers.forEach(l => { try { map.removeLayer(l); } catch (_) {} });
  return [];
}

function updateMap(destKey, origin) {
  const isMariagyud = destKey === 'mariagyud';
  const map         = isMariagyud ? mapMariagyud : mapVillany;
  let   layers      = isMariagyud ? layersMariagyud : layersVillany;
  const dest        = DESTINATIONS[destKey];
  const originCoord = CITIES[origin];
  const points      = ROUTE_POLYLINES[origin][destKey];

  layers = clearLayers(map, layers);

  // Dashed route polyline
  const line = L.polyline(points, {
    color:     '#4A5A28',
    weight:    4,
    opacity:   0.85,
    dashArray: '10, 6',
  }).addTo(map);
  layers.push(line);

  // Origin marker (olive)
  const originMarker = L.marker([originCoord.lat, originCoord.lng], {
    icon:        makePinIcon('#4A5A28', 'A'),
    title:       origin,
    zIndexOffset: 100,
  }).addTo(map).bindPopup(`<b>${origin}</b><br><small>Kiindulópont</small>`);
  layers.push(originMarker);

  // Destination marker (dark red)
  const destMarker = L.marker([dest.lat, dest.lng], {
    icon:        makePinIcon('#7B1F1F', 'B'),
    title:       dest.name,
    zIndexOffset: 200,
  }).addTo(map).bindPopup(`<b>${dest.name}</b><br><small>Célállomás</small>`);
  layers.push(destMarker);

  // Fit to route
  map.fitBounds(line.getBounds(), { padding: [35, 35] });

  // Store back
  if (isMariagyud) layersMariagyud = layers;
  else             layersVillany   = layers;
}
