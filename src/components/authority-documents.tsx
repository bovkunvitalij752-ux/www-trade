'use client';

import {useEffect, useRef} from 'react';
import Image from 'next/image';
import {ArrowUpRight, ChevronDown} from 'lucide-react';
import type {Content} from '@/content';
import {assetPath} from '@/content/assets';
import {authorityIds, authorityRouting} from '@/content/authority-routing';
import styles from './authority-documents.module.css';

export function AuthorityDocumentList({text}:{text:Content['authorities']}) {
 const root=useRef<HTMLElement>(null);
 const checklist=text.checklist;

 useEffect(()=>{
  let frame=0;
  const openLinkedSection=()=>{
   const id=window.location.hash.slice(1);
   if(!authorityIds.some(authority=>id===`authority-${authority}`)) return;
   const section=root.current?.querySelector<HTMLDetailsElement>(`#${id}`);
   if(!section) return;
   section.open=true;
   cancelAnimationFrame(frame);
   frame=requestAnimationFrame(()=>section.scrollIntoView({block:'start',behavior:'instant'}));
  };
  openLinkedSection();
  window.addEventListener('hashchange',openLinkedSection);
  window.addEventListener('popstate',openLinkedSection);
  return ()=>{
   cancelAnimationFrame(frame);
   window.removeEventListener('hashchange',openLinkedSection);
   window.removeEventListener('popstate',openLinkedSection);
  };
 },[]);

 return <section ref={root} className={styles.registry} aria-labelledby="authority-registry-title">
  <header className={styles.heading}>
   <p className={styles.eyebrow}>{text.registry}</p>
   <h2 id="authority-registry-title">{checklist.title}</h2>
   <div className={styles.scenario}><h3>{checklist.scenarioTitle}</h3><p>{checklist.scenario}</p></div>
   <p className={styles.intro}>{checklist.intro}</p>
   <p className={styles.scope}>{checklist.scope}</p>
  </header>
  <div className={styles.records}>{text.items.map((item,i)=>{
   const id=authorityIds[i];
   const routing=authorityRouting[id];
   const count=routing.main.length+routing.clarify.length+routing.related.length;
   return <details className={styles.record} name="authority-documents" id={`authority-${id}`} key={id}
    onToggle={event=>{
     const section=event.currentTarget;
     const hash=`#${section.id}`;
     if(section.open && window.location.hash!==hash) window.history.replaceState(window.history.state,'',hash);
     else if(!section.open && window.location.hash===hash) window.history.replaceState(window.history.state,'',window.location.pathname+window.location.search);
    }}>
    <summary className={styles.summary}>
     <span className={styles.number}>{String(i+1).padStart(2,'0')}</span>
     <Image className={styles.emblem} src={assetPath(`/images/authorities/${id}.webp`)} alt="" width={76} height={76}/>
     <span className={styles.summaryText}><span className={styles.title}>{item.title}</span><span className={styles.count}>{count>0?`${checklist.count}: ${count}`:checklist.notInScenario}</span></span>
     <ChevronDown className={styles.chevron} size={24} aria-hidden="true"/>
    </summary>
    <div className={styles.panel}>
     <p className={styles.fullName}>{item.name}</p>
     <p className={styles.note}>{checklist.notes[i]}</p>
     {(['main','clarify','related'] as const).map(group=>routing[group].length>0 && <section className={styles.group} key={group} aria-labelledby={`${id}-${group}-title`}>
      <h3 id={`${id}-${group}-title`}>{checklist[group]}</h3>
      <ol className={styles.documents}>{routing[group].map(number=><li key={number} value={number} data-document-number={number}>
       <span className={styles.documentNumber} aria-hidden="true">{String(number).padStart(2,'0')}</span><span>{checklist.documents[number-1]}</span>
      </li>)}</ol>
     </section>)}
     <div className={styles.sources}><span>{checklist.sources}</span><ul>{routing.sources.map(url=><li key={url}><a href={url} target="_blank" rel="noopener noreferrer">{new URL(url).hostname.replace(/^www\./,'')}<ArrowUpRight size={15} aria-hidden="true"/></a></li>)}</ul></div>
    </div>
   </details>;
  })}</div>
  <p className={styles.preparation}>{checklist.preparation}</p>
 </section>;
}
