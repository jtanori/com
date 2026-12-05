"use client";

import React, { createContext, useContext, useState } from "react";

type ConsentState = "pending" | "essential" | "all";

interface CookiePreferences {
  analytics: boolean;
  marketing: boolean;
}

interface CookieConsentContextType {
  consentState: ConsentState;
  preferences: CookiePreferences;
  isBannerVisible: boolean;
  isPreferencesOpen: boolean;
  acceptAll: () => void;
  acceptEssential: () => void;
  openPreferences: () => void;
  closePreferences: () => void;
  savePreferences: (prefs: CookiePreferences) => void;
}

const CookieConsentContext = createContext<CookieConsentContextType | undefined>(undefined);
const CONSENT_COOKIE_NAME = "commerce_cookie_consent";

/** Read the consent cookie once, during the first render. */
function readStoredConsent(): { state: ConsentState; prefs: CookiePreferences } | null {
  try {
    const match = document.cookie.match(new RegExp(`(^| )${CONSENT_COOKIE_NAME}=([^;]+)`));
    const rawValue = match?.[2];
    if (!rawValue) return null;
    const parsed = JSON.parse(decodeURIComponent(rawValue));
    return {
      state: (parsed.state as ConsentState) || "essential",
      prefs: {
        analytics: Boolean(parsed.prefs?.analytics),
        marketing: Boolean(parsed.prefs?.marketing),
      },
    };
  } catch {
    // Malformed cookie: fall through and treat the visitor as undecided.
    return null;
  }
}

export function CookieConsentProvider({ children }: { children: React.ReactNode }) {
  // Read during the initialiser rather than in an effect. The effect version
  // set up to four pieces of state in a row after mount, which means every
  // visitor saw the banner frame rendered once with "pending" defaults before
  // being corrected. This is a client component, so `document` is available.
  const [stored] = useState(readStoredConsent);
  const [consentState, setConsentState] = useState<ConsentState>(stored?.state ?? "pending");
  const [preferences, setPreferences] = useState<CookiePreferences>(
    stored?.prefs ?? { analytics: false, marketing: false },
  );
  const [isBannerVisible, setIsBannerVisible] = useState(() => stored === null);
  const [isPreferencesOpen, setIsPreferencesOpen] = useState(false);

  const setConsentCookie = (state: ConsentState, prefs: CookiePreferences) => {
    const value = encodeURIComponent(JSON.stringify({ state, prefs, timestamp: new Date().toISOString() }));
    document.cookie = `${CONSENT_COOKIE_NAME}=${value}; path=/; max-age=31536000; SameSite=Lax`;
    setConsentState(state);
    setPreferences(prefs);
    setIsBannerVisible(false);
  };

  const acceptAll = () => setConsentCookie("all", { analytics: true, marketing: true });
  const acceptEssential = () => setConsentCookie("essential", { analytics: false, marketing: false });
  const openPreferences = () => setIsPreferencesOpen(true);
  const closePreferences = () => setIsPreferencesOpen(false);
  const savePreferences = (prefs: CookiePreferences) => {
    setConsentCookie(prefs.analytics || prefs.marketing ? "all" : "essential", prefs);
    setIsPreferencesOpen(false);
  };

  return (
    <CookieConsentContext.Provider
      value={{
        consentState,
        preferences,
        isBannerVisible,
        isPreferencesOpen,
        acceptAll,
        acceptEssential,
        openPreferences,
        closePreferences,
        savePreferences,
      }}
    >
      {children}
    </CookieConsentContext.Provider>
  );
}

export function useCookieConsent() {
  const context = useContext(CookieConsentContext);
  if (context === undefined) {
    throw new Error("useCookieConsent must be used within a CookieConsentProvider");
  }
  return context;
}
