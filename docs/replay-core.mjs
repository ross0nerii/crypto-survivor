import {interval,lowerBound,isDate,days,eventBounds,csv} from './research-core.mjs';

export const VERSION=1;
export const INITIAL=10000, DEFAULT_FEE=.001;
export const SCENARIOS=[
 {id:'early-exchange',asset:'btc',title:'The exchange winter',start:'2014-01-15',end:'2014-04-15',tag:'Custody',description:'The early Bitcoin exchange ecosystem comes under pressure. Study how volatile market prices respond when trust is tested.',related:['gox']},
 {id:'ico-boom',asset:'btc',title:'The ICO cycle',start:'2017-11-01',end:'2018-02-15',tag:'Speculation',description:'Speculative demand meets new fundraising and token standards. A market-cycle lesson in position sizing.',related:['dai','erc721']},
 {id:'winter18',asset:'btc',title:'The 2018 winter',start:'2018-10-15',end:'2019-01-31',tag:'Bear market',description:'A long bear market tests patience and cash reserves while protocols continue to evolve.',related:['uni1']},
 {id:'march20-btc',asset:'btc',title:'The March 2020 shock',start:'2020-02-15',end:'2020-05-15',tag:'Macro shock',description:'A global liquidity shock and Bitcoin’s third halving occur inside a compressed ninety-day window.',related:['sol','halving20']},
 {id:'spring20-eth',asset:'eth',title:'DeFi dawn',start:'2020-04-08',end:'2020-07-15',tag:'Recovery',description:'After the March liquidity shock, programmable liquidity develops in a changing market. The window starts at the first day of continuous early ETH archive coverage, not at the March crash.',related:['halving20','uni2','dot','matic']},
 {id:'defi-summer',asset:'eth',title:'DeFi summer',start:'2020-07-01',end:'2020-10-15',tag:'Growth',description:'New composable protocols and governance distributions create a different kind of market cycle.',related:['bsc','uniairdrop']},
 {id:'spring21',asset:'btc',title:'The 2021 reversal',start:'2021-04-01',end:'2021-07-31',tag:'Volatility',description:'Navigate a sharp change in market conditions after a period of speculative enthusiasm.',related:['berlin','uni3']},
 {id:'terra',asset:'eth',title:'Terra and contagion',start:'2022-04-15',end:'2022-07-31',tag:'Contagion',description:'A stablecoin crisis and withdrawal freezes test confidence across the wider crypto market. ETH is the exposure here, not UST.',related:['terra','celsius']},
 {id:'merge',asset:'eth',title:'The Merge window',start:'2022-08-01',end:'2022-10-31',tag:'Protocol shift',description:'A major consensus transition takes place amid an uncertain market. Technology milestones and price returns are different things.',related:['nitro','merge']},
 {id:'ftx',asset:'btc',title:'The FTX collapse',start:'2022-10-15',end:'2023-01-15',tag:'Custody',description:'The failure of a large centralized exchange reshapes confidence. This simulation models BTC price exposure only, not trapped exchange balances.',related:['ftx']},
 {id:'banking23',asset:'eth',title:'The banking shock',start:'2023-02-15',end:'2023-05-15',tag:'Stablecoin risk',description:'Bank failures and a temporary stablecoin depeg expose links between traditional finance and crypto.',related:['usdc-depeg','arb','shapella']},
 {id:'etp24',asset:'btc',title:'The spot ETP era',start:'2023-12-01',end:'2024-04-30',tag:'Institutional adoption',description:'Spot Bitcoin ETP approval and the fourth halving occur in one window of market history.',related:['etp','dencun','halving24']},
 {id:'late26',asset:'btc',title:'The 2026 winter',start:'2026-09-01',end:'2026-12-28',tag:'Modern cycle',description:'Replay a recent episode in the historical archive, without assuming that past prices predict the next cycle.',related:['devcon','pqproof']}
];

export function seedHash(str){let n=2166136261;for(const c of String(str)){n^=c.charCodeAt(0);n=Math.imul(n,16777619);}return n>>>0;}
export function utcDay(now=new Date()){return now.toISOString().slice(0,10);}
export function pickDaily(day){if(!isDate(day))throw Error('Invalid challenge date');const n=seedHash('survivor-v1:'+day);return SCENARIOS[n%SCENARIOS.length];}

export function sharedChallenge(search,today=utcDay()){
 const p=new URLSearchParams(search),mode=p.get('mode');
 if(mode==='daily'){const day=p.get('day');return isDate(day)&&day<=today&&day>='2026-01-01'?{mode,day}:null;}
 const budget=Number(p.get('budget')),fee=Number(p.get('fee'));
 if(![1000,10000,50000].includes(budget)||![0,.001,.0025,.005].includes(fee))return null;
 const settings={budget,fee};
 if(mode==='random'){const seed=p.get('seed');return seed&&/^[a-zA-Z0-9-]{1,80}$/.test(seed)?{mode,seed,settings}:null;}
 if(mode==='story'){const scenarioId=p.get('scenario');return SCENARIOS.some(q=>q.id===scenarioId)?{mode,scenarioId,settings,blind:p.get('blind')==='1'}:null;}
 return null;
}
export function shareQuery(run){
 if(run.mode==='daily')return new URLSearchParams({mode:'daily',day:run.day}).toString();
 const p=new URLSearchParams({mode:run.mode,budget:String(run.settings.budget),fee:String(run.settings.fee)});
 if(run.mode==='random')p.set('seed',run.seed);
 else{p.set('scenario',run.scenarioId);p.set('blind',run.blind?'1':'0');}
 return p.toString();
}

export function randomWindow(all,seed){
 const n=seedHash(seed),assets=['btc','eth'],asset=assets[n%2],rows=all[asset];
 if(!rows||rows.length<150)throw Error('Not enough observations for a random window.');
 const startIndex=25+seedHash(seed+':offset')%(rows.length-25-91),steps=60+seedHash(seed+':duration')%31,endIndex=startIndex+steps;
 return {id:'random-'+n,asset,title:'Unseen market window',start:rows[startIndex].date,end:rows[endIndex].date,tag:'Random practice',description:'A deterministic historical window sampled from the bundled archive. The result is not representative of the whole market.',related:[]};
}
export function makeWindow(all,scenario){
 if(!scenario||!all[scenario.asset])throw Error('Invalid scenario.');
 const rows=all[scenario.asset],segment=interval(rows,scenario.start,scenario.end);
 if(segment.length<2)throw Error('Not enough prices in this window.');
 const i=lowerBound(rows,segment[0].date);
 return {scenario,rows:segment,context:rows.slice(Math.max(0,i-24),i),missing:days(scenario.start,scenario.end)+1-segment.length};
}
export function initialState(window,{budget=INITIAL,fee=DEFAULT_FEE}={}){
 if(!Number.isFinite(budget)||budget<100||budget>1e7||!Number.isFinite(fee)||fee<0||fee>.05)throw Error('Invalid virtual capital or fee.');
 return {index:0,budget,fee,cash:budget,units:0,fees:0,actions:[],trades:[],equity:[budget],done:false};
}
export function value(state,window){return state.cash+state.units*window.rows[state.index].value;}
export function benchmark(state,window){return state.budget*(1-state.fee)*window.rows[state.index].value/window.rows[0].value;}
export function drawdown(values){let peak=values[0],worst=0;for(const v of values){peak=Math.max(peak,v);if(peak>0)worst=Math.min(worst,v/peak-1);}return worst;}
export function stats(s,w){const equity=value(s,w),hold=benchmark(s,w),price=w.rows[s.index].value;
 return {equity,hold,pnl:equity-s.budget,returnPct:equity/s.budget-1,holdPct:hold/s.budget-1,edge:equity-hold,maxDD:drawdown([s.budget,...s.equity.flatMap((v,i)=>{const t=s.trades.find(t=>t.index===i);return t?[v+t.fee,v]:[v];})]),holdDD:drawdown([s.budget,...w.rows.slice(0,s.index+1).map(p=>s.budget*(1-s.fee)*p.value/w.rows[0].value)]),allocation:equity>0?s.units*price/equity:0,price,fees:s.fees,tradeCount:s.trades.length};}
export function trade(s,w,side,percent){
 if(s.done||s.index>=w.rows.length-1)throw Error('This replay has ended.');
 if(!['buy','sell'].includes(side)||![25,50,100].includes(percent))throw Error('Invalid trade.');
 if(s.trades.at(-1)?.index===s.index)throw Error('One trade per observed price. Advance first.');
 const price=w.rows[s.index].value,portion=percent/100;
 let cash=s.cash,units=s.units,fee,amount,quantity;
 if(side==='buy'){amount=cash*portion;if(amount<.01)throw Error('Not enough cash.');fee=amount*s.fee;quantity=(amount-fee)/price;cash-=amount;units+=quantity;}
 else {quantity=units*portion;amount=quantity*price;if(amount<.01)throw Error('Not enough asset.');fee=amount*s.fee;cash+=amount-fee;units-=quantity;}
 cash=Math.max(0,cash);units=Math.max(0,units);
 const record={index:s.index,date:w.rows[s.index].date,side,percent,price,amount,quantity,fee,cash,units};
 const next={...s,cash,units,fees:s.fees+fee,trades:[...s.trades,record],actions:[...s.actions,{kind:'trade',side,percent}]};
 return {...next,equity:[...s.equity.slice(0,-1),value(next,w)]};
}
export function advance(s,w,count){
 if(s.done)return s;
 if(!Number.isInteger(count)||count<1||count>200)throw Error('Invalid step.');
 const index=Math.min(s.index+count,w.rows.length-1),equity=[...s.equity];
 for(let i=s.index+1;i<=index;i++)equity.push(s.cash+s.units*w.rows[i].value);
 return {...s,index,equity,done:index===w.rows.length-1,actions:[...s.actions,{kind:'advance',count}]};
}
export function restore(w,settings,actions){
 if(!Array.isArray(actions)||actions.length>w.rows.length*2+2)throw Error('Invalid saved run.');
 let s=initialState(w,settings);
 for(const a of actions){
  if(s.done)throw Error('Invalid saved run after finish.');
  if(a.kind==='trade')s=trade(s,w,a.side,a.percent);
  else if(a.kind==='advance')s=advance(s,w,a.count);
  else throw Error('Invalid saved action.');
 }
 return s;
}
export function visiblePrices(s,w,blind=true){
 const initial=w.rows[0].value;
 return [...w.context,...w.rows.slice(0,s.index+1)].map((p,i)=>({x:i-w.context.length,date:blind&&!s.done?null:p.date,value:blind&&!s.done?p.value/initial*100:p.value}));
}
export function visibleEvents(archive,w,s,blind){
 if(blind&&!s.done)return [];
 const from=w.rows[0].date,to=w.rows[s.index].date;
 // A month- or year-level source is safely released only when the entire period has elapsed.
 return archive.filter(e=>{const b=eventBounds(e.date);return b.end>=from&&b.end<=to;});
}
export function journal(s,w,blind){
 const hidden=blind&&!s.done,initial=w.rows[0].value;
 return s.trades.map(t=>[t.index+1,hidden?'':t.date,t.side,t.percent,hidden?t.price/initial*100:t.price,t.amount.toFixed(2),t.fee.toFixed(2),t.cash.toFixed(2),(t.cash+t.units*t.price).toFixed(2)]);
}
export function journalCSV(s,w,blind){
 return csv(journal(s,w,blind),['observation','date','side','percent','price_or_index','notional_usd','fee_usd','cash_usd','equity_usd']);
}
