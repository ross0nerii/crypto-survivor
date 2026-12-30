export const ASSETS={
 btc:{label:'Bitcoin',symbol:'BTC',source:'Bitcoin Price Archive (Jon Hodl; mempool.space)',url:'https://github.com/Jon-Hodl/Bitcoin-Price-Archive',method:'Archived daily USD close. Not a single venue execution quote.',license:'MIT (archive)',color:'#ffbd75'},
 eth:{label:'Ethereum',symbol:'ETH',source:'Open Prices / FairOnChain, Chainlink ETH/USD',url:'https://fair.deepmining.ch/ethereum',method:'Last valid Chainlink oracle observation in each UTC day, rounded to six decimals. Not an exchange closing price.',license:'CC BY-SA 4.0 (derived series)',color:'#a9a7ff'}
};
export const DAY=86400000;
export function isDate(s){return /^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s+'T00:00:00Z'))&&new Date(s+'T00:00:00Z').toISOString().slice(0,10)===s;}
export function shift(date,n){return new Date(Date.parse(date+'T00:00:00Z')+n*DAY).toISOString().slice(0,10);}
export function days(a,b){return (Date.parse(b+'T00:00:00Z')-Date.parse(a+'T00:00:00Z'))/DAY;}
export function parseSeries(csv){
 const lines=csv.trim().split(/\r?\n/);if(lines.shift()!=='date,usd')throw Error('Unexpected price file format.');
 const out=lines.map((line,i)=>{const [date,raw,...rest]=line.split(',');const value=Number(raw);if(rest.length||!isDate(date)||!Number.isFinite(value)||value<=0)throw Error('Invalid price row '+(i+2));return {date,value};});
 if(!out.length||out.some((p,i)=>i>0&&out[i-1].date>=p.date))throw Error('Price dates must be unique and chronological.');return out;
}
export function lowerBound(series,date){let l=0,r=series.length;while(l<r){const m=l+r>>>1;if(series[m].date<date)l=m+1;else r=m;}return l;}
export function at(series,date){const p=series[lowerBound(series,date)];return p?.date===date?p:null;}
export function interval(series,start,end){
 if(!isDate(start)||!isDate(end)||start>end)throw Error('Choose a valid date range.');
 return series.slice(lowerBound(series,start),lowerBound(series,shift(end,1)));
}
export function metrics(rows,requestedStart=rows[0]?.date,requestedEnd=rows.at(-1)?.date){
 if(!rows.length)return null;
 const first=rows[0],last=rows.at(-1);let peak=first,trough=first,maxDD=0,ddPeak=first,ddTrough=first,low=first,high=first;
 for(const p of rows){if(p.value>peak.value)peak=p;if(p.value>high.value)high=p;if(p.value<low.value)low=p;const dd=p.value/peak.value-1;if(dd<maxDD){maxDD=dd;ddPeak=peak;ddTrough=p;}}
 const elapsed=days(first.date,last.date),ret=last.value/first.value-1;
 return {first,last,low,high,ret,maxDD,ddPeak,ddTrough,observations:rows.length,missing:days(requestedStart,requestedEnd)+1-rows.length,elapsed,cagr:elapsed>=365?Math.pow(last.value/first.value,365.2425/elapsed)-1:null};
}
export function monthStarts(start,end){
 if(!isDate(start)||!isDate(end)||start>end)throw Error('Choose a valid date range.');
 const out=[start];let d=new Date(start+'T00:00:00Z');d.setUTCDate(1);d.setUTCMonth(d.getUTCMonth()+1);
 while(d.toISOString().slice(0,10)<=end){out.push(d.toISOString().slice(0,10));d.setUTCMonth(d.getUTCMonth()+1);}return out;
}
export function simulate(rows,start,end,budget,feePct){
 if(!Number.isFinite(budget)||budget<.01||budget>1e9)throw Error('Enter a budget from $0.01 to $1,000,000,000.');
 if(!Number.isFinite(feePct)||feePct<0||feePct>10)throw Error('Enter a fee between 0 and 10%.');
 const range=interval(rows,start,end),m=metrics(range,start,end);if(!m||m.observations<2)throw Error('At least two observed prices are required.');
 if(days(start,m.first.date)>7||days(m.last.date,end)>7)throw Error('One endpoint has no observation within seven days. Pick another range.');
 const f=feePct/100,dates=monthStarts(start,end),allocation=budget/dates.length,ledger=[];
 let units=0,spent=0,fees=0,cash=0;
 for(const requested of dates){
  const found=range[lowerBound(range,requested)];
  if(!found||days(requested,found.date)>7){cash+=allocation;ledger.push({requested,date:'',price:null,allocation,fee:0,units:0,status:'Unspent: no price within 7 days'});continue;}
  const fee=allocation*f,bought=(allocation-fee)/found.value;units+=bought;spent+=allocation;fees+=fee;ledger.push({requested,date:found.date,price:found.value,allocation,fee,units:bought,status:'Historical purchase'});
 }
 const lumpUnits=budget*(1-f)/m.first.value,lumpValue=lumpUnits*m.last.value,dcaValue=units*m.last.value+cash;
 return {m,budget,feePct,dates,ledger,cash,spent,fees,units,lumpUnits,lumpValue,dcaValue,lumpReturn:lumpValue/budget-1,dcaReturn:dcaValue/budget-1};
}
export function eventBounds(date){if(!/^\d{4}(\.\d{2}){0,2}$/.test(date))throw Error('Invalid event date');const p=date.split('.');const start=p.join('-')+(p.length===1?'-01-01':p.length===2?'-01':'');const end=p.length===3?start:p.length===1?p[0]+'-12-31':new Date(Date.UTC(+p[0],+p[1],0)).toISOString().slice(0,10);return{start,end,exact:p.length===3};}
export function searchArchive(events,{query='',era='all',category='all',network='all',savedOnly=false,saved=[]}={}){
 const q=query.toLowerCase().trim().split(/\s+/).filter(Boolean);
 return events.filter(e=>(era==='all'||e.era===era)&&(category==='all'||e.category===category)&&(network==='all'||e.network===network)&&(!savedOnly||saved.includes(e.id))&&q.every(t=>[e.title,e.ja,e.desc,e.jaDesc,e.why,e.date,e.network,e.category,e.label].join(' ').toLowerCase().includes(t)));
}
export function csv(rows,headers){return [headers,...rows].map(row=>row.map(value=>{const s=String(value??'');return /[",\r\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s;}).join(',')).join('\n')+'\n';}
