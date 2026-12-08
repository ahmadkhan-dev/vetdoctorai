import React, { createContext, useCallback, useContext, useRef, useState } from "react";

// Dynamic, API-backed translation for text that has no static i18next key.
// Complements src/i18n.js rather than replacing it -- the existing
// dictionary keys keep working exactly as before; this covers everything
// else without hand-authoring translations for every language.
//
// Safety: the language ALWAYS starts as "en" here, matching prerender.js's
// English-only static output. hydrateRoot() requires the client's first
// render to match that prerendered HTML exactly, or React discards and
// rebuilds the whole page (see the comment in index.js) -- so this never
// auto-restores a previously-picked language from storage on mount, only
// in response to a live dropdown change during the current session. That
// mirrors how the existing i18next switcher already behaves.
const TranslationContext = createContext(null);

const CACHE_KEY = "aivet_react_translate_cache_v1";

function loadCache() {
  try {
    return JSON.parse(localStorage.getItem(CACHE_KEY)) || {};
  } catch (e) {
    return {};
  }
}
function saveCache(cache) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
  } catch (e) {
    // storage full or disabled -- translations still work, just re-fetched
  }
}

export function TranslationProvider({ children }) {
  const [language, setLanguage] = useState("en");
  const cacheRef = useRef(loadCache());
  const [, bumpVersion] = useState(0);

  const translateTexts = useCallback(async (texts, lang) => {
    if (!lang || lang === "en") return;
    const cache = cacheRef.current;
    const langCache = cache[lang] || (cache[lang] = {});
    const toFetch = Array.from(new Set(texts.filter((t) => t && t.trim() && !langCache[t])));
    if (toFetch.length === 0) return;

    try {
      const resp = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ texts: toFetch, target: lang }),
      });
      const data = await resp.json();
      if (data && Array.isArray(data.translations)) {
        toFetch.forEach((orig, idx) => {
          langCache[orig] = data.translations[idx];
        });
        saveCache(cache);
        // Cache lives in a ref (not state) so a translated batch doesn't
        // re-render every consumer on every network response; bump a
        // counter once per batch instead to trigger exactly one re-render.
        bumpVersion((n) => n + 1);
      }
    } catch (e) {
      console.log("Translation request failed:", e.message);
    }
  }, []);

  const getTranslation = useCallback(
    (text) => {
      if (language === "en" || !text) return text;
      const langCache = cacheRef.current[language];
      return (langCache && langCache[text]) || text;
    },
    [language]
  );

  const value = { language, setLanguage, translateTexts, getTranslation };

  return <TranslationContext.Provider value={value}>{children}</TranslationContext.Provider>;
}

export function useTranslationContext() {
  const ctx = useContext(TranslationContext);
  if (!ctx) throw new Error("useTranslationContext must be used within a TranslationProvider");
  return ctx;
}
