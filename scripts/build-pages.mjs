import {existsSync,renameSync,writeFileSync,rmSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const prefix=(process.env.NEXT_PUBLIC_BASE_PATH??'').replace(/\/$/,'');
if(prefix&&!/^\/[a-zA-Z0-9._-]+$/.test(prefix))throw new Error('Invalid NEXT_PUBLIC_BASE_PATH');
const proxy='src/proxy.ts',disabled='src/proxy.static-disabled';
if(existsSync(disabled))throw new Error('A previous export left src/proxy.static-disabled; restore it before building.');
const buildBackup='.next-server-backup';
if(existsSync(buildBackup))throw new Error('A previous export left .next-server-backup; restore it before building.');
const hadProxy=existsSync(proxy);
const hadServerBuild=existsSync('.next');
try{
 if(hadProxy)renameSync(proxy,disabled);
 if(hadServerBuild)renameSync('.next',buildBackup);
 const result=spawnSync(process.execPath,[require.resolve('next/dist/bin/next'),'build','--webpack'],{stdio:'inherit',env:{...process.env,STATIC_EXPORT:'true',NEXT_PUBLIC_BASE_PATH:prefix}});
 if(result.error)throw result.error;
 if(result.status!==0)throw new Error(`Static build exited with ${result.status}`);
}finally{
 if(hadProxy&&existsSync(disabled))renameSync(disabled,proxy);
 if(hadServerBuild&&existsSync(buildBackup)){rmSync('.next',{recursive:true,force:true});renameSync(buildBackup,'.next');}
}
const locales=['en','de','es','fr','ky','ru'];
writeFileSync('out/.nojekyll','');
writeFileSync('out/index.html',`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>VVV TRADE</title><meta name="robots" content="noindex"><noscript><meta http-equiv="refresh" content="0;url=${prefix}/en/"></noscript></head><body><p>VVV TRADE</p><nav>${locales.map(locale=>`<a href="${prefix}/${locale}/">${locale.toUpperCase()}</a>`).join(' · ')}</nav><script>const locales=${JSON.stringify(locales)};const saved=document.cookie.split('; ').find(row=>row.startsWith('WWW_TRADE_LOCALE='))?.split('=')[1];const locale=locales.includes(saved)?saved:'en';location.replace(${JSON.stringify(prefix)}+'/'+locale+'/'+location.search+location.hash);</script></body></html>`);
console.log('Static website exported to out/');
