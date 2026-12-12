export const dynamicParams=false;
import {hasLocale} from 'next-intl';
import {setRequestLocale} from 'next-intl/server';
import {notFound} from 'next/navigation';
import {routing} from '@/i18n/routing';
import {pages,paths} from '@/content/site';
import {getContent} from '@/content';
import {pageMetadata} from '@/content/metadata';
import {InnerPage} from '@/components/sections';
type Props={params:Promise<{locale:string;slug:string}>};
export function generateStaticParams(){return pages.map(key=>({slug:paths[key].slice(1)}));}
export async function generateMetadata({params}:Props){const {locale,slug}=await params;const page=pages.find(key=>paths[key]===`/${slug}`);if(!hasLocale(routing.locales,locale)||!page)notFound();return pageMetadata(locale,page);}
export default async function Page({params}:Props){const {locale,slug}=await params;const page=pages.find(key=>paths[key]===`/${slug}`);if(!hasLocale(routing.locales,locale)||!page)notFound();setRequestLocale(locale);return <InnerPage data={await getContent(locale)} page={page}/>;}
