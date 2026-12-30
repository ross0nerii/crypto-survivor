import {ASSETS,parseSeries,days} from './research-core.mjs';
import {ARCHIVE} from './archive-data.mjs';
import {REPLAY_EVENTS} from './replay-events.mjs';
import {SCENARIOS,VERSION,INITIAL,DEFAULT_FEE,utcDay,pickDaily,randomWindow,makeWindow,initialState,restore,trade,advance,stats,visiblePrices,visibleEvents,journal,journalCSV,sharedChallenge,shareQuery} from './replay-core.mjs';

const $=id=>document.getElementById(id);
const fmt=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:2});
const usd=n=>fmt.format(n),pct=n=>(n>0?'+':'')+(n*100).toFixed(2)+'%',sign=n=>n>=0?'positive':'negative',num=n=>Number(n).toLocaleString('en-US',{maximumFractionDigits:2});
const KEY='crypto-survivor-replay-v1',HISTORY='crypto-survivor-reports-v1';
const shared=sharedChallenge(location.search);
const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback;}catch{return fallback;}};
const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true;}catch{return false;}};
let all=null,run=null,w=null,s=null,side='buy',size=50,chartMode='price',timer=null,storageOK=true;
let reports=read(HISTORY,[]);if(!Array.isArray(reports))reports=[];reports=reports.filter(r=>r&&typeof r.id==='string'&&typeof r.title==='string'&&Number.isFinite(r.equity)&&Number.isFinite(r.returnPct)).slice(0,30);
const safe=(v)=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function storeRun(){if(!run)return;storageOK=write(KEY,{version:VERSION,run,actions:s.actions});}
function stop(){if(timer){clearInterval(timer);timer=null;}$('autoPlay').textContent='▶ Play';}
function config(){return {budget:Number($('capital').value),fee:Number($('fee').value)};}
function makeId(){return globalThis.crypto?.randomUUID?.()??Date.now()+'-'+Math.random().toString(36).slice(2);}
function getScenario(r){if(r.mode==='daily')return pickDaily(r.day);if(r.mode==='random')return randomWindow(all,r.seed);return SCENARIOS.find(x=>x.id===r.scenarioId);}
function start(mode,scenarioId=null,options={}){
 if(!all)return;
 const existing=read(KEY,null);
 if(existing?.run&&existing.actions&&existing.run.id!==undefined){
  try{const prior=restore(makeWindow(all,getScenario(existing.run)),existing.run.settings,existing.actions);if(!prior.done&&!window.confirm('Start a new replay? Your unfinished saved run will be replaced.'))return;}catch{}
 }
 const day=options.day??utcDay(),seed=options.seed??makeId(),settings=mode==='daily'?{budget:INITIAL,fee:DEFAULT_FEE}:options.settings??config();
 const blind=mode!=='story'||(options.blind??$('blindMode').checked);
 const r={id:makeId(),mode,scenarioId,day,seed,blind,settings,dailyPractice:mode==='daily'&&reports.some(x=>x.mode==='daily'&&x.day===day)};
 try{w=makeWindow(all,getScenario(r));s=initialState(w,settings);run=r;openGame();storeRun();render();}catch(e){$('loadStatus').textContent=e.message;}
}
function openGame(){stop();side='buy';size=50;chartMode='price';$('lobby').hidden=true;$('game').hidden=false;$('tradeStatus').textContent='';$('shareStatus').textContent='';$('chartInspect').textContent='';window.scrollTo(0,0);$('sessionTitle').focus({preventScroll:true});}
function loadSaved(){try{const data=read(KEY,null);if(data?.version!==VERSION||!data.run)throw Error('No saved replay.');const next=makeWindow(all,getScenario(data.run));const state=restore(next,data.run.settings,data.actions);run=data.run;w=next;s=state;openGame();render();}catch(e){$('resumeBox').hidden=true;$('loadStatus').textContent='Saved replay could not be restored. Choose a new one.';}}
function renderLobby(){
 $('history').innerHTML=reports.length?reports.map(r=>'<div class="history-row"><div><strong>'+safe(r.title)+'</strong><small>'+safe(r.day||'')+' · '+safe(r.mode||'practice')+(r.dailyPractice?' (repeat)':'')+'</small></div><div style="text-align:right"><strong class="'+sign(r.returnPct)+'">'+pct(r.returnPct)+'</strong><small>'+usd(r.equity)+'</small></div></div>').join(''):'<p class="small">Complete your first replay to start your personal history.</p>';
 $('scenarioGrid').innerHTML=SCENARIOS.map((q,i)=>'<button class="scenario" data-scenario="'+q.id+'" '+(!all?'disabled':'')+'><span class="top"><span>FILE '+String(i+1).padStart(2,'0')+' / '+safe(q.tag.toUpperCase())+'</span><span class="asset-pill">'+q.asset.toUpperCase()+'</span></span><div><h3>'+safe(q.title)+'</h3><span class="range">'+q.start+' → '+q.end+'</span></div><span class="bottom"><span>'+ (all?makeWindow(all,q).rows.length+' recorded observations':'Loading data')+'</span><b>↗</b></span></button>').join('');
 $('sharedBox').hidden=!all||!shared;if(all&&shared){$('sharedText').textContent=shared.mode==='daily'?'Daily challenge '+shared.day+' UTC · same historical window, standard settings':shared.mode==='random'?'Same random historical window and settings':'Same scenario and virtual capital';}
 const saved=read(KEY,null);$('resumeBox').hidden=true;
 if(all&&saved?.version===VERSION){try{const win=makeWindow(all,getScenario(saved.run)),state=restore(win,saved.run.settings,saved.actions);$('resumeBox').hidden=false;$('resumeText').textContent=(state.done?'Completed report':'Observation '+(state.index+1)+' · '+usd(stats(state,win).equity))+' · '+(saved.run.blind&&!state.done?'Blind replay':win.scenario.title);$('resume').textContent=state.done?'View final report ↗':'Resume session ↗';}catch{}}
}
function back(){stop();storeRun();$('game').hidden=true;$('lobby').hidden=false;renderLobby();window.scrollTo(0,0);}
function metric(label,v,cls=''){return '<div><small>'+safe(label)+'</small><strong class="'+cls+'">'+safe(v)+'</strong></div>';}
function title(){return run.blind&&!s.done?'Unknown market window':w.scenario.title;}
function step(n){if(!s||s.done)return;try{s=advance(s,w,n);$('tradeStatus').textContent='';if(s.done)stop();storeRun();render();}catch(e){$('tradeStatus').textContent=e.message;stop();}}
function recordResult(){
 if(!s.done||reports.some(x=>x.id===run.id))return;
 const st=stats(s,w);const r={id:run.id,mode:run.mode,day:run.day,dailyPractice:run.dailyPractice,title:w.scenario.title,asset:w.scenario.asset,equity:st.equity,returnPct:st.returnPct,edge:st.edge,holdPct:st.holdPct};
 reports=[r,...reports].slice(0,30);if(!write(HISTORY,reports))storageOK=false;
}
function render(){
 const st=stats(s,w),hidden=run.blind&&!s.done;
 $('sessionMode').textContent=(run.mode==='daily'?'DAILY CHALLENGE '+run.day+(run.dailyPractice?' / PRACTICE REPEAT':''):run.mode==='random'?'RANDOM PRACTICE':'HISTORICAL SCENARIO')+' / '+(hidden?'BLIND MODE':s.done?'REVEALED':'STORY MODE');
 $('sessionTitle').textContent=title();
 $('sessionSub').textContent=hidden?'Dates, asset and actual prices stay hidden. The chart index begins at 100.':w.scenario.asset.toUpperCase()+' · '+w.rows[0].date+' — '+w.rows.at(-1).date;
 const progress=s.index/(w.rows.length-1);
 $('progressLabel').textContent='Observation '+(s.index+1)+' / '+w.rows.length;$('progressPct').textContent=Math.round(progress*100)+'%';$('progressBar').style.width=progress*100+'%';
 $('metrics').innerHTML=metric('Portfolio equity',usd(st.equity))+metric('Return',pct(st.returnPct),sign(st.returnPct))+metric('Buy & hold',usd(st.hold))+metric('Versus hold',(st.edge>=0?'+':'')+usd(st.edge),sign(st.edge));
 $('priceLabel').textContent=hidden?'Index '+num(st.price/w.rows[0].value*100):w.scenario.asset.toUpperCase()+' '+usd(st.price);
 $('dateLabel').textContent=hidden?'OBSERVATION '+(s.index+1):w.rows[s.index].date+' UTC · historical reference';
 $('stepHint').textContent=(s.done?'Replay complete. Prices and events are now revealed.':'Advance only to recorded observations. No future prices are shown.')+(!hidden&&w.missing?' '+w.missing+' absent calendar days in window.':'')+(!storageOK?' Local saving unavailable.':'');
 const a=st.allocation*100;$('assetBar').style.width=a+'%';$('assetPct').textContent=a.toFixed(1)+'%';$('cashPct').textContent=(100-a).toFixed(1)+'%';$('cashBalance').textContent=usd(s.cash);$('assetBalance').textContent=usd(s.units*st.price);
 for(const id of ['step1','step7','step30','autoPlay','finish'])$(id).disabled=s.done;
 $('autoPlay').textContent=timer?'Ⅱ Pause':'▶ Play';
 renderOrder();
 renderChart();
 const news=visibleEvents(REPLAY_EVENTS,w,s,run.blind);
 $('eventFeed').innerHTML=hidden?'<p class="small">Event feed locked. The historical context will appear at the end so you cannot identify the dates from headlines.</p>':news.length?news.slice().reverse().map(e=>'<div class="event-entry"><div class="date">'+safe(e.date)+(e.date.length<10?' · approximate':'')+'</div><strong>'+safe(e.title)+'</strong>'+(s.done?'<p>'+safe(e.desc)+'</p>'+(e.replayNote?'<a target="_blank" rel="noopener" href="'+safe(e.source)+'">Original source ↗</a>':'<a href="index.html#archive?event='+encodeURIComponent(e.id)+'">Explore original sources ↗</a>'):'')+'</div>').join(''):'<p class="small">No dated event in the revealed part of this archive window. Market data still advances.</p>';
 $('journal').innerHTML=journal(s,w,run.blind).slice().reverse().map(t=>'<tr><td>'+t[0]+(t[1]?' · '+safe(t[1]):'')+'</td><td class="'+(t[2]==='buy'?'positive':'negative')+'">'+t[2].toUpperCase()+' '+t[3]+'%</td><td>'+usd(Number(t[5]))+'</td><td>'+usd(Number(t[6]))+'</td><td>'+usd(Number(t[8]))+'</td></tr>').join('');
 $('journalEmpty').hidden=s.trades.length>0;$('export').disabled=!s.trades.length;
 $('result').hidden=!s.done;if(s.done){recordResult();renderResult(st);}
}
function renderOrder(){
 if(!s)return;const st=stats(s,w),amt=(side==='buy'?s.cash:s.units*st.price)*size/100,fee=amt*s.fee;
 document.querySelectorAll('[data-side]').forEach(b=>{b.setAttribute('aria-pressed',String(b.dataset.side===side));b.disabled=s.done;});
 document.querySelectorAll('[data-size]').forEach(b=>{b.setAttribute('aria-pressed',String(Number(b.dataset.size)===size));b.disabled=s.done;});
 const traded=s.trades.at(-1)?.index===s.index;
 $('execute').disabled=s.done||traded||amt<.01;
 $('execute').textContent=s.done?'Replay complete':traded?'Advance before another trade':'Execute simulated '+side;
 $('orderPreview').textContent=(side==='buy'?'Spend ':'Sell ')+usd(amt)+' · Fee '+usd(fee)+' · '+(side==='buy'?'Asset received ':'Cash received ')+usd(amt-fee);
}
function renderChart(){
 document.querySelectorAll('[data-chart]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.chart===chartMode)));
 const W=800,H=320,L=15,R=100,T=20,B=40,pw=W-L-R,ph=H-T-B;
 const blind=run.blind&&!s.done;
 let series,alt=null;
 if(chartMode==='price'){series=visiblePrices(s,w,run.blind);}
 else{series=s.equity.map((value,x)=>({x,date:blind?null:w.rows[x].date,value}));alt=w.rows.slice(0,s.index+1).map((p,x)=>({x,date:blind?null:p.date,value:s.budget*(1-s.fee)*p.value/w.rows[0].value}));}
 const combined=alt?[...series,...alt]:series;
 let lo=Math.min(...combined.map(p=>p.value)),hi=Math.max(...combined.map(p=>p.value));
 const pad=Math.max((hi-lo)*.12,hi*.006,.00001);lo=Math.max(0,lo-pad);hi+=pad;
 const minX=series[0].x,maxX=Math.max(minX+1,series.at(-1).x);
 const x=t=>L+(t-minX)/(maxX-minX)*pw,y=v=>T+(hi-v)/(hi-lo)*ph;
 const path=ss=>ss.map((p,i)=>(i?'L':'M')+x(p.x).toFixed(2)+' '+y(p.value).toFixed(2)).join(' ');
 let grid='';for(let i=0;i<5;i++){const t=lo+(hi-lo)*i/4,yy=y(t);grid+='<path d="M'+L+' '+yy+'H'+(W-R+6)+'" stroke="#304137" stroke-dasharray="3 5"/><text x="'+(W-R+12)+'" y="'+(yy+4)+'" fill="#9eb0a2" font-size="12" font-family="monospace">'+safe((chartMode==='price'&&blind?'': '$')+num(t))+'</text>';}
 for(let i=0;i<4;i++){const p=series[Math.round((series.length-1)*i/3)],xx=x(p.x);grid+='<path d="M'+xx+' '+T+'V'+(H-B)+'" stroke="#2b3a31" stroke-dasharray="3 5"/><text x="'+xx+'" y="'+(H-13)+'" text-anchor="'+(i===0?'start':i===3?'end':'middle')+'" fill="#9eb0a2" font-size="11" font-family="monospace">'+safe(blind?(p.x<0?'PRE '+Math.abs(p.x):'OBS '+(p.x+1)):p.date)+'</text>';}
 const p=series.at(-1),d=path(series),closed=d+' L'+x(p.x)+' '+(H-B)+' L'+x(series[0].x)+' '+(H-B)+'Z';
 const latest='<circle cx="'+x(p.x)+'" cy="'+y(p.value)+'" r="5" fill="#c0f56c" stroke="#17211a" stroke-width="2"/>';
 let markers='';if(chartMode==='price'){for(const t of s.trades){const pt=series.find(q=>q.x===t.index);if(pt){markers+='<circle cx="'+x(pt.x)+'" cy="'+y(pt.value)+'" r="5" fill="'+(t.side==='buy'?'#aabaff':'#ffa6aa')+'" stroke="#101712" stroke-width="1"/>';}}}
 $('chart').setAttribute('aria-label',chartMode==='price'?'Historical price chart, revealed observations only':'Portfolio equity compared with buy and hold');
 $('chart').innerHTML='<defs><linearGradient id="area" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#b9f45d" stop-opacity=".2"/><stop offset="1" stop-color="#b9f45d" stop-opacity="0"/></linearGradient></defs>'+grid+'<path d="'+closed+'" fill="url(#area)"/>'+(alt?'<path d="'+path(alt)+'" fill="none" stroke="#a8b8ff" stroke-width="2" stroke-dasharray="5 4"/>':'')+'<path d="'+d+'" stroke="#c0f56c" stroke-width="2.6" fill="none" stroke-linejoin="round"/>'+markers+latest+'<g id="cross" visibility="hidden"><path id="crossLine" stroke="#e1eddc" stroke-dasharray="4 4"/><circle id="crossDot" r="4" fill="#e1eddc"/></g>';
 const inspect=(evt)=>{const rect=$('chart').getBoundingClientRect(),rel=(evt.clientX-rect.left)/rect.width*W,at=Math.round((rel-L)/pw*(maxX-minX)+minX),idx=Math.max(0,Math.min(series.length-1,at-minX)),q=series[idx];if(!q)return;$('cross').setAttribute('visibility','visible');$('crossLine').setAttribute('d','M'+x(q.x)+' '+T+'V'+(H-B));$('crossDot').setAttribute('cx',x(q.x));$('crossDot').setAttribute('cy',y(q.value));$('chartInspect').textContent=(q.date||('Observation '+(q.x+1)))+' · '+(blind&&chartMode==='price'?'Index '+num(q.value):usd(q.value))+(alt?' · Hold '+usd(alt[idx].value):'');};
 $('chart').onpointermove=inspect;$('chart').onpointerdown=inspect;$('chart').onpointerleave=()=>{$('cross')?.setAttribute('visibility','hidden');$('chartInspect').textContent=chartMode==='equity'?'Lime: your equity · blue dashed: buy & hold':'Only known prices are displayed. Tap or point to inspect.';};
 $('chartInspect').textContent=chartMode==='equity'?'Lime: your equity · blue dashed: buy & hold':'Only known prices are displayed. Tap or point to inspect.';
}
function renderResult(st){
 $('resultTitle').textContent=st.edge>=0?'You beat buy & hold.':'Buy & hold beat you.';
 $('resultDesc').textContent=w.scenario.title+' · '+w.rows[0].date+' to '+w.rows.at(-1).date+'. '+w.scenario.description;
 $('resultMetrics').innerHTML=metric('Final equity',usd(st.equity))+metric('Your return',pct(st.returnPct),sign(st.returnPct))+metric('Hold return',pct(st.holdPct),sign(st.holdPct))+metric('Your max drawdown',pct(st.maxDD),'negative')+metric('Hold max drawdown',pct(st.holdDD),'negative')+metric('Trades / fees',st.tradeCount+' / '+usd(st.fees));
 $('resultLesson').innerHTML='<strong>What happened?</strong> '+safe(w.scenario.description)+' '+(st.edge>=0?'This path preserved or grew more virtual capital than the same fully invested benchmark.':'The passive benchmark finished ahead in this window.')+' One sample cannot establish trading skill or future performance. '+(w.scenario.related.length?'Related archive: '+w.scenario.related.map(id=>{const e=ARCHIVE.find(q=>q.id===id);return e?'<a style="color:var(--lime);text-decoration:underline" href="index.html#archive?event='+encodeURIComponent(id)+'">'+safe(e.title)+'</a>':'';}).filter(Boolean).join(' · '):'');
}
function download(blob,name){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);}
function shareText(){const st=stats(s,w);return 'Crypto Survivor '+(run.mode==='daily'?'daily challenge '+run.day:'historical replay')+'\n'+pct(st.returnPct)+' return · '+(st.edge>=0?'+':'')+usd(st.edge)+' vs buy & hold\n'+usd(st.equity)+' from '+usd(s.budget)+' virtual capital · '+st.tradeCount+' simulated trades\nCan you beat it?\nhttps://ross0nerii.github.io/crypto-survivor/replay.html?'+shareQuery(run);}
async function share(){const text=shareText();try{if(navigator.share){await navigator.share({text});$('shareStatus').textContent='Result shared.';}else if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(text);$('shareStatus').textContent='Result copied to clipboard.';}else throw Error('Clipboard unavailable');}catch(e){if(e.name==='AbortError')return;$('shareStatus').textContent=text;}}
function resultCard(){const st=stats(s,w),c=document.createElement('canvas');c.width=1200;c.height=760;const g=c.getContext('2d');g.fillStyle='#111b15';g.fillRect(0,0,1200,760);g.strokeStyle='#314137';for(let i=0;i<1200;i+=48){g.beginPath();g.moveTo(i,0);g.lineTo(i,760);g.stroke();}for(let i=0;i<760;i+=48){g.beginPath();g.moveTo(0,i);g.lineTo(1200,i);g.stroke();}g.fillStyle='#182a1c';g.fillRect(42,42,1116,676);g.fillStyle='#c0f56c';g.font='bold 34px monospace';g.fillText('CRYPTO SURVIVOR',80,106);g.fillStyle='#b8cdb8';g.font='24px monospace';g.fillText(run.mode==='daily'?'DAILY CHALLENGE / '+run.day:'HISTORICAL REPLAY / COMPLETED',80,153);g.fillStyle='#f1f5ee';g.font='bold 78px sans-serif';g.fillText(usd(st.equity),80,274);g.fillStyle=st.returnPct>=0?'#c0f56c':'#ffa6aa';g.font='bold 53px monospace';g.fillText(pct(st.returnPct),80,347);g.fillStyle='#e3eddf';g.font='32px sans-serif';g.fillText((st.edge>=0?'+':'')+usd(st.edge)+' vs buy & hold',80,420);g.font='26px monospace';g.fillText(st.tradeCount+' simulated trades  /  drawdown '+pct(st.maxDD),80,479);const arr=s.equity,lo=Math.min(...arr),hi=Math.max(...arr),range=Math.max(hi-lo,1);g.strokeStyle='#c0f56c';g.lineWidth=4;g.beginPath();arr.forEach((v,i)=>{const x=80+1040*i/Math.max(1,arr.length-1),y=625-(v-lo)/range*105;if(i)g.lineTo(x,y);else g.moveTo(x,y);});g.stroke();g.fillStyle='#a2b3a5';g.font='22px monospace';g.fillText('VIRTUAL CAPITAL · REAL HISTORICAL DATA · TENITOKA LABS',80,684);c.toBlob(blob=>{if(blob)download(blob,'crypto-survivor-result.png');else $('shareStatus').textContent='Result image could not be created.';},'image/png');}

$('sharedPlay').addEventListener('click',()=>{if(shared)start(shared.mode,shared.scenarioId??null,shared);});
$('startDaily').addEventListener('click',()=>start('daily'));
$('startRandom').addEventListener('click',()=>start('random'));
$('scenarioGrid').addEventListener('click',e=>{const b=e.target.closest('[data-scenario]');if(b)start('story',b.dataset.scenario);});
$('resume').addEventListener('click',loadSaved);$('exit').addEventListener('click',back);$('again').addEventListener('click',back);
for(const n of [1,7,30])$('step'+n).addEventListener('click',()=>{stop();step(n);});
$('autoPlay').addEventListener('click',()=>{if(timer){stop();return;}if(s.done)return;timer=setInterval(()=>step(1),450);$('autoPlay').textContent='Ⅱ Pause';});
$('finish').addEventListener('click',()=>{stop();if(window.confirm('Finish now? The remaining observations will be held without further decisions.'))step(w.rows.length);});
document.querySelectorAll('[data-side]').forEach(b=>b.addEventListener('click',()=>{stop();side=b.dataset.side;renderOrder();}));
document.querySelectorAll('[data-size]').forEach(b=>b.addEventListener('click',()=>{stop();size=Number(b.dataset.size);renderOrder();}));
document.querySelectorAll('[data-chart]').forEach(b=>b.addEventListener('click',()=>{chartMode=b.dataset.chart;renderChart();}));
$('execute').addEventListener('click',()=>{stop();try{s=trade(s,w,side,size);storeRun();render();$('tradeStatus').textContent='Simulated '+side+' recorded at observation '+(s.index+1)+'.';}catch(e){$('tradeStatus').textContent=e.message;}});
$('export').addEventListener('click',()=>download(new Blob([journalCSV(s,w,run.blind)],{type:'text/csv;charset=utf-8'}),'crypto-survivor-replay-journal.csv'));
$('share').addEventListener('click',share);$('shareX').addEventListener('click',()=>window.open('https://x.com/intent/post?text='+encodeURIComponent(shareText()),'_blank','noopener,noreferrer'));$('saveCard').addEventListener('click',resultCard);
window.addEventListener('pagehide',()=>{stop();storeRun();});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
renderLobby();
Promise.all(['btc','eth'].map(async asset=>{const r=await fetch('market/'+asset+'.csv');if(!r.ok)throw Error('Could not load '+asset.toUpperCase()+' historical data');return [asset,parseSeries(await r.text())];})).then(entries=>{all=Object.fromEntries(entries);$('startDaily').disabled=false;$('startRandom').disabled=false;$('loadStatus').textContent='ARCHIVE READY · '+(all.btc.length+all.eth.length).toLocaleString('en-US')+' observations loaded locally. Today’s challenge: '+utcDay()+' UTC.';renderLobby();}).catch(e=>{$('loadStatus').textContent='Unable to load prices: '+e.message+'. Reload to retry.';});
