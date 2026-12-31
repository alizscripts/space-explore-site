import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import fa from './locales/fa.json';
import en from './locales/en.json';

type Language = 'fa' | 'en';

const STORAGE_KEY = 'language';
const DEFAULT_LANGUAGE: Language = 'fa';

const isSupportedLanguage = (value: string | null): value is Language =>
  value === 'fa' || value === 'en';

const getInitialLanguage = (): Language => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return isSupportedLanguage(saved) ? saved : DEFAULT_LANGUAGE;
  } catch {
    return DEFAULT_LANGUAGE;
  }
};

const syncDocumentLanguage = (lng: Language) => {
  if (typeof document === 'undefined') return;
  document.documentElement.lang = lng;
  document.documentElement.dir = lng === 'fa' ? 'rtl' : 'ltr';
};

const initialLanguage = getInitialLanguage();

i18n.use(initReactI18next).init({
  resources: {
    fa: { translation: fa },
    en: { translation: en },
  },
  lng: initialLanguage,
  fallbackLng: DEFAULT_LANGUAGE,
  supportedLngs: ['fa', 'en'],
  interpolation: {
    escapeValue: false,
  },
});

syncDocumentLanguage(initialLanguage);

i18n.on('languageChanged', (lng) => {
  if (!isSupportedLanguage(lng)) return;
  syncDocumentLanguage(lng);
  try {
    localStorage.setItem(STORAGE_KEY, lng);
  } catch {
    return;
  }
});

export default i18n;