// The printed boards on the fences at Horsley Park, drawn after stills and close-ups of 2023 to 2025. Names and marks of sponsors are
// left out; where one stood stands the ground's own name in the same colours.
type Pen=CanvasRenderingContext2D
type P=[number,number]
const {PI,sin,cos}=Math
const box=(c:Pen,k:string,x:number,y:number,w:number,h:number)=>{c.fillStyle=k;c.fillRect(x,y,w,h)}
const poly=(c:Pen,k:string,p:readonly P[])=>{c.fillStyle=k;c.beginPath();for(const [x,y] of p)c.lineTo(x,y);c.closePath();c.fill()}
const disc=(c:Pen,k:string,x:number,y:number,a:number,b=a)=>{c.fillStyle=k;c.beginPath();c.ellipse(x,y,a,b,0,0,2*PI);c.fill()}
const ring=(c:Pen,k:string,w:number,x:number,y:number,r:number)=>{c.strokeStyle=k;c.lineWidth=w;c.beginPath();c.arc(x,y,r,0,2*PI);c.stroke()}
// Letters stand on their feet although y runs upwards here.
const word=(c:Pen,t:string,x:number,y:number,h:number,ink:string,face='600',gap=.04)=>{const S=200;c.save();c.translate(x,y);c.scale(h/S,-h/S);c.fillStyle=ink;c.font=`${face} ${S*1.36}px "Barlow Condensed",sans-serif`;(c as unknown as {letterSpacing:string}).letterSpacing=S*gap+'px';c.textAlign='center';c.textBaseline='middle';c.fillText(t,0,0);c.restore()}
// Neck, mane and the line of a jump: the mark that hangs on the wall as well (sydney-signs.ts).
const mark=(c:Pen,x:number,y:number,r:number,a:string,b:string)=>{c.save();c.translate(x,y);c.scale(r,-r);c.lineCap='round';c.strokeStyle=a;c.lineWidth=.2;c.beginPath();c.moveTo(-.95,.62);c.bezierCurveTo(-.7,-.25,-.1,-.75,.62,-.62);c.stroke();c.strokeStyle=b;c.lineWidth=.13;c.beginPath();c.moveTo(-.6,.74);c.bezierCurveTo(-.38,.05,.05,-.32,.6,-.3);c.lineTo(.86,.06);c.stroke();c.restore()}
type Cell=[number,number,number,number,(c:Pen,r:()=>number,w:number,h:number)=>void]
// The sheet squeezes a cell that is wider than high into a square (fences-paint.ts).
const on=(W:number,fn:(c:Pen,r:()=>number)=>void)=>(c:Pen,r:()=>number,w:number,h:number)=>{c.save();c.scale(1/W,Math.max(1,w/h)/W);fn(c,r);c.restore()}
export const sydneyPrints:Record<string,Cell>={
 // Navy, a wave of mustard across it.
 disc:[0,0,2,2,c=>{disc(c,'#18234f',.5,.5,.5);c.save();c.beginPath();c.arc(.5,.5,.47,0,2*PI);c.clip();for(const [y,k,h] of [[.30,'#e39a2b',.055],[.215,'#d9862a',.05],[.13,'#e39a2b',.045]] as const){c.strokeStyle=k;c.lineWidth=h;c.beginPath();for(let i=0;i<=20;i++)c.lineTo(i/20,y+.035*sin(i*.75+y*20)+.05*(i/20));c.stroke()}c.restore();word(c,'HORSLEY',.5,.68,.135,'#f3f1ea','600',.05);word(c,'PARK',.5,.51,.135,'#f3f1ea','600',.12);ring(c,'#f3f1ea',.012,.5,.5,.475)}],
 // A medal burnt into plywood: leaves round a head, brown in brown.
 medal:[2,0,2,2,(c,r)=>{disc(c,'#c39a6c',.5,.5,.5);for(let i=0;i<26;i++){c.strokeStyle=i%2?'rgba(120,80,44,.20)':'rgba(236,206,160,.22)';c.lineWidth=.006+.008*r();c.beginPath();const y=r();c.moveTo(0,y);c.bezierCurveTo(.3,y+.05*(r()-.5),.6,y+.05*(r()-.5),1,y+.03*(r()-.5));c.stroke()}ring(c,'#7a5130',.022,.5,.5,.44);ring(c,'#8b603a',.008,.5,.5,.40);for(let i=0;i<22;i++){const a=i*2*PI/22,x=.5+.335*cos(a),y=.5+.335*sin(a);c.save();c.translate(x,y);c.rotate(a+.9);disc(c,i%2?'#8a5c36':'#7a5130',0,0,.052,.02);c.restore()}mark(c,.5,.48,.19,'#6e4526','#80532f')}],
 // Stripes of a zebra, black on orange cloth.
 zebra:[4,0,1.5,3,on(.5,(c,r)=>{box(c,'#2a1c12',0,0,.5,1);for(let i=0;i<17;i++){const y=.02+i*.06;c.strokeStyle=i%4===2?'#d97f22':'#e8b877';c.lineCap='round';c.lineWidth=.013+.010*r();c.beginPath();c.moveTo(-.02,y);c.bezierCurveTo(.12,y+.09*(r()-.2),.2,y-.07*r(),.27,y+.035);c.bezierCurveTo(.34,y+.10*r(),.42,y-.03,.53,y+.05*r());c.stroke();if(i%3===0){c.beginPath();c.moveTo(.27,y+.035);c.lineTo(.30+.05*r(),y+.085);c.stroke()}}})],
 // A white shield, letters that run into each other.
 shield:[5.5,0,2.2,2,on(.8,c=>{box(c,'#f1f0ec',0,0,.8,.75);c.strokeStyle='#1c2a54';c.lineWidth=.028;c.lineCap='round';c.beginPath();c.arc(.33,.40,.14,.8,5.4);c.stroke();c.beginPath();c.moveTo(.45,.22);c.lineTo(.45,.55);c.bezierCurveTo(.66,.58,.66,.36,.45,.38);c.stroke();word(c,'HORSLEY PARK',.41,.13,.045,'#1c2a54','500',.14)})],
 // The flag of the country on four planks, black instead of navy as they have painted it; the gaps between the planks run through it.
 flag:[0,3.05,7.9,2.6,on(3,(c,r)=>{box(c,'#17181d',0,0,3,.99);const W=1.36,B=.37,H=.99-B,cy=B+H/2;c.save();c.beginPath();c.rect(0,B,W,H);c.clip();const bar=(k:string,w:number,a:P,b:P)=>{c.strokeStyle=k;c.lineWidth=w;c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke()};for(const e of [1,-1]){bar('#eceae4',.15,[0,cy-e*H/2],[W,cy+e*H/2]);bar('#c1272d',.05,[0,cy-e*H/2+.03],[W,cy+e*H/2+.03])}box(c,'#eceae4',0,cy-.13,W,.26);box(c,'#eceae4',W/2-.13,B,.26,H);box(c,'#c1272d',0,cy-.075,W,.15);box(c,'#c1272d',W/2-.075,B,.15,H);c.restore()
  const star=(x:number,y:number,R:number,n=7)=>poly(c,'#eceae4',Array.from({length:2*n},(_,i):P=>{const a=i*PI/n,d=i%2?R*.46:R;return [x+d*sin(a),y+d*cos(a)]}));star(W/2,.185,.15);star(2.2,.10,.08);star(2.2,.87,.08);star(1.85,.52,.08);star(2.56,.62,.08);star(2.38,.38,.05,5)
  for(let i=0;i<70;i++){c.fillStyle=r()<.5?'rgba(190,176,150,.30)':'rgba(20,18,16,.25)';c.fillRect(3*r(),.99*r(),.02+.12*r(),.003+.004*r())}for(const y of [.247,.495,.742])box(c,'#0a0a0c',0,y-.009,3,.018)})],
 // A half round of red cloth, the mark in white on it.
 swag:[0,5.7,1.7,1.1,on(1,c=>{const h=.647;box(c,'#b8252b',0,0,1,h);ring(c,'#f1efe9',.018,.5,h*.60,.20);mark(c,.5,h*.60,.125,'#f1efe9','#f1efe9')})],
 // The oval of the park, navy, the mark over its name.
 badge:[5.5,5.7,1.6,2.05,c=>{const H=1.28;box(c,'#1e2d66',0,0,1,H);mark(c,.5,H*.60,.24,'#f1efe9','#8fc3dc');word(c,'HORSLEY',.5,.40,.105,'#f1efe9','600',.06);word(c,'PARK',.5,.27,.075,'#f1efe9','600',.2)}],
 // A grey card in the frame of the green fence.
 park:[0,6.8,2,1.0,on(1.6,(c,r)=>{box(c,'#b7bdbe',0,0,1.6,.8);for(let i=0;i<6;i++)for(let j=0;j<3;j++)if((i+j)%2)box(c,`rgba(90,98,102,${(.35+.3*r()).toFixed(2)})`,.05+i*.25,.06+j*.23,.25,.23)})]
}
