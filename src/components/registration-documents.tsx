import Image from 'next/image';
import {ArrowUpRight,Download,CheckCircle2} from 'lucide-react';
import type {Content} from '@/content';
import {assetPath} from '@/content/assets';
import {registration} from '@/content/registration';
import styles from './registration-documents.module.css';

export function RegistrationDocuments({data:d}:{data:Content}){
 const text=d.documentation.registration;
 const fields=[[text.number,registration.number],[text.date,registration.date],[text.taxId,registration.taxId],[text.okpo,registration.okpo],[text.authority,text.issuer],[text.address,registration.address]];
 return <section id="company-registration" className={styles.registration} aria-labelledby="registration-title">
  <header className={styles.heading}><div><h3 id="registration-title">{d.documentation.items.corporate}</h3><p>{registration.legalName}</p></div><span className={styles.published}><CheckCircle2 size={18} aria-hidden="true"/>{d.ui.published}</span></header>
  <dl className={styles.details}>{fields.map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
  <p className={styles.source}>{text.source}</p>
  <div className={styles.scans}>{registration.files.map(file=><article className={styles.scan} key={file.language}>
   <h4>{text.languages[file.language]}</h4>
   <a className={styles.preview} href={assetPath(file.src)} target="_blank" rel="noopener noreferrer" aria-label={`${text.open}: ${text.languages[file.language]}`}><Image src={assetPath(file.src)} alt={`${text.documentTitle} — ${text.languages[file.language]}, ${registration.date}`} width={file.width} height={file.height} sizes="(max-width:760px) 100vw, 500px"/></a>
   <p>{text.documentTitle}</p>
   <div className={styles.actions}><a href={assetPath(file.src)} target="_blank" rel="noopener noreferrer">{text.open}<ArrowUpRight size={16} aria-hidden="true"/></a><a href={assetPath(file.src)} download>{text.download}<Download size={16} aria-hidden="true"/></a></div>
  </article>)}</div>
  <a className={styles.registry} href={registration.registryUrl} target="_blank" rel="noopener noreferrer">{text.registry}<ArrowUpRight size={16} aria-hidden="true"/></a>
 </section>;
}
