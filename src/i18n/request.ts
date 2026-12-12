import {getRequestConfig} from 'next-intl/server';
import {hasLocale} from 'next-intl';
import {routing} from './routing';
import {getContent} from '@/content';
export default getRequestConfig(async ({requestLocale}) => {
  const requested = await requestLocale;
  const locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale;
  const data = await getContent(locale);
  return {locale, messages: {nav: data.nav, ui: data.ui}, timeZone: 'Asia/Bishkek'};
});
