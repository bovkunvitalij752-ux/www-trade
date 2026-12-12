import {Link} from '@/i18n/navigation';
import {company, paths, type PageKey} from '@/content/site';
import {media} from '@/content/media';
import type {Content} from '@/content';
import {Logo, Ornament} from './brand';
const links:PageKey[]=['about','research','heritage','team','documentation','status','contacts'];
export function Footer({data:d}: {data:Content}) {
 return <footer className="site-footer"><div className="shell"><div className="footer-top"><div><Logo light subtitle={d.ui.countryTag}/><p className="footer-statement">{d.ui.footerText}</p><Ornament/></div><nav aria-label={d.ui.navigation}>{links.map(key=><Link href={paths[key]} key={key}>{d.nav[key]}</Link>)}</nav><div className="footer-company"><p>{company.legalName}</p><p>{d.heritage.country}</p><span className="footer-status"><span/>{d.ui.prototype}</span></div></div>
 <details className="image-credits"><summary>{d.ui.imageCredits}</summary><p>{d.ui.imageChanges}</p><ul>{media.map(item=><li key={item.id}><span>{item.author} · <cite>{item.name}</cite></span><a href={item.source} rel="noreferrer">{d.ui.source}</a><a href={item.licenseUrl} rel="noreferrer">{d.ui.license}: {item.license}</a></li>)}</ul></details>
 <div className="footer-bottom"><p>© {new Date().getUTCFullYear()} WWW TRADE. {d.ui.rights}</p><div><Link href="/privacy-policy">{d.nav.privacy}</Link><Link href="/terms-of-use">{d.nav.terms}</Link></div></div></div></footer>;
}
