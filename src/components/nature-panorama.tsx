import Image from 'next/image';
import {MapPin} from 'lucide-react';
import {assetPath} from '@/content/assets';
import type {Content} from '@/content';
import {Ornament} from './brand';
import styles from './nature-panorama.module.css';

export function NaturePanorama({text}:{text:Content['heritage']}){
 return <section id="nature" className={styles.panorama} aria-labelledby="nature-title">
  <header className={styles.heading}><h2 id="nature-title">{text.natureTitle}</h2><Ornament/></header>
  <figure>
   <div className={styles.image}><Image src={assetPath('/images/ala-archa-mountains.webp')} alt={text.natureAlt} fill sizes="(max-width:760px) 100vw, 1280px"/></div>
   <figcaption><MapPin size={15} aria-hidden="true"/>{text.natureLocation}</figcaption>
  </figure>
 </section>;
}
