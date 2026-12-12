export const company = {brand: 'WWW TRADE', legalName: 'ОсОО «ВВВ ТРЕЙД»', email: null, phone: null, address: null} as const;
export const routeKeys = ['home','about','research','heritage','team','documentation','status','contacts','privacy','terms'] as const;
export type PageKey = (typeof routeKeys)[number];
export const paths: Record<PageKey, string> = {home:'/', about:'/about', research:'/research', heritage:'/regional-heritage', team:'/team', documentation:'/documentation', status:'/project-status', contacts:'/contacts', privacy:'/privacy-policy', terms:'/terms-of-use'};
export const pages = routeKeys.filter(key => key !== 'home');
export const siteUrl = (process.env.SITE_URL ?? 'http://localhost:3100').replace(/\/$/, '');
export type DocumentStatus = 'published' | 'review' | 'unpublished';
export type DocumentRecord = {id: 'corporate' | 'research' | 'permits'; status: DocumentStatus; fileUrl: string | null; verifiedAt: string | null};
export const documents: DocumentRecord[] = [
  {id:'corporate',status:'unpublished',fileUrl:null,verifiedAt:null},
  {id:'research',status:'unpublished',fileUrl:null,verifiedAt:null},
  {id:'permits',status:'unpublished',fileUrl:null,verifiedAt:null}
];
// Populate only after the identities, roles and publication consent are verified.
export const team: {name:string; role:string; biography:string; image:string | null}[] = [];
