import 'server-only';
import type en from '../../messages/en.json';
import type {Locale} from '@/i18n/routing';
export type Content = typeof en;
const loaders = {
 en: () => import('../../messages/en.json'), de: () => import('../../messages/de.json'),
 es: () => import('../../messages/es.json'), fr: () => import('../../messages/fr.json'),
 ky: () => import('../../messages/ky.json'), ru: () => import('../../messages/ru.json')
};
// CMS boundary: replace loaders with a validated CMS adapter, keeping this contract.
export async function getContent(locale: Locale): Promise<Content> { return (await loaders[locale]()).default; }
