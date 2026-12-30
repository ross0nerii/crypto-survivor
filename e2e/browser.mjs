import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';import fs from 'node:fs/promises';
import {EVENTS,ERAS,CATEGORIES} from '../docs/data.mjs';import {classify} from '../docs/core.mjs';
const root=process.env.TEST_URL||'http://127.0.0.1:8080/',base=new URL('passport.html',root.endsWith('/')?root:root+'/').href,origin=new URL(base).origin;
const engines=process.env.ENGINE?[process.env.ENGINE]:['chromium','webkit'];
const types={chromium,webkit};
const viewports=[{width:1440,height:1000},{width:390,height:844},{width:320,height:740}];
async function guard(page){const failures=[],external=[];page.on('pageerror',e=>failures.push(e.message));await page.route('**/*',route=>{const url=route.request().url();if(!url.startsWith(origin+'/')&&!url.startsWith('blob:')&&!url.startsWith('data:')){external.push(url);return route.abort();}return route.continue();});return{failures,external};}
async function overflow(page,tag){assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),tag+' has horizontal overflow');}
async function png(page,expected){const dl=page.waitForEvent('download',{timeout:15000});await page.locator('#download').click();const download=await dl;assert.equal(download.suggestedFilename(),expected);const b=await fs.readFile(await download.path());assert.equal(b.subarray(0,8).toString('hex'),'89504e470d0a1a0a');assert.equal(b.readUInt32BE(16),1200);assert.equal(b.readUInt32BE(20),900);assert.ok(b.length>10000);}
for(const name of engines){
 const browser=await types[name].launch({headless:true,...(name==="chromium"&&process.env.SYSTEM_CHROMIUM?{executablePath:process.env.SYSTEM_CHROMIUM}:{})});try{
  for(const viewport of viewports){
   const page=await browser.newPage({viewport,acceptDownloads:true});const g=await guard(page);
   await page.goto(base);await page.locator('.hero-stamp').last().waitFor();await overflow(page,name+' home');
   await page.locator('#homeArchive').click();assert.equal(await page.locator('.archive-chapter').count(),6);assert.equal(await page.locator('.archive-event a').count(),30);await page.locator('.archive-chapter summary').first().click();await page.locator('.archive-event').first().waitFor();await page.locator('#closeArchive').click();assert.equal(await page.locator('#archive').isVisible(),false);
   await page.locator('#start').click();assert.equal(await page.locator('#back').isEnabled(),false);let marks=[];
   for(let i=0;i<ERAS.length;i++){
    const era=ERAS[i];await overflow(page,name+' era '+i);
    const first=EVENTS.find(e=>e.era===era.id);marks.push(first.id);
    let mark=page.locator('.event-card').first().locator('.mark');await mark.click();assert.equal(await mark.getAttribute('aria-pressed'),'true');
    if(i===0){await mark.click();assert.equal(await mark.getAttribute('aria-pressed'),'false');await mark.click();await page.reload();await mark.waitFor();assert.equal(await mark.getAttribute('aria-pressed'),'true');}
    if(i===1){await page.locator('#lang').click();assert.equal(await page.locator('html').getAttribute('lang'),'ja');assert.equal(await mark.getAttribute('aria-pressed'),'true');await overflow(page,name+' Japanese');await page.locator('#lang').click();}
    await page.locator('#next').click();
   }
   await page.locator('#result').waitFor({state:'visible'});const p=classify(marks);assert.equal(await page.locator('#archetype').innerText(),p.archetype.name);assert.equal(await page.locator('#eventCount').innerText(),'6/30');assert.equal(await page.locator('#eraCount').innerText(),'6/6');assert.equal(await page.locator('#firstYear').innerText(),'2009');assert.match(await page.locator('#shareX').getAttribute('href'),/^https:\/\/x\.com\/intent\/post\?/);await overflow(page,name+' result');
   await png(page,'crypto-survivor-'+p.archetypeKey+'.png');await page.locator('#copy').click();assert.ok(await page.locator('#shareText').isVisible());assert.match(await page.locator('#shareText').inputValue(),/Self-reported/);await page.locator('#edit').click();assert.equal(await page.locator('.event-card').first().locator('.mark').getAttribute('aria-pressed'),'true');await page.locator('#clearEra').click();assert.equal(await page.locator('.event-card').first().locator('.mark').getAttribute('aria-pressed'),'false');await page.locator('#next').click();assert.equal(await page.locator('#eventCount').innerText(),'5/30');await page.locator('#restart').click();assert.equal(await page.locator('.event-card').first().locator('.mark').getAttribute('aria-pressed'),'false');
   for(let i=0;i<6;i++)await page.locator('#next').click();assert.equal(await page.locator('#archetype').innerText(),'New Explorer');assert.equal(await page.locator('#firstYear').innerText(),'—');assert.equal(await page.locator('#eventCount').innerText(),'0/30');
   assert.deepEqual(g.external,[],'no external requests');assert.deepEqual(g.failures,[],'no runtime errors');await page.close();console.log(name,viewport.width+'×'+viewport.height,'end-to-end pass');
  }
  // Exercise native-share capability and cancellation without opening an OS dialog or X.
  {const page=await browser.newPage({viewport:{width:390,height:844},acceptDownloads:true});const g=await guard(page);
   await page.addInitScript(()=>{localStorage.setItem('crypto-survivor-v1',JSON.stringify({version:1,lang:'en',phase:'result',step:5,marked:['genesis']}));window.shareCalls=[];Object.defineProperty(navigator,'canShare',{configurable:true,value:()=>true});Object.defineProperty(navigator,'share',{configurable:true,value:async data=>{window.shareCalls.push({text:data.text,url:data.url,file:data.files?.[0]?.type});if(window.shareCalls.length===2)throw new DOMException('Cancelled','AbortError');}});});
   await page.goto(base);await page.locator('#nativeShare').waitFor({state:'visible'});await page.waitForFunction(()=>document.getElementById('nativeShare').dataset.file==='ready');await page.locator('#nativeShare').click();await page.waitForFunction(()=>window.shareCalls.length===1);const call=await page.evaluate(()=>window.shareCalls[0]);assert.match(call.text,/Self-reported/);assert.equal(call.file,'image/png');await page.locator('#nativeShare').click();await page.waitForFunction(()=>window.shareCalls.length===2);assert.equal(await page.locator('#shareStatus').innerText(),'');assert.deepEqual(g.external,[]);assert.deepEqual(g.failures,[]);await page.close();console.log(name,'native share and cancellation pass');}
  // Ensure each of the seven possible passport result classes produces its own valid PNG.
  const cases=[[],...CATEGORIES.map(c=>EVENTS.filter(e=>e.category===c.id).map(e=>e.id)),EVENTS.map(e=>e.id)];
  for(const marked of cases){const page=await browser.newPage({viewport:{width:390,height:844},acceptDownloads:true});const g=await guard(page);await page.addInitScript(v=>localStorage.setItem('crypto-survivor-v1',JSON.stringify({version:1,lang:'en',phase:'result',step:5,marked:v})),marked);await page.goto(base);const p=classify(marked);await page.locator('#archetype').waitFor();assert.equal(await page.locator('#archetype').innerText(),p.archetype.name);await png(page,'crypto-survivor-'+p.archetypeKey+'.png');assert.deepEqual(g.external,[]);assert.deepEqual(g.failures,[]);await page.close();console.log(name,p.archetypeKey,'PNG pass');}
 }finally{await browser.close();}
}
