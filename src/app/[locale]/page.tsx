import {hasLocale} from 'next-intl';
import {setRequestLocale} from 'next-intl/server';
import {notFound} from 'next/navigation';
import {routing} from '@/i18n/routing';
import {getContent} from '@/content';
import {pageMetadata} from '@/content/metadata';
import {Home} from '@/components/sections';
type Props={params:Promise<{locale:string}>};
export async function generateMetadata({params}:Props){const {locale}=await params;if(!hasLocale(routing.locales,locale))notFound();return pageMetadata(locale,'home');}
export default async function Page({params}:Props){const {locale}=await params;if(!hasLocale(routing.locales,locale))notFound();setRequestLocale(locale);return <Home data={await getContent(locale)}/>;}
