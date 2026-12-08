import { useEffect } from "react";
import { useTranslationContext } from "../context/TranslationContext";

// Wraps a plain English string so it participates in the dynamic
// translator: <T>Some English text</T>. Renders the original text
// immediately (matching the prerendered HTML, so no hydration mismatch)
// and swaps in the translated version once it arrives, entirely through
// React's own re-render -- never by mutating the DOM directly, which is
// what makes this safe to mix with a hydrated app (see TranslationContext.js).
export default function T({ children }) {
  const { language, translateTexts, getTranslation } = useTranslationContext();
  const text = typeof children === "string" ? children : "";

  useEffect(() => {
    if (language !== "en" && text) {
      translateTexts([text], language);
    }
  }, [language, text, translateTexts]);

  return getTranslation(text);
}
