import {test,expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {locales} from '../src/i18n/routing';
import {paths,routeKeys} from '../src/content/site';
import {readFileSync} from 'node:fs';
const strings=(locale:string)=>JSON.parse(readFileSync(new URL(`../messages/${locale}.json`,import.meta.url),'utf8'));
for(const locale of locales){
 test(`${locale}: all ten routes, metadata, images and clean console`,async({page})=>{
  const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  const data=strings(locale);
  for(const width of [360,1440]){
   await page.setViewportSize({width,height:900});
  for(const key of routeKeys){
   const path=paths[key]==='/'?'':paths[key];
   const response=await page.goto(`/${locale}${path}`);
   expect(response?.status(),`${locale}${path}`).toBe(200);
   await expect(page.locator('html')).toHaveAttribute('lang',locale);
   await expect(page.locator('h1')).toHaveCount(1);
   await expect(page.locator('h1')).toContainText(key==='home'?data.hero.title:data[key].title);
   await expect(page).toHaveTitle(/VVV TRADE/);
   expect(await page.locator('head link[rel="alternate"][hreflang]').count()).toBe(7);
   expect(await page.locator('meta[property="og:description"]').getAttribute('content')).toBeTruthy();
   await page.evaluate(()=>document.fonts.ready);
   const checks=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth>innerWidth+1,images:[...document.images].filter(i=>i.complete&&i.naturalWidth===0).map(i=>i.src)}));
   expect(checks.overflow,`${locale}${path}: horizontal overflow`).toBe(false);expect(checks.images).toEqual([]);
  }
  }
  expect(errors).toEqual([]);
 });
}
test('Default English, language switching preserves route and persists',async({browser})=>{
 const context=await browser.newContext({locale:'ru-RU'});const page=await context.newPage();
 await page.goto('/');await expect(page).toHaveURL(/\/en$/);
 await page.goto('/en/research');await page.locator('.language-palette a[lang="de"]').click();
 await expect(page).toHaveURL(/\/de\/research$/);await expect(page.locator('html')).toHaveAttribute('lang','de');
 expect((await context.cookies()).find(c=>c.name==='WWW_TRADE_LOCALE')?.value).toBe('de');
 await page.goto('/');await expect(page).toHaveURL(/\/de$/);
 await context.close();
});
test('Registration documents publish original scans while filters preserve pending categories',async({page,request})=>{
 const base=(process.env.TEST_BASE_URL??'http://localhost:3100').replace(/\/$/,'');
 await page.goto(`${base}/en/documentation/#company-registration`);await expect(page.locator('tbody tr')).toHaveCount(3);
 await expect(page.locator('tbody tr').first().locator('.document-status')).toHaveText('Published');
 await page.getByRole('button',{name:'Published',exact:true}).click();await expect(page.locator('tbody tr')).toHaveCount(1);
 const registration=page.locator('#company-registration');await expect(registration).toBeVisible();
 for(const value of ['325712-3310-ООО','01802202610239','34677205','18.02.2026'])await expect(registration).toContainText(value);
 await expect(registration.locator('img')).toHaveCount(2);await expect(registration.locator('a[download]')).toHaveCount(2);
 for(const locale of ['ru','ky']){
  const path=`/documents/company-registration-${locale}.jpg`,response=await request.get(base+path);
  expect(response.status()).toBe(200);expect(response.headers()['content-type']).toMatch(/image\/jpeg/);
  expect((await response.body()).equals(readFileSync(new URL('../public'+path,import.meta.url)))).toBe(true);
 }
 const popupPromise=page.waitForEvent('popup');await registration.getByRole('link',{name:'Open document: Russian version',exact:true}).click();
 const popup=await popupPromise;await popup.waitForLoadState('domcontentloaded');await expect(popup).toHaveURL(`${base}/documents/company-registration-ru.jpg`);await popup.close();
 const downloadPromise=page.waitForEvent('download');await registration.locator('a[download]').first().click();
 const download=await downloadPromise;expect(download.suggestedFilename()).toBe('company-registration-ru.jpg');
 await page.getByRole('button',{name:'Under review',exact:true}).click();await expect(page.getByText('No documents with this status.')).toBeVisible();
 await expect(registration).toHaveCount(0);
 await page.getByRole('button',{name:'Not published',exact:true}).click();await expect(page.locator('tbody tr')).toHaveCount(2);
 await expect(page.locator('.document-download')).toHaveCount(0);
});
test('Mobile menu, focus, Escape and localized navigation',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.goto('/en');
 const trigger=page.getByRole('button',{name:'Open menu',exact:true});await trigger.click();await expect(page.getByRole('dialog')).toBeVisible();
 await page.keyboard.press('Escape');await expect(page.getByRole('dialog')).not.toBeVisible();await expect(trigger).toBeFocused();
 await trigger.click();await page.locator('.mobile-dialog').getByRole('link',{name:'Team',exact:false}).click();
 await expect(page).toHaveURL(/\/en\/team$/);await expect(page.getByRole('dialog')).not.toBeVisible();
});
for(const width of [360,390,768,1440]){
 test(`Responsive layout and accessibility at ${width}px`,async({page})=>{
  await page.setViewportSize({width,height:900});await page.emulateMedia({reducedMotion:'reduce'});
  for(const route of ['/en','/ru','/ky','/de/documentation','/fr/contacts']){
   await page.goto(route);await page.evaluate(()=>document.fonts.ready);
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),route).toBe(true);
  }
  await page.goto('/en');const results=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa']).analyze();
  expect(results.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>n.target)}))).toEqual([]);
 });
}
test('SEO files, unknown page, image optimization and main navigation',async({page,request})=>{
 const sitemap=await request.get('/sitemap.xml');expect(sitemap.status()).toBe(200);expect((await sitemap.text()).match(/<url>/g)).toHaveLength(60);
 const robots=await request.get('/robots.txt');expect(robots.status()).toBe(200);expect(await robots.text()).toContain('sitemap.xml');
 // Routes are limited to generateStaticParams for the GitHub Pages export.
 const missing=await page.goto('/ru/does-not-exist');expect(missing?.status()).toBe(404);await expect(page.locator('h1')).toHaveText('404');
 await page.goto('/en');await page.getByRole('link',{name:'Explore the project',exact:true}).click();await expect(page).toHaveURL(/\/en\/about$/);
 const image=await request.get('/_next/image?url=%2Fimages%2Fkyrgyzstan.jpg&w=1080&q=75');expect(image.status()).toBe(200);expect(image.headers()['content-type']).toMatch(/image/);
});

test('Accessibility across all interior page types',async({page})=>{
 for(const route of Object.values(paths).filter(p=>p!=='/')){
  await page.goto('/en'+route);
  const results=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa']).analyze();
  expect(results.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)})),route).toEqual([]);
 }
});

test('All six language choices stay visible across header breakpoints',async({page})=>{
 for(const width of [320,360,390,768,1000,1024,1199,1200,1280,1440]){
  await page.setViewportSize({width,height:900});
  for(const locale of ['ru','de','ky']){
   await page.goto('/'+locale);await page.evaluate(()=>document.fonts.ready);
   const links=page.locator('.language-palette a');await expect(links).toHaveCount(6);
   const header=await page.locator('.site-header').boundingBox();
   for(const link of await links.all()){
    await expect(link).toBeVisible();const bounds=await link.boundingBox();
    expect(bounds&&header&&bounds.x>=0&&bounds.x+bounds.width<=width+1&&bounds.y+bounds.height<=header.y+header.height).toBeTruthy();
   }
   await expect(page.locator('.language-palette a[aria-current="true"]')).toHaveAttribute('lang',locale);
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),`${locale} at ${width}px`).toBe(true);
  }
 }
});

test('Geography map switches between Osh Region and Aravan District',async({page})=>{
 await page.goto('/ru#initiative');
 const detail=page.getByRole('button',{name:'Араванский район крупно',exact:true});
 await detail.scrollIntoViewIfNeeded();await expect(detail).toBeEnabled();
 const outline=page.locator('.aravan-boundary');
 const before=await outline.boundingBox();expect(before).not.toBeNull();
 await detail.click();await expect(detail).toHaveAttribute('aria-pressed','true');
 await expect.poll(async()=>((await outline.boundingBox())?.width??0)/(before?.width??1)).toBeGreaterThan(1.5);
 const overview=page.getByRole('button',{name:'Вся Ошская область',exact:true});
 await overview.click();await expect(overview).toHaveAttribute('aria-pressed','true');
 await expect.poll(async()=>Math.abs(((await outline.boundingBox())?.width??0)-(before?.width??0))).toBeLessThan(2);
 await expect(page.getByRole('link',{name:'NASA GIBS',exact:true})).toBeVisible();
});

test('Snake gallery keeps the selected species and main image consistent',async({page})=>{
 for(const width of [390,1440]){
  await page.setViewportSize({width,height:900});
  await page.goto('/ru#initiative');
  const gallery=page.locator('[data-snake-gallery]');
  await gallery.scrollIntoViewIfNeeded();
  const cards=gallery.getByRole('button');
  await expect(cards).toHaveCount(4);
  await expect(cards.nth(0)).toHaveAttribute('aria-pressed','true');
  await expect(page.locator('#snake-feature')).toHaveAttribute('data-species','gyurza');
  const imageAsset=(url:string)=>new URL(url,'http://localhost:3100').searchParams.get('url');
  for(let i=0;i<4;i++){
   await cards.nth(i).focus();await page.keyboard.press('Enter');
   await expect(cards.nth(i)).toHaveAttribute('aria-pressed','true');
   await expect(gallery.locator('button[aria-pressed="true"]')).toHaveCount(1);
   const main=page.locator('#snake-feature img');
   await expect(main).toBeVisible();
   expect(imageAsset(await main.getAttribute('src')??'')).toEqual(imageAsset(await cards.nth(i).locator('img').getAttribute('src')??''));
  }
  await cards.nth(0).click();
  await expect(page.locator('#snake-feature figcaption')).toContainText('Гюрза');
  await expect(page.locator('#initiative').getByRole('link',{name:'Подробнее',exact:true})).toHaveCount(0);
 }
});

test('Development reel supports thumbnails, arrows, scrubbing and dragging',async({page})=>{
 for(const width of [390,1440]){
  await page.setViewportSize({width,height:1000});await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto(`${(process.env.TEST_BASE_URL??'http://localhost:3100').replace(/\/$/,'')}/ru/?reel-test-width=${width}#development`);
  const reel=page.locator('[data-development-reel]');
  const strip=reel.getByRole('group',{name:'Выберите кадр развития',exact:true});
  const viewer=reel.getByRole('group',{name:'Кадры концепции развития: используйте стрелки или проведите по изображению',exact:true});
  const next=reel.getByRole('button',{name:'Следующий кадр',exact:true});
  const previous=reel.getByRole('button',{name:'Предыдущий кадр',exact:true});
  const range=reel.getByRole('slider',{name:'Перемотать ленту',exact:true});
  await expect(strip.getByRole('button')).toHaveCount(7);
  await expect(reel).toHaveAttribute('data-frame','0');await expect(previous).toBeDisabled();
  for(let i=0;i<7;i++){
   await strip.getByRole('button').nth(i).click();
   await expect(reel).toHaveAttribute('data-frame',String(i));
   await expect(range).toHaveValue(String(i));
   const image=reel.locator('figure[aria-hidden="false"] img');
   await expect(image).toHaveAttribute('alt',strings('ru').development.frames[i].alt);
   await expect(image).toHaveAttribute('src',/-v2\.webp/);
   await expect.poll(()=>image.evaluate((img:HTMLImageElement)=>img.complete&&img.naturalWidth>0)).toBe(true);
  }
  await expect(next).toBeDisabled();
  await range.focus();await page.keyboard.press('Home');await expect(reel).toHaveAttribute('data-frame','0');
  await next.click();await expect(reel).toHaveAttribute('data-frame','1');
  await previous.click();await expect(reel).toHaveAttribute('data-frame','0');
  await viewer.focus();await page.keyboard.press('ArrowRight');await expect(reel).toHaveAttribute('data-frame','1');
  await page.keyboard.press('End');await expect(reel).toHaveAttribute('data-frame','6');
  await page.keyboard.press('Home');await expect(reel).toHaveAttribute('data-frame','0');
  await viewer.scrollIntoViewIfNeeded();const bounds=await viewer.boundingBox();expect(bounds).not.toBeNull();
  if(bounds){
   await page.mouse.move(bounds.x+bounds.width*.75,bounds.y+bounds.height*.65);await page.mouse.down();
   await page.mouse.move(bounds.x+bounds.width*.25,bounds.y+bounds.height*.65,{steps:8});await page.mouse.up();
  }
  await expect(reel).toHaveAttribute('data-frame','1');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
 }
});
