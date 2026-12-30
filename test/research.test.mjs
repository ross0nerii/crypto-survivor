import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import crypto from 'node:crypto';
import {ARCHIVE,ERAS,ERA_NOTES,CATEGORIES} from '../docs/archive-data.mjs';
import {ASSETS,parseSeries,interval,metrics,simulate,eventBounds,searchArchive,csv,at,monthStarts,days,isDate} from '../docs/research-core.mjs';
const dataset=k=>parseSeries(fs.readFileSync(new URL('../docs/market/'+k+'.csv',import.meta.url),'utf8'));
const row=(date,value)=>({date,value});
test('archive contains 65 unique events with actual HTTPS source, context and valid era/category',()=>{assert.equal(ARCHIVE.length,65);assert.equal(new Set(ARCHIVE.map(e=>e.id)).size,65);for(const e of ARCHIVE){assert.ok(ERAS.some(x=>x.id===e.era));assert.ok(CATEGORIES.some(x=>x.id===e.category));assert.ok(e.why.length>25&&e.network&&e.desc&&e.ja);assert.equal(new URL(e.source).protocol,'https:');assert.ok(isDate(eventBounds(e.date).start));}for(const e of ERAS)assert.ok(ERA_NOTES[e.id].lesson);assert.equal(ARCHIVE[0].year,2009);assert.equal(ARCHIVE.at(-1).year,2026);});
test('date precision: month/year never masquerade as exact dates; leap year',()=>{assert.deepEqual(eventBounds('2024.02'),{start:'2024-02-01',end:'2024-02-29',exact:false});assert.deepEqual(eventBounds('2014'),{start:'2014-01-01',end:'2014-12-31',exact:false});assert.deepEqual(eventBounds('2022.09.15'),{start:'2022-09-15',end:'2022-09-15',exact:true});assert.equal(isDate('2024-02-30'),false);});
test('search combines archive dimensions and saved events without mutation',()=>{assert.equal(searchArchive(ARCHIVE,{query:'halving',network:'Bitcoin'}).length,4);assert.deepEqual(searchArchive(ARCHIVE,{savedOnly:true,saved:['merge']}).map(e=>e.id),['merge']);assert.ok(searchArchive(ARCHIVE,{query:'Ethereum',era:'winter',category:'protocol'}).length>3);assert.equal(searchArchive(ARCHIVE,{query:'no_such_milestone'}).length,0);});
test('real bundled data matches provenance checksums, point counts, missing dates and coverage',()=>{
 const expected={btc:[5110,'2013-01-01','2026-12-28',0,'381656c6ed1566a0f29e3c3b770fb11b513365c004e9ea9741d5b4d12a39289b'],eth:[2457,'2020-01-15','2026-12-28',83,'5b78b0f1e4b1640aa70c2bae698189c536dcecd41f7b352bfc9d6a400eb02d8a']};
 for(const [key,exp] of Object.entries(expected)){const data=dataset(key),m=metrics(data);assert.deepEqual([data.length,m.first.date,m.last.date,m.missing],exp.slice(0,4));assert.equal(crypto.createHash('sha256').update(fs.readFileSync(new URL('../docs/market/'+key+'.csv',import.meta.url))).digest('hex'),exp[4]);assert.ok(ASSETS[key].source);}
 assert.equal(at(dataset('btc'),'2013-01-01').value,13.28);assert.equal(at(dataset('eth'),'2020-01-15').value,166.279887);assert.equal(at(dataset('eth'),'2019-01-01'),null);
});
test('parser rejects invalid, nonpositive, unordered or duplicate dates',()=>{for(const t of ['price,date\n1,2024-01-01','date,usd\n2024-02-30,1','date,usd\n2024-01-01,0','date,usd\n2024-01-02,1\n2024-01-01,2','date,usd\n2024-01-01,1\n2024-01-01,2'])assert.throws(()=>parseSeries(t));});
test('metrics use peak before trough, not global high/low; no CAGR on short ranges',()=>{
 const rows=[row('2024-01-01',100),row('2024-01-02',150),row('2024-01-04',75),row('2024-01-05',120),row('2024-01-06',200)];
 const m=metrics(rows);assert.equal(m.ret,1);assert.equal(m.maxDD,-.5);assert.equal(m.ddPeak.date,'2024-01-02');assert.equal(m.ddTrough.date,'2024-01-04');assert.equal(m.missing,1);assert.equal(m.cagr,null);assert.equal(metrics([]),null);assert.equal(at(rows,'2024-01-03'),null);
});
test('interval is inclusive and invalid boundaries fail explicitly',()=>{const r=dataset('btc');assert.equal(interval(r,'2024-01-01','2024-01-31').length,31);assert.equal(interval(r,'2009-01-01','2009-12-31').length,0);assert.throws(()=>interval(r,'2024-02-01','2024-01-01'));});
test('monthly allocation dates and equal cash budget, fees and outcome calculated correctly',()=>{
 const r=[row('2024-01-15',100),row('2024-02-01',200),row('2024-03-01',50),row('2024-03-05',100)];
 assert.deepEqual(monthStarts('2024-01-15','2024-03-05'),['2024-01-15','2024-02-01','2024-03-01']);
 const s=simulate(r,'2024-01-15','2024-03-05',300,1);
 assert.equal(s.lumpValue,297);assert.equal(s.dcaValue,346.5);assert.equal(s.fees,3);assert.equal(s.cash,0);assert.equal(s.spent,300);assert.equal(s.ledger.length,3);
});
test('DCA leaves slices unspent if missing price; endpoints must have data within 7 days',()=>{
 const r=[row('2024-01-01',100),row('2024-03-01',200),row('2024-03-10',200)];
 const s=simulate(r,'2024-01-01','2024-03-10',300,0);assert.equal(s.cash,100);assert.equal(s.spent,200);assert.equal(s.dcaValue,400);assert.equal(s.ledger[1].date,'');assert.throws(()=>simulate(r,'2024-01-15','2024-03-10',300,0));assert.throws(()=>simulate(r,'2024-01-01','2024-03-10',0,0));assert.throws(()=>simulate(r,'2024-01-01','2024-03-10',300,11));
});
test('real scenario reconciles independent lump sum and budget ledger',()=>{const r=dataset('eth'),seen=interval(r,'2021-11-01','2026-12-28'),s=simulate(r,'2021-11-01','2026-12-28',1000,.1);assert.ok(Math.abs(s.lumpValue-(999/seen[0].value*seen.at(-1).value))<1e-8);assert.ok(Math.abs(s.spent+s.cash-1000)<1e-8);assert.ok(s.ledger.every(x=>x.date===''||(days(x.requested,x.date)>=0&&days(x.requested,x.date)<=7)));assert.ok(s.dcaValue>0);});
test('CSV quoting preserves commas and double quotes',()=>{assert.equal(csv([['a,b','quote"','x']],['a','b','c']),'a,b,c\n"a,b","quote""",x\n');});
