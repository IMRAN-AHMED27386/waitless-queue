"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import {
  DEFAULT_COUNTRIES,
  detectCountry,
  countryByCode,
  isActiveCountry,
  type Country,
} from "@/lib/countries";

type CountryCtx = {
  country: Country;
  setCountry: (code: string) => void;
  countries: Country[];
  allCountries: Country[];
  geoReady: boolean;
};

const CountryContext = createContext<CountryCtx>({
  country: DEFAULT_COUNTRIES[0],
  setCountry: () => {},
  countries: DEFAULT_COUNTRIES,
  allCountries: DEFAULT_COUNTRIES,
  geoReady: false,
});

export function CountryProvider({ children }: { children: ReactNode }) {
  const [code, setCode] = useState<string>(DEFAULT_COUNTRIES[0].code);
  const [geoReady, setGeoReady] = useState(false);

  useEffect(() => {
    let cancelled = false;

    // 1. Explicit user choice in localStorage wins immediately.
    try {
      const saved = localStorage.getItem("waitless-country");
      if (saved && isActiveCountry(saved)) {
        setCode(saved.toUpperCase());
        setGeoReady(true);
        return;
      }
    } catch { /* ignore storage errors */ }

    // 2. Apply instant timezone/locale detection first so the UI has a smart default immediately.
    const localDetected = detectCountry();
    setCode(localDetected);

    // 3. Refine using Vercel IP geo header (/api/geo -> x-vercel-ip-country).
    fetch("/api/geo", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { country?: string | null } | null) => {
        if (cancelled) return;
        if (data?.country && isActiveCountry(data.country)) {
          setCode(data.country.toUpperCase());
        }
      })
      .catch(() => { /* keep timezone/locale detection */ })
      .finally(() => {
        if (!cancelled) setGeoReady(true);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const setCountry = (c: string) => {
    const upper = c.toUpperCase();
    if (isActiveCountry(upper)) {
      setCode(upper);
      setGeoReady(true);
      try {
        localStorage.setItem("waitless-country", upper);
      } catch { /* ignore storage errors */ }
    }
  };

  const country = countryByCode(code) ?? DEFAULT_COUNTRIES[0];

  return (
    <CountryContext.Provider
      value={{
        country,
        setCountry,
        countries: DEFAULT_COUNTRIES,
        allCountries: DEFAULT_COUNTRIES,
        geoReady,
      }}
    >
      {children}
    </CountryContext.Provider>
  );
}

export function useCountry(): CountryCtx {
  return useContext(CountryContext);
}
