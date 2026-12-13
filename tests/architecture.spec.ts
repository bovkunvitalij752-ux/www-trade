import {test,expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {createHash} from 'node:crypto';

const base=(process.env.TEST_BASE_URL??'http://localhost:3100').replace(/\/$/,'');
test('Seven distinct 3D buildings, carousel wrapping, projections and sketch rendering',async({page})=>{
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto(`${base}/ru/regional-heritage/#architecture`);
 const gallery=page.locator('#architecture');await expect(gallery).toHaveAttribute('data-status','ready');
 await expect(gallery).toHaveAttribute('data-rotating','false');
 const choices=gallery.getByRole('group',{name:'Выберите архитектурный объект',exact:true}).getByRole('button');
 await expect(choices).toHaveCount(7);
 const hashes=new Set<string>();
 for(let i=0;i<7;i++){
  await choices.nth(i).click();await expect(gallery).toHaveAttribute('data-model',String(i));
  await gallery.locator('canvas').scrollIntoViewIfNeeded();
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  hashes.add(createHash('sha256').update(await gallery.locator('canvas').screenshot()).digest('hex'));
 }
 expect(hashes.size).toBe(7);
 await gallery.getByRole('button',{name:'Следующий объект',exact:true}).click();await expect(gallery).toHaveAttribute('data-model','0');
 await gallery.getByRole('button',{name:'Предыдущий объект',exact:true}).click();await expect(gallery).toHaveAttribute('data-model','6');
 for(const [label,value] of [['Фасад','front'],['Вид сверху','top'],['Общий вид','perspective']]){
  await gallery.getByRole('button',{name:label,exact:true}).click();await expect(gallery).toHaveAttribute('data-projection',value);
 }
 await gallery.getByRole('button',{name:'Эскиз',exact:true}).click();await expect(gallery).toHaveAttribute('data-style','sketch');
 await gallery.getByRole('button',{name:'Материалы',exact:true}).click();await expect(gallery).toHaveAttribute('data-style','materials');
 expect(errors).toEqual([]);
});

test('Automatic rotation, dragging, keyboard control, zoom and reset affect the live camera',async({page})=>{
 await page.goto(`${base}/ru/regional-heritage/#architecture`);
 const gallery=page.locator('#architecture'),host=gallery.locator('[data-angle]');
 await expect(gallery).toHaveAttribute('data-status','ready');await expect(gallery).toHaveAttribute('data-rotating','true');
 const angle=await host.getAttribute('data-angle');await expect.poll(()=>host.getAttribute('data-angle')).not.toBe(angle);
 await gallery.getByRole('button',{name:'Пауза',exact:true}).click();await expect(gallery).toHaveAttribute('data-rotating','false');
 await host.scrollIntoViewIfNeeded();const bounds=await host.boundingBox();expect(bounds).not.toBeNull();
 const before=Number(await host.getAttribute('data-angle'));
 if(bounds){await page.mouse.move(bounds.x+bounds.width*.5,bounds.y+bounds.height*.5);await page.mouse.down();await page.mouse.move(bounds.x+bounds.width*.7,bounds.y+bounds.height*.5,{steps:8});await page.mouse.up();}
 await expect.poll(async()=>Math.abs(Number(await host.getAttribute('data-angle'))-before)).toBeGreaterThan(1);
 await host.focus();const keyBefore=Number(await host.getAttribute('data-angle'));await page.keyboard.press('ArrowLeft');
 await expect.poll(async()=>Math.abs(Number(await host.getAttribute('data-angle'))-keyBefore)).toBeGreaterThan(.2);
 await gallery.getByRole('button',{name:'Приблизить модель',exact:true}).click();await expect.poll(async()=>Number(await host.getAttribute('data-zoom'))).toBeGreaterThan(1);
 await gallery.getByRole('button',{name:'Вернуть общий вид',exact:true}).click();await expect.poll(async()=>Number(await host.getAttribute('data-zoom'))).toBe(1);
});

test('Six languages fit mobile screens and expose accessible controls',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});await page.setViewportSize({width:390,height:950});
 for(const locale of ['ru','en','de','es','fr','ky']){
  await page.goto(`${base}/${locale}/regional-heritage/#architecture`);
  await expect(page.locator('#architecture')).toHaveAttribute('data-status','ready');
  await page.evaluate(()=>document.fonts.ready);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
  await expect(page.locator('#architecture canvas')).toHaveCount(1);
 }
 const a11y=await new AxeBuilder({page}).include('#architecture').withTags(['wcag2a','wcag2aa','wcag21aa']).analyze();
 expect(a11y.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)}))).toEqual([]);
});

test('Browsers without WebGL retain the seven matching architectural illustrations',async({page})=>{
 await page.addInitScript(()=>{
  const original=HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext=function(this:HTMLCanvasElement,type:string,...args:unknown[]){
   if(type==='webgl2'||type==='webgl'||type==='experimental-webgl')return null;
   return Reflect.apply(original,this,[type,...args]);
  } as typeof original;
 });
 await page.goto(`${base}/ru/regional-heritage/#architecture`);
 const gallery=page.locator('#architecture');await expect(gallery).toHaveAttribute('data-status','fallback');
 await expect(gallery.getByRole('status')).toContainText('3D недоступно');
 await gallery.getByRole('button',{name:'Следующий объект',exact:true}).click();
 await expect(gallery).toHaveAttribute('data-model','1');
 const poster=gallery.locator('img[alt]:not([alt=""])');await expect(poster).toBeVisible();
 await expect.poll(()=>poster.evaluate((image:HTMLImageElement)=>image.complete&&image.naturalWidth>0)).toBe(true);
 await expect(gallery.getByRole('button',{name:'Фасад',exact:true})).toBeDisabled();
});

test('A horizontal finger gesture rotates the model on a phone',async({browser})=>{
 const context=await browser.newContext({viewport:{width:390,height:950},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
 const page=await context.newPage();await page.goto(`${base}/ru/regional-heritage/#architecture`);
 const gallery=page.locator('#architecture');await expect(gallery).toHaveAttribute('data-status','ready');
 const host=gallery.locator('[data-angle]');await host.scrollIntoViewIfNeeded();
 const bounds=await host.boundingBox();expect(bounds).not.toBeNull();
 if(bounds){
  const before=Number(await host.getAttribute('data-angle')),client=await context.newCDPSession(page);
  const x=bounds.x+bounds.width*.4,y=bounds.y+bounds.height*.45;
  await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
  for(let step=1;step<=8;step++)await client.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+step*12,y}]});
  await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await expect.poll(async()=>Math.abs(Number(await host.getAttribute('data-angle'))-before)).toBeGreaterThan(1);
 }
 await context.close();
});
