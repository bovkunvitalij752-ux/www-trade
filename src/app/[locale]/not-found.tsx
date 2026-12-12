import {getTranslations} from 'next-intl/server';
import {ActionLink} from '@/components/ui';
export default async function NotFound(){const t=await getTranslations('ui');return <section className="section shell not-found"><p className="eyebrow">404</p><h1>{t('notFound')}</h1><p>{t('notFoundText')}</p><ActionLink href="/">{t('back')}</ActionLink></section>;}
