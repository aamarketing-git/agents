import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import ko from './locales/ko.json';
import en from './locales/en.json';
import zhTW from './locales/zh-TW.json';
import ja from './locales/ja.json';
import { getItem, setItem } from '../storage';

export const LANGS = [
  { code: 'ko', label: '한국어' },
  { code: 'en', label: 'English' },
  { code: 'zh-TW', label: '繁體中文' },
  { code: 'ja', label: '日本語' },
] as const;

export type Lang = (typeof LANGS)[number]['code'];

function initialLang(): Lang {
  const saved = getItem('wake.lang');
  if (saved && LANGS.some((l) => l.code === saved)) return saved as Lang;
  const nav = navigator.language.toLowerCase();
  if (nav.startsWith('ko')) return 'ko';
  if (nav.startsWith('ja')) return 'ja';
  if (nav.startsWith('zh')) return 'zh-TW';
  if (nav.startsWith('en')) return 'en';
  return 'ko';
}

i18n.use(initReactI18next).init({
  resources: { ko: { translation: ko }, en: { translation: en }, 'zh-TW': { translation: zhTW }, ja: { translation: ja } },
  lng: initialLang(),
  fallbackLng: 'ko',
  interpolation: { escapeValue: false },
});

i18n.on('languageChanged', (lng) => {
  setItem('wake.lang', lng);
  document.documentElement.lang = lng;
});
document.documentElement.lang = i18n.language;

export default i18n;
