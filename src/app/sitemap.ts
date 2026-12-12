export const dynamic='force-static';
import type {MetadataRoute} from 'next';
import {locales} from '@/i18n/routing';
import {routeKeys,paths,siteUrl} from '@/content/site';
export default function sitemap():MetadataRoute.Sitemap{return routeKeys.flatMap(key=>{const path=paths[key]==='/'?'':paths[key];const languages={...Object.fromEntries(locales.map(l=>[l,`${siteUrl}/${l}${path}`])),'x-default':`${siteUrl}/en${path}`};return locales.map(locale=>({url:`${siteUrl}/${locale}${path}`,changeFrequency:'monthly' as const,priority:key==='home'?1:0.7,alternates:{languages}}));});}
