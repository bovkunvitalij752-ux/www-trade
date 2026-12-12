'use client';
import {assetPath} from '@/content/assets';
import {useEffect, useRef, useState} from 'react';
import Image from 'next/image';
import {useLocale, useTranslations} from 'next-intl';
import {Menu, X, ArrowUpRight} from 'lucide-react';
import {Link, usePathname} from '@/i18n/navigation';
import {languages} from '@/i18n/routing';
import {paths, type PageKey} from '@/content/site';
import {Logo} from './brand';
const main: PageKey[] = ['about','research','heritage','documentation'];
const mobile: PageKey[] = ['home','about','research','heritage','team','documentation','status','contacts'];
function MenuCorner({className}: {className: string}) {
 return <svg className={`nav-corner ${className}`} viewBox="0 0 40 40" fill="none" aria-hidden="true"><path d="M3 35V15C3 7 7 3 15 3h20M8 27V16c0-5 3-8 8-8s8 3 8 8c0 4-3 7-6 7s-6-2-6-5c0-2 2-4 4-4s3 2 2 3M8 27c7 0 10 3 10 9M27 8c0 7 3 10 9 10" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round"/></svg>;
}
export function Header() {
 const t = useTranslations('nav'); const u = useTranslations('ui'); const locale = useLocale(); const path = usePathname();
 const dialog = useRef<HTMLDialogElement>(null); const menuButton = useRef<HTMLButtonElement>(null);
 const [open, setOpen] = useState(false);
 useEffect(()=>{if(!open)return; const prev=document.body.style.overflow;document.body.style.overflow='hidden';return ()=>{document.body.style.overflow=prev;};},[open]);
 function closeMenu(){dialog.current?.close();setOpen(false);menuButton.current?.focus();}
 return <header className="site-header">
  <div className="technology-note" data-technology-note><span aria-hidden="true">✦</span><p>{u('technologyNote')}</p></div>
  <div className="header-inner">
   <Logo subtitle={u('countryTag')}/>
   <div className="header-navigation">
   <nav className="desktop-nav" aria-label={u('navigation')}>{main.map(key=><Link key={key} href={paths[key]} aria-current={path===paths[key]?'page':undefined}><MenuCorner className="nav-corner-start"/><span className="nav-label">{t(key)}</span><MenuCorner className="nav-corner-end"/></Link>)}</nav>
   <div className="header-controls">
   <nav className="language-palette" aria-label={u('language')}>
    {languages.map(item=><Link key={item.code} href={path} locale={item.code} hrefLang={item.code} lang={item.code} aria-label={item.name} title={item.name} aria-current={locale===item.code?'true':undefined}>
     <Image className="language-flag" src={assetPath(`/flags/${item.code}.svg`)} width={24} height={18} alt="" aria-hidden="true" unoptimized/>
     <span>{item.code.toUpperCase()}</span>
    </Link>)}
   </nav>
   <Link href="/contacts" className="header-contact">{t('contacts')}<ArrowUpRight size={16} aria-hidden="true"/></Link>
   <button className="menu-button" ref={menuButton} aria-label={u('menu')} aria-expanded={open} aria-controls="mobile-navigation" onClick={()=>{dialog.current?.showModal();setOpen(true);}}><Menu size={23} aria-hidden="true"/></button>
   </div>
   </div>
  </div>
  <dialog id="mobile-navigation" ref={dialog} className="mobile-dialog" aria-labelledby="mobile-menu-title" onCancel={()=>setOpen(false)} onClose={()=>setOpen(false)} onClick={e=>{if(e.target===e.currentTarget)closeMenu();}}>
   <div className="mobile-dialog-content"><div className="mobile-top"><span id="mobile-menu-title">{u('navigation')}</span><button aria-label={u('close')} onClick={closeMenu}><X aria-hidden="true"/></button></div>
    <nav aria-label={u('navigation')}>{mobile.map((key,index)=><Link key={key} href={paths[key]} onClick={closeMenu} aria-current={path===paths[key]?'page':undefined}><span className="menu-index">{String(index+1).padStart(2,'0')}</span>{t(key)}<ArrowUpRight size={18} aria-hidden="true"/></Link>)}</nav>
   </div>
  </dialog>
 </header>;
}
