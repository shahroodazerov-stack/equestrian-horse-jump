// What stands on the boards of light in Bercy. The show has its own marks on them. Ours sit in the same places and
// have the same sizes and colours: orange panels cut like an arrow, white letters on nearly black. The name of the
// hall is its real one.
type C=CanvasRenderingContext2D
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
const lockup=(c:C,x:number,y:number,h:number,colour=ink)=>{mark(c,x,y,h,colour);say(c,'GP PARIS',x+h*.98,y+h*.50,h*.56,{weight:800,colour,max:h*3.5});say(c,'PARIS · ACCOR ARENA',x+h*1.0,y+h*.93,h*.235,{weight:600,colour,gap:h*.012,max:h*3.4})}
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
 say(c,'PARIS · ACCOR ARENA',6.35*m,h*.60,h*.235,{weight:700,gap:h*.018})
 // The next one stands a little further on, as they were hung.
 c.fillStyle=red;for(const k of [0,1]){const x=9.55*m+k*.16*m;c.beginPath();c.moveTo(x+.18*m,h*.34);c.lineTo(x,h*.5);c.lineTo(x+.18*m,h*.66);c.lineTo(x+.26*m,h*.66);c.lineTo(x+.09*m,h*.5);c.lineTo(x+.26*m,h*.34);c.fill()}
}
// While a horse comes in: red arrows on black, all the way round.
export const arrows=(c:C,w:number,h:number)=>{
 c.fillStyle='#0c0b0d';c.fillRect(0,0,w,h);c.fillStyle=red;c.fillRect(0,0,w,h*.035);c.fillRect(0,h*.965,w,h*.035)
 const n=12;for(let i=0;i<n;i++){const x=(i+.4)*w/n,a=h*.27;c.beginPath();c.moveTo(x+a,h*.2);c.lineTo(x,h*.5);c.lineTo(x+a,h*.8);c.lineTo(x+a*1.45,h*.8);c.lineTo(x+a*.5,h*.5);c.lineTo(x+a*1.45,h*.2);c.fill()}
}
// Along the balcony, over 20.8 m.
export const ribbon=(c:C,w:number,h:number)=>{
 c.fillStyle=night;c.fillRect(0,0,w,h);const m=w/20.8,H=h*.95,two=(x:number)=>{say(c,'GRAND PRIX DE PARIS',x,h*.36,h*.20,{weight:800,align:'center',max:3.3*m});say(c,'1,60 m  ·  avec barrage',x,h*.61,h*.17,{weight:600,align:'center',max:2.9*m});say(c,'2 DÉCEMBRE 2026',x,h*.84,h*.15,{weight:800,align:'center',colour:red,max:2.2*m})}
 lockup(c,.7*m,h*.20,h*.55);two(6.4*m);c.save();c.translate(0,h*.025);arrow(c,8.7*m,3.9*m,H);c.restore();lockup(c,9.05*m,h*.20,h*.55);lockup(c,13.2*m,h*.20,h*.55);two(18.8*m)
}
// The letters of the hall, which stand on a black wall: one time over 10.4 m.
export const letters=(c:C,w:number,h:number)=>{
 c.fillStyle='#030304';c.fillRect(0,0,w,h);const size=h*.40,gap=h*.085;c.font=`600 ${size}px ${wide}`;c.fontStretch='expanded';c.letterSpacing=gap+'px'
 const a='ACCOR',b='ARENA',wa=c.measureText(a).width,wb=c.measureText(b).width,k=h*.36,x=(w*.63-wa-wb-k)/2
 say(c,a,x,h*.64,size,{weight:600,gap});say(c,b,x+wa+k,h*.64,size,{weight:600,gap})
 // The slanted letter between the two words.
 c.fillStyle='#e8d24a';c.beginPath();const X=x+wa+k*.12;c.moveTo(X,h*.68);c.lineTo(X+k*.42,h*.22);c.lineTo(X+k*.60,h*.22);c.lineTo(X+k*.68,h*.68);c.lineTo(X+k*.50,h*.68);c.lineTo(X+k*.45,h*.42);c.lineTo(X+k*.18,h*.68);c.fill()
}
// The frame of the gate: its head in the first half, its two feet in the second. And the cloth of the stage.
export const banner=(c:C,w:number,h:number)=>{
 const m=w/20.8;c.fillStyle=red;c.fillRect(0,0,w/2,h);c.fillStyle='#f3f1ec';c.fillRect(0,h*.955,w/2,h*.045)
 mark(c,.32*m,h*.2,h*.62);mark(c,5.75*m,h*.2,h*.62);say(c,'GRAND PRIX',1.35*m,h*.36,h*.20,{weight:600,stretch:'normal',max:1.9*m});say(c,'PARIS',1.35*m,h*.80,h*.42,{weight:800,stretch:'normal',max:1.9*m});say(c,'1,60 m',5.45*m,h*.66,h*.30,{weight:800,align:'right',stretch:'normal',max:1.2*m})
 c.fillStyle=night;c.fillRect(w/2,0,w/2,h);c.fillStyle=red;c.fillRect(w/2,0,.74*m,h);c.fillStyle='#101116';c.fillRect(w/2+.05*m,h*.02,.64*m,h*.96)
 c.save();c.translate(w/2+.37*m,h*.55);c.scale(1,.19);mark(c,-.2*m,-.55*m,.52*m*1.0,ink);c.restore()
}
// What stands on the cube in the place of a face, before the rider has one.
export const crest=(c:C,w:number,h:number)=>{
 const m=Math.min(w*.56,h*.42),y=h*.5-m*.72;mark(c,(w-m*.80)/2,y,m);say(c,'GP PARIS',w/2,y+m*1.34,w*.150,{weight:800,align:'center',max:w*.86});say(c,'ACCOR ARENA',w/2,y+m*1.34+w*.10,w*.068,{weight:600,align:'center',gap:1.5,max:w*.86})
}
// ---- The sheet of the fences (bercy-gear.ts), in eighths of its side, y upwards as web/arena/fences-paint.ts has it.
// Every picture is painted in pixels from its upper left corner.
type Cell=[number,number,number,number,(c:C,r:()=>number,w:number,h:number)=>void]
const page=(x:number,y:number,w:number,h:number,H:number,fn:(c:C,W:number,H:number)=>void):Cell=>[x,y,w,h,c=>{const W=H*w/h;c.transform(1/W,0,0,-(h<w?1:h/w)/H,0,h<w?1:h/w);fn(c,W,H)}]
const field=(c:C,w:number,h:number,k:string)=>{c.fillStyle=k;c.fillRect(-1,-1,w+2,h+2)}
// The foot of every panel names the show.
const foot=(c:C,w:number,h:number,k:string,line=true)=>{if(line){c.fillStyle=k;c.fillRect(0,h*.895,w,h*.012)}say(c,'GP PARIS',w/2,h*.955,h*.044,{weight:800,align:'center',colour:k,max:w*.8})}
const jet='#17181a',flame='#e5381f'
export const bercySheet:Record<string,Cell>={
 mark:page(0,0,1.5,3.5,700,(c,w,h)=>{field(c,w,h,jet);mark(c,w*.24,h*.17,w*.56,flame);foot(c,w,h,flame,false)}),
 // Red arches: four bands that rise along the outer edge and turn over to the poles.
 arch:page(1.5,0,1.5,3.5,700,(c,w,h)=>{field(c,w,h,jet);c.strokeStyle=flame;const R=.52/.76*w;for(let i=0;i<4;i++){const d=w*(.085+.215*i),r=Math.max(w*.02,R-d);c.lineWidth=w*.125;c.beginPath();c.moveTo(d,h*.90);c.lineTo(d,d+r);c.arcTo(d,d,d+r,d,r);c.lineTo(w+4,d);c.stroke()}field2(c,w,h);foot(c,w,h,flame,false)}),
 round:page(3,0,1.5,3.5,700,(c,w,h)=>{field(c,w,h,jet);mark(c,w*.22,h*.20,w*.56,flame);foot(c,w,h,flame,false)}),
 hall:page(4.5,0,1.5,3.5,700,(c,w,h)=>{field(c,w,h,jet);say(c,'ACCOR',w/2,h*.20,h*.060,{weight:600,align:'center',gap:3,max:w*.8});say(c,'ARENA',w/2,h*.27,h*.060,{weight:600,align:'center',gap:3,max:w*.8});foot(c,w,h,flame)}),
 white:page(6,0,1.5,3.5,700,(c,w,h)=>{field(c,w,h,jet);say(c,'BERCY',w/2,h*.235,h*.075,{weight:800,align:'center',max:w*.8});foot(c,w,h,flame)}),
 start:page(7.5,0,.5,1.1,440,(c,w,h)=>{field(c,w,h,'#131417');say(c,'START',w/2,h*.17,h*.105,{weight:800,align:'center',max:w*.86});c.fillStyle=flame;c.fillRect(0,h*.23,w,h*.02);mark(c,w*.22,h*.42,w*.56,flame)}),
 finish:page(7.5,1.1,.5,1.1,440,(c,w,h)=>{field(c,w,h,'#131417');say(c,'FINISH',w/2,h*.17,h*.105,{weight:800,align:'center',max:w*.86,stretch:'normal'});c.fillStyle=flame;c.fillRect(0,h*.23,w,h*.02);mark(c,w*.22,h*.42,w*.56,flame)}),
 // The strip for the cups: a hole every five centimetres.
 strip:page(7.5,2.2,.1,3.4,1700,(c,w,h)=>{field(c,w,h,'#eeece5');c.fillStyle='#26282b';for(let y=24;y<h;y+=50){c.beginPath();c.arc(w/2,y,w*.22,0,7);c.fill()}}),
 red:page(0,3.5,1.5,3.5,700,(c,w,h)=>{field(c,w,h,'#c4231b');mark(c,w*.24,h*.15,w*.52,'#f6f3ec');c.fillStyle=jet;c.fillRect(0,h*.875,w,h*.13);foot(c,w,h,flame,false)}),
 town:page(1.5,3.5,1.5,3.5,700,(c,w,h)=>{field(c,w,h,'#c4231b');say(c,'PARIS',w/2,h*.20,h*.082,{weight:800,align:'center',colour:'#f6f3ec',max:w*.84});c.fillStyle=jet;c.fillRect(0,h*.875,w,h*.13);foot(c,w,h,flame,false)}),
 side:page(3,3.5,.75,1.75,700,(c,w,h)=>{field(c,w,h,'#5d1716');foot(c,w,h,flame)}),
 side2:page(3.75,3.5,.75,1.75,700,(c,w,h)=>{field(c,w,h,jet);c.save();c.translate(w*.62,h*.80);c.rotate(-Math.PI/2);say(c,'GRAND PRIX DE PARIS',0,0,h*.062,{weight:800,colour:flame,max:h*.62});c.restore();foot(c,w,h,flame,false)}),
 bare:page(3,5.25,.75,1.75,700,(c,w,h)=>{field(c,w,h,'#1b1c1f');foot(c,w,h,'#34363a',false)}),
 arcs:page(4.5,3.5,3,.95,320,(c,w,h)=>{field(c,w,h,'#f2f0e9');c.strokeStyle=jet;for(let i=0;i<5;i++){const d=h*(.10+.175*i),r=h*.86-d;c.lineWidth=h*.085;c.beginPath();c.moveTo(d,h);c.lineTo(d,d+Math.max(2,r));c.arcTo(d,d,d+Math.max(2,r),d,Math.max(2,r));c.lineTo(w-d-Math.max(2,r),d);c.arcTo(w-d,d,w-d,d+Math.max(2,r),Math.max(2,r));c.lineTo(w-d,h);c.stroke()}}),
 plank:page(3.75,5.25,3.75,.22,60,(c,w,h)=>{field(c,w,h,jet);for(const k of [.2,.5,.8])say(c,'GP PARIS',w*k,h*.74,h*.62,{weight:800,align:'center',colour:flame})}),
 // The wall, dark red and nearly black towards its foot, with the name twice as large as anywhere else.
 wall:page(3.75,5.5,3.75,1.5,600,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#64191a');g.addColorStop(1,'#33100f');c.fillStyle=g;c.fillRect(-1,-1,w+2,h+2);c.strokeStyle='rgba(229,56,31,.55)';c.lineWidth=5;c.beginPath();c.arc(w/2,h*.50,h*.42,2.75,6.68);c.stroke();mark(c,w/2-h*.11,h*.12,h*.24,flame);say(c,'GP PARIS',w/2,h*.62,h*.22,{weight:800,align:'center',colour:flame});say(c,'2 DÉCEMBRE 2026',w/2,h*.79,h*.10,{weight:600,align:'center',colour:'#c23a26',gap:4})}),
 // Letters as thick as a man's leg, white on black, each a little off the line.
 letters:page(0,7,4,1,512,(c,w,h)=>{field(c,w,h,jet);const s='PARIS',a=w/s.length;c.lineJoin='round';for(let i=0;i<5;i++){c.save();c.translate(a*(i+.5),h*(.5+[-.01,.03,.0,.035,-.01][i]));c.rotate([-.03,.02,-.015,.03,-.02][i]);c.font=`900 ${h*.86}px ${wide}`;c.fontStretch='normal';c.textAlign='center';c.strokeStyle=c.fillStyle='#f5f3ec';c.lineWidth=h*.07;c.strokeText(s[i],0,h*.30,a*.86);c.fillText(s[i],0,h*.30,a*.86);c.restore()}})
}
function field2(c:C,w:number,h:number){c.fillStyle=jet;c.fillRect(0,h*.895,w,h*.12)}
