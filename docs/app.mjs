import {ERAS,EVENTS,CATEGORIES} from './data.mjs';
import {emptyState,readState,saveState,toggle,nextStep,prevStep,classify,shareText} from './core.mjs';
import {sigil,drawPassport} from './art.mjs';
const $=id=>document.getElementById(id);
const tr=(en,ja)=>state.lang==='ja'?ja:en;
const local=(obj,en,ja)=>state.lang==='ja'?obj[ja]:obj[en];
let storage;try{storage=window.localStorage;}catch{storage=null;}
let state=readState(storage),archiveOpen=false,profile=null,shareFile=null,renderVersion=0;
const JP={
archive:'アーカイブ',eyebrow:'人々の記録 / 2026年版',heroTitle:'歴史は<br>跡を<br><em>残す。</em>',intro:'人によって覚えている暗号資産の歴史は違う。Bitcoinの最初のブロックから最新の証明まで、あなたの記憶をたどろう。',start:'パスポートを作る →',explore:'アーカイブを見る ↓',noWallet:'ウォレット不要。登録不要。金融データ不要。',milestones:'歴史的な出来事',eras:'暗号資産の時代',passports:'パスポートのタイプ',external:'外部API',instruction:'当時知っていた出来事に印をつけてください。他はそのままで大丈夫です。',back:'← 前の時代',clearEra:'この時代をクリア',selfReport:'個人の記憶による自己申告です。取引、所有、損失の証明ではありません。',ready:'フィールドパス / 完成',yourStory:'あなたの物語。',resultIntro:'あなたが覚えている時代のコレクション。人それぞれの歴史があります。',archetype:'あなたのタイプ',marked:'記憶した出来事',erasMarked:'記憶した時代',earliest:'最初に選んだ年',edit:'← 旅を編集する',restart:'最初から',method:'パスポートの計算方法',methodText:'テーマごとに用意された出来事のうち、選んだ割合が最も高いタイプになります。同率なら「時代を超えて」、未選択なら「ニューエクスプローラー」。最初の年は選択した出来事の年であり、実際に暗号資産を始めた年ではありません。投資・心理診断ではなく自己申告による振り返りです。',collectible:'コレクション / 1200×900',download:'PNG保存 ↓',share:'カードを共有 →',xPost:'Xで投稿 →',copy:'共有テキストをコピー',cardLang:'カードは英語です。投稿は任意。',archiveTag:'公開記録 / 2009–2026',archiveTitle:'6つの時代の歴史。',archiveIntro:'厳選した出来事であり、全ての歴史ではありません。各項目に一次資料へのリンクがあります。パスポートなしで閲覧できます。',close:'閉じる ×',privacy:'2026年12月版。選択はこのブラウザに保存されます。分析・投資助言・ウォレット要求はありません。'};
const staticText=new Map([...document.querySelectorAll('[data-i]')].map(e=>[e,e.innerHTML]));
function elem(tag,cls,txt){const el=document.createElement(tag);if(cls)el.className=cls;if(txt!==undefined)el.textContent=txt;return el;}
function link(event){const a=elem('a','source',tr('Source →','出典 →'));a.href=event.source;a.title=event.label;a.target='_blank';a.rel='noopener noreferrer';return a;}
function save(){saveState(storage,state);}
function focusHeading(id){const h=$(id);h.tabIndex=-1;h.focus({preventScroll:true});window.scrollTo({top:0,behavior:'auto'});}
function updateStatic(){document.documentElement.lang=state.lang;for(const [e,v] of staticText)e.innerHTML=state.lang==='ja'?(JP[e.dataset.i]??v):v;$('lang').textContent=state.lang==='ja'?'EN':'日本語';$('lang').setAttribute('aria-label',state.lang==='ja'?'Switch to English':'日本語に切り替え');$('start').innerHTML=state.marked.length||state.step||state.phase==='result'?tr('Resume my passport →','旅を再開 →'):(state.lang==='ja'?JP.start:staticText.get($('start')));}
function displayPhase(focus=false){for(const id of ['home','journey','result'])$(id).hidden=state.phase!==id;updateStatic();if(state.phase==='journey'){renderJourney();if(focus)focusHeading('journeyTitle');}else if(state.phase==='result'){renderResult();if(focus)focusHeading('resultTitle');}else if(focus)focusHeading('heroTitle');save();}
function initHero(){const stamps=$('heroStamps');for(const era of ERAS){const div=elem('div','hero-stamp');div.style.setProperty('--stamp',era.color);div.innerHTML=sigil(era.symbol);div.append(elem('span','',era.years));stamps.append(div);}$('paperMark').innerHTML=sigil('orbit');}
function updateSelected(){
 const era=ERAS[state.step],marked=new Set(state.marked);
 for(const card of $('eventGrid').children){const on=marked.has(card.dataset.id);card.classList.toggle('selected',on);const button=card.querySelector('.mark');button.setAttribute('aria-pressed',String(on));button.querySelector('.mark-label').textContent=on?tr('Marked','記録済み'):tr('I was there','当時知っていた');}
 const count=EVENTS.filter(e=>e.era===era.id&&marked.has(e.id)).length;const total=EVENTS.filter(e=>e.era===era.id).length;$('selectionCount').textContent=tr(count+'/'+total+' MARKED',count+'/'+total+' 記録');
}
function renderJourney(){
 const era=ERAS[state.step];$('journey').style.setProperty('--era',era.color);$('chapterLabel').textContent=tr('CHAPTER '+String(state.step+1).padStart(2,'0')+' / '+era.years,'チャプター '+String(state.step+1).padStart(2,'0')+' / '+era.years);$('journeyTitle').textContent=local(era,'title','ja');$('journeyDesc').textContent=local(era,'desc','jaDesc');$('chapterEmblem').innerHTML=sigil(era.symbol);
 const progress=$('progress');progress.replaceChildren();ERAS.forEach((v,i)=>{const b=elem('button',i===state.step?'current':i<state.step?'past':'',String(i+1).padStart(2,'0')+' / '+v.years);b.type='button';b.setAttribute('aria-label',local(v,'title','ja')+' '+v.years);if(i===state.step)b.setAttribute('aria-current','step');b.onclick=()=>{state={...state,step:i};displayPhase(true);};progress.append(b);});
 const grid=$('eventGrid');grid.replaceChildren();
 for(const event of EVENTS.filter(e=>e.era===era.id)){
  const cat=CATEGORIES.find(c=>c.id===event.category),card=elem('article','event-card');card.dataset.id=event.id;const head=elem('div','event-head');head.append(elem('time','event-date',event.date),elem('span','event-cat',local(cat,'name','ja')));card.append(head,elem('h3','',local(event,'title','ja')),elem('p','',local(event,'desc','jaDesc')));
  const bottom=elem('div','event-bottom'),button=elem('button','mark');button.type='button';button.setAttribute('aria-label',tr('Mark: ','記録: ')+local(event,'title','ja'));button.append(elem('span','check',''),elem('span','mark-label',tr('I was there','当時知っていた')));button.querySelector('.check').setAttribute('aria-hidden','true');
  button.onclick=()=>{state=toggle(state,event.id);save();updateSelected();};bottom.append(link(event),button);card.append(bottom);grid.append(card);
 }
 $('back').disabled=state.step===0;$('next').textContent=state.step===ERAS.length-1?tr('Create my passport →','パスポート作成 →'):tr('Next era →','次の時代 →');$('stepText').textContent=tr('ERA '+(state.step+1)+' / '+ERAS.length,'時代 '+(state.step+1)+' / '+ERAS.length);updateSelected();
}
function renderResult(){
 profile=classify(state.marked);const p=profile,version=++renderVersion;shareFile=null;$('nativeShare').dataset.file='pending';$('shareStatus').textContent='';$('result').style.setProperty('--profile',p.archetype.color);$('archetype').textContent=local(p.archetype,'name','ja');$('archetypeDesc').textContent=local(p.archetype,'desc','jaDesc');$('eventCount').textContent=p.count+'/'+p.total;$('eraCount').textContent=p.eraCount+'/'+ERAS.length;$('firstYear').textContent=p.first?String(p.first.year):'—';
 const stamps=$('earnedStamps');stamps.replaceChildren();for(const era of p.eras){const div=elem('div','earned'+(era.marked?' stamped':''));div.style.setProperty('--stamp',era.color);div.innerHTML=sigil(era.symbol);div.append(elem('strong','',era.years),elem('small','',era.marked+'/'+era.total+' '+tr('marked','記録')));stamps.append(div);}
 try{drawPassport($('card'),p);$('download').disabled=false;$('nativeShare').disabled=false;pngBlob().then(blob=>{if(version===renderVersion&&typeof File==='function'){shareFile=new File([blob],'crypto-survivor.png',{type:'image/png'});$('nativeShare').dataset.file='ready';}}).catch(()=>{if(version===renderVersion)$('nativeShare').dataset.file='text';});}catch(e){$('download').disabled=true;$('nativeShare').disabled=true;$('shareStatus').textContent=tr('This browser cannot render a PNG, but you can still copy your result.','PNGを作成できませんが、結果をコピーできます。');}
 const url=location.origin+location.pathname,text=shareText(p,state.lang);$('shareText').value=text+'\n'+url;$('shareText').hidden=true;$('shareX').href='https://x.com/intent/post?'+new URLSearchParams({text,url});$('nativeShare').hidden=typeof navigator.share!=='function';
}
function renderArchive(){
 const root=$('archiveList'),old=[...root.querySelectorAll('details')].filter(e=>e.open).map(e=>e.dataset.era);root.replaceChildren();for(const era of ERAS){const d=elem('details','archive-chapter');d.dataset.era=era.id;d.style.setProperty('--stamp',era.color);d.open=old.includes(era.id);const s=elem('summary');s.innerHTML=sigil(era.symbol);s.append(elem('span','',era.years),elem('strong','',local(era,'title','ja')));d.append(s);const b=elem('div','archive-body');for(const e of EVENTS.filter(x=>x.era===era.id)){const ar=elem('article','archive-event');ar.append(elem('time','event-date',e.date),elem('h3','',local(e,'title','ja')),elem('p','',local(e,'desc','jaDesc')),link(e));b.append(ar);}d.append(b);root.append(d);}
}
function showArchive(){archiveOpen=true;$('archive').hidden=false;renderArchive();$('archive').scrollIntoView({block:'start',behavior:'smooth'});}
function closeArchive(){archiveOpen=false;$('archive').hidden=true;}
$('homeButton').onclick=()=>{state={...state,phase:'home'};displayPhase(true);};
$('archiveButton').onclick=showArchive;$('homeArchive').onclick=showArchive;
$('closeArchive').onclick=()=>{closeArchive();$('archiveButton').focus();};
$('lang').onclick=()=>{state={...state,lang:state.lang==='en'?'ja':'en'};displayPhase();if(archiveOpen)renderArchive();};
$('start').onclick=()=>{state={...state,phase:'journey'};closeArchive();displayPhase(true);};
$('back').onclick=()=>{state=prevStep(state);displayPhase(true);};
$('next').onclick=()=>{state=nextStep(state);displayPhase(true);};
$('clearEra').onclick=()=>{const ids=new Set(EVENTS.filter(e=>e.era===ERAS[state.step].id).map(e=>e.id));state={...state,marked:state.marked.filter(id=>!ids.has(id))};save();updateSelected();};
$('edit').onclick=()=>{state=prevStep(state);displayPhase(true);};
$('restart').onclick=()=>{state={...emptyState(),lang:state.lang,phase:'journey'};closeArchive();$('shareStatus').textContent='';displayPhase(true);};
function pngBlob(){return new Promise((resolve,reject)=>{if(typeof $('card').toBlob!=='function'){reject(Error('PNG export unavailable'));return;}$('card').toBlob(b=>b?resolve(b):reject(Error('PNG unavailable')),'image/png');});}
$('download').onclick=async()=>{if(!profile)return;try{const blob=await pngBlob(),url=URL.createObjectURL(blob),a=elem('a');a.href=url;a.download='crypto-survivor-'+profile.archetypeKey+'.png';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),20000);$('shareStatus').textContent=tr('PNG ready.','PNGを保存しました。');}catch(e){$('shareStatus').textContent=tr('PNG export failed; try another browser or copy your score.','PNG保存に失敗しました。結果をコピーできます。');}};
$('nativeShare').onclick=async()=>{if(!profile)return;try{const text=shareText(profile,state.lang),url=location.origin+location.pathname;if(shareFile&&navigator.canShare?.({files:[shareFile]}))await navigator.share({files:[shareFile],text});else await navigator.share({text,url});}catch(e){if(e.name!=='AbortError')$('shareStatus').textContent=tr('Use Save PNG or Copy share text instead.','PNG保存またはテキストコピーをご利用ください。');}};
$('copy').onclick=async()=>{const input=$('shareText');input.hidden=false;input.focus();input.select();try{if(navigator.clipboard?.writeText)await navigator.clipboard.writeText(input.value);else if(!document.execCommand('copy'))throw Error('Copy unavailable');$('shareStatus').textContent=tr('Copied.','コピーしました。');}catch{$('shareStatus').textContent=tr('Select and copy the text above.','上のテキストを選択してコピーしてください。');}};
initHero();displayPhase();
