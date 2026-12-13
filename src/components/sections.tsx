import {assetPath} from '@/content/assets';
import {ArrowDown, ArrowUpRight, MapPin, Microscope, UsersRound, CircleDot, Mail} from 'lucide-react';
import Image from 'next/image';
import {Link} from '@/i18n/navigation';
import type {Content} from '@/content';
import {company, type PageKey} from '@/content/site';
import {Ornament} from './brand';
import {ActionLink, TextLink, Eyebrow, Photo} from './ui';
import {Reveal} from './reveal';
import {Documents} from './documents';
import {GeographyMap} from './geography-map';
import {SnakeGallery} from './snake-gallery';
import {DevelopmentReel} from './development-reel';
import {ArchitectureGallery} from './architecture-gallery';
import {NaturePanorama} from './nature-panorama';
import {AuthorityPalette,AuthorityDocuments} from './authority-palette';
import styles from './research-gallery.module.css';
const researchImages=['herpetology-v2','pharmacology-v2','toxicology-v4','biodiversity-v2','public-health-v3'];
export function ResearchFields({data:d,full=false}: {data:Content;full?:boolean}) {
 return <div className={styles.collection}>
  <div className={styles.gallery}>
   {d.research.fields.map((field,i)=><article className={styles.card} key={field.title}>
    <div className={styles.frame}>
     <Image src={assetPath(`/images/research/${researchImages[i]}.webp`)} alt={field.imageAlt} fill sizes={i>2?'(max-width: 760px) 100vw, (max-width: 1100px) 50vw, 640px':'(max-width: 760px) 100vw, (max-width: 1100px) 50vw, 420px'} />
     <span className={styles.number} aria-hidden="true">0{i+1}</span>
    </div>
    <div className={styles.copy}><h3>{field.title}</h3><p>{field.text}</p></div>
   </article>)}
  </div>
  {!full&&<div className={styles.bottom}><TextLink href="/research">{d.ui.allResearch}</TextLink></div>}
 </div>;
}
export function Timeline({data:d}: {data:Content}) {
 return <ol className="timeline">{d.status.steps.map((step,i)=><li key={step.title} className={i===0?'is-current':''}><span className="timeline-number">0{i+1}</span><div><p className="small timeline-label">{i===0?d.ui.current:d.ui.planned}</p><h3>{step.title}</h3><p>{step.text}</p></div></li>)}</ol>;
}
export function ContactDetails({data:d}: {data:Content}) {
 const fields = [[d.contacts.legal,company.legalName],[d.contacts.country,d.heritage.country],[d.contacts.region,`${d.heritage.region} · ${d.heritage.place}`],[d.contacts.address,company.address??d.contacts.pending],[d.contacts.email,company.email??d.contacts.pending],[d.contacts.phone,company.phone??d.contacts.pending]];
 return <dl className="contact-details">{fields.map(([label,value])=><div key={label}><dt>{label}</dt><dd className={value===d.contacts.pending?'pending':''}>{value}</dd></div>)}</dl>;
}
export function Home({data:d}: {data:Content}) {
 return <>
  <section className="hero" aria-labelledby="hero-title"><Image className="hero-photo" src={assetPath('/images/kyrgyzstan.jpg')} alt={d.ui.mountainAlt} fill preload sizes="100vw"/><div className="hero-shade"/>
   <div className="shell hero-content"><Eyebrow>{d.hero.eyebrow}</Eyebrow><h1 id="hero-title">{d.hero.title}<em>{d.hero.accent}</em></h1><p className="hero-description">{d.hero.description}</p><ActionLink href="/about" light>{d.ui.explore}</ActionLink></div>
   <div className="shell hero-bottom"><a href="#initiative" className="scroll-link"><span className="scroll-circle"><ArrowDown size={17} aria-hidden="true"/></span>{d.hero.scroll}</a><div className="hero-location"><MapPin size={15} aria-hidden="true"/><span>{d.ui.photoMountain}<small>{d.ui.photoDemo}</small></span></div></div>
  </section>
  <div className="project-ribbon"><div className="shell"><span className="ribbon-label"><CircleDot size={15} aria-hidden="true"/>{d.nav.status}</span><p>{d.status.intro}</p><Link href="/project-status" aria-label={d.ui.viewStatus}><ArrowUpRight size={20} aria-hidden="true"/></Link></div></div>
  <section className="section shell" id="initiative" aria-labelledby="about-title"><Reveal className="about-grid"><div><Eyebrow>{d.about.eyebrow}</Eyebrow><h2 id="about-title">{d.about.title}</h2><Ornament/><p className="lead">{d.about.intro}</p><p className="muted">{d.about.body}</p><SnakeGallery text={d.snakes}/></div><div className="about-visual geography-visual"><GeographyMap text={d.geography} place={d.heritage.place} region={d.heritage.region} country={d.heritage.country} label={d.heritage.label}/></div></Reveal></section>
  <section className="section research-section" id="research" aria-labelledby="research-title"><div className="shell"><Reveal><div className="section-heading"><div><Eyebrow>{d.research.eyebrow}</Eyebrow><h2 id="research-title">{d.research.title}</h2></div><p className="muted">{d.research.intro}</p></div><ResearchFields data={d}/></Reveal></div></section>
  <DevelopmentReel text={d.development} heritageLabel={d.nav.heritage}/>
  <section className="section shell" aria-labelledby="team-title"><Reveal className="contact-preview"><div><Eyebrow>{d.team.eyebrow}</Eyebrow><h2 id="team-title">{d.team.title}</h2></div><div><p className="muted">{d.team.intro}</p><TextLink href="/team">{d.nav.team}</TextLink></div></Reveal></section>
  <AuthorityPalette data={d}/>
  <section className="status-section"><div className="shell status-grid"><div><Eyebrow>{d.status.eyebrow}</Eyebrow><h2>{d.status.title}</h2><p>{d.status.intro}</p><ActionLink href="/project-status" light outline>{d.ui.viewStatus}</ActionLink></div><div><Timeline data={d}/></div></div></section>
  <section className="section shell" aria-labelledby="contact-title"><div className="contact-preview"><div><Eyebrow>{d.contacts.eyebrow}</Eyebrow><h2 id="contact-title">{d.contacts.title}</h2><p className="muted">{d.contacts.intro}</p><TextLink href="/contacts">{d.nav.contacts}</TextLink></div><div className="contact-preview-details"><p className="serif">{company.legalName}</p><p>{d.heritage.country}</p><p>{d.heritage.region} · {d.heritage.place}</p><p className="small muted">{d.contacts.pending}</p></div></div></section>
 </>;
}
export function PageIntro({data:d,page}: {data:Content;page:Exclude<PageKey,'home'>}) {
 const content=d[page];
 return <section className="page-intro"><div className="shell"><div className="breadcrumbs"><Link href="/">{d.nav.home}</Link><span aria-hidden="true">/</span><span>{d.nav[page]}</span></div><Eyebrow>{content.eyebrow}</Eyebrow><h1>{content.title}</h1><p className="lead">{content.intro}</p><Ornament className="intro-ornament"/></div></section>;
}
export function InnerPage({data:d,page}: {data:Content;page:Exclude<PageKey,'home'>}) {
 return <><PageIntro data={d} page={page}/>
 {page==='about'&&<><section className="section shell"><div className="content-split"><div className="prose"><p className="lead">{d.about.body}</p><p>{d.about.extra}</p><h2>{d.about.historyTitle}</h2><p>{d.about.history}</p><ActionLink href="/project-status">{d.ui.viewStatus}</ActionLink></div><Photo data={d} kind="snake"/></div></section><section className="principles-section"><div className="shell principles-grid">{d.about.principles.map((item,i)=><article key={item.title}><span className="principle-number">0{i+1}</span><h2>{item.title}</h2><p>{item.text}</p></article>)}</div></section></>}
 {page==='research'&&<section className="section shell"><div className={`content-split research-intro ${styles.intro}`}><div className="prose"><p className="lead">{d.research.body}</p><div className="editorial-note"><Microscope aria-hidden="true"/><h2>{d.research.noteTitle}</h2><p>{d.research.note}</p></div></div><div className={styles.media}><Photo data={d} kind="lab"/><Photo data={d} kind="vials"/></div></div><ResearchFields data={d} full/></section>}
 {page==='heritage'&&<section className="section shell"><NaturePanorama text={d.heritage}/><ArchitectureGallery text={d.architecture} frames={d.development.frames}/><Photo data={d} kind="mountain" className="heritage-landscape"/><div className="heritage-detail"><div><Eyebrow>{d.heritage.label}</Eyebrow><h2>{d.heritage.place}</h2><p>{d.heritage.region} · {d.heritage.country}</p></div><div className="prose"><p className="lead">{d.heritage.body}</p><p>{d.heritage.extra}</p></div></div></section>}
 {page==='team'&&<section className="section shell"><div className="content-split"><div className="prose"><p className="lead">{d.team.body}</p><p>{d.team.principle}</p><TextLink href="/documentation">{d.ui.viewDocs}</TextLink></div><div className="empty-state"><UsersRound size={42} strokeWidth={1.15} aria-hidden="true"/><h2>{d.team.emptyTitle}</h2><p>{d.team.empty}</p><Ornament/></div></div></section>}
 {page==='documentation'&&<section className="section shell"><p className="documentation-intro muted">{d.documentation.body}</p><AuthorityDocuments data={d}/><h2 className="corporate-materials-title">{d.authorities.general}</h2><Documents data={d}/></section>}
 {page==='status'&&<section className="section shell"><div className="content-split"><div className="prose"><p className="lead">{d.status.body}</p><div className="editorial-note"><CircleDot aria-hidden="true"/><p>{d.status.notice}</p></div><TextLink href="/documentation">{d.ui.viewDocs}</TextLink></div><Timeline data={d}/></div></section>}
 {page==='contacts'&&<section className="section shell"><div className="contact-grid"><div className="prose"><Mail size={36} strokeWidth={1.25} aria-hidden="true"/><p className="lead">{d.contacts.body}</p><p className="small muted">{d.contacts.entityNote}</p><TextLink href="/documentation">{d.ui.viewDocs}</TextLink></div><ContactDetails data={d}/></div></section>}
 {(page==='privacy'||page==='terms')&&<section className="section shell legal-content">{d[page].sections.map((section,i)=><article key={section.title}><span>0{i+1}</span><div><h2>{section.title}</h2><p>{section.text}</p></div></article>)}</section>}
 <div className="shell page-return"><TextLink href="/">{d.ui.back}</TextLink></div></>;
}
