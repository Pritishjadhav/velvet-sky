/**
 * Resolves Vercel's trusted incoming IP geolocation headers into readable
 * City, State/Region, and Country names without hardcoding any location.
 * IP-based geolocation is approximate and never uses the server's outgoing IP.
 */

const regionNamesDisplay =
  typeof Intl !== "undefined" && Intl.DisplayNames
    ? new Intl.DisplayNames(["en"], { type: "region" })
    : null;

const SUBDIVISION_MAP = {
  IN: {
    AN: "Andaman and Nicobar Islands",
    AP: "Andhra Pradesh",
    AR: "Arunachal Pradesh",
    AS: "Assam",
    BR: "Bihar",
    CG: "Chhattisgarh",
    CH: "Chandigarh",
    CT: "Chhattisgarh",
    DD: "Dadra and Nagar Haveli and Daman and Diu",
    DH: "Dadra and Nagar Haveli and Daman and Diu",
    DL: "Delhi",
    DN: "Dadra and Nagar Haveli and Daman and Diu",
    GA: "Goa",
    GJ: "Gujarat",
    HP: "Himachal Pradesh",
    HR: "Haryana",
    JH: "Jharkhand",
    JK: "Jammu and Kashmir",
    KA: "Karnataka",
    KL: "Kerala",
    LA: "Ladakh",
    LD: "Lakshadweep",
    MH: "Maharashtra",
    ML: "Meghalaya",
    MN: "Manipur",
    MP: "Madhya Pradesh",
    MZ: "Mizoram",
    NL: "Nagaland",
    OD: "Odisha",
    OR: "Odisha",
    PB: "Punjab",
    PY: "Puducherry",
    RJ: "Rajasthan",
    SK: "Sikkim",
    TG: "Telangana",
    TN: "Tamil Nadu",
    TR: "Tripura",
    TS: "Telangana",
    UK: "Uttarakhand",
    UP: "Uttar Pradesh",
    UT: "Uttarakhand",
    WB: "West Bengal",
  },
  US: {
    CA: "California",
    FL: "Florida",
    IL: "Illinois",
    MA: "Massachusetts",
    NJ: "New Jersey",
    NY: "New York",
    TX: "Texas",
    WA: "Washington",
  },
  GB: {
    ENG: "England",
    SCT: "Scotland",
    WLS: "Wales",
    NIR: "Northern Ireland",
  },
};

export function decodeGeoHeader(raw = "", maxLen = 80) {
  const str = String(raw || "").trim();
  if (!str) return "";
  try {
    return decodeURIComponent(str.replace(/\+/g, " ")).trim().slice(0, maxLen);
  } catch {
    return str.slice(0, maxLen);
  }
}

export function formatCountryName(rawCode = "") {
  const code = String(rawCode || "").trim().toUpperCase();
  if (!code || code === "UNKNOWN") return "Unknown";
  if (code.length === 2 && regionNamesDisplay) {
    try {
      return regionNamesDisplay.of(code) || code;
    } catch {
      return code;
    }
  }
  return rawCode;
}

export function formatRegionName(countryCode = "", rawRegion = "") {
  const reg = String(rawRegion || "").trim();
  if (!reg || reg.toUpperCase() === "UNKNOWN") return "Unknown";
  const c = String(countryCode || "").trim().toUpperCase();
  const cleanCode = reg.toUpperCase().replace(/^[A-Z]{2}-/, "");
  if (SUBDIVISION_MAP[c]?.[cleanCode]) {
    return SUBDIVISION_MAP[c][cleanCode];
  }
  return reg;
}

export function extractVercelGeo(headers = {}) {
  const rawCountry = decodeGeoHeader(headers["x-vercel-ip-country"], 16);
  const rawRegion = decodeGeoHeader(headers["x-vercel-ip-country-region"], 48);
  const city = decodeGeoHeader(headers["x-vercel-ip-city"], 80) || "Unknown";

  const country = formatCountryName(rawCountry) || "Unknown";
  const region = formatRegionName(rawCountry, rawRegion) || "Unknown";

  let cityWithRegion = city;
  if (city !== "Unknown" && region !== "Unknown" && region.toLowerCase() !== city.toLowerCase()) {
    cityWithRegion = `${city}, ${region}`.slice(0, 80);
  } else if (city === "Unknown" && region !== "Unknown") {
    cityWithRegion = region;
  }

  return { country, region, city, cityWithRegion };
}
