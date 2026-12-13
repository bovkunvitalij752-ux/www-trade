import {test,expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {readFileSync} from 'node:fs';

const base=(process.env.TEST_BASE_URL??'http://localhost:3100').replace(/\/$/,'');
const ids=['municipality','environment','veterinary','customs','health','emergencies','tax','justice'];
const numbers=(values:(string|null)[])=>values.map(Number);

test('Every authority card opens its own working checklist, including after refresh',async({page})=>{
 const errors:string[]=[];page.on('pageerror',error=>errors.push(error.message));
 await page.emulateMedia({reducedMotion:'reduce'});
 for(const id of ids){
  await page.goto(`${base}/ru/`);
  await page.locator(`#permits a[href$="#authority-${id}"]`).click();
  await expect(page).toHaveURL(new RegExp(`/ru/documentation/?#authority-${id}$`));
  await expect(page.locator(`#authority-${id}`)).toHaveAttribute('open','');
  await expect(page.locator('details[name="authority-documents"][open]')).toHaveCount(1);
  if(id==='customs'){
   await expect(page.locator('#authority-customs [data-document-number]')).toHaveCount(0);
   await expect(page.locator('#authority-customs')).toContainText('Ввоз, иностранные экспортные документы и таможенное оформление змей в текущий перечень не входят');
  }else await expect(page.locator(`#authority-${id} [data-document-number]`).first()).toBeVisible();
 }
 await page.reload();
 await expect(page.locator('#authority-justice')).toHaveAttribute('open','');
 await page.goto(`${base}/ru/documentation/#authority-veterinary`);
 await expect(page.locator('#authority-veterinary')).toHaveAttribute('open','');
 expect(numbers(await page.locator('#authority-veterinary [data-document-number]').evaluateAll(items=>items.map(item=>item.getAttribute('data-document-number'))))).toEqual(expect.arrayContaining([7,8,14]));
 await expect(page.locator('#authority-veterinary [data-document-number="7"]')).toContainText('животных местного происхождения');
 const documentCopy=(await page.locator('[data-document-number]').allTextContents()).join(' ');
 expect(documentCopy).not.toMatch(/на ввоз|страны-экспортёра|Таможенная декларация|CITES/);
 expect(errors).toEqual([]);
});

test('All 22 local-origin checklist items and their conditions are available in every language',async({page})=>{
 for(const locale of ['ru','en','de','es','fr','ky']){
  const text=JSON.parse(readFileSync(new URL(`../messages/${locale}.json`,import.meta.url),'utf8')).authorities.checklist;
  await page.goto(`${base}/${locale}/documentation/`);
  await expect(page.locator('details[name="authority-documents"]')).toHaveCount(8);
  const documents=page.locator('[data-document-number]');
  const used=numbers(await documents.evaluateAll(items=>items.map(item=>item.getAttribute('data-document-number'))));
  expect([...new Set(used)].sort((a,b)=>a-b)).toEqual(Array.from({length:22},(_,i)=>i+1));
  for(let number=1;number<=22;number++){
   const item=page.locator(`[data-document-number="${number}"]`).first();
   await expect(item).toHaveAttribute('value',String(number));
   await expect(item).toContainText(text.documents[number-1]);
  }
  await expect(page.locator('#health-clarify-title')).toHaveText(text.clarify);
  for(const id of ids){
   const used=await page.locator(`#authority-${id} [data-document-number]`).evaluateAll(items=>items.map(item=>item.getAttribute('data-document-number')));
   expect(new Set(used).size).toEqual(used.length);
  }
 }
});

test('Checklist keyboard controls, mobile layout, deep links and accessibility',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 for(const width of [390,1440]){
  await page.setViewportSize({width,height:1000});
  await page.goto(`${base}/ru/documentation/#authority-environment`);
  await expect(page.locator('#authority-environment')).toHaveAttribute('open','');
  const summary=page.locator('#authority-health summary');
  await summary.focus();await page.keyboard.press('Enter');
  await expect(page.locator('#authority-health')).toHaveAttribute('open','');
  await expect(page.locator('#authority-environment')).not.toHaveAttribute('open','');
  await expect(page).toHaveURL(/#authority-health$/);
  await page.keyboard.press('Space');
  await expect(page.locator('#authority-health')).not.toHaveAttribute('open','');
  await page.keyboard.press('Enter');
  await expect(page.locator('#authority-health')).toHaveAttribute('open','');
  await page.evaluate(()=>document.fonts.ready);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
  const result=await new AxeBuilder({page}).include('section[aria-labelledby="authority-registry-title"]').withTags(['wcag2a','wcag2aa','wcag21aa']).analyze();
  expect(result.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)}))).toEqual([]);
 }
});
