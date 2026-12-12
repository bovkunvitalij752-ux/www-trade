import {assetPath} from '@/content/assets';
import Image from 'next/image';
import {Link} from '@/i18n/navigation';
export function Logo({light = false, subtitle}: {light?: boolean; subtitle: string}) {
 return <Link href="/" className={`brand ${light ? 'brand-light' : ''}`} aria-label="WWW TRADE"><Image className="brand-emblem" src={assetPath('/brand/emblem.webp')} width={512} height={512} alt="" aria-hidden="true" unoptimized/><span className="brand-lockup"><span className="brand-name"><span className="brand-initials">WWW</span> <strong>TRADE</strong></span><small>{subtitle}</small></span></Link>;
}
export function Ornament({className = ''}: {className?: string}) {
 return <svg className={`ornament ${className}`} viewBox="0 0 280 52" fill="none" aria-hidden="true"><path d="m140 10 16 16-16 16-16-16 16-16Zm0 9 7 7-7 7-7-7 7-7ZM124 26H92c-18 0-18-20-6-20 13 0 13 18 0 18m6 2c-18 0-18 20-6 20 13 0 13-18 0-18M156 26h32c18 0 18-20 6-20-13 0-13 18 0 18m-6 2c18 0 18 20 6 20-13 0-13-18 0-18M70 26H0m210 0h70" stroke="currentColor" strokeWidth="1.1"/></svg>;
}
