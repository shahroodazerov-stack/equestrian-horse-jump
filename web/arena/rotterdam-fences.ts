// The fences of the CSIO Rotterdam as they stood in the sand from 2019 to 2026: pales in the dark green of the show with a round sign, the
// watch of the timekeeper on a navy trestle, a hoop on a white foot, orange frames, columns with a cap of yellow and
// green stripes, a comb of red cells, tulips bent out of coloured bands, boxes from the port in stacks, a white pylon with its cables
// and on the other side of it the scholar in bronze, boards in navy and orange, a gate with waves. The names are those of our own firms.
import {M,type Craft,type P2} from './fences-craft'
import {arc,cos,feet,max,min,PI,round,sin,tube,type Job} from './fences-parts'
import {boardsAt} from './sponsors'
import {sign as horsehead} from './rotterdam-cloth'
import {art,both,coat,disc,ellipse,on,turned,type Cell,type Pic,type Wing} from './versailles-fences'

type Pen=CanvasRenderingContext2D
const face='"Barlow Condensed","Arial Narrow",Arial,sans-serif'
const words=(c:Pen,t:string,x:number,y:number,size:number,ink:string,gap=.06,weight=600,wide=0)=>{c.fillStyle=ink;c.textAlign='center';c.textBaseline='alphabetic';c.font=`${weight} ${size}px ${face}`;c.letterSpacing=size*gap+'px';const w=c.measureText(t).width;c.save();c.translate(x+size*gap/2,y);if(wide&&w>wide)c.scale(wide/w,1);c.fillText(t,0,0);c.restore()}
const firm=(i:number)=>boardsAt(17)[i],GREEN='#1f3d3a',NAVY='#142a4a',PAPER='#f3f4f2',ORANGE='#ee7a22'
const fill=(c:Pen,w:number,h:number,ink:string)=>{c.fillStyle=ink;c.fillRect(0,0,w,h)}
const round_=on(256,256,c=>{fill(c,256,256,GREEN);horsehead(c,128,130,96,PAPER,'#d8463c')}),pale=on(256,256,c=>{fill(c,256,256,PAPER);horsehead(c,128,130,96,'#24344a','#24344a')})
const plate=on(256,128,c=>{fill(c,256,128,PAPER);words(c,'CSIO',128,78,74,GREEN,.06,700);words(c,'ROTTERDAM',128,110,24,GREEN,.22)})
const head=on(512,128,c=>{fill(c,512,128,PAPER);words(c,firm(0).name,256,88,76,NAVY,.12,600,440)}),dark=on(512,128,c=>{fill(c,512,128,NAVY);words(c,firm(0).name,256,88,76,PAPER,.12,600,440)})
const watch=on(512,512,c=>{fill(c,512,512,'#e8ebea');disc(c,256,256,244,'#f6f7f4','#9aa1a4',8);c.fillStyle='#1c2127';for(let i=0;i<60;i++){c.save();c.translate(256,256);c.rotate(i*PI/30);c.fillRect(i%5?-1.5:-4,-226,i%5?3:8,i%5?12:26);c.restore()}for(let i=1;i<=12;i++){const a=i*PI/6;words(c,String(i),256+176*sin(a),256-176*cos(a)+19,56,'#1c2127',0,500)}
 for(const [a,l,w] of [[PI*.70,104,15],[PI*1.33,158,10]]){c.save();c.translate(256,256);c.rotate(a);c.fillRect(-w/2,-l,w,l+20);c.restore()}disc(c,256,256,12,'#1c2127')})
const wings=on(512,256,c=>{fill(c,512,256,PAPER);c.strokeStyle=NAVY;c.lineWidth=9;for(const s of [-1,1])for(let i=0;i<4;i++){c.beginPath();c.moveTo(256+s*36,104+i*15);c.lineTo(256+s*(190-i*34),88+i*18);c.stroke()}words(c,'W',256,152,104,NAVY,0,700)})
const orange=on(512,384,c=>{fill(c,512,384,ORANGE);c.fillStyle='#f6f5f1';c.fillRect(46,70,420,190);words(c,'Noordhoek',256,196,112,'#1b1c1e',.0,700,384);words(c,'BAKKERIJ',330,322,48,'#f6f5f1',.12)}),orangeLine=on(1024,128,c=>{fill(c,1024,128,ORANGE);c.fillStyle='#f6f5f1';c.fillRect(384,22,256,84);words(c,'Noordhoek',512,88,62,'#1b1c1e',0,700,236)})
const upright=on(192,1024,c=>{fill(c,192,1024,'#f3f4ee');c.save();c.translate(96,540);c.rotate(-PI/2);words(c,'DE LEEUW',0,44,138,'#0d6a4a',.04,700,820);c.restore()})
const cell=on(384,256,c=>{fill(c,384,256,'#c4202b');words(c,'RUIGROK',192,140,104,PAPER,.02,700,330);words(c,'SMEDERIJ',192,206,44,PAPER,.16,500)})
const port=on(1024,192,c=>{fill(c,1024,192,'#14233f');c.fillStyle=PAPER;c.fillRect(0,10,1024,7);words(c,'Haven Rotterdam',512,134,112,PAPER,.01,500,860)})
const town=on(512,512,c=>{fill(c,512,512,NAVY);c.fillStyle=ORANGE;c.fillRect(0,0,512,330);words(c,'rotterdam',256,150,92,PAPER,0,600,420);words(c,'SPORT',256,246,108,NAVY,.02,700,420);words(c,'KRALINGSE BOS',256,424,58,PAPER,.05,600,430)})
const gate=on(512,256,c=>{fill(c,512,256,'#21409a');for(const [t,y] of [['CSIO',76],['ROTTERDAM',148],['KRALINGSE BOS',216]] as const)words(c,t,256,y,62,PAPER,.03,700,450)})
const stone=on(256,384,c=>{fill(c,256,384,'#53575a');words(c,'ERASMUS',128,120,56,'#d9dbda',.06,600,216);words(c,'ROTTERDAM',128,176,36,'#d9dbda',.1,500,210);words(c,'1466',128,238,40,'#d9dbda',.1,500)})
const lane=on(1024,128,c=>{fill(c,1024,128,PAPER);words(c,'CSIO ROTTERDAM',512,88,72,GREEN,.12)})
export const pictures:Record<string,Cell>={round_:[0,6,2,2,round_],pale:[2,6,2,2,pale],plate:[4,7,2,1,plate],head:[4,6,4,1,head],dark:[4,5,4,1,dark],watch:[0,4,2,2,watch],wings:[2,5,2,1,wings],orange:[2,3,2,1.5,orange],orangeLine:[4,4.5,4,.5,orangeLine],upright:[0,.6,.6,3.2,upright],cell:[.8,2.6,1.9,1.3,cell],port:[4,3.7,4,.75,port],town:[.8,.4,2,2,town],gate:[4,1.6,4,2,gate],stone:[3,.4,.9,1.35,stone],
 lane:[4,1,4,.5,lane],'line Rotterdam':[4,.4,4,.5,lane],'mark Rotterdam':[6.2,7,1.8,1,plate]}

export type Maas='pales'|'watch'|'hoop'|'bracket'|'column'|'comb'|'tulip'|'boxes'|'pylon'|'placard'|'sluice'|'dialboard'
const white=()=>coat(0xf5f5f1,.12),navy=()=>coat(0x142a4a,.10),green=()=>coat(0x1f4a42,.18),lead=()=>M('iron',0x24282b,{rough:.8,wear:.3})
const plug=(k:Craft,x:number,z:number)=>{if(!k.low)k.turn(M('zinc',0xa9afb2,{rough:.4,metal:.7}),[[.018,0],[.018,.01],[0,.014]],x,.09,z,{n:6})}
// A dial or a sign that is round: the picture is cut to a circle by the ring it sits in.
const coin=(k:Craft,m:ReturnType<typeof art>,x:number,y:number,z:number,R:number,n:number)=>{for(const s of [1,-1])k.skin(m,n,k.low?1:2,(u,v)=>{const t=2*PI*u*s;return [x+R*v*cos(t),y+R*v*sin(t),s*z]},{back:false,uv:(u,v)=>[.5+.49*v*cos(2*PI*u)*(turned(k)?-1:1),.5+.49*v*sin(2*PI*u*s)*(s)*(s)]})}
export const maas:Record<Maas,Wing>={
 // Six pales between two posts, all of one height but none of them quite; the round sign, the plate below it.
 pales({k,H},seed,pic){
  const m=green(),x0=.30,x1=1.06,n=k.low?4:6,pale=seed%3!==0,R=.185,y=H-.44;for(const x of [x0,x1]){k.box(m,x,(H+.02)/2,0,.085,H+.02,.085,{b:.007});k.box(m,x,.045,0,.10,.09,.66,{b:.012});plug(k,x,.2);plug(k,x,-.2)}
  for(let i=0;i<n;i++){const x=x0+.115+(x1-x0-.23)*i/(n-1),h=H-.05+.012*sin(i*5.1+seed);k.box(m,x,(h+.14)/2,.012,.062,h-.14,.026,{b:.003})}for(const v of [.24,H*.52,H-.20])k.box(m,(x0+x1)/2,v,-.018,x1-x0-.08,.075,.034,{b:.004})
  const q=k.low?14:32,rim=pale?coat(0xc48a3c):white();k.cut(rim,ellipse((x0+x1)/2,y,R+.014,R+.014,q),0,.070,{b:.005});k.cut(pale?white():m,ellipse((x0+x1)/2,y,R,R,q),0,.078,{b:.003});coin(k,art(pic(pale?'pale':'round_')),(x0+x1)/2,y,.0405,R*.97,q);k.box(white(),(x0+x1)/2,y-.33,0,.38,.17,.060,{b:.004});both(k,art(pic('plate')),(x0+x1)/2,y-.33,.0315,.36,.155)
 },
 // Two beams crossed under a white head, before them the watch, as wide as a man can reach.
 watch({k,H},seed,pic){
  const m=navy(),w=white(),x0=.28,x1=1.16,h=H-.30,c=(x0+x1)/2,R=min(.36,(h-.10)/2),n=k.low?14:36;k.box(w,c,H-.15,0,x1-x0,.27,.20,{b:.014});both(k,art(pic('head')),c,H-.15,.1015,.80,.20)
  for(const z of [-.05,.05]){k.beam(m,[x0+.05,.10],[x1-.05,h],z,.13,.05,.005);k.beam(m,[x1-.05,.10],[x0+.05,h],z*.4,.13,.05,.005)}for(const x of [x0+.05,x1-.05])k.box(m,x,h/2,-.02,.10,h,.09,{b:.006});k.box(m,c,.055,0,x1-x0+.02,.11,.42,{b:.012})
  k.cut(coat(0xaeb5b7,.2),ellipse(c,.14+R,R,R,n),0,.17,{b:.018});coin(k,art(pic('watch'),.25),c,.14+R,.0865,R*.93,n);k.rod(coat(0xaeb5b7,.2),[c+R*.98,.14+R,0],[c+R+.07,.14+R,0],.032,.028,k.low?5:9);void seed
 },
 // A hoop stands on a small white foot; inside it hangs a white disc with the wings of the timekeeper.
 hoop({k,H},seed,pic){
  const g=coat(0x47566a,.14),R=min(.44,H*.38),y=H-R+.02,c=.73,n=k.low?18:44,q=ellipse(c,y,R-.045,R-.045,n);k.bar(g,[...q,q[0]],0,.09,.115,true);k.cut(white(),ellipse(c,y,R*.70,R*.86,n),0,.036,{b:.004});both(k,art(pic('wings')),c,y+.02,.0195,R*1.10,R*.55)
  const b=y-R;k.box(white(),c,max(.12,b*.55),0,.62,max(.16,b*.95),.16,{b:.012});both(k,art(pic('head',[.04,.1,.92,.8])),c,max(.13,b*.58),.0815,.56,min(.15,b*.6));k.box(white(),c,.03,0,.74,.06,.58,{b:.010});k.box(g,.31,H/2,0,.075,H,.075,{b:.006});k.box(g,.31,.04,0,.09,.08,.60,{b:.010});void seed
 },
 // A white leg, an orange one, and a heavy orange head that joins them.
 bracket({k,H},seed,pic){
  const o=coat(0xee7a22,.10),w=white();for(const [m,x,b] of [[w,.35,.15],[o,1.04,.17]] as const){k.box(m,x,(H-.02)/2,0,b,H-.02,.17,{b:.010});k.box(m,x,.045,0,b+.02,.09,.72,{b:.014});plug(k,x,.26);plug(k,x,-.26)}k.box(o,.715,H-.24,0,.90,.46,.21,{b:.014});both(k,art(pic('orange')),.715,H-.24,.1065,.60,.43);if(seed%2)k.box(w,.715,.16,0,.56,.07,.10,{b:.006})
 },
 // A square column in white and green with yellow edges, on it a cap cut from stripes that leans out over the poles.
 column({k,H},seed,pic){
  const g=coat(0x0d6a4a),y=coat(0xe9d83a),w=coat(0xf3f4ee),c=.60,h=H-.24;k.box(w,c,h/2+.03,0,.34,h-.06,.34,{b:.008});for(const s of [-1,1]){k.box(y,c+s*.185,h/2+.03,0,.035,h-.04,.36,{b:.004});k.box(g,c+s*.215,h/2+.03,0,.030,h-.04,.30,{b:.004})}both(k,art(pic('upright')),c,h/2+.03,.1715,.19,h-.18);k.box(g,c,h+.02,0,.46,.05,.40,{b:.006});k.box(g,c,.045,0,.50,.09,.60,{b:.012})
  // The cap: seven slabs, each a little further round than the one below.
  const n=k.low?3:7;for(let i=0;i<n;i++){const a=-.10+.50*(i/n),b=-.10+.50*((i+1)/n),P=(t:number,r:number):P2=>[c-.23+r*cos(t),h+.045+r*sin(t)*1.0];k.cut(i%2?y:g,[P(a,.05),P(a,.47),P(b,.47),P(b,.05)].map(([x,v]):P2=>[x,min(v,H+.03)]),0,.38,{b:.003})}
  // Behind it a second, narrow post in plain white.
  k.box(w,1.02,(H-.16)/2,-.06,.085,H-.16,.085,{b:.006});k.box(w,1.02,.045,-.06,.10,.09,.56,{b:.010});void seed
 },
 // Cells of red board with white edges, piled up so that the top falls away in steps.
 comb({k,H},seed,pic){
  const R=.112,dx=R*1.5,dy=R*1.732,red=coat(0xc4202b,.08),w=white(),hex=(x:number,y:number,r:number):P2[]=>Array.from({length:6},(_,i):P2=>[x+r*cos(i*PI/3),y+r*sin(i*PI/3)]);for(let i=0;i<6;i++){const x=.30+R+i*dx,top=H-(i<3?0:.18+(i-3)*.26);if(x+R>1.24)break;for(let j=0;;j++){const y=.10+R*.87+dy*(j+(i%2?.5:0));if(y+R*.87>top)break;k.cut(w,hex(x,y,R*.985),0,.060,{b:.003});k.cut(red,hex(x,y,R*.85),0,.070,{b:.003})}}
  const y=min(H-.42,.98);k.box(red,.70,y,0,.56,.38,.090,{b:.006});both(k,art(pic('cell')),.70,y,.0465,.53,.36);k.box(w,.28,H/2,0,.06,H-.02,.075,{b:.005});k.box(w,.70,.05,0,.96,.10,.09,{b:.006});feet(k,w,[.34,1.04],.66,.07,.09);void seed
 },
 // Bands of board on edge, bent into two tulips. The colour runs from violet at the stem to yellow and green at the leaves.
 tulip({k,H},seed){
  const tone=[0x9b3f86,0xd6532e,0xe9a22b,0x7ab243,0x2f86b8,0x6a4a9c],w=white(),z=.075,band=(c:number,p:P2[],q=0)=>k.bar(coat(c),p,q,.026,z,false),n=k.low?7:18,line=(f:(t:number)=>P2)=>Array.from({length:n+1},(_,i)=>f(i/n))
  for(const [x,top,R,o] of [[.56,H+.0,.215,0],[.98,H-.34,.155,2]] as const){const b=top-R*2.35,B=(t:number,s:number,e:number):P2=>[x+s*R*e*sin(PI*min(1,t*.86+.06))**.72*(1-.42*t*t),b+(top-b)*t];for(const s of [-1,1]){k.bar(w,line(t=>B(t,s,1.0)),0,.040,z+.012,false);band(tone[(o+(s>0?1:0)+seed)%6],line(t=>B(t,s,.80)),0);band(tone[(o+2+seed)%6],line(t=>B(t*.94,s,.46)),0)}
   const foot=.70;for(const [d,c,g] of [[-.09,o+3,-.10],[-.03,o,-.03],[.03,o+1,.05],[.09,o+4,.14]] as const)band(tone[(c+seed)%6],line(t=>[foot+(x-foot)*t**.8+g*sin(PI*t)+d*(1-t)*.8,.08+(b-.06)*t]),0)}
  for(const [s,c] of [[-1,3],[1,4]] as const)band(tone[(c+seed)%6],line(t=>[.70+s*(.10+.30*sin(PI*.62*t)),.08+.62*t]),0);k.box(w,.70,.035,0,.86,.07,.52,{b:.012});k.box(w,.30,H/2,0,.055,H-.02,.055,{b:.005})
 },
 // Freight boxes to scale, five high and two wide, not one stack in line with the next.
 boxes({k,H},seed){
  const tone=[0x2f6fb8,0xd9b98a,0x4d9a4a,0xd8447e,0x7fb23a,0xe8d53a,0x8b98a4,0xc23a2e,0x2aa0c8,0xe07f2a,0x254a86],h=.232,n=Math.floor((H-.16)/h);k.box(coat(0x14233f),.72,.08,0,.96,.16,.46,{b:.010});
  for(let i=0;i<2;i++)for(let j=0;j<n-(i&&seed%2?1:0);j++){const x=.485+i*.475+.010*sin(j*3.1+i+seed),y=.165+h*(j+.5),z=.012*sin(j*2.3+i*4+seed),c=coat(tone[(j*5+i*3+seed*7)%11],.22);k.box(c,x,y,z,.462,h-.010,.40,{b:.004});if(k.low)continue;for(const s of [-1,1]){for(let q=0;q<11;q++)k.box(c,x-.205+.041*q,y,z+s*.2015,.020,h-.044,.010,{b:.002});for(const v of [-1,1])k.box(c,x,y+v*(h/2-.014),z+s*.203,.462,.020,.012,{b:.002})}}
 },
 // On one side the pylon of the bridge, bent once, its cables let down to the poles; on the other the scholar turns a page.
 pylon({k,H},seed,pic){
  if(turned(k)){
   const g=coat(0x4e5255,.2),b=M('iron',0x49685c,{rough:.62,wear:.35}),n=k.low?8:18,y=min(H-.70,.86),c=.72,s=k.low?6:14;k.box(g,c,.06,0,.66,.12,.60,{b:.012});k.box(g,c,y/2+.03,0,.50,y-.06,.46,{b:.012});both(k,art(pic('stone')),c,y/2+.04,.2315,.42,min(.62,y-.14));k.box(g,c,y+.02,0,.58,.05,.54,{b:.008})
   // A long gown with its folds, a cap, both hands at the book.
   const t=H+.035-y-.05;k.skin(b,k.low?12:34,k.low?5:12,(u,v)=>{const a=2*PI*u,q=(v<.62?.175-.055*(v/.62):.120-.050*((v-.62)/.38)**2)*(1+.10*sin(a*7+seed)*(1-v));return [c+q*cos(a),y+.045+t*.80*v,q*.86*sin(a)]},{});k.ball(b,c,y+.045+t*.87,.0,[.058,.075,.064],n);k.turn(b,[[.0,-.01],[.095,-.01],[.088,.02],[.066,.055],[0,.066]],c,y+.045+t*.92,0,{n});for(const q of [-1,1])tube(k,b,v=>[c+q*(.125-.085*v),y+.045+t*(.66-.18*v+.10*v*v),.05+.12*v],()=>.036,4,s);k.box(b,c,y+.045+t*.60,.20,.17,.03,.11,{b:.004,rx:.5});return
  }
  const w=coat(0xf4f5f3,.08),top=H+.03,A:P2=[.42,.06],B:P2=[.86,H*.52],C:P2=[.60,top],q=k.low?4:9;for(const z of [-.17,.17]){k.beam(w,[A[0]+.52,.06],B,z,.11,.075,.006);k.beam(w,B,C,z*.62,.095,.065,.006)}k.box(w,B[0],B[1],0,.13,.10,.40,{b:.008});k.box(w,C[0]+.02,top-.05,0,.10,.08,.26,{b:.006})
  for(let i=0;i<q;i++){const v=i/(q-1),p:P2=[C[0]+(B[0]-C[0])*(.05+.72*v),C[1]+(B[1]-C[1])*(.05+.72*v)];for(const z of [-.09,.09])k.beam(w,p,[.30,H*.94-(H*.72)*v],z*(1-.5*v),.010,.010,.001)}for(const z of [-.12,.12])k.beam(w,[B[0]+.02,B[1]+.1],[1.20,.10],z,.014,.014,.001)
  k.box(w,.30,H/2,0,.065,H-.02,.065,{b:.005});k.box(w,.72,.045,0,.98,.09,.52,{b:.012})
 },
 // Orange above and navy below, two boards of different height.
 placard({k,H},seed,pic){
  const o=coat(0xee7a22,.08),n=navy(),h=H-.02;k.box(n,.70,(h+.06)/2,0,.80,h-.06,.13,{b:.010});k.box(o,.70,h-.33,0,.806,.62,.136,{b:.008});both(k,art(pic('town')),.70,h-.42,.0695,.78,.78);k.box(seed%2?o:n,1.155,(h-.34)/2+.04,-.05,.07,h-.38,.20,{b:.008});for(const x of [.40,1.0])k.box(n,x,.04,0,.12,.08,.64,{b:.012})
 },
 // A white arch over blue water, the name on a board above it.
 sluice({k,H},seed,pic){
  const w=white(),b=coat(0x21409a,.08),x0=.28,x1=1.20,c=(x0+x1)/2,h=H-.44,R=.31,n=k.low?8:22;k.cut(w,[[x0,.05],[c-R,.05],...arc(c,.05,R,min(R*1.35,h-.10),PI,0,n).slice(1,-1),[c+R,.05],[x1,.05],[x1,h],[x0,h]],0,.14,{b:.008});k.box(b,c,H-.22,0,x1-x0+.0,.43,.15,{b:.010});both(k,art(pic('gate')),c,H-.22,.0765,.84,.40)
  const m=k.low?6:20;for(let j=0;j<3;j++){const o:P2[]=[],y=.12+.10*j;for(let i=0;i<=m;i++)o.push([c-R+.02+(2*R-.04)*i/m,y+.030*sin(i/m*PI*4+j*1.1+seed)]);k.bar(b,o,.0,.036,.05,false)}k.box(b,c,.03,0,x1-x0,.06,.48,{b:.010})
 },
 // A tall navy board with rounded shoulders, a white ring on it, the face of the watch or its wings inside.
 dialboard({k,H},seed,pic){
  const m=navy(),x0=.29,x1=1.15,c=(x0+x1)/2,h=H-.01,R=.335,y=max(.14+R,h-.30-R),n=k.low?14:36,q=ellipse(c,y,R+.022,R+.022,n);k.cut(m,[[x0,.07],[x1,.07],[x1,h-.06],[x1-.06,h],[x0+.06,h],[x0,h-.06]],0,.085,{b:.010});both(k,art(pic('dark')),c,h-.14,.0435,.74,.185);k.bar(white(),[...q,q[0]],0,.030,.108,true);if(seed%2)coin(k,art(pic('watch'),.25),c,y,.0445,R*.96,n);else{k.cut(m,ellipse(c,y,R*.98,R*.98,n),0,.090,{b:.002});both(k,art(pic('wings')),c,y,.0465,R*1.15,R*.56)}
  for(const x of [.42,1.02])k.box(m,x,.045,0,.12,.09,.68,{b:.014});if(!k.low)for(const x of [.42,1.02])for(const z of [-.26,.26])plug(k,x,z)
 }
}
void lead
// ---- under the poles
export function quay(form:Maas,{k,w,F}:Job,pic:Pic):boolean{
 const h=F-.015,W=2*w-.03,foot=()=>{for(const x of [-w*.7,w*.7])k.box(M('wood',0x7b6852,{rough:.85,wear:.6}),x,.02,.02,.07,.04,.46,{b:.006})}
 const board=(name:string,c:number,H1:number,ratio:number,share=1)=>{const m=coat(c);k.box(m,0,H1/2+.01,.02,W,H1-.02,.045,{b:.004});const t=(H1-.04)*share,x=min(W-.05,t*ratio);for(const s of [1,-1])k.in(0,H1/2+.01,.02+s*.0235,()=>k.face(art(pic(name)),0,0,0,x,x/ratio),{ry:s<0?PI:0});foot();return true}
 if(form==='boxes'){
  // The hull: navy, a white line below the rail, the bow cut away under it. The deck is black.
  const H1=min(h,.56),n=coat(0x14233f,.1);k.cut(n,[[-W/2+.22,.02],[W/2-.22,.02],[W/2,H1-.04],[-W/2,H1-.04]],.0,.26,{b:.010});k.box(coat(0x1b1d20,.2),0,H1-.02,0,W,.045,.32,{b:.008});for(const s of [1,-1])k.in(0,H1/2-.02,s*.1315,()=>k.face(art(pic('port')),0,0,0,min(W-.5,(H1-.12)*5.33),min(W-.5,(H1-.12)*5.33)/5.33),{ry:s<0?PI:0});return true}
 if(form==='bracket')return board('orangeLine',0xee7a22,min(h,.20),8)
 if(form==='pales')return board('lane',0xf3f4f2,min(h,.24),8,.9)
 if(form==='watch'||form==='dialboard'||form==='hoop')return board('dark',0x142a4a,min(h,.34),4,.8)
 if(form==='comb')return board('cell',0xc4202b,min(h,.40),1.47)
 if(form==='sluice'){const H1=min(h,.50),b=coat(0x21409a,.08),n=k.low?10:34;for(let j=0;j<3;j++){const y=.07+(H1-.12)*j/2,o:P2[]=[];for(let i=0;i<=n;i++)o.push([-W/2+W*i/n,y+.035*sin(i/n*PI*7+j*1.3)]);k.bar(j===1?white():b,o,.02,.075,.030+.004*j,false)}foot();for(const x of [-w*.55,w*.5])k.box(M('wood',0x7b6852,{rough:.85,wear:.6}),x,H1/2,-.012,.06,H1-.02,.03,{b:.003});return true}
 const [a,b]=({column:[0x0d6a4a,0xe9d83a],tulip:[0xf5f5f1,0xe9a22b],pylon:[0xf4f5f3,0x4e86a8],placard:[0xee7a22,0x142a4a]} as Record<string,[number,number]>)[form],H1=min(h,.46),n=max(1,round(H1/.17))
 for(let i=0;i<n;i++)k.box(coat(i%2?b:a),0,.03+(H1-.03)*(i+.5)/n,.01+.012*(i%2),W-.03*(i%2),(H1-.03)/n-.024,.028,{b:.004});for(const x of [-w*.62,w*.58])k.box(M('wood',0x7b6852,{rough:.85,wear:.6}),x,H1/2,-.018,.06,H1-.02,.03,{b:.003});return true
}
