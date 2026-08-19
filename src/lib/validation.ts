/**
 * Shared validation utilities for Waitless.
 * Used client-side for instant feedback and server-side for enforcement.
 */

import { DEFAULT_COUNTRIES, type Country } from "./countries";

/* ── Name Validation ── */

/** Only letters, spaces, hyphens, apostrophes, and common diacritics are allowed. */
const NAME_REGEX = /^[A-Za-zÀ-ÖØ-öø-ÿĀ-žА-яёЁ\s'\-\.]+$/;

/** Minimum length for a valid name (after trimming). */
const NAME_MIN_LEN = 2;
/** Maximum length for a valid name. */
const NAME_MAX_LEN = 80;

export function validateName(value: string): string | null {
  const v = value.trim();
  if (!v) return "Name is required.";
  if (v.length < NAME_MIN_LEN) return `Name must be at least ${NAME_MIN_LEN} characters.`;
  if (v.length > NAME_MAX_LEN) return `Name must be under ${NAME_MAX_LEN} characters.`;
  if (!NAME_REGEX.test(v)) return "Name can only contain letters, spaces, hyphens, and apostrophes.";
  return null; // valid
}

/** Strip any characters that shouldn't be in a name (for real-time input filtering). */
export function sanitizeName(value: string): string {
  // Allow letters, spaces, hyphens, apostrophes, dots, and common diacritics
  return value.replace(/[^A-Za-zÀ-ÖØ-öø-ÿĀ-žА-яёЁ\s'\-\.]/g, "");
}


/* ── Phone Validation ── */

/**
 * Phone length rules per country code.
 * `digits` = number of digits AFTER the country prefix (the local part).
 */
type PhoneRule = { digits: [number, number]; prefix: string };

const PHONE_RULES: Record<string, PhoneRule> = {
  US:  { digits: [10, 10], prefix: "+1"   },   // +1  XXXXXXXXXX
  GB:  { digits: [10, 10], prefix: "+44"  },   // +44 XXXXXXXXXX
  AE:  { digits: [9, 9],   prefix: "+971" },   // +971 XXXXXXXXX
  IN:  { digits: [10, 10], prefix: "+91"  },   // +91  XXXXXXXXXX
  SA:  { digits: [9, 9],   prefix: "+966" },   // +966 XXXXXXXXX
  SG:  { digits: [8, 8],   prefix: "+65"  },   // +65  XXXXXXXX
  MY:  { digits: [9, 11],  prefix: "+60"  },   // +60  XXXXXXXXX to XXXXXXXXXXX
  ID:  { digits: [9, 13],  prefix: "+62"  },   // +62  XXXXXXXXX to XXXXXXXXXXXXX
  BD:  { digits: [10, 10], prefix: "+880" },   // +880 XXXXXXXXXX
  MV:  { digits: [7, 7],   prefix: "+960" },   // +960 XXXXXXX
};

/** Fallback for unknown country codes. */
const DEFAULT_PHONE_RULE: PhoneRule = { digits: [7, 15], prefix: "+" };

/**
 * Strip phone number down to just digits (removes +, spaces, dashes, parens).
 */
export function stripPhone(value: string): string {
  return value.replace(/[^\d]/g, "");
}

/**
 * Strip phone to only allow digits, +, spaces, dashes (for real-time input filtering).
 */
export function sanitizePhone(value: string): string {
  return value.replace(/[^\d+\s\-()]/g, "");
}

/**
 * Validate a phone number against the country's standards.
 * @param phone  Raw user input (may include +, spaces, dashes).
 * @param countryCode  ISO 3166-1 alpha-2 code (e.g. "IN", "MV").
 * @returns Error message or null if valid.
 */
export function validatePhone(phone: string, countryCode?: string): string | null {
  const raw = phone.trim();
  if (!raw) return "Phone number is required.";

  const digits = stripPhone(raw);
  if (digits.length === 0) return "Phone number must contain digits.";

  const rule = (countryCode && PHONE_RULES[countryCode]) || DEFAULT_PHONE_RULE;
  const prefix = rule.prefix;
  const prefixDigits = stripPhone(prefix);

  // Calculate expected total digit count (prefix digits + local digits)
  const minTotal = prefixDigits.length + rule.digits[0];
  const maxTotal = prefixDigits.length + rule.digits[1];

  // If user included the country prefix, validate total length
  if (digits.startsWith(prefixDigits)) {
    const localDigits = digits.slice(prefixDigits.length);
    if (localDigits.length < rule.digits[0])
      return `Phone number is too short. Expected ${rule.digits[0]} digits after ${prefix}.`;
    if (localDigits.length > rule.digits[1])
      return `Phone number is too long. Expected ${rule.digits[1]} digits after ${prefix}.`;
    return null;
  }

  // User entered just local digits (no prefix)
  if (digits.length < rule.digits[0])
    return `Phone number is too short. Expected at least ${rule.digits[0]} digits.`;
  if (digits.length > rule.digits[1])
    return `Phone number is too long. Expected at most ${rule.digits[1]} digits.`;

  return null;
}

/**
 * Get the phone rule for a country (for display hints).
 */
export function getPhoneRule(countryCode: string): PhoneRule {
  return PHONE_RULES[countryCode] || DEFAULT_PHONE_RULE;
}

/**
 * Generate a placeholder hint for a country's phone format.
 */
export function phonePlaceholder(countryCode: string): string {
  const rule = PHONE_RULES[countryCode];
  if (!rule) return "Phone number";
  const digits = "X".repeat(rule.digits[0]);
  return `${rule.prefix} ${digits}`;
}
