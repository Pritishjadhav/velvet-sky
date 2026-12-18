/**
 * Privacy-respecting device, OS, and browser parser combining User-Agent
 * strings and optional User-Agent Client Hints (navigator.userAgentData).
 * Never fabricates or guesses unknown hardware models.
 */

const EXACT_MODEL_MAP = {
  // Samsung Galaxy S & A & Tab series
  "SM-S928B": "Samsung Galaxy S24 Ultra",
  "SM-S928U": "Samsung Galaxy S24 Ultra",
  "SM-S928U1": "Samsung Galaxy S24 Ultra",
  "SM-S928N": "Samsung Galaxy S24 Ultra",
  "SM-S926B": "Samsung Galaxy S24+",
  "SM-S926U": "Samsung Galaxy S24+",
  "SM-S921B": "Samsung Galaxy S24",
  "SM-S921U": "Samsung Galaxy S24",
  "SM-S918B": "Samsung Galaxy S23 Ultra",
  "SM-S918U": "Samsung Galaxy S23 Ultra",
  "SM-S916B": "Samsung Galaxy S23+",
  "SM-S911B": "Samsung Galaxy S23",
  "SM-S908B": "Samsung Galaxy S22 Ultra",
  "SM-S901B": "Samsung Galaxy S22",
  "SM-A556E": "Samsung Galaxy A55",
  "SM-A556B": "Samsung Galaxy A55",
  "SM-A546E": "Samsung Galaxy A54",
  "SM-A546B": "Samsung Galaxy A54",
  "SM-A356E": "Samsung Galaxy A35",
  "SM-A156E": "Samsung Galaxy A15",
  "SM-X710": "Samsung Galaxy Tab S9",
  "SM-X716B": "Samsung Galaxy Tab S9",
  "SM-X210": "Samsung Galaxy Tab A9+",
  "SM-X216B": "Samsung Galaxy Tab A9+",
  // Xiaomi / Redmi
  "2312DRA50G": "Xiaomi Redmi Note 13 Pro",
  "2312DRA50I": "Xiaomi Redmi Note 13 Pro",
  "23129RAA4G": "Xiaomi Redmi Note 13",
  "23124RA7EO": "Xiaomi Redmi Note 13",
  "22101316G": "Xiaomi Redmi Note 12 Pro",
  "23021RAAEG": "Xiaomi Redmi Note 12",
  // OnePlus
  "CPH2581": "OnePlus 12",
  "CPH2573": "OnePlus 12",
  "CPH2585": "OnePlus 12R",
  "CPH2449": "OnePlus 11",
  "CPH2447": "OnePlus 11",
  "NE2215": "OnePlus 10 Pro",
  "LE2125": "OnePlus 9 Pro",
  // Nothing
  "A063": "Nothing Phone (1)",
  "A065": "Nothing Phone (2)",
  "A142": "Nothing Phone (2a)",
};

function formatKnownBrandModel(rawModel) {
  const m = String(rawModel || "").trim();
  if (!m || m === "K" || /^(Linux|Android|Mobile|wv|U)$/i.test(m)) return "";

  const upper = m.toUpperCase();
  if (EXACT_MODEL_MAP[upper]) return EXACT_MODEL_MAP[upper];

  if (/^(SM-|GT-|SCH-|SGH-)/i.test(m)) return `Samsung ${m}`;
  if (/^Pixel/i.test(m)) return `Google ${m}`;
  if (/^(Redmi|POCO)/i.test(m)) return `Xiaomi ${m}`;
  if (/^(OnePlus)/i.test(m)) return m;
  if (/^RMX/i.test(m)) return `Realme ${m}`;
  if (/^CPH/i.test(m)) return `Oppo ${m}`;
  if (/^V2\d{3}/i.test(m)) return `Vivo ${m}`;
  if (/^XT\d{3}/i.test(m)) return `Motorola ${m}`;
  if (/^(M2\d|2[234]\d{2})/i.test(m)) return `Xiaomi ${m}`;
  return m.slice(0, 80);
}

function extractAndroidUaModel(ua) {
  // Typical Android UA: "...; Android 14; SM-S921B Build/UP1A...)" or "...; Android 10; K)"
  const match = ua.match(/Android[^;)]*;\s*([^;)]+?)(?:\s+Build\/[^;)]+|\))/i);
  if (!match || !match[1]) return "";
  const candidate = match[1].trim();
  if (!candidate || candidate === "K" || /^(wv|Mobile|U|en-[a-z]{2})$/i.test(candidate)) {
    return "";
  }
  return candidate;
}

function detectManufacturer(model, ua = "", hints = {}) {
  const m = String(model || "").trim();
  const s = String(ua || "");
  if (/^Apple\b/i.test(m) || /iPhone|iPad|iPod|Macintosh|Mac OS X/i.test(s) || hints.platform === "macOS") {
    return "Apple";
  }
  if (/^Samsung\b/i.test(m) || /^(SM-|GT-|SCH-|SGH-)/i.test(m)) return "Samsung";
  if (/^Xiaomi\b/i.test(m) || /^(Redmi|POCO|M2\d|2[234]\d{2})/i.test(m)) return "Xiaomi";
  if (/^OnePlus\b/i.test(m)) return "OnePlus";
  if (/^Google\b/i.test(m) || /^Pixel/i.test(m)) return "Google";
  if (/^Realme\b/i.test(m) || /^RMX/i.test(m)) return "Realme";
  if (/^Oppo\b/i.test(m) || /^CPH/i.test(m)) return "Oppo";
  if (/^Vivo\b/i.test(m) || /^V2\d{3}/i.test(m)) return "Vivo";
  if (/^Motorola\b/i.test(m) || /^XT\d{3}/i.test(m)) return "Motorola";
  if (/^Nothing\b/i.test(m) || /^(A063|A065|A142)$/i.test(m)) return "Nothing";
  if (/Windows/i.test(s) || hints.platform === "Windows") return "Windows PC";
  return "Unknown";
}

function majorMinor(ver) {
  if (!ver) return "";
  const parts = String(ver).replace(/_/g, ".").split(".").filter(Boolean);
  if (parts.length >= 2) return `${parts[0]}.${parts[1]}`;
  return parts[0] || "";
}

export function parseDeviceInfo(ua = "", clientHints = {}) {
  const s = String(ua || "");
  const hints = clientHints && typeof clientHints === "object" ? clientHints : {};

  // 1. Device Category
  let device_type = "Desktop";
  if (/iPad|Tablet|PlayBook|Silk|(Android(?!.*Mobile))/i.test(s)) {
    device_type = "Tablet";
  } else if (
    hints.mobile === true ||
    /Mobile|iPhone|iPod|Android.*Mobile|BlackBerry|IEMobile|Opera Mini|FxiOS|CriOS|EdgiOS/i.test(s)
  ) {
    device_type = "Mobile";
  }

  // 2. Operating System + Version
  let os = "Other";
  if (/iPhone|iPod/i.test(s)) {
    const v = majorMinor(s.match(/OS\s+(\d+[_\d]*)/i)?.[1]);
    os = v ? `iOS ${v}` : "iOS";
  } else if (/iPad/i.test(s)) {
    const v = majorMinor(s.match(/OS\s+(\d+[_\d]*)/i)?.[1]);
    os = v ? `iPadOS ${v}` : "iPadOS";
  } else if (/Android/i.test(s) || hints.platform === "Android") {
    const hintVer = hints.platform === "Android" ? majorMinor(hints.platformVersion) : "";
    const uaVer = majorMinor(s.match(/Android\s+(\d+(?:\.\d+)?)/i)?.[1]);
    const v = hintVer && hintVer !== "0.0" ? hintVer : uaVer;
    os = v ? `Android ${v}` : "Android";
  } else if (/Windows NT|Windows/i.test(s) || hints.platform === "Windows") {
    const hintMajor = hints.platform === "Windows" ? parseInt(String(hints.platformVersion || "").split(".")[0], 10) : NaN;
    if (Number.isFinite(hintMajor) && hintMajor >= 13) {
      os = "Windows 11";
    } else if (Number.isFinite(hintMajor) && hintMajor >= 1) {
      os = "Windows 10";
    } else if (/Windows NT 10\.0/i.test(s)) {
      os = "Windows 10/11";
    } else if (/Windows NT 6\.3/i.test(s)) {
      os = "Windows 8.1";
    } else if (/Windows NT 6\.1/i.test(s)) {
      os = "Windows 7";
    } else {
      os = "Windows";
    }
  } else if (/Mac OS X|Macintosh/i.test(s) || hints.platform === "macOS") {
    const hintVer = hints.platform === "macOS" ? majorMinor(hints.platformVersion) : "";
    const uaVer = majorMinor(s.match(/Mac OS X\s+(\d+[_\d]*)/i)?.[1]);
    const v = hintVer && hintVer !== "0.0" ? hintVer : uaVer;
    os = v ? `macOS ${v}` : "macOS";
  } else if (/CrOS/i.test(s) || hints.platform === "Chrome OS") {
    os = "ChromeOS";
  } else if (/Linux|X11/i.test(s) || hints.platform === "Linux") {
    os = "Linux";
  }

  // 3. Browser Name + Version
  let browser = "Other";
  const hintBrowserVer = majorMinor(hints.browserVersion);
  const hintBrand = String(hints.browserBrand || "").trim();
  if (/Brave/i.test(hintBrand) || /Brave/i.test(s)) {
    const v = hintBrowserVer || majorMinor(s.match(/Chrome\/(\d+(?:\.\d+)?)/i)?.[1]);
    browser = v ? `Brave ${v}` : "Brave";
  } else if (/Edg\/|EdgA\/|EdgiOS\//i.test(s)) {
    const v = hintBrowserVer || majorMinor(s.match(/Edg(?:A|iOS)?\/(\d+(?:\.\d+)?)/i)?.[1]);
    browser = v ? `Edge ${v}` : "Edge";
  } else if (/SamsungBrowser/i.test(s)) {
    const v = majorMinor(s.match(/SamsungBrowser\/(\d+(?:\.\d+)?)/i)?.[1]);
    browser = v ? `Samsung Internet ${v}` : "Samsung Internet";
  } else if (/OPR\/|Opera/i.test(s)) {
    const v = majorMinor(s.match(/(?:OPR|Opera)\/(\d+(?:\.\d+)?)/i)?.[1]);
    browser = v ? `Opera ${v}` : "Opera";
  } else if (/Firefox\/|FxiOS\//i.test(s)) {
    const v = majorMinor(s.match(/(?:Firefox|FxiOS)\/(\d+(?:\.\d+)?)/i)?.[1]);
    browser = v ? `Firefox ${v}` : "Firefox";
  } else if (/CriOS\/|Chrome\//i.test(s)) {
    const v = hintBrowserVer || majorMinor(s.match(/(?:CriOS|Chrome)\/(\d+(?:\.\d+)?)/i)?.[1]);
    browser = v ? `Chrome ${v}` : "Chrome";
  } else if (/Safari\//i.test(s)) {
    const v = majorMinor(s.match(/Version\/(\d+(?:\.\d+)?)/i)?.[1]);
    browser = v ? `Safari ${v}` : "Safari";
  }

  // 4. Device Name / Model (never fabricate)
  let device_model = "Unknown Model";
  const hintModel = formatKnownBrandModel(hints.model);
  if (hintModel) {
    device_model = hintModel;
  } else if (/iPhone/i.test(s)) {
    device_model = "Apple iPhone";
  } else if (/iPad/i.test(s)) {
    device_model = "Apple iPad";
  } else if (/Android/i.test(s)) {
    const uaModel = formatKnownBrandModel(extractAndroidUaModel(s));
    device_model = uaModel || "Android Device";
  } else if (/Macintosh|Mac OS X/i.test(s) || hints.platform === "macOS") {
    device_model = "Apple Mac";
  } else if (/Windows/i.test(s) || hints.platform === "Windows") {
    device_model = "Windows PC";
  } else if (/CrOS/i.test(s) || hints.platform === "Chrome OS") {
    device_model = "Chromebook";
  } else if (/Linux|X11/i.test(s) || hints.platform === "Linux") {
    device_model = "Linux PC";
  }

  const manufacturer = detectManufacturer(device_model, s, hints);

  return { device_type, manufacturer, device_model, browser, os };
}
