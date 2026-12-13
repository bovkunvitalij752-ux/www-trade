'use client';
import {useState} from 'react';
import {FileText, ArrowUpRight, Search} from 'lucide-react';
import {documents, type DocumentStatus} from '@/content/site';
import type {Content} from '@/content';
import {assetPath} from '@/content/assets';
import {RegistrationDocuments} from './registration-documents';
export function Documents({data:d}: {data:Content}) {
 const [filter,setFilter] = useState<DocumentStatus|'all'>('all');
 const filtered = documents.filter(item=>filter==='all'||item.status===filter);
 return <div className="documents"><div className="document-filters" role="group" aria-label={d.ui.filter}>{(['all','published','review','unpublished'] as const).map(status=><button key={status} onClick={()=>setFilter(status)} aria-pressed={status===filter}>{d.ui[status]}</button>)}</div>
 <div aria-live="polite" aria-atomic="true">{filtered.length ? <table><caption className="sr-only">{d.documentation.intro}</caption><thead><tr><th scope="col">{d.documentation.columns.name}</th><th scope="col">{d.documentation.columns.status}</th></tr></thead><tbody>{filtered.map(item=><tr key={item.id}><th scope="row"><FileText size={21} aria-hidden="true"/><span>{d.documentation.items[item.id]}{item.status==='published'&&item.fileUrl&&<a href={item.id==='corporate'?'#company-registration':assetPath(item.fileUrl)} className="document-download">{item.id==='corporate'?d.documentation.registration.viewDocuments:d.ui.download}<ArrowUpRight size={14} aria-hidden="true"/></a>}</span></th><td><span className={`document-status ${item.status}`}><span/>{d.ui[item.status]}</span></td></tr>)}</tbody></table>:<div className="empty-filter"><Search aria-hidden="true"/><p>{d.ui.empty}</p></div>}</div>{filtered.some(item=>item.id==='corporate')&&<RegistrationDocuments data={d}/>}<p className="muted small">{d.documentation.explanation}</p></div>;
}
