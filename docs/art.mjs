// Original line-art sigils, shared by the UI and deterministic PNG export.
const paths={
blocks:'M25 26h21v21H25z M54 26h21v21H54z M25 55h21v21H25z M54 55h21v21H54z M10 50h12m56 0h12M50 10v12m0 56v12',
diamond:'M50 12 79 48 50 62 21 48Z M50 68 79 54 50 88 21 54Z M50 12v50m0 6v20',
waves:'M10 40q10-18 20 0t20 0 20 0 20 0M10 55q10-18 20 0t20 0 20 0 20 0M10 70q10-18 20 0t20 0 20 0 20 0',
shards:'M50 10 69 36 50 50 31 36Z M50 50 86 43 75 78 50 90 25 78 14 43Z M50 50v40m0-40L14 43m36 7 36-7',
layers:'M50 15 86 35 50 55 14 35Z M14 48l36 20 36-20M14 61l36 20 36-20',
orbit:'M50 10v80M10 50h80M21 21l58 58M79 21 21 79 M50 29a21 21 0 1 1 0 42 21 21 0 1 1 0-42'
};
export function sigil(symbol){return '<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="50" cy="50" r="44" stroke-dasharray="2 5" opacity=".5"/><path d="'+(paths[symbol]??paths.orbit)+'"/></svg>';}
function line(c,points){c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();}
function circle(c,x,y,r){c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.stroke();}
function drawGlyph(c,symbol,x,y,size,color){
 c.save();c.translate(x,y);c.scale(size/100,size/100);c.strokeStyle=color;c.lineWidth=2;c.lineJoin='round';c.lineCap='round';
 c.setLineDash([2,4]);circle(c,50,50,45);c.setLineDash([]);
 switch(symbol){
  case'blocks':for(let x of[25,54])for(let y of[26,55])c.strokeRect(x,y,21,21);line(c,[[10,50],[22,50]]);line(c,[[78,50],[90,50]]);break;
  case'diamond':line(c,[[50,12],[79,48],[50,62],[21,48],[50,12],[50,62]]);line(c,[[50,68],[79,54],[50,88],[21,54],[50,68],[50,88]]);break;
  case'waves':for(let yy of[34,50,66]){c.beginPath();c.moveTo(12,yy);for(let i=0;i<4;i++){let x=12+i*19;c.quadraticCurveTo(x+9.5,yy+(i%2===0?-14:14),x+19,yy);}c.stroke();}break;
  case'shards':line(c,[[50,10],[69,36],[50,50],[31,36],[50,10]]);line(c,[[50,50],[86,43],[75,78],[50,90],[25,78],[14,43],[50,50],[50,90]]);break;
  case'layers':line(c,[[50,15],[86,35],[50,55],[14,35],[50,15]]);line(c,[[14,48],[50,68],[86,48]]);line(c,[[14,61],[50,81],[86,61]]);break;
  default:line(c,[[50,10],[50,90]]);line(c,[[10,50],[90,50]]);line(c,[[21,21],[79,79]]);line(c,[[79,21],[21,79]]);circle(c,50,50,21);
 }
 c.restore();
}
export function drawPassport(canvas,profile){
 const c=canvas.getContext('2d');if(!c)throw Error('Canvas unavailable');
 const W=canvas.width,H=canvas.height,color=profile.archetype.color;
 c.fillStyle='#101910';c.fillRect(0,0,W,H);
 const gradient=c.createLinearGradient(0,0,W,H);gradient.addColorStop(0,'#1d2b1f');gradient.addColorStop(.7,'#111a12');gradient.addColorStop(1,'#243323');c.fillStyle=gradient;c.fillRect(0,0,W,H);
 c.strokeStyle='#344333';c.lineWidth=1;for(let i=0;i<=W;i+=36){line(c,[[i,0],[i,H]]);}for(let i=0;i<=H;i+=36){line(c,[[0,i],[W,i]]);}
 c.strokeStyle=color;c.lineWidth=2;c.strokeRect(29,29,W-58,H-58);c.strokeStyle='#75876b';c.strokeRect(38,38,W-76,H-76);
 c.fillStyle=color;c.font='bold 25px monospace';c.fillText('CRYPTO SURVIVOR',64,91);c.textAlign='right';c.fillText('FIELD PASS / 2026.12',W-64,91);c.textAlign='left';
 c.strokeStyle='#677962';line(c,[[64,116],[W-64,116]]);
 c.fillStyle='#b8c5b3';c.font='23px monospace';c.fillText('YOUR SELF-REPORTED CRYPTO STORY',64,170);
 c.fillStyle='#f2f1e7';c.font='bold 73px Arial';c.fillText(profile.archetype.name,62,264,760);
 c.fillStyle=color;c.font='bold 122px Arial';c.fillText(profile.first?String(profile.first.year):'NEW',60,397,700);
 c.fillStyle='#b8c5b3';c.font='22px monospace';c.fillText(profile.first?'EARLIEST SELECTED YEAR':'YOUR FIRST CHAPTER IS AHEAD',64,443,730);
 drawGlyph(c,profile.archetype.symbol,820,162,300,color);
 c.fillStyle=color;c.font='bold 35px monospace';c.fillText(profile.count+'/'+profile.total+' MOMENTS',64,505);c.textAlign='right';c.fillText(profile.eraCount+'/'+profile.eras.length+' ERAS',W-64,505);c.textAlign='left';
 c.strokeStyle='#677962';line(c,[[64,525],[W-64,525]]);
 for(let i=0;i<profile.eras.length;i++){
  const era=profile.eras[i],x=64+i*180,y=549,stamped=era.marked>0,ink=stamped?era.color:'#657463';
  c.strokeStyle=ink;c.lineWidth=2;c.setLineDash([5,4]);c.strokeRect(x,y,166,210);c.setLineDash([]);
  drawGlyph(c,era.symbol,x+37,y+12,92,ink);c.fillStyle=ink;c.textAlign='center';c.font='bold 19px monospace';c.fillText(era.years,x+83,y+128,150);c.font='24px Arial';c.fillText(era.marked+'/'+era.total,x+83,y+167);c.font='15px monospace';c.fillText(stamped?'MARKED':'UNMARKED',x+83,y+190);
 }
 c.textAlign='left';c.fillStyle='#b8c5b3';c.font='20px monospace';c.fillText('MEMORIES ONLY · NO WALLET PROOF · NO FINANCIAL DATA',64,808,W-128);
 c.fillStyle=color;c.font='bold 25px Arial';c.fillText('History leaves a mark.',64,849);c.textAlign='right';c.fillText('@tenitoka_eth',W-64,849);c.textAlign='left';
}
