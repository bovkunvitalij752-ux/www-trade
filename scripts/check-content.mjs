import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const locales=['en','de','es','fr','ky','ru'];
const read=locale=>JSON.parse(readFileSync(new URL(`../messages/${locale}.json`,import.meta.url),'utf8'));
function leaves(value,prefix='') {
 return Object.entries(value).flatMap(([key,item])=>{
  const path=prefix?`${prefix}.${key}`:key;
  return item && typeof item==='object'?leaves(item,path):[[path,item]];
 });
}
const base=leaves(read('en'));let total=0;
for(const locale of locales){
 const data=read(locale);const entries=leaves(data);
 assert.deepEqual(entries.map(([key])=>key).sort(),base.map(([key])=>key).sort(),`${locale}: keys differ`);
 for(const [key,value] of entries){assert.equal(typeof value,'string',`${locale}:${key}`);assert.ok(value.trim(),`${locale}:${key} is empty`);}
 assert.equal(data.research.fields.length,5);assert.equal(data.status.steps.length,3);assert.equal(data.privacy.sections.length,5);assert.equal(data.terms.sections.length,5);assert.equal(data.development.frames.length,7);assert.equal(data.authorities.items.length,8);
 assert.equal(data.authorities.checklist.documents.length,22);assert.equal(data.authorities.checklist.notes.length,8);
 assert.equal(data.architecture.descriptions.length,7);
 total+=entries.length;
 console.log(`${locale}: ${entries.length} nonempty localized entries`);
}
console.log(`PASS — ${locales.length} complete locale files, ${total} localized entries.`);
