(() => {
  'use strict';

  const CACHE_KEY = 'readingmap:authors';
  const LANG_KEY = 'readingmap:lang';
  const API_USER_AGENT = 'ReadingMap/1.0 (https://github.com)';
  const REQUEST_GAP_MS = 200;
  const BATCH_SIZE = 50;
  const COUNTRIES_GEOJSON_URL =
    'https://cdn.jsdelivr.net/gh/vasturiano/globe.gl@master/example/datasets/ne_110m_admin_0_countries.geojson';

  const WRITER_DESC_RE =
    /writ|author|novelist|poet|journalist|historian|essay|screenwrit/i;

  const DEMO_AUTHORS = [
    { name: 'Yuval Noah Harari', books: ['Sapiens: A Brief History of Humankind'] },
    { name: 'Amos Oz', books: ['A Tale of Love and Darkness'] },
    { name: 'Etgar Keret', books: ['Suddenly, a Knock on the Door'] },
    { name: 'David Grossman', books: ['To the End of the Land'] },
    { name: 'Olga Tokarczuk', books: ['Drive Your Plow Over the Bones of the Dead'] },
    { name: 'Knut Hamsun', books: ['Hunger'] },
    { name: 'Stephen King', books: ['The Shining'] },
    { name: 'David Mitchell', books: ['Cloud Atlas'] }
  ];

  const COUNTRY_ALIASES = {
    'united states': 'united states of america',
    'usa': 'united states of america',
    'u.s.': 'united states of america',
    'uk': 'united kingdom',
    'great britain': 'united kingdom',
    'england': 'united kingdom',
    'scotland': 'united kingdom',
    'wales': 'united kingdom',
    'russian federation': 'russia',
    'soviet union': 'russia',
    'czechia': 'czech republic',
    'republic of ireland': 'ireland',
    "people's republic of china": 'china',
    'south korea': 'korea',
    'republic of korea': 'korea'
  };

  const MAJOR_CITIES = [
    { en: 'Tel Aviv', he: 'תל אביב', lat: 32.0853, lon: 34.7818 },
    { en: 'Jerusalem', he: 'ירושלים', lat: 31.7683, lon: 35.2137 },
    { en: 'Cairo', he: 'קהיר', lat: 30.0444, lon: 31.2357 },
    { en: 'Athens', he: 'אתונה', lat: 37.9838, lon: 23.7275 },
    { en: 'Istanbul', he: 'איסטנבול', lat: 41.0082, lon: 28.9784 },
    { en: 'Rome', he: 'רומא', lat: 41.9028, lon: 12.4964 },
    { en: 'Milan', he: 'מילאנו', lat: 45.4642, lon: 9.19 },
    { en: 'Madrid', he: 'מדריד', lat: 40.4168, lon: -3.7038 },
    { en: 'Lisbon', he: 'ליסבון', lat: 38.7223, lon: -9.1393 },
    { en: 'Paris', he: 'פריז', lat: 48.8566, lon: 2.3522 },
    { en: 'London', he: 'לונדון', lat: 51.5072, lon: -0.1276 },
    { en: 'Dublin', he: 'דבלין', lat: 53.3498, lon: -6.2603 },
    { en: 'Amsterdam', he: 'אמסטרדם', lat: 52.3676, lon: 4.9041 },
    { en: 'Berlin', he: 'ברלין', lat: 52.52, lon: 13.405 },
    { en: 'Munich', he: 'מינכן', lat: 48.1351, lon: 11.582 },
    { en: 'Vienna', he: 'וינה', lat: 48.2082, lon: 16.3738 },
    { en: 'Prague', he: 'פראג', lat: 50.0755, lon: 14.4378 },
    { en: 'Warsaw', he: 'ורשה', lat: 52.2297, lon: 21.0122 },
    { en: 'Budapest', he: 'בודפשט', lat: 47.4979, lon: 19.0402 },
    { en: 'Bucharest', he: 'בוקרשט', lat: 44.4268, lon: 26.1025 },
    { en: 'Kyiv', he: 'קייב', lat: 50.4501, lon: 30.5234 },
    { en: 'Moscow', he: 'מוסקבה', lat: 55.7558, lon: 37.6173 },
    { en: 'Saint Petersburg', he: 'סנט פטרסבורג', lat: 59.9311, lon: 30.3609 },
    { en: 'Oslo', he: 'אוסלו', lat: 59.9139, lon: 10.7522 },
    { en: 'Stockholm', he: 'סטוקהולם', lat: 59.3293, lon: 18.0686 },
    { en: 'Copenhagen', he: 'קופנהגן', lat: 55.6761, lon: 12.5683 },
    { en: 'Reykjavik', he: 'רייקיאוויק', lat: 64.1466, lon: -21.9426 },
    { en: 'Casablanca', he: 'קזבלנקה', lat: 33.5731, lon: -7.5898 },
    { en: 'Tunis', he: 'תוניס', lat: 36.8065, lon: 10.1815 },
    { en: 'Algiers', he: 'אלג׳יר', lat: 36.7538, lon: 3.0588 },
    { en: 'New York', he: 'ניו יורק', lat: 40.7128, lon: -74.006 },
    { en: 'Boston', he: 'בוסטון', lat: 42.3601, lon: -71.0589 },
    { en: 'Toronto', he: 'טורונטו', lat: 43.6532, lon: -79.3832 },
    { en: 'Chicago', he: 'שיקגו', lat: 41.8781, lon: -87.6298 },
    { en: 'Los Angeles', he: 'לוס אנג׳לס', lat: 34.0522, lon: -118.2437 },
    { en: 'Mexico City', he: 'מקסיקו סיטי', lat: 19.4326, lon: -99.1332 },
    { en: 'Bogota', he: 'בוגוטה', lat: 4.711, lon: -74.0721 },
    { en: 'Lima', he: 'לימה', lat: -12.0464, lon: -77.0428 },
    { en: 'Rio de Janeiro', he: 'ריו דה ז׳ניירו', lat: -22.9068, lon: -43.1729 },
    { en: 'Buenos Aires', he: 'בואנוס איירס', lat: -34.6037, lon: -58.3816 },
    { en: 'Cape Town', he: 'קייפטאון', lat: -33.9249, lon: 18.4241 },
    { en: 'Nairobi', he: 'ניירובי', lat: -1.2921, lon: 36.8219 },
    { en: 'Dubai', he: 'דובאי', lat: 25.2048, lon: 55.2708 },
    { en: 'Tehran', he: 'טהרן', lat: 35.6892, lon: 51.389 },
    { en: 'Mumbai', he: 'מומבאי', lat: 19.076, lon: 72.8777 },
    { en: 'New Delhi', he: 'ניו דלהי', lat: 28.6139, lon: 77.209 },
    { en: 'Bangkok', he: 'בנגקוק', lat: 13.7563, lon: 100.5018 },
    { en: 'Beijing', he: 'בייג׳ינג', lat: 39.9042, lon: 116.4074 },
    { en: 'Shanghai', he: 'שנגחאי', lat: 31.2304, lon: 121.4737 },
    { en: 'Seoul', he: 'סיאול', lat: 37.5665, lon: 126.978 },
    { en: 'Tokyo', he: 'טוקיו', lat: 35.6762, lon: 139.6503 },
    { en: 'Sydney', he: 'סידני', lat: -33.8688, lon: 151.2093 },
    { en: 'Ponta Delgada', he: 'פונטה דלגדה', lat: 37.7412, lon: -25.6756 }
  ];

  const I18N = {
    en: {
      dir: 'ltr',
      toggleLabel: 'עברית',
      pageTitle: 'My Reading Map',
      intro:
        'A 3D globe of the birthplaces of every author you have read on Goodreads, with a country breakdown and your literary center of gravity.',
      dropTitleHtml: 'Drop <bdi>goodreads_library_export.csv</bdi> here',
      dropSub: 'or click to choose a file from your device',
      demoBtn: 'Load demo data',
      clearCacheBtn: 'Clear cache',
      exportGuideHtml:
        'How to export from Goodreads? Go to ' +
        '<a href="https://www.goodreads.com/review/import" target="_blank" rel="noopener noreferrer">Goodreads Import &amp; Export</a>, ' +
        'click <strong>Export Library</strong>, wait for the <strong>Your export from…</strong> link, download the CSV, and upload it here.',
      privacyNote:
        'Your CSV file and book titles stay in your browser. To find birthplaces, only author names are sent to Wikipedia/Wikidata.',
      progressLabel: (done, total) => `Resolving authors… ${done}/${total}`,
      newFileBtn: 'Upload another file',
      retryFailedBtn: 'Retry failed',
      sampleTitle: 'Showing demo data',
      sampleBody:
        'These 8 sample authors were just fetched live from Wikidata and Wikipedia. To map your own library, click “Upload another file”.',
      globeLabel: 'Birthplace map',
      globeLoading: 'Loading…',
      globeGeoError: 'Could not load the world map.',
      spinStop: 'Stop spinning',
      spinStart: 'Auto-rotate',
      infoEmpty: 'Click a pin to view an author.',
      bornIn: 'Born in ',
      booksRead: (n) => `Books read (${n}): `,
      headingInsight: 'What we see here',
      headingCountries: 'By country',
      headingAuthors: 'All authors',
      headingUnknown: 'Location unknown',
      closingLine:
        'Sources: reading data from your local CSV file (kept in your browser); birthplaces and summaries from Wikidata and Wikipedia; country borders from Natural Earth.',
      factLine: (books, authors, countries) =>
        `${books} books, ${authors} authors, ${countries} countries`,
      noCoordsInsight: 'No birthplace coordinates were found for the authors in this list.',
      insightHtml: (countryCount, topCountry, topAuthors, singleCount, city) =>
        `You have read books by authors from ${countryCount} countries. ` +
        `The top country is <bdi>${topCountry}</bdi> (${topAuthors} ${topAuthors === 1 ? 'author' : 'authors'}), ` +
        `and ${singleCount} ${singleCount === 1 ? 'country has' : 'countries have'} a single author. ` +
        `Your literary center of gravity is near ${city}.`,
      booksCount: (n) => `${n} ${n === 1 ? 'book' : 'books'}`,
      unknownCountry: 'Unknown',
      reasonNetwork: 'Network error',
      reasonNotFound: 'Not found on Wikidata',
      reasonNoCoords: 'No birthplace coordinates',
      errMissingCols:
        'Missing required CSV columns ("Author" or "Exclusive Shelf"). Please make sure this is a Goodreads export.',
      errNoReadBooks: 'No books marked as "read" were found in this file.',
      errInvalidCsv: 'Could not parse the CSV file. Please check that the file is valid.'
    },
    he: {
      dir: 'rtl',
      toggleLabel: 'English',
      pageTitle: 'מפת הקריאה שלי',
      intro:
        'גלובוס תלת־ממדי של מקומות הלידה של כל הסופרים והסופרות שקראתם ב־Goodreads, עם פילוח לפי מדינות ומרכז הכובד הספרותי שלכם.',
      dropTitleHtml: 'גררו לכאן את קובץ <bdi>goodreads_library_export.csv</bdi>',
      dropSub: 'או לחצו לבחירת קובץ מהמכשיר',
      demoBtn: 'טען נתוני דמו',
      clearCacheBtn: 'נקה מטמון',
      exportGuideHtml:
        'איך מייצאים מ־Goodreads? היכנסו אל ' +
        '<a href="https://www.goodreads.com/review/import" target="_blank" rel="noopener noreferrer">דף הייצוא של Goodreads</a>, ' +
        'לחצו על <strong>Export Library</strong>, המתינו להופעת הקישור <strong>Your export from…</strong>, הורידו את הקובץ והעלו אותו כאן.',
      privacyNote:
        'קובץ ה-CSV ושמות הספרים נשארים בדפדפן שלך. כדי למצוא מקומות לידה, שמות הסופרים בלבד נשלחים ל-Wikipedia/Wikidata.',
      progressLabel: (done, total) => `פותר סופרים… ${done}/${total}`,
      newFileBtn: 'העלאת קובץ אחר',
      retryFailedBtn: 'נסה שוב לכושלים',
      sampleTitle: 'מוצגים נתוני דמו',
      sampleBody:
        'אלו 8 סופרים לדוגמה שנשלפו כעת מ־Wikidata ו־Wikipedia. להעלאת הספרייה האישית שלכם, לחצו על ״העלאת קובץ אחר״.',
      globeLabel: 'מפת מקומות הלידה',
      globeLoading: 'טוען…',
      globeGeoError: 'לא ניתן לטעון את מפת העולם.',
      spinStop: 'עצירת הסיבוב',
      spinStart: 'סיבוב אוטומטי',
      infoEmpty: 'לחצו על סיכה כדי לראות סופר.',
      bornIn: 'נולד ב־',
      booksRead: (n) => `ספרים שקראת (${n}): `,
      headingInsight: 'מה רואים כאן',
      headingCountries: 'לפי מדינה',
      headingAuthors: 'כל הסופרים',
      headingUnknown: 'מיקום לא ידוע',
      closingLine:
        'מקורות: נתוני הקריאה מקובץ ה־CSV המקומי שלך (נשמרים בדפדפן בלבד); מקומות לידה ותקצירים מ־Wikidata ו־Wikipedia; גבולות מדינות מ־Natural Earth.',
      factLine: (books, authors, countries) =>
        `${books} ספרים, ${authors} סופרים, ${countries} מדינות`,
      noCoordsInsight: 'לא נמצאו קואורדינטות לידה עבור הסופרים שברשימה.',
      insightHtml: (countryCount, topCountry, topAuthors, singleCount, city) =>
        `קראת ספרים של סופרים מ־${countryCount} מדינות. ` +
        `המדינה המובילה היא <bdi>${topCountry}</bdi> (${topAuthors} סופרים), ` +
        `וב־${singleCount} מדינות יש סופר אחד בלבד. ` +
        `מרכז הכובד הספרותי שלך הוא ליד ${city}.`,
      booksCount: (n) => `${n} ספרים`,
      unknownCountry: 'לא ידוע',
      reasonNetwork: 'שגיאת רשת',
      reasonNotFound: 'לא נמצא ב-Wikidata',
      reasonNoCoords: 'אין קואורדינטות לידה',
      errMissingCols:
        'חסרות עמודות נדרשות בקובץ ה-CSV ("Author" או "Exclusive Shelf"). ודאו שהקובץ יוצא מ-Goodreads.',
      errNoReadBooks: 'לא נמצאו ספרים שסומנו כ-"read" בקובץ.',
      errInvalidCsv: 'לא ניתן לקרוא את קובץ ה-CSV. בדקו שהקובץ תקין.'
    }
  };

  // DOM elements
  const pageTitleEl = document.getElementById('page-title');
  const langToggleBtn = document.getElementById('lang-toggle-btn');
  const factLineEl = document.getElementById('fact-line');
  const introTextEl = document.getElementById('intro-text');
  const uploadSection = document.getElementById('upload-section');
  const dropZone = document.getElementById('drop-zone');
  const dropZoneTitle = document.getElementById('drop-zone-title');
  const dropZoneSub = document.getElementById('drop-zone-sub');
  const csvInput = document.getElementById('csv-input');
  const demoBtn = document.getElementById('demo-btn');
  const clearCacheBtn = document.getElementById('clear-cache-btn');
  const exportGuideEl = document.getElementById('export-guide');
  const privacyNoteEl = document.getElementById('privacy-note');
  const errorLine = document.getElementById('error-line');

  const progressSection = document.getElementById('progress-section');
  const progressLabel = document.getElementById('progress-label');
  const progressPct = document.getElementById('progress-pct');
  const progressTrack = progressSection.querySelector('.progress-track');
  const progressFill = document.getElementById('progress-fill');

  const resultsSection = document.getElementById('results-section');
  const newFileBtn = document.getElementById('new-file-btn');
  const retryFailedBtn = document.getElementById('retry-failed-btn');
  const clearCacheResultsBtn = document.getElementById('clear-cache-results-btn');
  const resultsErrorLine = document.getElementById('results-error-line');
  const sampleCallout = document.getElementById('sample-callout');
  const sampleCalloutTitle = document.getElementById('sample-callout-title');
  const sampleCalloutBody = document.getElementById('sample-callout-body');

  const globeGroupLabel = document.getElementById('globe-group-label');
  const globeWrapper = document.getElementById('globe-wrapper');
  const globeLoading = document.getElementById('globe-loading');
  const globeContainer = document.getElementById('globe-container');
  const spinToggleBtn = document.getElementById('spin-toggle-btn');
  const infoBox = document.getElementById('info-box');

  const headingInsight = document.getElementById('heading-insight');
  const insightText = document.getElementById('insight-text');
  const headingCountries = document.getElementById('heading-countries');
  const countryList = document.getElementById('country-list');
  const headingAuthors = document.getElementById('heading-authors');
  const authorList = document.getElementById('author-list');
  const unknownSection = document.getElementById('unknown-section');
  const headingUnknown = document.getElementById('heading-unknown');
  const unknownList = document.getElementById('unknown-list');
  const closingLineEl = document.getElementById('closing-line');

  // State
  let currentLang = loadLang();
  let currentEntries = [];
  let currentResolved = [];
  let isDemoMode = false;
  let failedAuthors = new Set();
  let countriesGeoJson = null;
  let globeInstance = null;
  let selectedAuthorName = null;
  let expandedCountries = new Set();
  let lastProgress = { done: 0, total: 0 };
  let isAutoRotating = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lastRequestAt = 0;

  function loadLang() {
    try {
      const saved = localStorage.getItem(LANG_KEY);
      return saved === 'he' ? 'he' : 'en';
    } catch {
      return 'en';
    }
  }

  function saveLang(lang) {
    try {
      localStorage.setItem(LANG_KEY, lang);
    } catch {
      // Ignore
    }
  }

  function t() {
    return I18N[currentLang];
  }

  function applyLanguage() {
    const dict = t();
    document.documentElement.lang = currentLang;
    document.documentElement.dir = dict.dir;
    document.title = dict.pageTitle;

    pageTitleEl.textContent = dict.pageTitle;
    langToggleBtn.textContent = dict.toggleLabel;
    introTextEl.textContent = dict.intro;

    dropZoneTitle.innerHTML = dict.dropTitleHtml;
    dropZoneSub.textContent = dict.dropSub;
    demoBtn.textContent = dict.demoBtn;
    clearCacheBtn.textContent = dict.clearCacheBtn;
    exportGuideEl.innerHTML = dict.exportGuideHtml;
    privacyNoteEl.textContent = dict.privacyNote;

    newFileBtn.textContent = dict.newFileBtn;
    retryFailedBtn.textContent = dict.retryFailedBtn;
    clearCacheResultsBtn.textContent = dict.clearCacheBtn;
    sampleCalloutTitle.textContent = dict.sampleTitle;
    sampleCalloutBody.textContent = dict.sampleBody;
    globeGroupLabel.textContent = dict.globeLabel;
    globeLoading.textContent = dict.globeLoading;
    headingInsight.textContent = dict.headingInsight;
    headingCountries.textContent = dict.headingCountries;
    headingAuthors.textContent = dict.headingAuthors;
    headingUnknown.textContent = dict.headingUnknown;
    closingLineEl.textContent = dict.closingLine;

    updateSpinButton();
    if (!progressSection.hidden) {
      progressLabel.textContent = dict.progressLabel(lastProgress.done, lastProgress.total);
    }
    if (!resultsSection.hidden) {
      renderResults({ skipGlobe: true });
      const selected = currentResolved.find((a) => a.name === selectedAuthorName) || null;
      renderInfoBox(selected);
    }
  }

  // Utilities
  function normalizeName(name) {
    return String(name || '').trim().replace(/\s+/g, ' ');
  }

  function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  async function rateLimitedFetch(url) {
    const now = Date.now();
    const wait = Math.max(0, REQUEST_GAP_MS - (now - lastRequestAt));
    if (wait > 0) {
      await sleep(wait);
    }
    lastRequestAt = Date.now();

    const response = await fetch(url, {
      headers: {
        'Api-User-Agent': API_USER_AGENT
      }
    });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    return response.json();
  }

  function loadCache() {
    try {
      const raw = localStorage.getItem(CACHE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }

  function saveCache(cache) {
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
    } catch {
      // Ignore storage quota errors
    }
  }

  function clearCache() {
    try {
      localStorage.removeItem(CACHE_KEY);
    } catch {
      // Ignore
    }
  }

  function showError(msg, inResults = false) {
    const target = inResults ? resultsErrorLine : errorLine;
    target.textContent = msg;
    target.hidden = !msg;
  }

  function setView(view) {
    uploadSection.hidden = view !== 'upload';
    progressSection.hidden = view !== 'progress';
    resultsSection.hidden = view !== 'results';
    if (view === 'upload') {
      factLineEl.hidden = true;
    }
  }

  function updateProgress(done, total) {
    lastProgress = { done, total };
    const safeTotal = Math.max(1, total);
    const pct = Math.min(100, Math.round((done / safeTotal) * 100));
    progressLabel.textContent = t().progressLabel(done, total);
    progressPct.textContent = `${pct}%`;
    progressTrack.setAttribute('aria-valuenow', String(pct));
    progressFill.style.width = `${pct}%`;
  }

  function extractFirstSentences(text, maxSentences = 2) {
    if (!text) return '';
    const cleaned = text.replace(/\s+/g, ' ').trim();
    const matches = cleaned.match(/[^.!?]+[.!?]+/g);
    if (!matches || matches.length === 0) {
      return cleaned.slice(0, 180);
    }
    return matches.slice(0, maxSentences).join(' ').trim();
  }

  function clamp(val, min, max) {
    return Math.min(max, Math.max(min, val));
  }

  function haversineKm(lat1, lon1, lat2, lon2) {
    const toRad = (deg) => (deg * Math.PI) / 180;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
    return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  function findNearestCity(lat, lon) {
    let best = MAJOR_CITIES[0];
    let bestDist = Infinity;
    for (const city of MAJOR_CITIES) {
      const d = haversineKm(lat, lon, city.lat, city.lon);
      if (d < bestDist) {
        bestDist = d;
        best = city;
      }
    }
    return best[currentLang] || best.en;
  }

  // Point-in-polygon for GeoJSON Polygon & MultiPolygon
  function pointInRing(lon, lat, ring) {
    let inside = false;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const xi = ring[i][0];
      const yi = ring[i][1];
      const xj = ring[j][0];
      const yj = ring[j][1];
      const intersect =
        yi > lat !== yj > lat &&
        lon < ((xj - xi) * (lat - yi)) / (yj - yi + 1e-12) + xi;
      if (intersect) inside = !inside;
    }
    return inside;
  }

  function pointInFeature(lon, lat, feature) {
    const geom = feature.geometry;
    if (!geom) return false;
    if (geom.type === 'Polygon') {
      return pointInRing(lon, lat, geom.coordinates[0]);
    }
    if (geom.type === 'MultiPolygon') {
      return geom.coordinates.some((poly) => pointInRing(lon, lat, poly[0]));
    }
    return false;
  }

  function normalizeCountryForMatch(name) {
    const lower = String(name || '').trim().toLowerCase();
    return COUNTRY_ALIASES[lower] || lower;
  }

  function matchFeatureForAuthor(author, features) {
    if (!features || features.length === 0) return null;
    if (typeof author.lat === 'number' && typeof author.lon === 'number') {
      for (const f of features) {
        if (pointInFeature(author.lon, author.lat, f)) {
          return f;
        }
      }
    }
    if (author.countryName) {
      const target = normalizeCountryForMatch(author.countryName);
      for (const f of features) {
        const admin = normalizeCountryForMatch(f.properties?.ADMIN);
        const name = normalizeCountryForMatch(f.properties?.NAME);
        if (admin === target || name === target) {
          return f;
        }
      }
    }
    return null;
  }

  // Wikidata & Wikipedia resolution pipeline
  async function resolveAuthors(entries) {
    const cache = loadCache();
    failedAuthors = new Set();

    const total = entries.length;
    let completed = 0;
    updateProgress(0, total);

    const toResolve = [];
    for (const entry of entries) {
      if (cache[entry.name]) {
        completed += 1;
      } else {
        toResolve.push(entry);
      }
    }
    updateProgress(completed, total);

    if (toResolve.length === 0) {
      return;
    }

    // Step 1: wbsearchentities per unique uncached author
    const searchResults = [];
    for (const entry of toResolve) {
      try {
        const url =
          `https://www.wikidata.org/w/api.php?action=wbsearchentities` +
          `&search=${encodeURIComponent(entry.name)}` +
          `&language=en&format=json&limit=4&origin=*`;
        const data = await rateLimitedFetch(url);
        const list = Array.isArray(data.search) ? data.search : [];
        if (list.length === 0) {
          cache[entry.name] = {
            qid: null,
            placeName: '',
            countryName: '',
            lat: null,
            lon: null,
            bio: '',
            status: 'not-found'
          };
          saveCache(cache);
          completed += 1;
          updateProgress(completed, total);
        } else {
          const picked =
            list.find((item) => WRITER_DESC_RE.test(item.description || '')) ||
            list[0];
          searchResults.push({
            name: entry.name,
            qid: picked.id,
            wdDescription: picked.description || ''
          });
        }
      } catch {
        failedAuthors.add(entry.name);
        completed += 1;
        updateProgress(completed, total);
      }
    }

    // Step 2: batched wbgetentities for P19 and enwiki sitelink
    const withP19 = [];
    for (let i = 0; i < searchResults.length; i += BATCH_SIZE) {
      const batch = searchResults.slice(i, i + BATCH_SIZE);
      const ids = batch.map((b) => b.qid).join('|');
      try {
        const url =
          `https://www.wikidata.org/w/api.php?action=wbgetentities` +
          `&ids=${encodeURIComponent(ids)}` +
          `&props=claims|sitelinks&sitefilter=enwiki&format=json&origin=*`;
        const data = await rateLimitedFetch(url);
        const entities = data.entities || {};

        for (const item of batch) {
          const ent = entities[item.qid];
          const p19 = ent?.claims?.P19?.[0]?.mainsnak?.datavalue?.value?.id || null;
          const enwikiTitle = ent?.sitelinks?.enwiki?.title || null;

          if (!p19) {
            cache[item.name] = {
              qid: item.qid,
              placeName: '',
              countryName: '',
              lat: null,
              lon: null,
              bio: item.wdDescription,
              status: 'no-coords'
            };
            saveCache(cache);
            completed += 1;
            updateProgress(completed, total);
          } else {
            withP19.push({ ...item, p19, enwikiTitle });
          }
        }
      } catch {
        for (const item of batch) {
          failedAuthors.add(item.name);
          completed += 1;
        }
        updateProgress(completed, total);
      }
    }

    // Step 3: batched wbgetentities for place QIDs (P625, labels, P17)
    const uniquePlaceIds = [...new Set(withP19.map((item) => item.p19))];
    const placeMap = {};
    const countryIds = new Set();

    for (let i = 0; i < uniquePlaceIds.length; i += BATCH_SIZE) {
      const batch = uniquePlaceIds.slice(i, i + BATCH_SIZE);
      try {
        const url =
          `https://www.wikidata.org/w/api.php?action=wbgetentities` +
          `&ids=${encodeURIComponent(batch.join('|'))}` +
          `&props=claims|labels&languages=en&format=json&origin=*`;
        const data = await rateLimitedFetch(url);
        const entities = data.entities || {};
        for (const pid of batch) {
          const ent = entities[pid];
          const coords = ent?.claims?.P625?.[0]?.mainsnak?.datavalue?.value || null;
          const placeName = ent?.labels?.en?.value || '';
          const countryQid = ent?.claims?.P17?.[0]?.mainsnak?.datavalue?.value?.id || null;
          if (countryQid) countryIds.add(countryQid);
          placeMap[pid] = { coords, placeName, countryQid };
        }
      } catch {
        // Handled per-author below
      }
    }

    // Step 3b: batched country labels (P17)
    const countryMap = {};
    const countryIdList = [...countryIds];
    for (let i = 0; i < countryIdList.length; i += BATCH_SIZE) {
      const batch = countryIdList.slice(i, i + BATCH_SIZE);
      try {
        const url =
          `https://www.wikidata.org/w/api.php?action=wbgetentities` +
          `&ids=${encodeURIComponent(batch.join('|'))}` +
          `&props=labels&languages=en&format=json&origin=*`;
        const data = await rateLimitedFetch(url);
        const entities = data.entities || {};
        for (const cid of batch) {
          countryMap[cid] = entities[cid]?.labels?.en?.value || '';
        }
      } catch {
        // Non-fatal
      }
    }

    // Step 4: Wikipedia REST summary per resolved author
    for (const item of withP19) {
      const place = placeMap[item.p19];
      if (!place) {
        failedAuthors.add(item.name);
        completed += 1;
        updateProgress(completed, total);
        continue;
      }

      const lat = place.coords?.latitude;
      const lon = place.coords?.longitude;
      if (typeof lat !== 'number' || typeof lon !== 'number') {
        cache[item.name] = {
          qid: item.qid,
          placeName: place.placeName,
          countryName: place.countryQid ? (countryMap[place.countryQid] || '') : '',
          lat: null,
          lon: null,
          bio: item.wdDescription,
          status: 'no-coords'
        };
        saveCache(cache);
        completed += 1;
        updateProgress(completed, total);
        continue;
      }

      let bio = item.wdDescription;
      if (item.enwikiTitle) {
        try {
          const wikiSlug = encodeURIComponent(item.enwikiTitle.replace(/ /g, '_'));
          const summaryUrl = `https://en.wikipedia.org/api/rest_v1/page/summary/${wikiSlug}`;
          const summary = await rateLimitedFetch(summaryUrl);
          const desc = summary.description ? `${summary.description}. ` : '';
          const excerpt = extractFirstSentences(summary.extract, 2);
          const combined = `${desc}${excerpt}`.trim();
          if (combined) {
            bio = combined;
          }
        } catch {
          // Fall back to Wikidata description
        }
      }

      cache[item.name] = {
        qid: item.qid,
        placeName: place.placeName,
        countryName: place.countryQid ? (countryMap[place.countryQid] || '') : '',
        lat,
        lon,
        bio,
        status: 'ok'
      };
      saveCache(cache);
      completed += 1;
      updateProgress(completed, total);
    }
  }

  async function ensureGeoJson() {
    if (countriesGeoJson) return countriesGeoJson;
    const res = await fetch(COUNTRIES_GEOJSON_URL);
    if (!res.ok) {
      throw new Error('Failed to load countries GeoJSON');
    }
    countriesGeoJson = await res.json();
    return countriesGeoJson;
  }

  function renderInfoBox(author) {
    const dict = t();
    infoBox.innerHTML = '';
    if (!author) {
      const p = document.createElement('p');
      p.className = 'info-empty';
      p.textContent = dict.infoEmpty;
      infoBox.appendChild(p);
      return;
    }

    const nameEl = document.createElement('p');
    nameEl.className = 'info-author';
    const bdi = document.createElement('bdi');
    bdi.textContent = author.name;
    nameEl.appendChild(bdi);
    infoBox.appendChild(nameEl);

    const placeParts = [author.placeName, author.countryName].filter(Boolean);
    const uniquePlaceParts = placeParts.filter(
      (part, idx) => placeParts.indexOf(part) === idx
    );
    if (uniquePlaceParts.length > 0) {
      const placeEl = document.createElement('p');
      placeEl.className = 'info-place';
      placeEl.textContent = dict.bornIn;
      const placeBdi = document.createElement('bdi');
      placeBdi.textContent = uniquePlaceParts.join(', ');
      placeEl.appendChild(placeBdi);
      infoBox.appendChild(placeEl);
    }

    if (author.bio) {
      const bioEl = document.createElement('p');
      bioEl.className = 'info-bio';
      const bioBdi = document.createElement('bdi');
      bioBdi.textContent = author.bio;
      bioEl.appendChild(bioBdi);
      infoBox.appendChild(bioEl);
    }

    if (author.books && author.books.length > 0) {
      const booksEl = document.createElement('p');
      booksEl.className = 'info-books';
      booksEl.textContent = dict.booksRead(author.books.length);
      const booksBdi = document.createElement('bdi');
      booksBdi.textContent = author.books.join(' · ');
      booksEl.appendChild(booksBdi);
      infoBox.appendChild(booksEl);
    }
  }

  function updateSpinButton() {
    const dict = t();
    spinToggleBtn.textContent = isAutoRotating ? dict.spinStop : dict.spinStart;
  }

  function setAutoRotate(enabled) {
    isAutoRotating = enabled;
    if (globeInstance) {
      globeInstance.controls().autoRotate = enabled;
    }
    updateSpinButton();
  }

  function buildPointLayers(resolvedAuthors) {
    const points = [];
    for (const author of resolvedAuthors) {
      const isSelected = author.name === selectedAuthorName;
      points.push({
        author,
        lat: author.lat,
        lng: author.lon,
        color: '#ffffff',
        radius: isSelected ? 0.95 : 0.6,
        altitude: 0.009
      });
      points.push({
        author,
        lat: author.lat,
        lng: author.lon,
        color: isSelected ? '#251f21' : '#ed313e',
        radius: isSelected ? 0.8 : 0.45,
        altitude: 0.01
      });
    }
    return points;
  }

  function selectAuthor(author, resolvedAuthors) {
    selectedAuthorName = author.name;
    setAutoRotate(false);
    renderInfoBox(author);
    if (globeInstance) {
      globeInstance.pointsData(buildPointLayers(resolvedAuthors));
      globeInstance.pointOfView(
        {
          lat: clamp(author.lat, -50, 60),
          lng: author.lon,
          altitude: 1.65
        },
        700
      );
    }
  }

  function getCountryLabelPoint(feature) {
    const props = feature.properties || {};
    if (typeof props.LABEL_Y === 'number' && typeof props.LABEL_X === 'number') {
      return { lat: props.LABEL_Y, lng: props.LABEL_X };
    }
    const geom = feature.geometry;
    if (!geom) return null;

    let bestRing = null;
    if (geom.type === 'Polygon') {
      bestRing = geom.coordinates[0];
    } else if (geom.type === 'MultiPolygon') {
      let bestLen = 0;
      for (const poly of geom.coordinates) {
        if (poly[0] && poly[0].length > bestLen) {
          bestLen = poly[0].length;
          bestRing = poly[0];
        }
      }
    }
    if (!bestRing || bestRing.length === 0) return null;

    let sumLon = 0;
    let sumLat = 0;
    for (const pt of bestRing) {
      sumLon += pt[0];
      sumLat += pt[1];
    }
    return { lat: sumLat / bestRing.length, lng: sumLon / bestRing.length };
  }

  function buildCountryLabels(features, countsByFeature) {
    const labels = [];
    for (const f of features) {
      const name = f.properties?.NAME || f.properties?.ADMIN;
      if (!name || name === 'Antarctica') continue;
      const pos = getCountryLabelPoint(f);
      if (!pos) continue;
      const hasAuthors = (countsByFeature.get(f) || 0) > 0;
      labels.push({
        name,
        lat: pos.lat,
        lng: pos.lng,
        size: hasAuthors ? 0.55 : 0.38,
        color: hasAuthors ? 'rgba(37, 31, 33, 0.88)' : 'rgba(88, 82, 84, 0.55)'
      });
    }
    return labels;
  }

  async function renderGlobe(resolvedAuthors) {
    globeLoading.hidden = false;
    globeContainer.innerHTML = '';

    let geo;
    try {
      geo = await ensureGeoJson();
    } catch {
      globeLoading.textContent = t().globeGeoError;
      return;
    }

    const features = geo.features || [];
    const countsByFeature = new Map();
    let maxCount = 1;

    for (const author of resolvedAuthors) {
      const matched = matchFeatureForAuthor(author, features);
      if (matched) {
        const next = (countsByFeature.get(matched) || 0) + 1;
        countsByFeature.set(matched, next);
        if (next > maxCount) maxCount = next;
      }
    }

    const size = globeWrapper.clientWidth || 342;

    const globe = Globe()(globeContainer)
      .width(size)
      .height(size)
      .backgroundColor('rgba(0,0,0,0)')
      .showAtmosphere(false)
      .polygonsData(features)
      .polygonCapColor((f) => {
        const n = countsByFeature.get(f) || 0;
        if (n === 0) return '#ffffff';
        const alpha = (0.3 + 0.7 * (n / maxCount)).toFixed(3);
        return `rgba(115, 168, 154, ${alpha})`;
      })
      .polygonSideColor(() => 'rgba(0,0,0,0)')
      .polygonStrokeColor(() => '#c0bebf')
      .polygonAltitude(0.004)
      .labelsData(buildCountryLabels(features, countsByFeature))
      .labelLat('lat')
      .labelLng('lng')
      .labelText('name')
      .labelSize('size')
      .labelColor('color')
      .labelDotRadius(0)
      .labelAltitude(0.006)
      .labelResolution(2)
      .pointsData(buildPointLayers(resolvedAuthors))
      .pointLat('lat')
      .pointLng('lng')
      .pointColor('color')
      .pointRadius('radius')
      .pointAltitude('altitude')
      .pointsTransitionDuration(0)
      .onPointClick((pt) => {
        if (pt && pt.author) {
          selectAuthor(pt.author, resolvedAuthors);
        }
      });

    const mat = globe.globeMaterial();
    if (mat) {
      mat.color.set('#e7f0ee');
      if (mat.emissive) mat.emissive.set('#000000');
      if (typeof mat.shininess === 'number') mat.shininess = 0;
    }

    const controls = globe.controls();
    controls.enableZoom = true;
    controls.minDistance = 120;
    controls.maxDistance = 550;
    controls.autoRotate = isAutoRotating;
    controls.autoRotateSpeed = 0.6;
    controls.addEventListener('start', () => {
      if (isAutoRotating) {
        setAutoRotate(false);
      }
    });

    globe.pointOfView({ lat: 20, lng: 20, altitude: 1.95 });
    globeInstance = globe;
    globeLoading.hidden = true;
    updateSpinButton();
  }

  function renderResults(options = {}) {
    const { skipGlobe = false } = options;
    const dict = t();
    const cache = loadCache();

    if (!skipGlobe) {
      selectedAuthorName = null;
      expandedCountries.clear();
      renderInfoBox(null);
    }

    const resolvedAuthors = [];
    const unknownAuthors = [];
    let totalBooks = 0;

    for (const entry of currentEntries) {
      totalBooks += entry.books.length;
      const cached = cache[entry.name];
      if (cached && cached.status === 'ok') {
        resolvedAuthors.push({
          name: entry.name,
          books: entry.books,
          qid: cached.qid,
          placeName: cached.placeName,
          countryName: cached.countryName,
          lat: cached.lat,
          lon: cached.lon,
          bio: cached.bio
        });
      } else {
        unknownAuthors.push({
          name: entry.name,
          books: entry.books,
          reason: failedAuthors.has(entry.name)
            ? dict.reasonNetwork
            : cached?.status === 'not-found'
              ? dict.reasonNotFound
              : dict.reasonNoCoords
        });
      }
    }

    currentResolved = resolvedAuthors;

    // Group by country
    const countryMap = new Map();
    for (const author of resolvedAuthors) {
      const country = author.countryName || author.placeName || dict.unknownCountry;
      if (!countryMap.has(country)) {
        countryMap.set(country, { country, authors: 0, books: 0, authorEntries: [] });
      }
      const bucket = countryMap.get(country);
      bucket.authors += 1;
      bucket.books += author.books.length;
      bucket.authorEntries.push(author);
    }

    const countriesSorted = [...countryMap.values()].sort(
      (a, b) => b.authors - a.authors || b.books - a.books || a.country.localeCompare(b.country)
    );

    factLineEl.textContent = dict.factLine(
      totalBooks,
      currentEntries.length,
      countriesSorted.length
    );
    factLineEl.hidden = false;

    sampleCallout.hidden = !isDemoMode;
    retryFailedBtn.hidden = failedAuthors.size === 0;
    showError('', true);

    if (resolvedAuthors.length === 0) {
      insightText.textContent = dict.noCoordsInsight;
    } else {
      const top = countriesSorted[0];
      const singleAuthorCountries = countriesSorted.filter((c) => c.authors === 1).length;
      const meanLat =
        resolvedAuthors.reduce((sum, a) => sum + a.lat, 0) / resolvedAuthors.length;
      const meanLon =
        resolvedAuthors.reduce((sum, a) => sum + a.lon, 0) / resolvedAuthors.length;
      const nearestCity = findNearestCity(meanLat, meanLon);

      insightText.innerHTML = dict.insightHtml(
        countriesSorted.length,
        top.country,
        top.authors,
        singleAuthorCountries,
        nearestCity
      );
    }

    countryList.innerHTML = '';
    countriesSorted.forEach((item, index) => {
      const isExpanded = expandedCountries.has(item.country);
      const li = document.createElement('li');
      li.className = 'ranked-row country-row';

      const toggleBtn = document.createElement('button');
      toggleBtn.type = 'button';
      toggleBtn.className = 'country-toggle';
      toggleBtn.setAttribute('aria-expanded', String(isExpanded));

      const rank = document.createElement('span');
      rank.className = 'row-rank';
      rank.textContent = String(index + 1);

      const body = document.createElement('div');
      body.className = 'row-body';

      const title = document.createElement('span');
      title.className = 'row-title';
      const bdi = document.createElement('bdi');
      bdi.textContent = item.country;
      title.appendChild(bdi);

      const detail = document.createElement('span');
      detail.className = 'row-detail';
      detail.textContent = dict.booksCount(item.books);

      body.appendChild(title);
      body.appendChild(detail);

      const count = document.createElement('span');
      count.className = 'row-count';
      count.textContent = String(item.authors);

      const chevron = document.createElement('span');
      chevron.className = 'country-chevron';
      chevron.setAttribute('aria-hidden', 'true');
      chevron.textContent = '▸';

      toggleBtn.appendChild(rank);
      toggleBtn.appendChild(body);
      toggleBtn.appendChild(count);
      toggleBtn.appendChild(chevron);

      const subList = document.createElement('ul');
      subList.className = 'country-authors';
      subList.hidden = !isExpanded;

      for (const author of item.authorEntries) {
        const subItem = document.createElement('li');
        subItem.className = 'country-author-item';

        const nameSpan = document.createElement('span');
        nameSpan.className = 'country-author-name';
        const authorBdi = document.createElement('bdi');
        authorBdi.textContent = author.name;
        nameSpan.appendChild(authorBdi);
        subItem.appendChild(nameSpan);

        if (author.books && author.books.length > 0) {
          const booksSpan = document.createElement('span');
          booksSpan.className = 'country-author-books';
          const booksBdi = document.createElement('bdi');
          booksBdi.textContent = author.books.join(' · ');
          booksSpan.appendChild(booksBdi);
          subItem.appendChild(booksSpan);
        }

        subList.appendChild(subItem);
      }

      toggleBtn.addEventListener('click', () => {
        const nextExpanded = !expandedCountries.has(item.country);
        if (nextExpanded) {
          expandedCountries.add(item.country);
        } else {
          expandedCountries.delete(item.country);
        }
        toggleBtn.setAttribute('aria-expanded', String(nextExpanded));
        subList.hidden = !nextExpanded;
      });

      li.appendChild(toggleBtn);
      li.appendChild(subList);
      countryList.appendChild(li);
    });

    authorList.innerHTML = '';
    resolvedAuthors.forEach((author, index) => {
      const li = document.createElement('li');
      li.className = 'ranked-row is-clickable';
      li.tabIndex = 0;
      li.addEventListener('click', () => {
        selectAuthor(author, resolvedAuthors);
        globeWrapper.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
      li.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          selectAuthor(author, resolvedAuthors);
          globeWrapper.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      });

      const rank = document.createElement('span');
      rank.className = 'row-rank';
      rank.textContent = String(index + 1);

      const body = document.createElement('div');
      body.className = 'row-body';

      const title = document.createElement('span');
      title.className = 'row-title';
      const bdi = document.createElement('bdi');
      bdi.textContent = author.name;
      title.appendChild(bdi);

      const detail = document.createElement('span');
      detail.className = 'row-detail';
      const placeParts = [author.placeName, author.countryName].filter(Boolean);
      const uniqueParts = placeParts.filter((p, i) => placeParts.indexOf(p) === i);
      const placeBdi = document.createElement('bdi');
      placeBdi.textContent = uniqueParts.join(', ');
      detail.appendChild(placeBdi);

      body.appendChild(title);
      body.appendChild(detail);

      li.appendChild(rank);
      li.appendChild(body);
      authorList.appendChild(li);
    });

    unknownList.innerHTML = '';
    if (unknownAuthors.length > 0) {
      unknownSection.hidden = false;
      unknownAuthors.forEach((author, index) => {
        const li = document.createElement('li');
        li.className = 'ranked-row';

        const rank = document.createElement('span');
        rank.className = 'row-rank';
        rank.textContent = String(index + 1);

        const body = document.createElement('div');
        body.className = 'row-body';

        const title = document.createElement('span');
        title.className = 'row-title';
        const bdi = document.createElement('bdi');
        bdi.textContent = author.name;
        title.appendChild(bdi);

        const detail = document.createElement('span');
        detail.className = 'row-detail';
        detail.textContent = `${author.reason} · ${dict.booksCount(author.books.length)}`;

        body.appendChild(title);
        body.appendChild(detail);

        li.appendChild(rank);
        li.appendChild(body);
        unknownList.appendChild(li);
      });
    } else {
      unknownSection.hidden = true;
    }

    if (!skipGlobe) {
      setView('results');
      renderGlobe(resolvedAuthors);
    }
  }

  async function runPipeline(entries, demo) {
    currentEntries = entries;
    isDemoMode = demo;
    showError('', false);
    setView('progress');
    await resolveAuthors(entries);
    renderResults();
  }

  function handleCsvFile(file) {
    if (!file) return;
    showError('', false);

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete(results) {
        const fields = results.meta?.fields || [];
        if (!fields.includes('Author') || !fields.includes('Exclusive Shelf')) {
          showError(t().errMissingCols);
          return;
        }

        const authorMap = new Map();
        for (const row of results.data || []) {
          const shelf = String(row['Exclusive Shelf'] || '').trim().toLowerCase();
          if (shelf !== 'read') continue;

          const authorName = normalizeName(row['Author']);
          if (!authorName) continue;

          const title = normalizeName(row['Title']);
          if (!authorMap.has(authorName)) {
            authorMap.set(authorName, { name: authorName, books: [] });
          }
          if (title) {
            const existing = authorMap.get(authorName);
            if (!existing.books.includes(title)) {
              existing.books.push(title);
            }
          }
        }

        const entries = [...authorMap.values()];
        if (entries.length === 0) {
          showError(t().errNoReadBooks);
          return;
        }

        runPipeline(entries, false);
      },
      error() {
        showError(t().errInvalidCsv);
      }
    });
  }

  // Event listeners
  langToggleBtn.addEventListener('click', () => {
    currentLang = currentLang === 'en' ? 'he' : 'en';
    saveLang(currentLang);
    applyLanguage();
  });

  dropZone.addEventListener('click', () => csvInput.click());
  dropZone.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      csvInput.click();
    }
  });

  csvInput.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (file) {
      handleCsvFile(file);
    }
    csvInput.value = '';
  });

  dropZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropZone.classList.add('is-dragover');
  });

  dropZone.addEventListener('dragleave', () => {
    dropZone.classList.remove('is-dragover');
  });

  dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropZone.classList.remove('is-dragover');
    const file = e.dataTransfer?.files?.[0];
    if (file) {
      handleCsvFile(file);
    }
  });

  demoBtn.addEventListener('click', () => {
    runPipeline(DEMO_AUTHORS, true);
  });

  clearCacheBtn.addEventListener('click', () => {
    clearCache();
    showError('', false);
  });

  clearCacheResultsBtn.addEventListener('click', () => {
    clearCache();
    if (currentEntries.length > 0) {
      runPipeline(currentEntries, isDemoMode);
    }
  });

  newFileBtn.addEventListener('click', () => {
    setView('upload');
  });

  retryFailedBtn.addEventListener('click', () => {
    if (currentEntries.length > 0) {
      runPipeline(currentEntries, isDemoMode);
    }
  });

  spinToggleBtn.addEventListener('click', () => {
    setAutoRotate(!isAutoRotating);
  });

  window.addEventListener('resize', () => {
    if (globeInstance && !resultsSection.hidden) {
      const size = globeWrapper.clientWidth || 342;
      globeInstance.width(size).height(size);
    }
  });

  applyLanguage();
})();
