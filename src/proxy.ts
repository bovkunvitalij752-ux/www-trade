import createMiddleware from 'next-intl/middleware';
import {NextRequest, NextResponse} from 'next/server';
import {routing} from './i18n/routing';
const intl = createMiddleware(routing);
export default function proxy(request: NextRequest) {
  const segment = request.nextUrl.pathname.split('/')[1];
  if (!routing.locales.some(locale => locale === segment)) {
    const cookie = request.cookies.get('WWW_TRADE_LOCALE')?.value;
    const locale = routing.locales.find(locale => locale === cookie) ?? 'en';
    const url = request.nextUrl.clone();
    url.pathname = `/${locale}${url.pathname === '/' ? '' : url.pathname}`;
    return NextResponse.redirect(url);
  }
  return intl(request);
}
export const config = {matcher: ['/((?!api|_next|_vercel|.*\\..*).*)']};
