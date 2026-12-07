import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const modules=JSON.parse(await readFile(new URL('../data/curriculum.json',import.meta.url)));
const lessons=modules.flatMap(m=>m.lessons);
const link=(url)=>{const u=new URL(url);assert.ok(['https:','http:'].includes(u.protocol));assert.ok(!u.username&&!u.password);};
test('complete curriculum with unique IDs, progressive structure and useful assessments',()=>{
 assert.equal(modules.length,24);assert.equal(lessons.length,144);assert.equal(new Set(modules.map(m=>m.id)).size,24);assert.equal(new Set(lessons.map(l=>l.id)).size,144);
 for(const stage of [1,2,3])assert.equal(modules.filter(m=>m.stage===stage).length,8);
 for(const [index,m] of modules.entries()){
  assert.equal(m.lessons.length,6);assert.ok(m.outcomes.length>=3);assert.ok(m.estimatedHours>=100);assert.ok(m.assessment.brief.length>80);assert.ok(m.assessment.wordCount>=1000);assert.ok(m.readings.length>0);
  for(const pre of m.prerequisites){assert.ok(modules.some(x=>x.id===pre),'Unknown prerequisite '+pre);assert.ok(modules.findIndex(x=>x.id===pre)<index,'Prerequisite must precede '+m.id);}
  for(const r of m.readings){link(r.url);assert.ok(r.title&&r.author&&r.note);}
 }
});
test('all units have a real-format video reference, reading and substantive practice',()=>{
 for(const l of lessons){assert.match(l.video.id,/^[A-Za-z0-9_-]{11}$/);assert.equal(new URL(l.video.url).searchParams.get('v'),l.video.id);link(l.video.url);link(l.video.sourceUrl);link(l.reading.url);assert.ok(l.video.channel&&l.video.title);assert.ok(l.activity.length>80);assert.ok(l.question.length>12);assert.ok(l.concepts.length>=2);assert.ok(l.seminar.length>=2);assert.notEqual(l.video.embedAllowed,false);}
 assert.ok(new Set(lessons.map(l=>l.video.id)).size>=130);
 assert.ok(new Set(lessons.map(l=>l.video.channel)).size>=20);
});
test('public content uses the requested level label and does not contain a live secret',async()=>{
 const files=['../app/academy.tsx','../data/curriculum.json','../README.md','../lib/auth.mjs'];
 for(const f of files){const s=await readFile(new URL(f,import.meta.url),'utf8');assert.doesNotMatch(s,/\bBA[ -]level\b|\bbachelor(?:’s|'s)?\b/i);if(process.env.SITE_PASSWORD)assert.ok(!s.includes(process.env.SITE_PASSWORD));}
});
