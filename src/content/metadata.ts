import {assetPath} from './assets';
import type {Metadata} from 'next';
import {getContent} from '@/content';
import {type Locale, locales} from '@/i18n/routing';
import {siteUrl, paths, type PageKey} from './site';
const ogLocales:Record<Locale,string>={en:'en_GB',de:'de_DE',es:'es_ES',fr:'fr_FR',ky:'ky_KG',ru:'ru_RU'};
export async function pageMetadata(locale:Locale,page:PageKey):Promise<Metadata>{
 const d=await getContent(locale);const path=paths[page]==='/'?'':paths[page];
 const title=page==='home'?`${d.hero.title} | VVV TRADE`:`${d.nav[page]} | VVV TRADE`;
 const description=page==='home'?d.hero.description:d[page].intro;
 const url=`${siteUrl}/${locale}${path}`;
 return {metadataBase:new URL(siteUrl),title,description,applicationName:'VVV TRADE',alternates:{canonical:url,languages:{...Object.fromEntries(locales.map(l=>[l,`${siteUrl}/${l}${path}`])),'x-default':`${siteUrl}/en${path}`}},openGraph:{type:'website',siteName:'VVV TRADE',title,description,url,locale:ogLocales[locale],alternateLocale:locales.filter(l=>l!==locale).map(l=>ogLocales[l]),images:[{url:`${siteUrl}/brand/share.jpg`,width:1200,height:1200,alt:'VVV TRADE'}]},twitter:{card:'summary_large_image',title,description,images:[`${siteUrl}/brand/share.jpg`]},robots:{index:true,follow:true},icons:{icon:[{url:assetPath('/brand/favicon-64.png'),sizes:'64x64',type:'image/png'}],apple:[{url:assetPath('/brand/apple-icon-180.png'),sizes:'180x180',type:'image/png'}]}};
}
