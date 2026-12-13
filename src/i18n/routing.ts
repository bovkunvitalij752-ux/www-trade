import {defineRouting} from 'next-intl/routing';
export const locales = ['en', 'de', 'es', 'fr', 'ky', 'ru'] as const;
export type Locale = (typeof locales)[number];
export const routing = defineRouting({locales, defaultLocale: 'en', localePrefix: 'always', localeCookie: {name: 'WWW_TRADE_LOCALE', maxAge: 31536000, sameSite: 'lax'}});
export const languages = [
  {code:'ky', name:'Кыргызча', flag:'🇰🇬'}, {code:'ru', name:'Русский', flag:'🇷🇺'},
  {code:'en', name:'English', flag:'🇬🇧'}, {code:'de', name:'Deutsch', flag:'🇩🇪'},
  {code:'es', name:'Español', flag:'🇪🇸'}, {code:'fr', name:'Français', flag:'🇫🇷'}
] as const;
