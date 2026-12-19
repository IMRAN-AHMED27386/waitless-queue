"use client";

export type Country = {
  code: string;
  name: string;
  phonePrefix: string;
  currency: string;
  currencySymbol: string;
  timezone: string;
  flag: string;
};

/** Active countries shown in dropdowns (strictly alphabetical). */
export const DEFAULT_COUNTRIES: Country[] = [
  { code: "IN",  name: "India",                phonePrefix: "+91",   currency: "INR", currencySymbol: "₹",   timezone: "Asia/Kolkata",    flag: "🇮🇳" },
  { code: "MV",  name: "Maldives",             phonePrefix: "+960",  currency: "MVR", currencySymbol: "Rf",  timezone: "Indian/Maldives", flag: "🇲🇻" },
  { code: "SA",  name: "Saudi Arabia",         phonePrefix: "+966",  currency: "SAR", currencySymbol: "﷼",   timezone: "Asia/Riyadh",     flag: "🇸🇦" },
  { code: "AE",  name: "United Arab Emirates", phonePrefix: "+971",  currency: "AED", currencySymbol: "د.إ", timezone: "Asia/Dubai",      flag: "🇦🇪" },
];

/** Extra legacy countries retained only for displaying existing records (flags/metadata). */
const LEGACY_COUNTRIES: Country[] = [
  { code: "BD",  name: "Bangladesh",     phonePrefix: "+880", currency: "BDT", currencySymbol: "৳",  timezone: "Asia/Dhaka",        flag: "🇧🇩" },
  { code: "ID",  name: "Indonesia",      phonePrefix: "+62",  currency: "IDR", currencySymbol: "Rp", timezone: "Asia/Jakarta",      flag: "🇮🇩" },
  { code: "MY",  name: "Malaysia",       phonePrefix: "+60",  currency: "MYR", currencySymbol: "RM", timezone: "Asia/Kuala_Lumpur", flag: "🇲🇾" },
  { code: "SG",  name: "Singapore",      phonePrefix: "+65",  currency: "SGD", currencySymbol: "$",  timezone: "Asia/Singapore",    flag: "🇸🇬" },
  { code: "GB",  name: "United Kingdom", phonePrefix: "+44",  currency: "GBP", currencySymbol: "£",  timezone: "Europe/London",     flag: "🇬🇧" },
  { code: "US",  name: "United States",  phonePrefix: "+1",   currency: "USD", currencySymbol: "$",  timezone: "America/New_York",  flag: "🇺🇸" },
];

const ALL_COUNTRIES: Country[] = [...DEFAULT_COUNTRIES, ...LEGACY_COUNTRIES];

const TIMEZONE_TO_COUNTRY: Record<string, string> = {
  "Asia/Kolkata": "IN",
  "Asia/Calcutta": "IN",
  "Indian/Maldives": "MV",
  "Asia/Riyadh": "SA",
  "Asia/Dubai": "AE",
};

/** True if the code is one of the active countries shown in the UI. */
export function isActiveCountry(code?: string | null): boolean {
  if (!code) return false;
  return DEFAULT_COUNTRIES.some((c) => c.code === code.toUpperCase());
}

/** Lookup country by code (checks active countries first, then legacy metadata). */
export function countryByCode(code: string): Country | undefined {
  const upper = code.toUpperCase();
  return ALL_COUNTRIES.find((c) => c.code === upper);
}

/** Detect active country from browser timezone/locale. Falls back to "IN". */
export function detectCountry(): string {
  if (typeof navigator === "undefined") return DEFAULT_COUNTRIES[0].code;

  // 1. Exact IANA timezone match (most reliable when browser language is en-US).
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    if (tz && TIMEZONE_TO_COUNTRY[tz]) return TIMEZONE_TO_COUNTRY[tz];
  } catch { /* fall through */ }

  // 2. Browser locale region code: "en-IN", "dv-MV", "ar-SA", "ar-AE", etc.
  const langs = Array.isArray(navigator.languages) && navigator.languages.length
    ? navigator.languages
    : [navigator.language ?? ""];
  for (const l of langs) {
    const region = l.split("-").pop()?.toUpperCase() ?? "";
    if (isActiveCountry(region)) return region;
  }

  return DEFAULT_COUNTRIES[0].code;
}

/** Format a phone prefix for display (e.g. "+960 XXXXXXX") */
export function phoneHint(country: Country): string {
  return `${country.phonePrefix} XXXXXXX`;
}

/** Format a price for a country's currency. */
export function formatPrice(amount: number, country?: Country, compact?: boolean): string {
  void compact;
  const c = country ?? DEFAULT_COUNTRIES[0];
  return `${c.currencySymbol}${amount}`;
}