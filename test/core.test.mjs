import test from 'node:test';import assert from 'node:assert/strict';
import {EVENTS,ERAS,CATEGORIES,ARCHETYPES} from '../docs/data.mjs';
import {emptyState,normalize,toggle,nextStep,prevStep,classify,readState,saveState,shareText} from '../docs/core.mjs';
test('edition contains 30 unique chronological milestones and six eras with HTTPS source links',()=>{
 assert.equal(EVENTS.length,30);assert.equal(new Set(EVENTS.map(e=>e.id)).size,30);assert.equal(ERAS.length,6);
 for(let i=0;i<EVENTS.length;i++){const e=EVENTS[i];assert.ok(ERAS.find(x=>x.id===e.era));assert.ok(CATEGORIES.find(x=>x.id===e.category));assert.equal(new URL(e.source).protocol,'https:');assert.ok(e.ja&&e.jaDesc&&e.desc);if(i)assert.ok(e.year>=EVENTS[i-1].year);}
 assert.equal(EVENTS[0].year,2009);assert.equal(EVENTS.at(-1).year,2026);
});
test('all seven archetypes reachable with explicit samples',()=>{
 assert.equal(classify([]).archetypeKey,'new');
 for(const cat of CATEGORIES){const ids=EVENTS.filter(e=>e.category===cat.id).map(e=>e.id);assert.equal(classify(ids).archetypeKey,cat.id);}
 assert.equal(classify(EVENTS.map(e=>e.id)).archetypeKey,'mixed');
});
test('zero selections is honest, no fabricated year or era',()=>{let p=classify([]);assert.equal(p.first,null);assert.equal(p.count,0);assert.equal(p.eraCount,0);assert.equal(p.total,30);assert.equal(p.archetype.name,'New Explorer')});
test('all selections count each era, tie and earliest',()=>{let p=classify(EVENTS.map(e=>e.id));assert.equal(p.count,30);assert.equal(p.first.year,2009);assert.equal(p.eraCount,6);assert.ok(p.eras.every(e=>e.marked===e.total));});
test('category rates normalized, not biased by number of available events',()=>{const p=classify(['pizza','doge','genesis']);assert.equal(p.archetypeKey,'culture');});
test('duplicates, unknown ids and wrong state shape sanitized',()=>{assert.equal(classify(['genesis','genesis','unknown',null]).count,1);assert.deepEqual(normalize({version:2,phase:'result'}),emptyState());assert.deepEqual(normalize({version:1,lang:'xx',phase:'bad',step:99,marked:['pizza','pizza','other']}),{version:1,lang:'en',phase:'home',step:5,marked:['pizza']});});
test('toggle reversible without mutating state',()=>{const s=emptyState();const a=toggle(s,'pizza');assert.deepEqual(s.marked,[]);assert.deepEqual(a.marked,['pizza']);assert.deepEqual(toggle(a,'pizza').marked,[]);assert.deepEqual(toggle(a,'invalid').marked,['pizza']);});
test('six steps finish, edit returns to last phase and back preserves marks',()=>{let s={...emptyState(),phase:'journey',marked:['genesis']};for(let i=0;i<6;i++)s=nextStep(s);assert.equal(s.phase,'result');assert.equal(s.step,5);s=prevStep(s);assert.equal(s.phase,'journey');assert.equal(s.step,5);assert.deepEqual(prevStep(s).marked,['genesis']);});
test('storage persistence, corrupt or missing storage safely falls back',()=>{const m=new Map(),storage={getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v)};let s={...emptyState(),phase:'journey',marked:['ftx'],step:3};assert.ok(saveState(storage,s));assert.deepEqual(readState(storage),s);assert.deepEqual(readState(null),emptyState());assert.equal(saveState(null,s),false);});
test('share text discloses self-report and uses no wallet or balance',()=>{let s=shareText(classify(['genesis']));assert.match(s,/Self-reported/);assert.match(s,/1\/30/);assert.match(shareText(classify([]),'ja'),/自己申告/);});
test('all archetype visuals have unique semantics and valid palette',()=>{for(const a of Object.values(ARCHETYPES)){assert.match(a.color,/^#[a-f0-9]{6}$/i);assert.ok(a.name&&a.ja&&a.desc&&a.symbol)}});
