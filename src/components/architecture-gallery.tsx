'use client';

import {useEffect,useId,useRef,useState,type KeyboardEvent} from 'react';
import Image from 'next/image';
import {ArrowLeft,ArrowRight,Pause,Play,RotateCcw,Plus,Minus,Move3D,Layers} from 'lucide-react';
import {assetPath} from '@/content/assets';
import type {Content} from '@/content';
import type {ArchitectureScene,Projection} from './architecture/scene';
import styles from './architecture-gallery.module.css';

const models=['01-container','02-modular-laboratory','03-research-chalet','04-research-village','05-laboratory-building','06-laboratory-campus','07-research-institute'];

export function ArchitectureGallery({text,frames}:{text:Content['architecture'];frames:Content['development']['frames']}){
 const id=useId(),host=useRef<HTMLDivElement>(null),api=useRef<ArchitectureScene|null>(null),strip=useRef<HTMLDivElement>(null);
 const [selected,setSelected]=useState(0),[projection,setProjection]=useState<Projection>('perspective'),[sketch,setSketch]=useState(false),[auto,setAuto]=useState(true),[status,setStatus]=useState<'loading'|'ready'|'fallback'>('loading');
 const [cutaway,setCutaway]=useState(false);
 const settings=useRef({selected:0,projection:'perspective' as Projection,sketch:false,auto:true,cutaway:false});

 useEffect(()=>{
  const element=host.current;if(!element)return;
  let cancelled=false,started=false,controller:ArchitectureScene|null=null;
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  const stopRotation=()=>{settings.current.auto=false;setAuto(false);controller?.rotate(false);};
  const interact=()=>{stopRotation();settings.current.projection='perspective';setProjection('perspective');};
  const failure=()=>{controller?.dispose();controller=null;api.current=null;if(!cancelled){setStatus('fallback');setAuto(false);settings.current.auto=false;}};
  const observer=new IntersectionObserver(entries=>{
   if(started||!entries.some(entry=>entry.isIntersecting))return;
   started=true;observer.disconnect();
   import('./architecture/scene').then(({createArchitectureScene})=>{
    if(cancelled)return;
    try{
     controller=createArchitectureScene(element,interact,failure);api.current=controller;
     if(reduced.matches){settings.current.auto=false;setAuto(false);}
     const current=settings.current;if(current.selected!==0)controller.select(current.selected);controller.setCutaway(current.cutaway);controller.view(current.projection);controller.setSketch(current.sketch);controller.rotate(current.auto);
     setStatus('ready');
    }catch{failure();}
   }).catch(failure);
  },{rootMargin:'250px'});
  observer.observe(element);
  const preferenceChanged=()=>{if(reduced.matches)stopRotation();};reduced.addEventListener('change',preferenceChanged);
  return ()=>{cancelled=true;observer.disconnect();reduced.removeEventListener('change',preferenceChanged);controller?.dispose();api.current=null;};
 },[]);

 function choose(index:number){
  const next=(index+models.length)%models.length;
  setSelected(next);settings.current.selected=next;api.current?.select(next);
  const container=strip.current,button=container?.querySelectorAll<HTMLButtonElement>('button')[next];
  if(container&&button)container.scrollTo({left:Math.max(0,button.offsetLeft-(container.clientWidth-button.clientWidth)/2),behavior:'instant'});
 }
 function changeView(view:Projection){
  setProjection(view);settings.current.projection=view;setAuto(false);settings.current.auto=false;api.current?.rotate(false);api.current?.view(view);
 }
 function toggleAuto(){const value=!auto;setAuto(value);settings.current.auto=value;api.current?.rotate(value);}
 function toggleSketch(value:boolean){setSketch(value);settings.current.sketch=value;api.current?.setSketch(value);}
 function toggleCutaway(value:boolean){setCutaway(value);settings.current.cutaway=value;api.current?.setCutaway(value);changeView('perspective');}
 function keyboard(event:KeyboardEvent<HTMLDivElement>){
  if(event.target!==event.currentTarget||status!=='ready')return;
  const steps:Record<string,[number,number]>={ArrowLeft:[-.15,0],ArrowRight:[.15,0],ArrowUp:[0,-.12],ArrowDown:[0,.12]};
  if(steps[event.key]){event.preventDefault();setAuto(false);settings.current.auto=false;api.current?.rotate(false);setProjection('perspective');settings.current.projection='perspective';api.current?.nudge(...steps[event.key]);}
  else if(event.key==='+'||event.key==='='){event.preventDefault();api.current?.zoom(1.15);}
  else if(event.key==='-'){event.preventDefault();api.current?.zoom(1/1.15);}
  else if(event.key==='Home'){event.preventDefault();changeView('perspective');}
 }
 return <section className={styles.gallery} id="architecture" aria-labelledby={`${id}-title`} data-architecture-gallery data-model={selected} data-projection={projection} data-style={sketch?'sketch':'materials'} data-cutaway={cutaway} data-rotating={auto&&status==='ready'} data-status={status}>
  <header className={styles.heading}><div><p className={styles.eyebrow}>{text.eyebrow}</p><h2 id={`${id}-title`}>{text.title}</h2></div><p>{text.intro}</p></header>
  <div className={styles.studio}>
   <div className={styles.topbar}><span className={styles.concept}><Move3D size={18} aria-hidden="true"/>{text.concept}</span><span className={styles.counter}>{String(selected+1).padStart(2,'0')}<span> / 07</span></span></div>
   <div className={styles.viewport}>
    <div className={styles.backdrop} aria-hidden="true" data-mountain-backdrop><Image src={assetPath('/images/kyrgyzstan.jpg')} alt="" fill sizes="(max-width:760px) 100vw, 1280px"/><div className={styles.haze}/></div>
    {status!=='ready'&&<div className={styles.fallback}><Image src={assetPath(`/images/architecture-models/${models[selected]}-${cutaway?'cutaway-v3':'exterior-v2'}.webp`)} alt={`${frames[selected].title}. ${cutaway?text.interiorHint:text.descriptions[selected]}`} fill sizes="(max-width:760px) 100vw, 1280px"/><span role="status">{status==='loading'?text.loading:text.fallback}</span></div>}
    <div ref={host} className={styles.canvas} role="group" tabIndex={status==='ready'?0:-1} aria-label={`${frames[selected].title}. ${text.viewer} ${cutaway?text.inspectHint:''}`} onKeyDown={keyboard}/>
    <button className={`${styles.arrow} ${styles.previous}`} type="button" aria-label={text.previous} onClick={()=>choose(selected-1)}><ArrowLeft size={24} aria-hidden="true"/></button>
    <button className={`${styles.arrow} ${styles.next}`} type="button" aria-label={text.next} onClick={()=>choose(selected+1)}><ArrowRight size={24} aria-hidden="true"/></button>
    <div className={styles.viewLabel} aria-hidden="true"><span>VVV TRADE</span><b>{cutaway?`${text.cutaway} · `:''}{text[projection]}</b></div>
    <div className={styles.zoom}><button type="button" disabled={status!=='ready'} aria-label={text.zoomIn} onClick={()=>api.current?.zoom(1.15)}><Plus size={19} aria-hidden="true"/></button><button type="button" disabled={status!=='ready'} aria-label={text.zoomOut} onClick={()=>api.current?.zoom(1/1.15)}><Minus size={19} aria-hidden="true"/></button><button type="button" disabled={status!=='ready'} aria-label={text.reset} onClick={()=>changeView('perspective')}><RotateCcw size={17} aria-hidden="true"/></button></div>
   </div>
   <div className={styles.toolbar}>
    <div className={styles.projections} role="group" aria-label={text.projections}>{(['perspective','front','top'] as const).map(view=><button key={view} type="button" disabled={status!=='ready'} aria-pressed={projection===view} onClick={()=>changeView(view)}>{text[view]}</button>)}</div>
    <div className={styles.structure} role="group" aria-label={text.structure}><button type="button" disabled={status==='loading'} aria-pressed={!cutaway} onClick={()=>toggleCutaway(false)}>{text.exterior}</button><button type="button" disabled={status==='loading'} aria-pressed={cutaway} onClick={()=>toggleCutaway(true)}><Layers size={15} aria-hidden="true"/>{text.cutaway}</button></div>
    <div className={styles.modes} role="group" aria-label={text.display}><button type="button" disabled={status!=='ready'} aria-pressed={!sketch} onClick={()=>toggleSketch(false)}>{text.materials}</button><button type="button" disabled={status!=='ready'} aria-pressed={sketch} onClick={()=>toggleSketch(true)}>{text.sketch}</button></div>
    <button type="button" className={styles.rotate} disabled={status!=='ready'} aria-pressed={auto} onClick={toggleAuto}>{auto?<Pause size={16} aria-hidden="true"/>:<Play size={16} aria-hidden="true"/>}{auto?text.pause:text.rotate}</button>
   </div>
  </div>
  <div className={styles.caption}><span className={styles.index} aria-hidden="true">{String(selected+1).padStart(2,'0')}</span><div aria-live="polite" aria-atomic="true"><h3>{frames[selected].title}</h3><p>{text.descriptions[selected]}</p>{cutaway&&<p className={styles.cutawayCaption}>{text.interiorHint}</p>}</div><p className={styles.hint}>{cutaway?text.inspectHint:text.hint}</p></div>
  <div ref={strip} className={styles.thumbnails} role="group" aria-label={text.choose}>
   {models.map((name,i)=><button className={styles.thumbnail} type="button" key={name} aria-pressed={selected===i} onClick={()=>choose(i)} aria-label={`${i+1}. ${frames[i].title}`}><span className={styles.thumbnailImage}><Image src={assetPath(`/images/architecture-models/${name}-${cutaway?'cutaway-v3':'exterior-v2'}.webp`)} alt="" fill sizes="180px"/><span>{String(i+1).padStart(2,'0')}</span></span><span className={styles.thumbnailTitle}>{frames[i].title}</span></button>)}
  </div>
  <p className={styles.note}>{text.note}</p>
 </section>;
}
