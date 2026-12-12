import type {NextConfig} from 'next';
import createNextIntlPlugin from 'next-intl/plugin';
const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');
const staticExport=process.env.STATIC_EXPORT==='true';
const config: NextConfig = {
  poweredByHeader: false,
  basePath:process.env.NEXT_PUBLIC_BASE_PATH??'',
  ...(staticExport?{output:'export',trailingSlash:true}:{}),
  images: {formats: ['image/avif', 'image/webp'],unoptimized:staticExport},
  ...(!staticExport?{async headers() {
    return [{source: '/(.*)', headers: [
      {key: 'X-Content-Type-Options', value: 'nosniff'},
      {key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin'},
      {key: 'X-Frame-Options', value: 'DENY'},
      {key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()'}
    ]}];
  }}:{})
};
export default withNextIntl(config);
