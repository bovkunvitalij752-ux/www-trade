import {ArrowUpRight} from 'lucide-react';
import Image from 'next/image';
import {assetPath} from '@/content/assets';
import {authorityIds,authorityRouting} from '@/content/authority-routing';
import {Link} from '@/i18n/navigation';
import type {Content} from '@/content';
import {Ornament} from './brand';
import {Eyebrow} from './ui';
import {AuthorityDocumentList} from './authority-documents';
import styles from './authority-palette.module.css';

export function AuthorityPalette({data:d}:{data:Content}) {
 const text=d.authorities;
 return <section className={styles.section} id="permits" aria-labelledby="permits-title"><div className="shell">
  <header className={styles.heading}><div><Eyebrow>{text.eyebrow}</Eyebrow><h2 id="permits-title">{text.title}</h2></div><p>{text.intro}</p></header>
  <div className={styles.palette}>
   {text.items.map((item,i)=><Link className={styles.card} key={authorityIds[i]} href={`/documentation#authority-${authorityIds[i]}`} aria-label={`${item.name} — ${text.open}`}>
    <div className={styles.cardTop}><span>{String(i+1).padStart(2,'0')}</span><Image className={styles.emblem} src={assetPath(`/images/authorities/${authorityIds[i]}.webp`)} alt="" width={96} height={96} sizes="96px" data-authority-emblem={authorityIds[i]}/></div>
    <h3>{item.title}</h3><p>{item.name}</p>
    <span className={styles.cardAction}>{authorityRouting[authorityIds[i]].main.length?text.open:text.outOfScope}<ArrowUpRight size={19} aria-hidden="true"/></span>
   </Link>)}
  </div>
  <div className={styles.bottom}><Ornament/><Link href="/documentation">{text.all}<ArrowUpRight size={19} aria-hidden="true"/></Link></div>
 </div></section>;
}

export function AuthorityDocuments({data:d}:{data:Content}) {
 return <AuthorityDocumentList text={d.authorities}/>;
}
