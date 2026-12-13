import {assetPath} from '@/content/assets';
import Image from 'next/image';
import {ArrowUpRight} from 'lucide-react';
import {Link} from '@/i18n/navigation';
import type {ReactNode} from 'react';
import type {Content} from '@/content';
export function ActionLink({href,children,light=false,outline=false}: {href:string;children:ReactNode;light?:boolean;outline?:boolean}) {
 return <Link href={href} className={`action-link ${light?'action-light':''} ${outline?'action-outline':''}`}><span>{children}</span><ArrowUpRight size={18} aria-hidden="true"/></Link>;
}
export function TextLink({href,children}: {href:string;children:ReactNode}) {return <Link href={href} className="text-link">{children}<ArrowUpRight size={17} aria-hidden="true"/></Link>;}
export function Eyebrow({children}: {children:ReactNode}) {return <p className="eyebrow"><span aria-hidden="true"/>{children}</p>;}
export function Photo({kind,data,className='',priority=false}: {kind:'mountain'|'lab'|'snake'|'vials';data:Content;className?:string;priority?:boolean}) {
 const image = {mountain:{src:'/images/kyrgyzstan.jpg',alt:data.ui.mountainAlt,caption:data.ui.photoMountain},lab:{src:'/images/laboratory.jpg',alt:data.ui.labAlt,caption:data.ui.photoLab},snake:{src:'/images/herpetology.jpg',alt:data.ui.snakeAlt,caption:data.ui.photoSnake},vials:{src:'/images/research/venom-packaging-v2.webp',alt:data.ui.vialsAlt,caption:data.ui.photoVials}}[kind];
 return <figure className={`photo ${className}`} data-photo-kind={kind}><div className="photo-image"><Image src={assetPath(image.src)} alt={image.alt} fill sizes="(max-width: 760px) 100vw, 55vw" preload={priority}/><span className="photo-badge">{kind==='vials'?data.ui.photoResearch:data.ui.photoDemo}</span></div><figcaption>{image.caption}</figcaption></figure>;
}
