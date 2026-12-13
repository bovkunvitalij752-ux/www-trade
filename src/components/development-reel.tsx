'use client';
import {assetPath} from '@/content/assets';

import {useId,useRef,useState,type KeyboardEvent,type PointerEvent} from 'react';
import Image from 'next/image';
import {ArrowLeft,ArrowRight,ArrowUpRight} from 'lucide-react';
import {Link} from '@/i18n/navigation';
import type {Content} from '@/content';
import styles from './development-reel.module.css';

const frames=["01-container","02-modular-laboratory","03-research-chalet","04-research-village","05-laboratory-building","06-laboratory-campus","07-research-institute"];

export function DevelopmentReel({text,heritageLabel}:{text:Content['development'];heritageLabel:string}) {
 const [selected,setSelected]=useState(0);
 const id=useId();
 const thumbs=useRef<HTMLDivElement>(null);
 const origin=useRef<{x:number;y:number}|null>(null);
 const frame=text.frames[selected];
 const choose=(index:number)=>{
  const next=Math.max(0,Math.min(frames.length-1,index));
  setSelected(next);
  const strip=thumbs.current;
  const button=strip?.querySelectorAll<HTMLButtonElement>('button')[next];
  if(strip&&button){
   const left=button.offsetLeft;
   strip.scrollTo({left:Math.max(0,left-(strip.clientWidth-button.clientWidth)/2),behavior:'instant'});
  }
 };
 const keyboard=(event:KeyboardEvent<HTMLDivElement>)=>{
  if(event.target!==event.currentTarget)return;
  const target=event.key==='ArrowRight'?selected+1:event.key==='ArrowLeft'?selected-1:event.key==='Home'?0:event.key==='End'?frames.length-1:null;
  if(target!==null){event.preventDefault();choose(target);}
 };
 const start=(event:PointerEvent<HTMLDivElement>)=>{
  if(!event.isPrimary||event.button!==0||(event.target as HTMLElement).closest('button'))return;
  origin.current={x:event.clientX,y:event.clientY};
  event.currentTarget.setPointerCapture(event.pointerId);
 };
 const finish=(event:PointerEvent<HTMLDivElement>)=>{
  const point=origin.current;origin.current=null;
  if(!point)return;
  const dx=event.clientX-point.x,dy=event.clientY-point.y;
  if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.3)choose(selected+(dx<0?1:-1));
 };
 return <section className={styles.section} id="development" aria-labelledby={`${id}-title`} data-development-reel data-frame={selected}>
  <div className="shell">
   <header className={styles.header}>
    <div><p className={styles.eyebrow}>{text.eyebrow}</p><h2 id={`${id}-title`}>{text.title}</h2></div>
    <div className={styles.intro}><p>{text.intro}</p><span>{text.location}</span></div>
   </header>
   <div className={styles.viewer} role="group" aria-label={text.viewer} aria-roledescription={text.reel} tabIndex={0} onKeyDown={keyboard} onPointerDown={start} onPointerUp={finish} onPointerCancel={()=>{origin.current=null;}}>
    <div className={styles.screen}>
     <div className={styles.frames} style={{transform:`translateX(-${selected*100}%)`}}>
      {frames.map((name,i)=><figure key={name} className={styles.frame} aria-hidden={selected!==i}>
       <Image src={assetPath(`/images/development-cutaway/${name}-v1.webp`)} alt={text.frames[i].alt} fill sizes="(max-width:760px) calc(100vw - 40px), (max-width:1400px) calc(100vw - 80px), 1280px" loading={Math.abs(selected-i)<=1?'eager':'lazy'} draggable={false}/>
      </figure>)}
     </div>
    </div>
    <span className={styles.badge}>{text.concept}</span>
    <span className={styles.frameNumber} aria-hidden="true">{String(selected+1).padStart(2,'0')}<span> / {String(frames.length).padStart(2,'0')}</span></span>
    <button type="button" className={`${styles.arrow} ${styles.previous}`} aria-label={text.previous} disabled={selected===0} onClick={()=>choose(selected-1)}><ArrowLeft size={23} aria-hidden="true"/></button>
    <button type="button" className={`${styles.arrow} ${styles.next}`} aria-label={text.next} disabled={selected===frames.length-1} onClick={()=>choose(selected+1)}><ArrowRight size={23} aria-hidden="true"/></button>
   </div>
   <div className={styles.caption} aria-live="polite" aria-atomic="true">
    <span className={styles.captionNumber} aria-hidden="true">0{selected+1}</span>
    <div><h3>{frame.title}</h3><p>{frame.text}</p></div>
    <span className={styles.hint}>{text.hint}<ArrowRight size={19} aria-hidden="true"/></span>
   </div>
   <div className={styles.scrubber}><label htmlFor={`${id}-range`}>{text.scrub}</label><input id={`${id}-range`} type="range" min="0" max={frames.length-1} step="1" value={selected} aria-valuetext={`${selected+1} / ${frames.length} — ${frame.title}`} onChange={event=>choose(Number(event.target.value))}/></div>
   <div className={styles.film}>
    <div className={styles.thumbnails} ref={thumbs} role="group" aria-label={text.choose}>
     {frames.map((name,i)=><button key={name} type="button" className={styles.thumbnail} aria-pressed={selected===i} aria-label={`${i+1}. ${text.frames[i].title}`} onClick={()=>choose(i)}>
      <span className={styles.thumbnailImage}><Image src={assetPath(`/images/development-cutaway/${name}-v1.webp`)} alt="" fill sizes="180px" draggable={false}/><span aria-hidden="true">0{i+1}</span></span>
      <span className={styles.thumbnailTitle}>{text.frames[i].title}</span>
     </button>)}
    </div>
   </div>
   <div className={styles.footer}><span>{text.footer}</span><Link href="/regional-heritage">{heritageLabel}<ArrowUpRight size={18} aria-hidden="true"/></Link></div>
  </div>
 </section>;
}
