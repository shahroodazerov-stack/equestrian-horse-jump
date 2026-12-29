// What stands on the boards of light in Bercy. The show has its own marks on them. Ours sit in the same places and
// have the same sizes and colours: orange panels cut like an arrow, white letters on nearly black. The name of the
// hall comes from content/hall-name.ts.
import {pair} from './bercy-pair'
import {field,page,strip,type Cell} from './real/sheet'
import {hallName} from '../../content/hall-name'
type C=CanvasRenderingContext2D
const hallTitle=hallName.toUpperCase(),halves=hallTitle.split(' ')
const night='#15161b',orange='#f0401f',red='#e23122',ink='#f4f3ef',wide="'Saira Variable','Barlow Condensed',Arial,sans-serif"
const say=(c:C,s:string,x:number,y:number,size:number,o:{weight?:number,colour?:string,align?:CanvasTextAlign,gap?:number,max?:number,stretch?:CanvasFontStretch}={})=>{
 c.font=`${o.weight??700} ${size}px ${wide}`;c.fontStretch=o.stretch??'expanded';c.letterSpacing=(o.gap??0)+'px';c.textAlign=o.align??'left';c.textBaseline='alphabetic';c.fillStyle=o.colour??ink;c.fillText(s,x,y,o.max)
}
// The mark of the show: a fence of three rails seen from the side of the wing.
export function mark(c:C,x:number,y:number,h:number,colour=ink){
 c.save();c.translate(x,y);c.scale(h/100,h/100);c.strokeStyle=c.fillStyle=colour;c.lineWidth=13;c.lineCap='butt'
 c.beginPath();c.moveTo(12,100);c.lineTo(12,46);c.bezierCurveTo(12,16,34,6,66,6);c.stroke()
 for(const [a,b,v] of [[30,78,40],[30,78,66],[30,66,92]])c.fillRect(a,v-6.5,b-a,13)
 c.restore()
}
const lockup=(c:C,x:number,y:number,h:number,colour=ink)=>{mark(c,x,y,h,colour);say(c,'GP PARIS',x+h*.98,y+h*.50,h*.56,{weight:800,colour,max:h*3.5});say(c,hallTitle,x+h*1.0,y+h*.93,h*.235,{weight:600,colour,gap:h*.012,max:h*3.4})}
// An orange panel that ends in an arrow, with two thin ones running ahead of it.
function arrow(c:C,x:number,w:number,h:number,back=false){
 const tip=h*.30,p=(a:number,b:number,k:number)=>{c.beginPath();if(back){c.moveTo(x+w-a,0);c.lineTo(x+w-b,0);c.lineTo(x+w-b-k,h/2);c.lineTo(x+w-b,h);c.lineTo(x+w-a,h);c.lineTo(x+w-a-(a?k:0),h/2)}else{c.moveTo(x+a,0);c.lineTo(x+b,0);c.lineTo(x+b+k,h/2);c.lineTo(x+b,h);c.lineTo(x+a,h);c.lineTo(x+a+(a?k:0),h/2)}c.closePath();c.fill()}
 c.fillStyle=orange;p(0,w-tip*1.9,tip);c.fillStyle=red;p(w-tip*1.74,w-tip*1.5,tip);p(w-tip*1.34,w-tip*1.12,tip)
}
// Round the ring: orange with the mark, black with the mark, the name of the hall, over 10.4 m.
export const board=(c:C,w:number,h:number)=>{
 c.fillStyle=night;c.fillRect(0,0,w,h);const m=w/10.4
 arrow(c,0,3.1*m,h);lockup(c,.42*m,h*.21,h*.60)
 lockup(c,3.75*m,h*.27,h*.48)
 say(c,hallTitle,6.35*m,h*.60,h*.235,{weight:700,gap:h*.018})
 // The next one stands a little further on, as they were hung.
 c.fillStyle=red;for(const k of [0,1]){const x=9.55*m+k*.16*m;c.beginPath();c.moveTo(x+.18*m,h*.34);c.lineTo(x,h*.5);c.lineTo(x+.18*m,h*.66);c.lineTo(x+.26*m,h*.66);c.lineTo(x+.09*m,h*.5);c.lineTo(x+.26*m,h*.34);c.fill()}
}
// While a horse comes in: red arrows on black, all the way round.
export const arrows=(c:C,w:number,h:number)=>{
 c.fillStyle='#0c0b0d';c.fillRect(0,0,w,h);c.fillStyle=red;c.fillRect(0,0,w,h*.035);c.fillRect(0,h*.965,w,h*.035)
 const n=12;for(let i=0;i<n;i++){const x=(i+.4)*w/n,a=h*.27;c.beginPath();c.moveTo(x+a,h*.2);c.lineTo(x,h*.5);c.lineTo(x+a,h*.8);c.lineTo(x+a*1.45,h*.8);c.lineTo(x+a*.5,h*.5);c.lineTo(x+a*1.45,h*.2);c.fill()}
}
// Along the balcony, over 20.8 m and 1.26 m high: a metre has half as many pixels along it as up it, so everything is
// drawn narrower by that much.
const slim=(c:C,w:number,h:number,long:number,high:number)=>{const k=w/long/(h/high);c.scale(k,1);return w/k}
export const ribbon=(c:C,w:number,h:number)=>{
 w=slim(c,w,h,20.8,1.26);c.fillStyle=night;c.fillRect(0,0,w,h);const m=w/20.8,H=h*.95,two=(x:number)=>{say(c,'GRAND PRIX DE PARIS',x,h*.36,h*.20,{weight:800,align:'center',max:3.3*m});say(c,'1,60 m  ·  avec barrage',x,h*.61,h*.17,{weight:600,align:'center',max:2.9*m});say(c,'2 DÉCEMBRE 2026',x,h*.84,h*.15,{weight:800,align:'center',colour:red,max:2.2*m})}
 lockup(c,.7*m,h*.20,h*.55);two(6.4*m);c.save();c.translate(0,h*.025);arrow(c,8.7*m,3.9*m,H);c.restore();lockup(c,9.05*m,h*.20,h*.55);lockup(c,13.2*m,h*.20,h*.55);two(18.8*m)
}
// The letters of the hall, which stand on a black wall: one time over 10.4 m.
export const letters=(c:C,w:number,h:number)=>{
 c.fillStyle='#030304';c.fillRect(0,0,w,h);const size=h*.40,gap=h*.085;c.font=`600 ${size}px ${wide}`;c.fontStretch='expanded';c.letterSpacing=gap+'px'
 const [a,b]=halves,wa=c.measureText(a).width,wb=c.measureText(b).width,k=h*.36,x=(w*.63-wa-wb-k)/2
 say(c,a,x,h*.64,size,{weight:600,gap});say(c,b,x+wa+k,h*.64,size,{weight:600,gap})
 // The slanted letter between the two words.
 c.fillStyle='#e8d24a';c.beginPath();const X=x+wa+k*.12;c.moveTo(X,h*.68);c.lineTo(X+k*.42,h*.22);c.lineTo(X+k*.60,h*.22);c.lineTo(X+k*.68,h*.68);c.lineTo(X+k*.50,h*.68);c.lineTo(X+k*.45,h*.42);c.lineTo(X+k*.18,h*.68);c.fill()
}
// The frame of the gate: its head in the first half, its two feet in the second. And the cloth of the stage.
export const banner=(c:C,w:number,h:number)=>{
 c.save();{
  const W=slim(c,w,h,20.8,.74),m=W/20.8;{const g=c.createLinearGradient(0,0,W/2,h*2);g.addColorStop(0,'#b81a26');g.addColorStop(.35,'#d92c33');g.addColorStop(.75,'#cf242e');g.addColorStop(1,'#a81520');c.fillStyle=g;c.fillRect(0,0,W/2,h)}
  // Two slanting panes of a lighter red on it, and a hair line between them.
  c.fillStyle='rgba(255,120,110,.16)';c.beginPath();c.moveTo(3.35*m,0);c.lineTo(5.3*m,0);c.lineTo(5.3*m,h*.955);c.lineTo(3.05*m,h*.955);c.fill();c.fillStyle='rgba(255,220,210,.5)';c.beginPath();c.moveTo(3.35*m,0);c.lineTo(3.365*m,0);c.lineTo(3.065*m,h*.955);c.lineTo(3.05*m,h*.955);c.fill()
  c.fillStyle='#f3f1ec';c.fillRect(0,h*.955,W/2,h*.045)
  mark(c,.32*m,h*.17,h*.66);mark(c,5.72*m,h*.17,h*.66);say(c,'GRAND PRIX',1.10*m,h*.36,h*.24,{weight:600,max:1.7*m});say(c,'PARIS',1.10*m,h*.82,h*.50,{weight:800,max:1.7*m});say(c,'1,60 m',5.45*m,h*.66,h*.34,{weight:800,align:'right',max:1.2*m})
 }c.restore()
 c.fillStyle=night;c.fillRect(w/2,0,w/2,h);c.translate(w/2,0)
 const W=slim(c,w,h,20.8,3.57),m=W/20.8;c.fillStyle=red;c.fillRect(0,0,.74*m,h);c.fillStyle='#101116';c.fillRect(.05*m,h*.02,.64*m,h*.96);mark(c,.17*m,h*.40,.42*m)
}
// The cloth of the stage, 8.4 m wide: the name of the show in rows on dark blue, its mark in red beside each, and once large in
// the middle, where the first three stand before it.
export const cloth=(c:C,w:number,h:number)=>{
 w=slim(c,w,h,8.4,3.3);c.fillStyle='#4d4a56';c.fillRect(0,0,w,h);const n=7,H=h/9.6,a=w/n
 for(let j=0;j<10;j++)for(let i=-1;i<n;i++){const x=(i+(j&1?.10:.62))*a,y=(j+.12)*H,near=Math.hypot((x+a*.4-w/2)/(w*.24),(y-h*.44)/(h*.33));if(near<1)continue;mark(c,x,y+H*.10,H*.52,'#e2382a');if((i*3+j*2)%7===3)say(c,hallTitle,x+H*.62,y+H*.50,H*.30,{weight:600,colour:'#d9dae3',max:a*.66});else say(c,'GP PARIS',x+H*.62,y+H*.52,H*.42,{weight:800,colour:'#ecebef',max:a*.66})}
 mark(c,w/2-h*.115,h*.12,h*.26,'#e2382a');say(c,'GP PARIS',w/2,h*.55,h*.135,{weight:800,align:'center',colour:'#f4f3ef',max:w*.40});say(c,hallTitle,w/2,h*.625,h*.045,{weight:600,align:'center',colour:'#f4f3ef',gap:3,max:w*.3})
}
// The part of the ribbon that keeps the score, over 20.8 m: who is in the ring and who is to follow, and for the last three every
// fence of the course as a ring, with a four in it where a pole fell.
export const scores=(c:C,w:number,h:number)=>{
 w=slim(c,w,h,20.8,1.26);const m=w/20.8;c.fillStyle='#120f13';c.fillRect(0,0,w,h);c.fillStyle='#8f2219';c.fillRect(0,0,w,h*.03);c.fillRect(0,h*.97,w,h*.03);for(const x of [5.0,7.4,18.4])c.fillRect(x*m,0,.03*m,h)
 c.fillStyle=orange;c.fillRect(.15*m,h*.16,.95*m,h*.68);say(c,'EN PISTE',.625*m,h*.40,h*.15,{weight:700,align:'center',max:.8*m});mark(c,.45*m,h*.48,h*.28)
 say(c,'GRAND PRIX DE PARIS',1.3*m,h*.42,h*.24,{weight:800,max:3.5*m});say(c,'1,60 m · avec barrage',1.3*m,h*.74,h*.20,{weight:600,max:3.3*m,colour:'#cfcac6'})
 c.fillStyle='#f4f3ef';c.fillRect(5.2*m,h*.22,.75*m,h*.56);say(c,'0',5.57*m,h*.66,h*.42,{weight:800,align:'center',colour:'#131318'});say(c,'71 s',6.7*m,h*.63,h*.34,{weight:800,align:'center',max:1.1*m})
 const list:[string,string,number[],string][]=[['121','4',[8],'69,88'],['122','0',[],'70,41'],['123','8',[3,12],'68,07']]
 list.forEach(([bib,sum,down,time],j)=>{const y=h*(.30+j*.27);say(c,bib,7.65*m,y,h*.19,{weight:800,colour:j===1?ink:'#d8b9b4'});say(c,sum,9.35*m,y,h*.19,{weight:800,align:'center',colour:sum==='0'?ink:'#ff5a40'});say(c,time,9.75*m,y,h*.17,{weight:600,colour:'#cfcac6',max:1.2*m});for(let i=0;i<14;i++){const x=(11.4+i*.49)*m;c.strokeStyle=down.includes(i)?'#ff5a40':'#d9d5d0';c.lineWidth=h*.022;c.beginPath();c.arc(x,y-h*.065,h*.075,0,6.3);c.stroke();if(down.includes(i))say(c,'4',x,y-h*.015,h*.13,{weight:800,align:'center',colour:'#ff5a40'})}})
 lockup(c,18.75*m,h*.26,h*.46)
}
// Rooms with light in them, side by side in one picture of 20.8 m: a bar, a door to the walk round the hall, the green sign over a way
// out, and the wall of the studio.
export const rooms=(c:C,w:number,h:number)=>{
 const m=w/20.8,box=(x:number,y:number,a:number,b:number,k:string)=>{c.fillStyle=k;c.fillRect(x*m,y*h,a*m,b*h)};c.fillStyle='#000';c.fillRect(0,0,w,h)
 // The bar: brass-yellow light from under the shelves, bottles in rows, the dark backs of those who serve.
 {const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#7a4a12');g.addColorStop(.22,'#e0a63a');g.addColorStop(.6,'#c98a28');g.addColorStop(1,'#4a2a0c');c.fillStyle=g;c.fillRect(0,0,8.9*m,h);let q=7;const r=()=>(q=(q*16807)%2147483647)/2147483647
  for(const y of [.34,.60]){box(.2,y,8.5,.03,'#3a2008');for(let x=.35;x<8.6;x+=.075+.05*r())if(r()<.84){const t=.10+.11*r();box(x,y-t,.05,t,['#2c3a18','#5a2a10','#f0dca0','#1c1410','#8a3a12','#e6c070'][Math.floor(6*r())])}}
  box(0,.80,8.9,.20,'#1d120a');for(const x of [1.6,3.9,4.7,7.2]){box(x-.17,.30,.34,.7,'#120c0a');c.fillStyle='#4a2c1c';c.beginPath();c.ellipse(x*m,h*.24,.10*m,h*.085,0,0,6.3);c.fill()}for(const x of [2.7,5.8,8.1])box(x,.04,.22,.05,'#fff0c0')}
 {const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#aeb9bf');g.addColorStop(.7,'#7f8a90');g.addColorStop(1,'#5a5f60');c.fillStyle=g;c.fillRect(10*m,0,1.7*m,h);box(10.82,0,.05,1,'#14171a')}
 box(12,0,.65,1,'#1d8a4c');box(12.12,.28,.14,.44,'#eaf5ec');box(12.34,.40,.22,.2,'#eaf5ec')
 // The studio: a thin red line round black, a wall of pictures in rose and white, the name of the show.
 {const x=13.1,a=3.3;box(x,0,a,1,'#e2382a');box(x+.045,.016,a-.09,.968,'#0b0b0e');box(x+.35,.16,a-.7,.46,'#d9a6a2');const g=c.createLinearGradient(0,h*.16,0,h*.62);g.addColorStop(0,'rgba(120,20,24,.85)');g.addColorStop(.5,'rgba(210,120,116,.35)');g.addColorStop(1,'rgba(245,232,220,.9)');c.fillStyle=g;c.fillRect((x+.35)*m,h*.16,(a-.7)*m,h*.46);c.save();c.translate((x+.55)*m,0);slim(c,w,h,20.8,3.2);const u=h/3.2;mark(c,0,h*.24,.55*u);say(c,'GP PARIS',.68*u,h*.36,.34*u,{weight:800,max:1.6*u});c.restore()}
}
// What stands on the cube in the place of a face, before the rider has one.
export const crest=(c:C,w:number,h:number)=>{
 const m=Math.min(w*.56,h*.42),y=h*.5-m*.72;mark(c,(w-m*.80)/2,y,m);say(c,'GP PARIS',w/2,y+m*1.34,w*.150,{weight:800,align:'center',max:w*.86});say(c,hallTitle,w/2,y+m*1.34+w*.10,w*.068,{weight:600,align:'center',gap:1.5,max:w*.86})
}
// ---- The sheet of the fences (bercy-gear.ts)
// The foot of every panel names the show.
const foot=(c:C,w:number,h:number,k:string,line=true)=>{if(line){c.fillStyle=k;c.fillRect(0,h*.895,w,h*.012)}say(c,'GP PARIS',w/2,h*.955,h*.044,{weight:800,align:'center',colour:k,max:w*.8})}
// The name along the edge that looks away from the poles, read from below.
const edge=(c:C,w:number,h:number,s:string,k:string)=>{c.save();c.translate(w*.93,h*.80);c.rotate(-Math.PI/2);say(c,s,0,0,w*.15,{weight:700,colour:k,gap:2,max:h*.5});c.restore()}
const jet='#232326',flame='#e5381f'
export const bercySheet:Record<string,Cell>={
 mark:page(0,0,1.5,3.5,700,(c,w,h)=>{field(c,w,h,jet);mark(c,w*.10,h*.10,w*.66,flame);edge(c,w,h,'GP PARIS',flame);foot(c,w,h,flame,false)}),
 // A red panel with black arches in it: four lines that rise along the outer edge and turn over to the poles.
 arch:page(1.5,0,1.5,3.5,700,(c,w,h)=>{field(c,w,h,flame);c.strokeStyle=jet;const R=.52/.76*w;for(let i=0;i<4;i++){const d=w*(.17+.20*i),r=Math.max(w*.02,R-d);c.lineWidth=w*(i===3?.10:.082);c.beginPath();c.moveTo(d,h*.90);c.lineTo(d,d+r);c.arcTo(d,d,d+r,d,r);c.lineTo(w+4,d);c.stroke()}field2(c,w,h);foot(c,w,h,flame,false)}),
 round:page(3,0,1.5,3.5,700,(c,w,h)=>{field(c,w,h,jet);mark(c,w*.22,h*.20,w*.56,flame);foot(c,w,h,flame,false)}),
 hall:page(4.5,0,1.5,3.5,700,(c,w,h)=>{field(c,w,h,jet);say(c,halves[0],w/2,h*.20,h*.060,{weight:600,align:'center',gap:3,max:w*.8});say(c,halves[1],w/2,h*.27,h*.060,{weight:600,align:'center',gap:3,max:w*.8});foot(c,w,h,flame)}),
 white:page(6,0,1.5,3.5,700,(c,w,h)=>{field(c,w,h,jet);say(c,'BERCY',w/2,h*.235,h*.075,{weight:800,align:'center',max:w*.8});foot(c,w,h,flame)}),
 start:page(7.5,0,.5,1.1,440,(c,w,h)=>{field(c,w,h,'#131417');say(c,'START',w/2,h*.17,h*.105,{weight:800,align:'center',max:w*.86});c.fillStyle=flame;c.fillRect(0,h*.23,w,h*.02);mark(c,w*.22,h*.42,w*.56,flame)}),
 finish:page(7.5,1.1,.5,1.1,440,(c,w,h)=>{field(c,w,h,'#131417');say(c,'FINISH',w/2,h*.17,h*.105,{weight:800,align:'center',max:w*.86,stretch:'normal'});c.fillStyle=flame;c.fillRect(0,h*.23,w,h*.02);mark(c,w*.22,h*.42,w*.56,flame)}),
 strip:strip(7.5,2.2),
 red:page(0,3.5,1.5,3.5,700,(c,w,h)=>{field(c,w,h,'#c4231b');mark(c,w*.24,h*.15,w*.52,'#f6f3ec');c.fillStyle=jet;c.fillRect(0,h*.875,w,h*.13);foot(c,w,h,flame,false)}),
 town:page(1.5,3.5,1.5,3.5,700,(c,w,h)=>{field(c,w,h,'#c4231b');say(c,'PARIS',w/2,h*.20,h*.082,{weight:800,align:'center',colour:'#f6f3ec',max:w*.84});c.fillStyle=jet;c.fillRect(0,h*.875,w,h*.13);foot(c,w,h,flame,false)}),
 // The pillars of the wall: dark red, with the name of the show running up the black edge.
 side:page(3,3.5,.75,1.75,700,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#43201f');g.addColorStop(1,'#5e1c19');c.fillStyle=g;c.fillRect(-1,-1,w+2,h+2);c.fillStyle='#1b1a1c';c.fillRect(-1,-1,w*.34,h+2);c.save();c.translate(w*.255,h*.70);c.rotate(-Math.PI/2);say(c,'GP PARIS',0,0,w*.27,{weight:800,colour:flame,gap:4,max:h*.60});c.restore();c.fillStyle='#e9e6e0';c.fillRect(-1,h*.765,w+2,h*.030)}),
 side2:page(3.75,3.5,.75,1.75,700,(c,w,h)=>{field(c,w,h,jet);c.save();c.translate(w*.66,h*.80);c.rotate(-Math.PI/2);say(c,'GRAND PRIX',0,0,w*.40,{weight:800,colour:flame,max:h*.66});c.restore();foot(c,w,h,flame,false)}),
 bare:page(3,5.25,.75,1.75,700,(c,w,h)=>{field(c,w,h,'#1b1c1f');foot(c,w,h,'#34363a',false)}),
 arcs:page(4.5,3.5,3,.95,320,(c,w,h)=>{field(c,w,h,'#f2f0e9');c.strokeStyle=jet;for(let i=0;i<5;i++){const d=h*(.10+.175*i),r=h*.86-d;c.lineWidth=h*.085;c.beginPath();c.moveTo(d,h);c.lineTo(d,d+Math.max(2,r));c.arcTo(d,d,d+Math.max(2,r),d,Math.max(2,r));c.lineTo(w-d-Math.max(2,r),d);c.arcTo(w-d,d,w-d,d+Math.max(2,r),Math.max(2,r));c.lineTo(w-d,h);c.stroke()}}),
 plank:page(3.75,5.25,3.75,.22,60,(c,w,h)=>{field(c,w,h,jet);for(const k of [.2,.5,.8])say(c,'GP PARIS',w*k,h*.74,h*.62,{weight:800,align:'center',colour:flame})}),
 // The wall, dark red and nearly black towards its foot, with the name twice as large as anywhere else.
 // The wall: dark red blocks, and out of the dark comes a horse with its rider, no more than the light along their
 // outlines. They are our own, drawn from the horse of this game.
 wall:page(3.75,5.5,3.75,1.5,840,(c,w,h)=>{
  const g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,'#3a1b1b');g.addColorStop(.45,'#2a1a1b');g.addColorStop(1,'#64201b');c.fillStyle=g;c.fillRect(-1,-1,w+2,h+2)
  const l=c.createRadialGradient(w*.30,h*1.02,0,w*.30,h*1.02,h*.8);l.addColorStop(0,'rgba(190,44,28,.62)');l.addColorStop(1,'rgba(190,44,28,0)');c.fillStyle=l;c.fillRect(-1,-1,w+2,h+2)
  c.strokeStyle='rgba(8,5,6,.75)';c.lineWidth=2.4;c.beginPath();for(let i=1;i<6;i++){const y=h*i/6;c.moveTo(0,y);c.lineTo(w,y);for(const u of i&1?[.2,.52,.86]:[.34,.70]){c.moveTo(w*u,y-h/6);c.lineTo(w*u,y)}}c.stroke()
  // Bright along the neck and the back of the rider, and lost in the dark towards the edges.
  const t=c.createLinearGradient(0,0,2000,900);t.addColorStop(0,'rgba(229,56,31,.55)');t.addColorStop(.30,'#f2502f');t.addColorStop(.55,'rgba(229,56,31,.85)');t.addColorStop(.85,'rgba(229,56,31,.18)');pair(c,w*.5-h*.80,-h*.015,h*1.10,t)
  say(c,'GP PARIS',w*.5,h*.66,h*.235,{weight:700,align:'center',colour:flame,gap:4,max:w*.72})
  c.font=`700 ${h*.20}px ${wide}`;c.fontStretch='expanded';c.letterSpacing='5px';c.textAlign='center';c.strokeStyle='#e9e4de';c.lineWidth=2.6;c.strokeText('BERCY 2026',w*.5,h*.865,w*.72)
  c.fillStyle='#e9e6e0';c.fillRect(-1,h*.875,w+2,h*.035)
 }),
 // Letters as thick as a man's leg, white on black, each a little off the line.
 letters:page(0,7,4,1,512,(c,w,h)=>{field(c,w,h,jet);const t='PARIS',a=w/t.length;c.lineJoin='round';c.font=`900 ${h*.98}px ${wide}`;c.fontStretch='expanded';c.letterSpacing='0px';c.textAlign='center';c.strokeStyle=c.fillStyle='#f5f3ec';c.lineWidth=h*.085
  // Fat round letters that nearly touch, each a little higher or lower than the next.
  for(let i=0;i<5;i++){const k=Math.min(1.35,a*.90/c.measureText(t[i]).width);c.save();c.translate(a*(i+.5),h*(.5+[-.01,.03,.0,.035,-.01][i]));c.rotate([-.03,.02,-.015,.03,-.02][i]);c.scale(t[i]==='I'?1:k,1);c.strokeText(t[i],0,h*.345);c.fillText(t[i],0,h*.345);c.restore()}})
}
function field2(c:C,w:number,h:number){c.fillStyle=jet;c.fillRect(0,h*.895,w,h*.12)}
