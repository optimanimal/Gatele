const MAX_GUESSES = 6;
const KM_TO_MILES = 0.621371;

// Anchor date in UTC calendar components (Year, MonthIndex 0-11, Day) -> Dec 7, 2026
const LAUNCH_UTC = Date.UTC(2026, 11, 7);

let airports = [];
let puzzles = [];
let currentPuzzleIndex = 0;
let currentPuzzle = null;
let targetAirport = null;

let guesses = [];
let gameOver = false;
let useMiles = localStorage.getItem("gatele_use_miles") === "true";
let countdownInterval = null;

// Keyboard navigation state for autocomplete
let currentMatches = [];
let highlightedIndex = -1;

// 1. Robust International Text, Country Name & Alias Normalizer
const CHAR_MAP = {
  ø: "o", œ: "oe", æ: "ae", ß: "ss", ł: "l", đ: "d", ð: "d", þ: "th", ı: "i"
};

const COUNTRY_NAMES = {
  AE: "United Arab Emirates",
  AG: "Antigua and Barbuda",
  AL: "Albania",
  AM: "Armenia",
  AO: "Angola",
  AR: "Argentina",
  AS: "American Samoa",
  AT: "Austria",
  AU: "Australia",
  AW: "Aruba",
  AZ: "Azerbaijan",
  BA: "Bosnia and Herzegovina",
  BB: "Barbados",
  BD: "Bangladesh",
  BE: "Belgium",
  BF: "Burkina Faso",
  BG: "Bulgaria",
  BH: "Bahrain",
  BI: "Burundi",
  BJ: "Benin",
  BM: "Bermuda",
  BN: "Brunei",
  BO: "Bolivia",
  BQ: "Caribbean Netherlands",
  BR: "Brazil",
  BS: "Bahamas",
  BT: "Bhutan",
  BW: "Botswana",
  BY: "Belarus",
  BZ: "Belize",
  CA: "Canada",
  CC: "Cocos (Keeling) Islands",
  CD: "Democratic Republic of the Congo",
  CF: "Central African Republic",
  CG: "Republic of the Congo",
  CH: "Switzerland",
  CI: "Ivory Coast",
  CK: "Cook Islands",
  CL: "Chile",
  CM: "Cameroon",
  CN: "China",
  CO: "Colombia",
  CR: "Costa Rica",
  CU: "Cuba",
  CV: "Cape Verde",
  CW: "Curaçao",
  CY: "Cyprus",
  CZ: "Czechia",
  DE: "Germany",
  DJ: "Djibouti",
  DK: "Denmark",
  DO: "Dominican Republic",
  DZ: "Algeria",
  EC: "Ecuador",
  EE: "Estonia",
  EG: "Egypt",
  EH: "Western Sahara",
  ES: "Spain",
  ET: "Ethiopia",
  FI: "Finland",
  FJ: "Fiji",
  FM: "Micronesia",
  FO: "Faroe Islands",
  FR: "France",
  GA: "Gabon",
  GB: "United Kingdom",
  GD: "Grenada",
  GE: "Georgia",
  GF: "French Guiana",
  GH: "Ghana",
  GI: "Gibraltar",
  GL: "Greenland",
  GM: "Gambia",
  GN: "Guinea",
  GP: "Guadeloupe",
  GQ: "Equatorial Guinea",
  GR: "Greece",
  GT: "Guatemala",
  GU: "Guam",
  GW: "Guinea-Bissau",
  GY: "Guyana",
  HK: "Hong Kong",
  HN: "Honduras",
  HR: "Croatia",
  HT: "Haiti",
  HU: "Hungary",
  ID: "Indonesia",
  IE: "Ireland",
  IL: "Israel",
  IM: "Isle of Man",
  IN: "India",
  IQ: "Iraq",
  IR: "Iran",
  IS: "Iceland",
  IT: "Italy",
  JM: "Jamaica",
  JO: "Jordan",
  JP: "Japan",
  KE: "Kenya",
  KG: "Kyrgyzstan",
  KH: "Cambodia",
  KI: "Kiribati",
  KM: "Comoros",
  KN: "Saint Kitts and Nevis",
  KP: "North Korea",
  KR: "South Korea",
  KW: "Kuwait",
  KY: "Cayman Islands",
  KZ: "Kazakhstan",
  LA: "Laos",
  LB: "Lebanon",
  LC: "Saint Lucia",
  LK: "Sri Lanka",
  LR: "Liberia",
  LS: "Lesotho",
  LT: "Lithuania",
  LU: "Luxembourg",
  LV: "Latvia",
  LY: "Libya",
  MA: "Morocco",
  MD: "Moldova",
  ME: "Montenegro",
  MG: "Madagascar",
  MH: "Marshall Islands",
  MK: "North Macedonia",
  ML: "Mali",
  MM: "Myanmar",
  MN: "Mongolia",
  MO: "Macao",
  MP: "Northern Mariana Islands",
  MQ: "Martinique",
  MR: "Mauritania",
  MS: "Montserrat",
  MT: "Malta",
  MU: "Mauritius",
  MV: "Maldives",
  MW: "Malawi",
  MX: "Mexico",
  MY: "Malaysia",
  MZ: "Mozambique",
  NA: "Namibia",
  NC: "New Caledonia",
  NE: "Niger",
  NG: "Nigeria",
  NI: "Nicaragua",
  NL: "Netherlands",
  NO: "Norway",
  NP: "Nepal",
  NZ: "New Zealand",
  OM: "Oman",
  PA: "Panama",
  PE: "Peru",
  PF: "French Polynesia",
  PG: "Papua New Guinea",
  PH: "Philippines",
  PK: "Pakistan",
  PL: "Poland",
  PR: "Puerto Rico",
  PT: "Portugal",
  PW: "Palau",
  PY: "Paraguay",
  QA: "Qatar",
  RE: "Réunion",
  RO: "Romania",
  RS: "Serbia",
  RU: "Russia",
  RW: "Rwanda",
  SA: "Saudi Arabia",
  SC: "Seychelles",
  SD: "Sudan",
  SE: "Sweden",
  SG: "Singapore",
  SI: "Slovenia",
  SK: "Slovakia",
  SL: "Sierra Leone",
  SN: "Senegal",
  SO: "Somalia",
  SR: "Suriname",
  SS: "South Sudan",
  ST: "São Tomé and Príncipe",
  SV: "El Salvador",
  SX: "Sint Maarten",
  SY: "Syria",
  SZ: "Eswatini",
  TC: "Turks and Caicos Islands",
  TD: "Chad",
  TG: "Togo",
  TH: "Thailand",
  TJ: "Tajikistan",
  TL: "Timor-Leste",
  TM: "Turkmenistan",
  TN: "Tunisia",
  TO: "Tonga",
  TR: "Turkey",
  TT: "Trinidad and Tobago",
  TW: "Taiwan",
  TZ: "Tanzania",
  UA: "Ukraine",
  UG: "Uganda",
  US: "United States",
  UY: "Uruguay",
  UZ: "Uzbekistan",
  VC: "Saint Vincent and the Grenadines",
  VE: "Venezuela",
  VG: "British Virgin Islands",
  VI: "U.S. Virgin Islands",
  VN: "Vietnam",
  VU: "Vanuatu",
  WF: "Wallis and Futuna",
  XK: "Kosovo",
  YE: "Yemen",
  YT: "Mayotte",
  ZA: "South Africa",
  ZM: "Zambia",
  ZW: "Zimbabwe"
};

const COUNTRY_ALIASES = {
  us: "united states",
  usa: "united states",
  america: "united states",
  states: "united states",
  "united states of america": "united states",
  uk: "united kingdom",
  britain: "united kingdom",
  "great britain": "united kingdom",
  england: "united kingdom",
  scotland: "united kingdom",
  wales: "united kingdom",
  "northern ireland": "united kingdom",
  eire: "ireland",
  "republic of ireland": "ireland",
  holland: "netherlands",
  "the netherlands": "netherlands",
  deutschland: "germany",
  espana: "spain",
  italia: "italy",
  helvetia: "switzerland",
  suisse: "switzerland",
  svizzera: "switzerland",
  schweiz: "switzerland",
  osterreich: "austria",
  belgique: "belgium",
  belgie: "belgium",
  danmark: "denmark",
  sverige: "sweden",
  norge: "norway",
  suomi: "finland",
  polska: "poland",
  czech: "czechia",
  "czech republic": "czechia",
  hellas: "greece",
  magyarorszag: "hungary",
  "russian federation": "russia",
  turchia: "turkey",
  turkiye: "turkey",
  nippon: "japan",
  nihon: "japan",
  korea: "south korea",
  rok: "south korea",
  "republic of korea": "south korea",
  "s korea": "south korea",
  "north korea": "north korea",
  dprk: "north korea",
  prc: "china",
  mainland: "china",
  "hong kong sar": "hong kong",
  hk: "hong kong",
  "chinese taipei": "taiwan",
  bharat: "india",
  sg: "singapore",
  siam: "thailand",
  "viet nam": "vietnam",
  ph: "philippines",
  uae: "united arab emirates",
  emirates: "united arab emirates",
  ksa: "saudi arabia",
  saudi: "saudi arabia",
  brasil: "brazil",
  rsa: "south africa",
  aussie: "australia",
  oz: "australia",
  nz: "new zealand",
  kiwi: "new zealand",
  pr: "puerto rico",
  bm: "bermuda",
  "cote d ivoire": "ivory coast",
  "cote divoire": "ivory coast",
  burma: "myanmar",
  swaziland: "eswatini",
  "dr congo": "democratic republic of the congo",
  drc: "democratic republic of the congo",
  tahiti: "french polynesia",
  curacao: "curacao",
  bonaire: "caribbean netherland",
  "east timor": "timor leste",
  "st kitts": "saint kitts and nevis",
  "saint kitts": "saint kitts and nevis",
  "st lucia": "saint lucia",
  "saint lucia": "saint lucia",
  "st vincent": "saint vincent and the grenadines",
  "saint vincent": "saint vincent and the grenadines",
  "sao tome": "sao tome and principe",
  "sao tome and principe": "sao tome and principe",
  reunion: "reunion"
};

function getCountryLabel(code = "") {
  const iso = String(code).toUpperCase();
  return COUNTRY_NAMES[iso] || iso;
}

function normalizeText(str) {
  if (!str) return "";
  return String(str)
    .toLowerCase()
    .replace(/[øœæßłđðþı]/g, (ch) => CHAR_MAP[ch] || ch)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\bpaolo\b/g, "paulo")
    .replace(/\bsaint\b/g, "st")
    .replace(/\s+/g, " ")
    .trim();
}

function buildAirportSearchBlob(airport) {
  const fullCountry = getCountryLabel(airport.country);
  const normalizedCountry = normalizeText(fullCountry);
  const aliases = Object.entries(COUNTRY_ALIASES)
    .filter(([, target]) => target === normalizedCountry)
    .map(([alias]) => alias)
    .join(" ");

  return normalizeText(
    `${airport.iata} ${airport.city} ${airport.name} ${airport.country} ${fullCountry} ${aliases}`
  );
}

function formatDistance(km) {
  if (useMiles) {
    return `${Math.round(km * KM_TO_MILES).toLocaleString()} MI`;
  }
  return `${km.toLocaleString()} KM`;
}

// DST-safe local day difference
function getDaysSinceLaunch() {
  const now = new Date();
  const todayUTC = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.max(0, Math.floor((todayUTC - LAUNCH_UTC) / 86400000));
}

function getTodayNumber() {
  return getDaysSinceLaunch() + 1;
}

// 2. Initialize & Fetch Puzzle Data Safely
async function initGame() {
  try {
    const res = await fetch("./puzzles.json");
    if (!res.ok) throw new Error(`HTTP ${res.status} loading puzzles.json`);
    const data = await res.json();

    if (!Array.isArray(data.airports) || data.airports.length === 0) {
      throw new Error("puzzles.json has 0 airports");
    }
    if (!Array.isArray(data.puzzles) || data.puzzles.length === 0) {
      throw new Error("puzzles.json has 0 puzzles");
    }

    airports = data.airports.map((a) => ({
      ...a,
      _search: buildAirportSearchBlob(a)
    }));
    puzzles = data.puzzles;

    updateUnitButtonLabel();

    const startIndex = getDaysSinceLaunch() % puzzles.length;
    loadPuzzle(startIndex);
    setupEventListeners();
  } catch (err) {
    document.getElementById("terminal-name").textContent =
      `ERROR: ${err.message.toUpperCase()}`;
    console.error("Failed to initialize GATEle:", err);
  }
}

// 3. Save & Restore Progress per Calendar Day in localStorage
function getStorageKey() {
  return `gatele_daily_v1_day_${getTodayNumber()}`;
}

function saveProgress() {
  if (!currentPuzzle) return;
  const payload = {
    guessCodes: guesses.map((g) => g.iata)
  };
  localStorage.setItem(getStorageKey(), JSON.stringify(payload));
}

function loadPuzzle(index) {
  currentPuzzleIndex = index;
  currentPuzzle = puzzles[index];
  targetAirport = airports.find((a) => a.iata === currentPuzzle.answer_iata);

  if (!targetAirport) {
    document.getElementById("terminal-name").textContent =
      `CONFIG ERROR: ${currentPuzzle.answer_iata} MISSING FROM AIRPORTS LIST`;
    return;
  }

  guesses = [];
  gameOver = false;
  currentMatches = [];
  highlightedIndex = -1;

  const puzzleBadge = document.getElementById("puzzle-badge");
  if (puzzleBadge) {
    puzzleBadge.textContent = `BOARD #${String(getTodayNumber()).padStart(2, "0")}`;
  }

  document.getElementById("terminal-name").textContent =
    `MYSTERY AIRPORT — DEPARTURES & ARRIVALS`;
  document.getElementById("guesses-list").innerHTML = "";
  document.getElementById("result-banner").classList.add("hidden");
  document.getElementById("guess-section").classList.remove("hidden");

  const input = document.getElementById("airport-input");
  input.value = "";
  document.getElementById("autocomplete-list").classList.add("hidden");

  // Restore saved guesses for today's board if player refreshes
  const savedRaw = localStorage.getItem(getStorageKey());
  if (savedRaw) {
    try {
      const saved = JSON.parse(savedRaw);
      (saved.guessCodes || []).forEach((code) => {
        const found = airports.find((a) => a.iata === code);
        if (found) applyGuess(found, false);
      });
    } catch (_) {
      // Ignore malformed save data
    }
  }

  updateGuessCounter();
  renderAllGuesses();
  renderBoard();

  if (gameOver) {
    const won = guesses[guesses.length - 1]?.isCorrect || false;
    showEndBanner(won);
  }
}

// Deterministic PRNG (Mulberry32) so every player sees the exact same daily board order
function createSeededRandom(seed) {
  let t = seed >>> 0;
  return function () {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function getPreparedFlights(puzzle) {
  if (!puzzle || !Array.isArray(puzzle.flights)) return [];

  // 1. Collapse physical codeshare duplicates (same direction, time, city, and gate)
  const seenPhysical = new Set();
  const uniqueFlights = [];

  for (const f of puzzle.flights) {
    const cityKey = normalizeText(f.city);
    const physicalKey = `${f.type}|${f.time}|${cityKey}|${f.gate}`;
    if (!seenPhysical.has(physicalKey)) {
      seenPhysical.add(physicalKey);
      uniqueFlights.push(f);
    }
  }

  // 2. Seeded Fisher-Yates shuffle tied to puzzle ID + daily board number
  const seed = (puzzle.id || currentPuzzleIndex + 1) * 2654435761 + getTodayNumber() * 1013904223;
  const rand = createSeededRandom(seed);
  const shuffled = [...uniqueFlights];

  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  // 3. Anti-clumping pass: spread out back-to-back identical cities and mix ARR/DEP
  for (let i = 1; i < shuffled.length; i++) {
    const prev = shuffled[i - 1];
    const curr = shuffled[i];
    const sameCity = normalizeText(prev.city) === normalizeText(curr.city);

    if (sameCity) {
      const swapIdx = shuffled.findIndex(
        (cand, idx) =>
          idx > i &&
          normalizeText(cand.city) !== normalizeText(prev.city)
      );
      if (swapIdx !== -1) {
        [shuffled[i], shuffled[swapIdx]] = [shuffled[swapIdx], shuffled[i]];
      }
    }
  }

  return shuffled;
}

function renderBoard() {
  const tbody = document.getElementById("flights-tbody");
  tbody.innerHTML = "";

  const progressEl = document.getElementById("flights-progress");
  if (progressEl) {
    progressEl.textContent = currentPuzzle.captured_at
      ? currentPuzzle.captured_at.toUpperCase()
      : "";
  }

  document.getElementById("terminal-name").textContent = gameOver
    ? `${targetAirport.iata} — ${currentPuzzle.terminal.toUpperCase()}`
    : `MYSTERY AIRPORT — DEPARTURES & ARRIVALS`;

  const displayFlights = getPreparedFlights(currentPuzzle);

  displayFlights.forEach((f, idx) => {
    const tr = document.createElement("tr");
    tr.className = "flap-row";
    tr.style.animationDelay = `${idx * 30}ms`;
    tr.innerHTML = `
      <td><span class="type-tag type-${f.type}">${f.type}</span></td>
      <td class="time-cell">${f.time}</td>
      <td class="flight-cell">${f.flight}</td>
      <td>${f.airline}</td>
      <td class="city-cell">${f.city.toUpperCase()}</td>
      <td class="gate-cell">${f.gate}</td>
    `;
    tbody.appendChild(tr);
  });
}

// 5. Haversine Distance & Initial Great-Circle Bearing
function getDistanceKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

function getCompassArrow(lat1, lon1, lat2, lon2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const toDeg = (rad) => (rad * 180) / Math.PI;
  const dLon = toRad(lon2 - lon1);
  const y = Math.sin(dLon) * Math.cos(toRad(lat2));
  const x =
    Math.cos(toRad(lat1)) * Math.sin(toRad(lat2)) -
    Math.sin(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.cos(dLon);
  const bearing = (toDeg(Math.atan2(y, x)) + 360) % 360;
  const arrows = ["⬆️", "↗️", "➡️", "↘️", "⬇️", "↙️", "⬅️", "↖️"];
  return arrows[Math.round(bearing / 45) % 8];
}

// 6. Guess Processing
function applyGuess(airport, shouldSave = true) {
  if (gameOver || guesses.some((g) => g.iata === airport.iata)) return;

  const isCorrect = airport.iata === targetAirport.iata;
  const distanceKm = isCorrect
    ? 0
    : getDistanceKm(airport.lat, airport.lon, targetAirport.lat, targetAirport.lon);
  const arrow = isCorrect
    ? "✈️"
    : getCompassArrow(airport.lat, airport.lon, targetAirport.lat, targetAirport.lon);

  guesses.push({ ...airport, distanceKm, arrow, isCorrect });

  if (isCorrect || guesses.length >= MAX_GUESSES) {
    gameOver = true;
  }

  if (shouldSave) {
    saveProgress();
    renderAllGuesses();
    renderBoard();

    if (gameOver) {
      showEndBanner(isCorrect);
    } else {
      updateGuessCounter();
    }
  }
}

function renderAllGuesses() {
  const list = document.getElementById("guesses-list");
  list.innerHTML = "";

  [...guesses].reverse().forEach((g) => {
    let proximityClass = "";
    if (g.isCorrect) proximityClass = "win";
    else if (g.distanceKm < 1000) proximityClass = "hot";
    else if (g.distanceKm < 3000) proximityClass = "warm";

    const row = document.createElement("div");
    row.className = `guess-row ${proximityClass}`;
    row.innerHTML = `
      <div>
        <span class="guess-code">${g.iata}</span>
        <span>${g.city} — ${g.name}</span>
      </div>
      <div class="guess-meta">
        <span class="dist-pill">${g.isCorrect ? "FOUND IT" : formatDistance(g.distanceKm)}</span>
        <span class="direction-box">${g.arrow}</span>
      </div>
    `;
    list.appendChild(row);
  });
}
function updateGuessCounter() {
  document.getElementById("guess-counter").textContent =
    `ATTEMPT ${Math.min(guesses.length + 1, MAX_GUESSES)} OF ${MAX_GUESSES}`;
}

function updateUnitButtonLabel() {
  const btn = document.getElementById("unit-toggle-btn");
  if (btn) btn.textContent = `UNITS: ${useMiles ? "MI" : "KM"}`;
}

function startNextBoardCountdown() {
  const el = document.getElementById("countdown-timer");
  if (!el) return;

  function tick() {
    const now = new Date();
    const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    const diffMs = Math.max(0, tomorrow - now);

    if (diffMs === 0) {
      el.textContent = "NEW MYSTERY AIRPORT READY — REFRESH TO PLAY";
      clearInterval(countdownInterval);
      return;
    }

    const hrs = String(Math.floor(diffMs / 3600000)).padStart(2, "0");
    const mins = String(Math.floor((diffMs % 3600000) / 60000)).padStart(2, "0");
    const secs = String(Math.floor((diffMs % 60000) / 1000)).padStart(2, "0");
    el.textContent = `NEXT MYSTERY AIRPORT IN ${hrs}:${mins}:${secs}`;
  }

  clearInterval(countdownInterval);
  tick();
  countdownInterval = setInterval(tick, 1000);
}

function showEndBanner(won) {
  document.getElementById("guess-section").classList.add("hidden");
  const banner = document.getElementById("result-banner");
  document.getElementById("result-title").textContent = won
    ? `🎉 Landed in ${guesses.length}/${MAX_GUESSES}!`
    : `🛬 Diverted! The airport was ${targetAirport.iata}`;
  document.getElementById("result-subtitle").textContent =
    `${targetAirport.name} (${targetAirport.city}, ${getCountryLabel(targetAirport.country)}) — ${currentPuzzle.terminal}`;
  banner.classList.remove("hidden");
  startNextBoardCountdown();
}

// 7. Autocomplete Search
function renderDropdown() {
  const dropdown = document.getElementById("autocomplete-list");
  dropdown.innerHTML = "";

  if (currentMatches.length === 0) {
    dropdown.classList.add("hidden");
    return;
  }

  currentMatches.forEach((airport, idx) => {
    const li = document.createElement("li");
    li.setAttribute("role", "option");
    if (idx === highlightedIndex) li.classList.add("active-option");
    li.innerHTML = `
      <span class="airport-option-text">${airport.city} — ${airport.name} <small>(${getCountryLabel(airport.country)})</small></span>
      <span class="iata-pill">${airport.iata}</span>
    `;
    li.addEventListener("mousedown", (e) => {
      e.preventDefault();
      selectAirportFromDropdown(airport);
    });
    dropdown.appendChild(li);
  });

  dropdown.classList.remove("hidden");

  const activeEl = dropdown.querySelector(".active-option");
  if (activeEl) activeEl.scrollIntoView({ block: "nearest" });
}

function selectAirportFromDropdown(airport) {
  const input = document.getElementById("airport-input");
  const dropdown = document.getElementById("autocomplete-list");
  input.value = "";
  currentMatches = [];
  highlightedIndex = -1;
  dropdown.classList.add("hidden");
  applyGuess(airport, true);
}

async function copyTextSafely(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (_) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return ok;
  }
}


function buildSharePayload() {
  const won = guesses[guesses.length - 1]?.isCorrect;
  const dayNum = getTodayNumber();
  const header = won
    ? `Gatele #${dayNum} — Found the mystery airport in ${guesses.length}/${MAX_GUESSES} tries!`
    : `Gatele #${dayNum} — Missed the mystery airport (0/${MAX_GUESSES})`;

  const lines = guesses.map((g, idx) =>
    g.isCorrect
      ? `✈️ Guess ${idx + 1}: Found it!`
      : `📍 Guess ${idx + 1}: ${formatDistance(g.distanceKm).toLowerCase()} away ${g.arrow}`
  );

  const text = `${header}\n${lines.join("\n")}\nhttps://gatele-game.com`;
  return {
    title: `Gatele #${dayNum}`,
    text,
    url: "https://gatele-game.com"
  };
}

function setupEventListeners() {
  const input = document.getElementById("airport-input");
  const dropdown = document.getElementById("autocomplete-list");

  input.addEventListener("input", () => {
    const cleanQuery = normalizeText(input.value);
    if (!cleanQuery) {
      currentMatches = [];
      highlightedIndex = -1;
      dropdown.classList.add("hidden");
      return;
    }

    const tokens = cleanQuery.split(" ");

    currentMatches = airports
      .filter((a) => {
        if (guesses.some((g) => g.iata === a.iata)) return false;
        return tokens.every((tok) => a._search.includes(tok));
      })
      .sort((a, b) => {
        const aExactIata = a.iata.toLowerCase() === cleanQuery ? 0 : 1;
        const bExactIata = b.iata.toLowerCase() === cleanQuery ? 0 : 1;
        if (aExactIata !== bExactIata) return aExactIata - bExactIata;

        const aCityStarts = normalizeText(a.city).startsWith(cleanQuery) ? 0 : 1;
        const bCityStarts = normalizeText(b.city).startsWith(cleanQuery) ? 0 : 1;
        if (aCityStarts !== bCityStarts) return aCityStarts - bCityStarts;

        return a.city.localeCompare(b.city);
      });

    highlightedIndex = currentMatches.length > 0 ? 0 : -1;
    renderDropdown();
  });

  input.addEventListener("keydown", (e) => {
    if (currentMatches.length === 0) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      highlightedIndex = (highlightedIndex + 1) % currentMatches.length;
      renderDropdown();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      highlightedIndex = (highlightedIndex - 1 + currentMatches.length) % currentMatches.length;
      renderDropdown();
    } else if (e.key === "Enter") {
      e.preventDefault();
      const chosen = currentMatches[highlightedIndex >= 0 ? highlightedIndex : 0];
      if (chosen) selectAirportFromDropdown(chosen);
    } else if (e.key === "Escape") {
      dropdown.classList.add("hidden");
    }
  });

  document.addEventListener("click", (e) => {
    if (!e.target.closest(".autocomplete-wrapper")) {
      dropdown.classList.add("hidden");
    }
  });

  document.getElementById("unit-toggle-btn").addEventListener("click", () => {
    useMiles = !useMiles;
    localStorage.setItem("gatele_use_miles", useMiles);
    updateUnitButtonLabel();
    renderAllGuesses();
  });

  const shareBtn = document.getElementById("share-btn");
  if (shareBtn) {
    shareBtn.addEventListener("click", async (e) => {
      const { text } = buildSharePayload();
      const copied = await copyTextSafely(text);
      e.target.textContent = copied ? "Copied!" : "Copy failed";
      setTimeout(() => (e.target.textContent = "Copy Results"), 2000);
    });
  }

  const nativeShareBtn = document.getElementById("native-share-btn");
  if (nativeShareBtn) {
    nativeShareBtn.addEventListener("click", async (e) => {
      const payload = buildSharePayload();
      if (navigator.share) {
        try {
          await navigator.share({
            title: payload.title,
            text: payload.text
          });
          return;
        } catch (err) {
          if (err?.name === "AbortError") return;
        }
      }
      const copied = await copyTextSafely(payload.text);
      e.target.textContent = copied ? "Link Copied!" : "Share ready";
      setTimeout(() => (e.target.textContent = "Share"), 2000);
    });
  }
}

initGame();
