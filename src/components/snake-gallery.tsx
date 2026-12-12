'use client';
import {assetPath} from '@/content/assets';

import {useState} from 'react';
import Image from 'next/image';
import type {Content} from '@/content';
import styles from './snake-gallery.module.css';

const species = [
 {id:'gyurza',image:'gyurza-v1',scientific:'Macrovipera lebetinus'},
 {id:'dice-snake',image:'dice-snake-v1',scientific:'Natrix tessellata'},
 {id:'steppe-ratsnake',image:'steppe-ratsnake-v1',scientific:'Elaphe dione'},
 {id:'steppe-viper',image:'steppe-viper-v1',scientific:'Vipera renardi'},
];

export function SnakeGallery({text}:{text:Content['snakes']}) {
 const [selected,setSelected]=useState(0);
 const current=species[selected];
 const copy=text.species[selected];
 return <section className={styles.gallery} aria-label={text.title} data-snake-gallery>
  <div className={styles.heading}><h3>{text.title}</h3><span aria-hidden="true">01 — 04</span></div>
  <figure className={styles.feature} id="snake-feature" data-species={current.id}>
   <Image key={current.id} src={assetPath(`/images/snakes/${current.image}.webp`)} alt={copy.alt} fill sizes="(max-width:760px) calc(100vw - 40px), (max-width:1400px) 45vw, 620px" />
   <div className={styles.shade}/>
   <span className={styles.sceneLabel}>{text.scene}</span>
   <figcaption aria-live="polite" aria-atomic="true"><strong>{copy.name}</strong><i lang="la">{current.scientific}</i></figcaption>
  </figure>
  <div className={styles.species} role="group" aria-label={text.choose}>
   {species.map((item,i)=><button key={item.id} type="button" className={`${styles.card} ${i===0?styles.featured:''}`} onClick={()=>setSelected(i)} aria-pressed={selected===i} aria-controls="snake-feature" aria-label={`${text.species[i].name} — ${item.scientific}`}>
    <span className={styles.thumbnail}><Image src={assetPath(`/images/snakes/${item.image}.webp`)} alt="" fill sizes="(max-width:480px) 45vw, (max-width:760px) 24vw, 160px" />{i===0&&<span className={styles.focusMark} aria-hidden="true">◆</span>}</span>
    <span className={styles.cardName}>{text.species[i].name}</span>
    <span className={styles.cardCaption} lang="la">{item.scientific}</span>
   </button>)}
  </div>
 </section>;
}
