"use client";
import i18n, {
  DEFAULT_LANGUAGE,
  LANGUAGE_STORAGE_KEY,
} from "@/config/i18n";
import { languageLabels } from "@/helpers/languages";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";

// Restore the saved language once on the client and expose a setter
export function useLanguage() {
  const { i18n: instance } = useTranslation();

  useEffect(() => {
    const saved = localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (saved && languageLabels[saved] && saved !== i18n.language) {
      i18n.changeLanguage(saved);
    }
  }, []);

  const changeLanguage = (lng) => {
    i18n.changeLanguage(lng);
    localStorage.setItem(LANGUAGE_STORAGE_KEY, lng);
  };

  return {
    language: instance.language || DEFAULT_LANGUAGE,
    changeLanguage,
  };
}
