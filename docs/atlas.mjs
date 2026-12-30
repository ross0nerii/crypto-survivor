import {ARCHIVE,ERAS,CATEGORIES,ERA_NOTES} from './archive-data.mjs';
import {ASSETS,parseSeries,interval,metrics,simulate,eventBounds,searchArchive,csv,at,lowerBound,days,shift,isDate} from './research-core.mjs';
const $=id=>document.getElementById(id);
const pages=['home','archive','market','compare','simulator'];
const color=e=>CATEGORIES.find(c=>c.id===e.category).color;
const category=e=>CATEGORIES.find(c=>c.id===e.category).name;
const eraBy=id=>ERAS.find(e=>e.id===id);
const money=n=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:n>=100000?0:n<1?4:2}).format(n);
const pct=n=>Number.isFinite(n)?(n>=0?'+':'')+(n*100).toFixed(2)+'%':'—';
const number=n=>new Intl.NumberFormat('en-US').format(n);
const el=(tag,cls,text)=>{const a=document.createElement(tag);if(cls)a.className=cls;if(text!==undefined)a.textContent=text;return a;};
const btn=(label,cls,fn)=>{const b=el('button',cls,label);b.type='button';b.onclick=fn;return b;};
const link=(text,url,cls)=>{const a=el('a',cls,text);a.href=url;if(/^https:\/\//.test(url)){a.target='_blank';a.rel='noopener noreferrer';}return a;};
const metric=(label,value,detail,cls='')=>{const d=el('div','metric');d.append(el('span','',label),el('strong',cls,value),el('small','',detail));return d;};
const loadSaved=()=>{try{const arr=JSON.parse(localStorage.getItem('crypto-survivor-reading-list-v1')||'[]');return Array.isArray(arr)?arr.filter(id=>ARCHIVE.some(e=>e.id===id)):[];}catch{return [];}};
let bookmarks=loadSaved(),active='home',activeEvent=null,asset='btc',marketRows=[],marketMetrics=null,compareRows=[],lastSimulation=null;
let allSeries=null;
async function getData(){
 if(!allSeries) allSeries=Promise.all(Object.keys(ASSETS).map(async key=>{
  const r=await fetch('market/'+key+'.csv');if(!r.ok)throw Error('Historical price file could not be loaded.');return [key,parseSeries(await r.text())];
 })).then(p=>Object.fromEntries(p)).catch(e=>{allSeries=null;throw e;});
 return allSeries;
}
function saveToggle(id){const isSaved=bookmarks.includes(id);bookmarks=isSaved?bookmarks.filter(x=>x!==id):[...bookmarks,id];try{localStorage.setItem('crypto-survivor-reading-list-v1',JSON.stringify(bookmarks));}catch{/* session remains usable */}renderArchive();if(activeEvent)renderDetail(activeEvent,false);}
function bookmarkButton(id){const on=bookmarks.includes(id),b=btn(on?'Saved ✓':'Save +','bookmark',()=>saveToggle(id));b.setAttribute('aria-pressed',String(on));b.setAttribute('aria-label',(on?'Remove saved event: ':'Save event: ')+ARCHIVE.find(e=>e.id===id).title);return b;}
function csvDownload(name,text){const blob=new Blob([text],{type:'text/csv;charset=utf-8'}),url=URL.createObjectURL(blob),a=el('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),20000);}
function opt(parent,value,label){const option=el('option','',label);option.value=value;parent.append(option);}
function renderHome(){
 $('eventStat').textContent=number(ARCHIVE.length);$('netStat').textContent=number(new Set(ARCHIVE.map(e=>e.network)).size);
 for(const era of ERAS){const a=link('','#archive?era='+era.id,'era-card');a.style.setProperty('--era',era.color);const count=ARCHIVE.filter(e=>e.era===era.id).length;a.append(el('span','kicker',era.years+' / '+count+' EVENTS'),el('h3','',era.title),el('p','',ERA_NOTES[era.id].thesis),el('small','','Explore chapter →'));$('homeEras').append(a);opt($('eraFilter'),era.id,era.years+' · '+era.title);}
 CATEGORIES.forEach(c=>opt($('categoryFilter'),c.id,c.name));
 [...new Set(ARCHIVE.map(e=>e.network))].sort().forEach(n=>opt($('networkFilter'),n,n));
}
function filters(){return {query:$('search').value,era:$('eraFilter').value,category:$('categoryFilter').value,network:$('networkFilter').value,savedOnly:$('savedOnly').checked,saved:bookmarks};}
function renderArchive(){
 const rows=searchArchive(ARCHIVE,filters()),list=$('archiveList');list.replaceChildren();$('archiveCount').textContent=rows.length+' of '+ARCHIVE.length+' events · '+bookmarks.length+' saved';
 if(!rows.length)list.append(el('div','empty','No matching milestones. Try another keyword or clear your filters.'));
 for(const e of rows){const a=el('article','event');a.dataset.event=e.id;a.style.setProperty('--cat',color(e));
 const top=el('div','event-top');top.append(el('time','event-date',e.date),el('span','tag',e.network+' · '+category(e)));
 a.append(top,el('h3','',e.title),el('p','',e.desc));const bottom=el('div','event-bottom');bottom.append(btn('Read event →','event-button',()=>navigate('archive?event='+encodeURIComponent(e.id))),bookmarkButton(e.id));a.append(bottom);list.append(a);}
 $('exportArchive').disabled=!rows.length;
}
function resetFilters(){for(const id of ['eraFilter','categoryFilter','networkFilter'])$(id).value='all';$('search').value='';$('savedOnly').checked=false;renderArchive();}
function renderDetail(id,scroll=true){
 const e=ARCHIVE.find(e=>e.id===id),d=$('archiveDetail');if(!e){d.hidden=true;activeEvent=null;return;}
 activeEvent=id;d.hidden=false;d.replaceChildren();d.style.setProperty('--cat',color(e));
 const header=el('div','header-detail'),txt=el('div');txt.append(el('span','kicker',e.date+' / '+e.network+' / '+category(e)),el('h2','',e.title),el('span','muted',e.ja));header.append(txt,btn('Close ×','btn small',()=>navigate('archive')));d.append(header,el('h3','','What happened'),el('p','',e.desc),el('h3','','Why it matters'),el('p','',e.why),el('h3','','Chapter'),el('p','',ERA_NOTES[e.era].thesis+' · '+eraBy(e.era).years));
 const bounds=eventBounds(e.date),ctx=el('p','muted','Loading market context…');d.append(el('h3','','Market context'),ctx);
 getData().then(data=>{if(activeEvent!==id||!ctx.isConnected)return;if(!bounds.exact){ctx.textContent='This source identifies a month or year, not an exact day. Use the market window to inspect that period; no arbitrary event-day price is assigned.';return;}const values=Object.keys(data).map(k=>{const p=at(data[k],bounds.start);return ASSETS[k].symbol+': '+(p?money(p.value):'no observation');});ctx.textContent=bounds.start+' UTC · '+values.join(' · ')+' · Illustrative observations, not causal evidence.';}).catch(()=>{ctx.textContent='Market snapshot unavailable. Original historical source remains accessible.';});
 const actions=el('div','detail-actions'),windowStart=shift(bounds.start,-15),windowEnd=shift(bounds.end,15);
 actions.append(link(e.label+' ↗',e.source,'btn lime'),btn('Chart around this event','btn',()=>navigate('market?start='+windowStart+'&end='+windowEnd)),bookmarkButton(id));const copy=btn('Copy event link','btn',async()=>{try{await navigator.clipboard.writeText(location.origin+location.pathname+'#archive?event='+encodeURIComponent(id));copy.textContent='Copied ✓';}catch{const t=el('input');t.readOnly=true;t.value=location.origin+location.pathname+'#archive?event='+encodeURIComponent(id);d.append(t);t.select();copy.textContent='Select link below';}});actions.append(copy);d.append(actions);
 if(scroll){d.tabIndex=-1;d.focus({preventScroll:true});d.scrollIntoView({block:'start'});}
}
function currentRoute(){let raw=location.hash.slice(1)||'home';let [page,query='']=raw.split('?');return {page:pages.includes(page)?page:'home',params:new URLSearchParams(query)};}
function navigate(hash){if(location.hash==='#'+hash)route();else location.hash=hash;}
async function route(){
 const {page,params}=currentRoute(),changed=active!==page;active=page;
 pages.forEach(p=>$(p).hidden=p!==page);document.querySelectorAll('[data-page]').forEach(a=>a.dataset.page===page?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
 if(changed)window.scrollTo({top:0,behavior:'instant'});
 if(page==='archive'){if(params.get('era')&&ERAS.some(x=>x.id===params.get('era'))){resetFilters();$('eraFilter').value=params.get('era');}renderArchive();const id=params.get('event');if(id)renderDetail(id);else{activeEvent=null;$('archiveDetail').hidden=true;}}
 if(page==='market'){const has=Boolean(params.get('start')&&params.get('end'));await initMarket(has?params:null);}
 if(page==='compare')await renderCompare();
 if(page==='simulator')await initSimulator();
}
for(const id of ['eraFilter','categoryFilter','networkFilter','savedOnly'])$(id).addEventListener('change',renderArchive);
$('search').addEventListener('input',renderArchive);$('clearFilters').onclick=resetFilters;
$('exportArchive').onclick=()=>csvDownload('crypto-survivor-archive.csv',csv(searchArchive(ARCHIVE,filters()).map(e=>[e.date,e.title,e.network,category(e),e.desc,e.why,e.source]),['date','title','subject','theme','summary','context','source']));
function limits(input,start,end){input.min=start;input.max=end;}
async function initMarket(params){
 try{const data=await getData();if(active!=='market')return;const series=data[asset],first=series[0].date,last=series.at(-1).date;
 for(const id of ['startDate','endDate','inspectDate'])limits($(id),first,last);
 if(params){const start=params.get('start'),end=params.get('end');$('startDate').value=start<first?first:start;$('endDate').value=end>last?last:end;if(end<first||start>last){$('startDate').value=first;$('endDate').value=last;renderMarket(data);$('marketStatus').textContent='This event falls outside available market data. Showing the available series instead.';return;}}
 else if(!$('startDate').value||$('startDate').value<first||$('startDate').value>last||$('endDate').value<first||$('endDate').value>last){$('startDate').value=first;$('endDate').value=last;}
 renderMarket(data);
 }catch(e){$('marketStatus').textContent='Unable to load historical data. Reload the page to retry.';$('marketBody').hidden=true;}
}
document.querySelectorAll('[data-asset]').forEach(b=>b.onclick=async()=>{asset=b.dataset.asset;document.querySelectorAll('[data-asset]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));$('startDate').value='';$('endDate').value='';await initMarket(null);});
document.querySelectorAll('[data-range]').forEach(b=>b.onclick=async()=>{try{const data=await getData(),s=data[asset],first=s[0].date,last=s.at(-1).date;let start=first,end=last;if(b.dataset.range!=='all'){const[a,z]=b.dataset.range.split('-');start=a+'-01-01';end=z+'-12-31';if(start<first)start=first;if(end>last)end=last;}$('startDate').value=start;$('endDate').value=end;renderMarket(data);}catch(e){$('marketStatus').textContent=e.message;}});
$('applyMarket').onclick=async()=>{try{renderMarket(await getData());}catch(e){$('marketStatus').textContent=e.message;}};
$('scale').onchange=()=>{if(marketRows.length)drawChart(marketRows);};
$('inspectDate').onchange=()=>{if(!marketRows.length)return;const date=$('inspectDate').value,p=at(marketRows,date);if(p)selectChartPoint(p);else{$('chartReadout').textContent='No observation';$('chartDate').textContent=date+' UTC · no recorded price for this date';$('chartCursor')?.setAttribute('visibility','hidden');$('chartMarker')?.setAttribute('visibility','hidden');}};
$('priceCSV').onclick=()=>csvDownload('crypto-survivor-'+asset+'-range.csv',csv(marketRows.map(p=>[p.date,p.value]),['utc_date','usd']));
function renderMarket(data){
 try{
 const start=$('startDate').value,end=$('endDate').value,series=data[asset];
 if(start<series[0].date||end>series.at(-1).date)throw Error('Date range must be inside available data coverage.');
 const rows=interval(series,start,end),m=metrics(rows,start,end);if(!m)throw Error('No price observations in the chosen range.');
 marketRows=rows;marketMetrics=m;$('marketBody').hidden=false;$('marketStatus').textContent='Showing '+number(m.observations)+' observed dates · '+m.first.date+' to '+m.last.date+' · '+number(m.missing)+' missing date'+(m.missing===1?'':'s')+' (no interpolation).';
 $('marketMetrics').replaceChildren(metric('First observation',money(m.first.value),m.first.date),metric('Last observation',money(m.last.value),m.last.date),metric('Observed return',pct(m.ret),'Price change, no costs',m.ret>=0?'pos':'neg'),metric('Max drawdown',pct(m.maxDD),'Observed peak to later trough','neg'));
 $('sourceMethod').replaceChildren(el('span','',ASSETS[asset].method+' Source: '),link(ASSETS[asset].source,ASSETS[asset].url,'source-link'));
 limits($('inspectDate'),start,end);$('chartLabel').textContent=ASSETS[asset].symbol+' / USD · '+($('scale').value==='log'?'LOG SCALE':'LINEAR');
 const events=ARCHIVE.filter(e=>{const a=eventBounds(e.date);return a.start<=end&&a.end>=start;});$('marketEvents').replaceChildren();
 if(!events.length)$('marketEvents').append(el('p','muted','No curated milestones within this window.'));
 for(const e of events){const b=btn('','',()=>navigate('archive?event='+e.id));b.append(el('span','',e.title),el('time','',e.date));$('marketEvents').append(b);}
 const risk=$('marketRisk');risk.replaceChildren();for(const[label,value] of [['Lowest observed',money(m.low.value)+' · '+m.low.date],['Highest observed',money(m.high.value)+' · '+m.high.date],['Drawdown peak',m.ddPeak.date],['Drawdown trough',m.ddTrough.date],['Annualized return (≥1 year)',m.cagr===null?'Not applicable':pct(m.cagr)]]){const div=el('div');div.append(el('span','',label),el('strong','',value));risk.append(div);}
 drawChart(rows);
 }catch(e){$('marketStatus').textContent=e.message;$('marketBody').hidden=true;marketRows=[];}
}
const NS='http://www.w3.org/2000/svg';const svg=(tag,attrs={})=>{const n=document.createElementNS(NS,tag);for(const[k,v]of Object.entries(attrs))n.setAttribute(k,String(v));return n;};
let chartMapping=null;
function chartFormat(v){return v>=1000000?'$'+(v/1e6).toFixed(1)+'m':v>=1000?'$'+(v/1000).toFixed(v>=10000?0:1)+'k':v>=1?'$'+v.toFixed(v>=10?0:1):'$'+v.toFixed(2);}
function drawChart(rows){
 const host=$('chart');if(host.clientWidth<10)return;
 const W=Math.max(270,host.clientWidth),H=host.clientHeight||270,L=W<400?42:66,R=14,T=8,B=26,plotW=W-L-R,plotH=H-T-B;
 const useLog=$('scale').value==='log',transform=v=>useLog?Math.log(v):v,untransform=v=>useLog?Math.exp(v):v;
 const t0=Date.parse(rows[0].date),t1=Date.parse(rows.at(-1).date),timespan=Math.max(86400000,t1-t0);
 let vals=rows.map(p=>transform(p.value)),min=Math.min(...vals),max=Math.max(...vals);if(max===min){min-=useLog?.1:Math.max(.001,max*.05);max+=useLog?.1:Math.max(.001,max*.05);}const span=max-min;min-=span*.04;max+=span*.04;if(!useLog)min=Math.max(0,min);
 const x=p=>L+(Date.parse(p.date)-t0)/timespan*plotW,y=p=>T+(max-transform(p.value))/(max-min)*plotH;
 const root=svg('svg',{viewBox:'0 0 '+W+' '+H,role:'img','aria-label':ASSETS[asset].label+' '+(useLog?'logarithmic':'linear')+' price chart. Use the date selector to inspect exact values.'});
 const defs=svg('defs'),grad=svg('linearGradient',{id:'chartFill',x1:'0',x2:'0',y1:'0',y2:'1'});grad.append(svg('stop',{'stop-color':ASSETS[asset].color,'stop-opacity':.20,offset:'0%'}),svg('stop',{'stop-color':ASSETS[asset].color,'stop-opacity':.015,offset:'100%'}));defs.append(grad);root.append(defs);
 for(let i=0;i<5;i++){const yy=T+plotH*i/4,l=svg('line',{x1:L,x2:W-R,y1:yy,y2:yy,stroke:'#314234','stroke-dasharray':'3 5'}),text=svg('text',{x:L-6,y:yy+4,'text-anchor':'end',fill:'#a3b2a1','font-size':W<400?9:11});text.textContent=chartFormat(untransform(max-(max-min)*i/4));root.append(l,text);}
 const ticks=W<450?3:5;
 for(let i=0;i<ticks;i++){const xx=L+plotW*i/(ticks-1),date=new Date(t0+(t1-t0)*i/(ticks-1)).toISOString().slice(0,10),txt=svg('text',{x:xx,y:H-5,'text-anchor':i===0?'start':i===ticks-1?'end':'middle','font-size':10,fill:'#a3b2a1'});txt.textContent=timespan>365*86400000?date.slice(0,7):date.slice(5);root.append(txt);}
 let paths=[],path='',first=null,prev=null,segLast=null;for(const p of rows){if(prev&&days(prev.date,p.date)>1){paths.push({d:path,first,last:segLast});path='';first=null;}if(!first)first=p;path+=(path?'L':'M')+x(p).toFixed(2)+','+y(p).toFixed(2);prev=p;segLast=p;}if(first)paths.push({d:path,first,last:segLast});
 for(const part of paths){root.append(svg('path',{d:part.d+'L'+x(part.last).toFixed(2)+','+(H-B)+'L'+x(part.first).toFixed(2)+','+(H-B)+'Z',fill:'url(#chartFill)'}),svg('path',{d:part.d,stroke:ASSETS[asset].color,'stroke-width':1.5,fill:'none','stroke-linejoin':'round','stroke-linecap':'round'}));if(part.first===part.last)root.append(svg('circle',{cx:x(part.first),cy:y(part.first),r:2,fill:ASSETS[asset].color}));}
 const cursor=svg('line',{id:'chartCursor',stroke:'#c7f480','stroke-width':1,'stroke-dasharray':'3 3',y1:T,y2:H-B}),mark=svg('circle',{id:'chartMarker',r:4,fill:ASSETS[asset].color,stroke:'#101711','stroke-width':2});root.append(cursor,mark);
 const area=svg('rect',{x:L,y:T,width:plotW,height:plotH,fill:'transparent'});root.append(area);host.replaceChildren(root);chartMapping={x,y};const setFromPointer=e=>{const box=root.getBoundingClientRect(),rx=(e.clientX-box.left)*W/box.width,frac=Math.max(0,Math.min(1,(rx-L)/plotW)),date=new Date(t0+(t1-t0)*frac).toISOString().slice(0,10),i=lowerBound(rows,date);const a=rows[Math.max(0,i-1)],b=rows[Math.min(rows.length-1,i)],p=Math.abs(days(a.date,date))<=Math.abs(days(b.date,date))?a:b;selectChartPoint(p);};area.addEventListener('pointermove',setFromPointer);area.addEventListener('pointerdown',setFromPointer);
 $('chartLabel').textContent=ASSETS[asset].symbol+' / USD · '+(useLog?'LOG SCALE':'LINEAR');selectChartPoint(at(rows,$('inspectDate').value)||rows.at(-1));
}
function selectChartPoint(p){if(!chartMapping)return;const {x,y}=chartMapping,c=$('chartCursor'),m=$('chartMarker');if(c){c.setAttribute('x1',x(p));c.setAttribute('x2',x(p));c.setAttribute('visibility','visible');}if(m){m.setAttribute('cx',x(p));m.setAttribute('cy',y(p));m.setAttribute('visibility','visible');}$('chartReadout').textContent=money(p.value);$('chartDate').textContent=p.date+' UTC · observed price';$('inspectDate').value=p.date;}
let resizeTimer;window.addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{if(active==='market'&&marketRows.length)drawChart(marketRows);},80);});
async function renderCompare(){
 const cards=$('eraCompare');cards.replaceChildren();const body=$('compareTable').tBodies[0];body.replaceChildren();compareRows=[];
 for(const era of ERAS){const note=ERA_NOTES[era.id],card=el('article','era-card');card.style.setProperty('--era',era.color);card.append(el('div','kicker',era.years+' / '+ARCHIVE.filter(e=>e.era===era.id).length+' EVENTS'),el('h3','',note.thesis),el('p','',note.body));const lesson=el('p','lesson');lesson.append(el('strong','','Research lesson: '),document.createTextNode(note.lesson));card.append(lesson,link('Explore '+era.years+' →','#archive?era='+era.id,'source-link'));cards.append(card);}
 try{const data=await getData();if(active!=='compare')return;
 for(const era of ERAS){const [from,to]=era.years.split('–'),start=from+'-01-01',end=to+'-12-31';
 for(const key of Object.keys(ASSETS)){const range=interval(data[key],start,end),m=metrics(range,start,end),tr=el('tr');const partial=m&&(m.missing>0||m.first.date>start||m.last.date<end);
 const vals=[era.years,ASSETS[key].symbol,m?m.first.date+' — '+m.last.date+(partial?' (partial)':''):'No coverage',m?pct(m.ret):'—',m?pct(m.maxDD):'—',m?number(m.observations):'0'];vals.forEach((v,i)=>{const td=el('td',i===3&&m?(m.ret>=0?'pos':'neg'):i===4&&m?'neg':'',v);tr.append(td);});body.append(tr);compareRows.push([era.years,ASSETS[key].symbol,m?.first.date||'',m?.last.date||'',m?.ret??'',m?.maxDD??'',m?.observations??0,m?.missing??'',partial?'partial':m?'full':'unavailable']);}}
 $('compareCSV').disabled=false;
 }catch(e){const tr=el('tr'),td=el('td','','Market data could not be loaded. The editorial chapters remain available.');td.colSpan=6;tr.append(td);body.append(tr);$('compareCSV').disabled=true;}
}
$('compareCSV').onclick=()=>csvDownload('crypto-survivor-era-comparison.csv',csv(compareRows,['era','asset','first_utc_date','last_utc_date','return_fraction','max_drawdown_fraction','observations','missing_dates','coverage']));
async function initSimulator(){
 try{const data=await getData();if(active!=='simulator')return;const s=data[$('simAsset').value],first=s[0].date,last=s.at(-1).date;
 for(const id of ['simStart','simEnd'])limits($(id),first,last);if($('simStart').value<first)$('simStart').value=first;if($('simEnd').value>last)$('simEnd').value=last;
 if(!lastSimulation)calculateSimulation(data);
 }catch(e){$('simError').textContent='Historical prices could not be loaded. Reload to try again.';}
}
$('simAsset').onchange=async()=>{lastSimulation=null;await initSimulator();};
$('calculate').onclick=async()=>{try{calculateSimulation(await getData());}catch(e){$('simError').textContent=e.message;}};
function calculateSimulation(data){
 try{const key=$('simAsset').value,start=$('simStart').value,end=$('simEnd').value,series=data[key],budget=Number($('budget').value),fee=Number($('fee').value);
 if(start<series[0].date||end>series.at(-1).date)throw Error('Select dates within '+series[0].date+' to '+series.at(-1).date+'.');
 const s=simulate(series,start,end,budget,fee);lastSimulation=s;$('simError').textContent='';const results=$('simResults');results.replaceChildren(el('h2','',ASSETS[key].symbol+' · '+money(budget)),el('p','muted',s.m.first.date+' — '+s.m.last.date+' · '+number(s.m.observations)+' observed dates'));
 const comparison=el('div','sim-compare'),max=Math.max(s.lumpValue,s.dcaValue,s.budget);
 for(const [title,value,ret,sub]of [['Lump sum',s.lumpValue,s.lumpReturn,'Units acquired: '+s.lumpUnits.toFixed(8)],['Monthly allocation',s.dcaValue,s.dcaReturn,'Unspent cash: '+money(s.cash)]]){
 const card=el('div','sim-card'),bar=el('div','sim-bar'),fill=el('i');fill.style.width=Math.max(0,value/max*100)+'%';bar.append(fill);card.append(el('span','',title),el('strong','',money(value)),el('span',ret>=0?'pos':'neg',pct(ret)),bar,el('span','',sub));comparison.append(card);}
 const difference=s.dcaValue-s.lumpValue;results.append(comparison,el('p','',difference===0?'Both strategies have the same ending value.':(difference>0?'Monthly allocation':'Lump sum')+' finished '+money(Math.abs(difference))+' ahead in this historical scenario.'),el('p','muted','Observed underlying maximum drawdown: '+pct(s.m.maxDD)+' · Monthly purchases: '+s.ledger.filter(x=>x.price!==null).length+' / '+s.dates.length+' · Monthly buy fees: '+money(s.fees)+'. Source: '+ASSETS[key].source+'. No forecast or execution guarantee.'));
 const ledger=$('ledgerBody');ledger.replaceChildren();for(const row of s.ledger){const tr=el('tr');[row.requested,row.date||'—',row.price===null?'—':money(row.price),money(row.allocation),money(row.fee),row.units.toFixed(8),row.status].forEach(v=>tr.append(el('td','',v)));ledger.append(tr);}$('simLedger').hidden=false;
 }catch(e){lastSimulation=null;$('simError').textContent=e.message;$('simLedger').hidden=true;$('simResults').replaceChildren(el('h2','','Choose a valid scenario.'));}
}
$('ledgerCSV').onclick=()=>{if(lastSimulation){const s=lastSimulation;csvDownload('crypto-survivor-investment-ledger.csv',csv(s.ledger.map(r=>[r.requested,r.date,r.price,r.allocation,r.fee,r.units,r.status]),['scheduled_date','observed_date','usd_price','usd_allocated','usd_fee','asset_units','status']));}};
renderHome();renderArchive();window.addEventListener('hashchange',route);route();
