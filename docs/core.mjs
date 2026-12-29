import {ERAS,EVENTS,CATEGORIES,ARCHETYPES,EDITION} from './data.mjs';
export const STORAGE_KEY='crypto-survivor-v1';
export const MAX_STEP=ERAS.length-1;
export const emptyState=()=>({version:1,lang:'en',phase:'home',step:0,marked:[]});
const known=new Set(EVENTS.map(e=>e.id));
export function normalize(raw){
 const s=emptyState();
 if(!raw||typeof raw!=='object'||raw.version!==1)return s;
 s.lang=raw.lang==='ja'?'ja':'en';
 s.phase=['home','journey','result'].includes(raw.phase)?raw.phase:'home';
 s.step=Number.isInteger(raw.step)?Math.max(0,Math.min(MAX_STEP,raw.step)):0;
 s.marked=Array.isArray(raw.marked)?[...new Set(raw.marked.filter(x=>known.has(x)))]:[];
 return s;
}
export function readState(storage){try{return normalize(JSON.parse(storage.getItem(STORAGE_KEY)));}catch{return emptyState();}}
export function saveState(storage,state){try{storage.setItem(STORAGE_KEY,JSON.stringify(normalize(state)));return true;}catch{return false;}}
export function toggle(state,id){const s=normalize(state);if(!known.has(id))return s;return {...s,marked:s.marked.includes(id)?s.marked.filter(x=>x!==id):[...s.marked,id]};}
export function nextStep(state){const s=normalize(state);return s.step>=MAX_STEP?{...s,phase:'result'}:{...s,step:s.step+1,phase:'journey'};}
export function prevStep(state){const s=normalize(state);return s.phase==='result'?{...s,phase:'journey',step:MAX_STEP}:{...s,step:Math.max(0,s.step-1)};}
export function classify(marked){
 const selected=new Set(normalize({version:1,marked}).marked);
 const events=EVENTS.filter(e=>selected.has(e.id));
 const counts=Object.fromEntries(CATEGORIES.map(c=>[c.id,events.filter(e=>e.category===c.id).length]));
 // Compare fraction of each category's available milestones to avoid rewarding categories with more cards.
 const scores=CATEGORIES.map(c=>[c.id,counts[c.id]/EVENTS.filter(e=>e.category===c.id).length]).sort((a,b)=>b[1]-a[1]);
 const archetypeKey=events.length===0?'new':scores[0][1]===scores[1][1]?'mixed':scores[0][0];
 const eras=ERAS.map(e=>({...e,total:EVENTS.filter(x=>x.era===e.id).length,marked:events.filter(x=>x.era===e.id).length}));
 return {archetypeKey,archetype:ARCHETYPES[archetypeKey],first:events[0]??null,count:events.length,total:EVENTS.length,eras,eraCount:eras.filter(e=>e.marked>0).length,counts,events,edition:EDITION};
}
export function shareText(result,lang='en'){
 if(lang==='ja')return `Crypto Survivor: ${result.archetype.ja}！ ${result.count}/${result.total} の歴史的出来事を記憶。あなたは？（自己申告）`;
 return `My Crypto Survivor passport: ${result.archetype.name}. ${result.count}/${result.total} milestones marked, ${result.eraCount}/${ERAS.length} eras. What’s your crypto story? (Self-reported)`;
}
