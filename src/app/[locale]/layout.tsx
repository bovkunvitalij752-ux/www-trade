export const dynamicParams=false;
import type {ReactNode} from 'react';
import {hasLocale, NextIntlClientProvider} from 'next-intl';
import {setRequestLocale} from 'next-intl/server';
import {notFound} from 'next/navigation';
import {routing} from '@/i18n/routing';
import {getContent} from '@/content';
import {Header} from '@/components/header';
import {Footer} from '@/components/footer';
import '@fontsource-variable/manrope';
import '@fontsource-variable/noto-sans';
import '@fontsource/cormorant-garamond/400.css';
import '@fontsource/cormorant-garamond/500.css';
import '@fontsource/cormorant-garamond/600.css';
import '@fontsource/cormorant-garamond/400-italic.css';
import '../globals.css';
export function generateStaticParams(){return routing.locales.map(locale=>({locale}));}
export default async function LocaleLayout({children,params}: {children:ReactNode;params:Promise<{locale:string}>}) {
 const {locale}=await params;if(!hasLocale(routing.locales,locale))notFound();setRequestLocale(locale);
 const d=await getContent(locale);
 return <html lang={locale}><body><NextIntlClientProvider locale={locale} messages={{nav:d.nav,ui:d.ui}}><a className="skip-link" href="#main-content">{d.ui.skip}</a><Header/><main id="main-content" tabIndex={-1}>{children}</main><Footer data={d}/></NextIntlClientProvider></body></html>;
}
