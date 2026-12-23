// Calgary, at the edge of the foothills. The clock tower stands at the head of
// a stone stair between two banks of mown grass where families sit, with beds
// of red geraniums: a maple leaf and a horseshoe. A lodge of logs under steep
// red roofs holds the boxes, and beyond the spruces rise the Rockies.
import * as T from 'three'
import type {Making} from '../tribunes'
import {group} from '../mesh'
import {prairie,uptown} from './behind'
import {Body,type P3} from './body'
import {Face,gable} from './joinery'
import {P,begin,flank,type Work} from './parts'
import type {Setting} from './places'
import {distant,ease,mound,range,turfed} from './sward'
import {paint,shelter} from './surfaces'

const {sin,cos,PI,abs,round,min,max,hypot,floor}=Math
const log=()=>paint('timber',0x7a5234),oak=()=>paint('timber',0x4f3524),cream=()=>paint('render',0xece2ca),frame=()=>paint('timber',0xf1ead8),red=()=>[0x96382c,0x9f3f31,0x8c3328].map(c=>paint('sheet',c)),field=()=>paint('stone',0x958b7c)
const crest=6.96

// ---------------------------------------------------------------- flowers
// A geranium: a cushion of leaves with heads of flowers above it.
const petals=[0xc3202b,0xd6303a,0xb01a28]
function bloom(b:Body,x:number,y:number,z:number,s:number,r:()=>number,low:boolean,paints=petals){
 const L=[0x3f6a2c,0x4d7a35,0x355a26];for(let i=0,n=low?2:4;i<n;i++){const a=r()*6.283,q=.12*s,X=x+q*cos(a),Z=z+q*sin(a),w=.19*s;b.leaf(paint('fibre',L[i%3]),[X-w*sin(a),y,Z+w*cos(a)],[X+w*sin(a),y,Z-w*cos(a)],[X+w*sin(a)+w*cos(a),y+.3*s,Z-w*cos(a)+w*sin(a)],[X-w*sin(a)+w*cos(a),y+.3*s,Z+w*cos(a)+w*sin(a)])}
 for(let i=0,n=low?1:3;i<n;i++){const a=r()*6.283,q=.2*s*r(),e=(low?.22:.13)*s;b.turn(paint('fibre',paints[floor(r()*paints.length)]),x+q*cos(a),z+q*sin(a),[[0,y+.26*s],[e,y+.33*s],[e*.8,y+.42*s],[0,y+.46*s]],low?4:5)}
}
function box(b:Body,f:Face,u0:number,u1:number,v:number,o:number,r:()=>number,low:boolean){
 f.box(oak(),u0,u1,v-.3,v,o-.17,o+.17,'');for(let i=0,n=round((u1-u0)/(low?.7:.3));i<n;i++){const p=f.at(u0+(i+.5)*(u1-u0)/n,v-.04,o+(r()-.5)*.14);bloom(b,p[0],p[1],p[2],1.05,r,low)}
}

// ---------------------------------------------------------------- lodge
const eave:[number,number]=[13.75,-14.4],ridge:[number,number]=[21.6,-24.6],tail:[number,number]=[12.2,-36]
const under=(z:number)=>z>ridge[1]?eave[0]+(ridge[0]-eave[0])*(eave[1]-z)/(eave[1]-ridge[1]):ridge[0]+(tail[0]-ridge[0])*(ridge[1]-z)/(ridge[1]-tail[1])
const shade=(half:number)=>shelter([eave[0]-.2,eave[1]],[1.6,-3.3],-35,half,(_,z)=>under(z)-.05)
// Red ribbed metal with the seams running down the slope.
function sheets(b:Body,a:P3,c:P3,d:P3,e:P3,soffit?:T.Material){
 const n=max(1,round(hypot(c[0]-a[0],c[1]-a[1],c[2]-a[2])/4.2)),R=red(),at=(p:P3,q:P3,t:number,y=0):P3=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t+y,p[2]+(q[2]-p[2])*t],l:P3=[e[0]-a[0],e[1]-a[1],e[2]-a[2]],L=hypot(...l),g:P3=[l[0]/L,l[1]/L,l[2]/L]
 for(let i=0;i<n;i++)b.quad(R[(i*7+n)%3],at(a,c,i/n),at(a,c,(i+1)/n),at(e,d,(i+1)/n),at(e,d,i/n),g);if(soffit)b.quad(soffit,at(e,e,0,-.12),at(d,d,0,-.12),at(c,c,0,-.12),at(a,a,0,-.12),g)
}
function lodge(m:Making){
 const half=57.75,L=half+1.4,low=m.low,{k,end}=begin(m,shade(half),141),{b,r}=k,O=oak(),G=log(),C=cream(),f=new Face(b,0,0,0),z0=-17.8,bays=11,w=2*half/bays
 sheets(b,[-L,eave[0],eave[1]],[L,eave[0],eave[1]],[L,ridge[0],ridge[1]],[-L,ridge[0],ridge[1]],paint('timber',0xb98e60));sheets(b,[L,tail[0],tail[1]],[-L,tail[0],tail[1]],[-L,ridge[0],ridge[1]],[L,ridge[0],ridge[1]]);b.bar(red()[2],[-L,ridge[0]+.08,ridge[1]],[L,ridge[0]+.08,ridge[1]],.5,.16)
 f.box(O,-L,L,eave[0]-.42,eave[0]+.02,eave[1]-.06,eave[1]+.06,'lr');b.pipe(P.zinc(),[[-L,eave[0]-.02,eave[1]+.15],[L,eave[0]-.02,eave[1]+.15]],.09,low?4:6);for(let i=0,n=low?22:66;i<=n;i++){const x=-half+i*2*half/n;b.bar(G,[x,eave[0]-.26,eave[1]-.1],[x,under(z0)-.26,z0],.14,.22,false)}
 b.slab(paint('timber',0x8d7558),0,crest-.12,(z0-15.2)/2,2*half,.24,-z0-15.2,'',[1,0,0])
 // Two floors of boxes behind glass, a balcony of logs before the upper one.
 const F=new Face(b,0,0,z0),y1=crest+3.45;F.sheet(C,-half,crest,half,eave[0]+2.5);F.box(O,-half,half,y1-.36,y1,0,2.3,'');F.box(O,-half,half,crest,crest+.3,0,.12,'k')
 for(let i=0;i<bays;i++){const u=-half+(i+.5)*w;for(const [v,h] of [[crest+.35,2.5],[y1+.05,2.55]])for(const e of [-1,1]){F.window(k,u+e*w*.235,v,w*.4,h,{frame:frame(),bars:[3,2],sill:false,out:.04});F.box(O,u+e*w*.235-w*.21,u+e*w*.235+w*.21,v+h+.08,v+h+.3,0,.14,'k')}F.balustrade(G,u-w/2+.15,u+w/2-.15,y1,2.2,1,low,.2,w/2);box(b,F,u-w*.36,u+w*.36,y1+.72,2.42,r,low);F.box(O,u-w*.3,u+w*.3,crest+.0,crest+.0+.3,.0,.1,'k')}
 for(let i=0;i<=bays;i++){
  // Whole trunks carry the eaves, with a knee on every side.
  const x=-half+i*w,z=-15.62,h=under(z)-.3;b.slab(field(),x,crest+.35,z,.9,.8,.9,'b');b.pipe(G,[[x,crest+.6,z],[x+.02,crest+4,z],[x,h,z]],.24,low?6:10,.2);for(const s of [-1,1])if(i+s>=0&&i+s<=bays){b.bar(G,[x,h-2,z],[x+s*2,h-.1,z],.2,.24);b.bar(G,[x+s*.1,y1-1.4,z],[x+s*1.2,y1-.3,z],.16,.18)}b.bar(G,[x,h-1.4,z],[x,eave[0]-.3,eave[1]+.05],.18,.22);F.box(O,x-.2,x+.2,crest,eave[0]+1.6,0,.2,'kb')
 }
 b.bar(G,[-half,under(-15.62)-.42,-15.62],[half,under(-15.62)-.42,-15.62],.26,.34)
 // Three great gables of half timber, a dormer on either side of each.
 for(const [x,wide,rise] of [[-38.5,15,7.4],[0,19,9.2],[38.5,15,7.4]]){
  const q=new Face(b,x,0,eave[1]-.35),h=wide/2,v=eave[0]-.1,g=rise/h;b.tri(C,q.at(-h,v),q.at(h,v),q.at(0,v+rise));q.box(O,-h-.1,h+.1,v-.34,v+.1,-.2,.16)
  for(let i=-4;i<=4;i++){const u=i*wide/9.6,t=v+rise-abs(u)*g-.15;if(t>v+.4)q.box(O,u-.11,u+.11,v,t,0,.08,'ktb')}for(const e of [.36,.68])q.box(O,-h*(1-e),h*(1-e),v+rise*e-.13,v+rise*e+.13,0,.1,'k')
  // Ribbed roof of the gable, boards of oak along its edge, and a log truss out in front.
  const B=-9.4,E=v-.5*g,o=.95;sheets(b,q.at(-h-.5,E,o),q.at(-h-.5,E,B),q.at(0,v+rise+.1,B),q.at(0,v+rise+.1,o));sheets(b,q.at(h+.5,E,B),q.at(h+.5,E,o),q.at(0,v+rise+.1,o),q.at(0,v+rise+.1,B))
  for(const s of [-1,1]){b.bar(O,q.at(s*(h+.55),E-.12,o),q.at(0,v+rise-.02,o),.16,.5);b.bar(G,q.at(s*h*.62,v+rise*.3,o-.1),q.at(0,v+rise*.42,o-.1),.24,.26);b.bar(G,q.at(s*h*.3,v+rise*.36,o-.1),q.at(s*h*.2,v+rise*.74,o-.1),.2,.22);b.bar(G,q.at(s*(h-.3),v-2,-.9),q.at(s*(h-.3),v,.7),.22,.24)}b.bar(G,q.at(0,v+rise*.4,o-.1),q.at(0,v+rise-.3,o-.1),.24,.26);b.bar(G,q.at(-h*.66,v+rise*.31,o-.1),q.at(h*.66,v+rise*.31,o-.1),.26,.3)
  const ww=x?3.4:4.6;q.window(k,0,v+.45,ww,rise*.3,{frame:frame(),bars:[5,2],sill:false,out:.12});for(const s of [-1,1])q.window(k,s*(ww*.86+.2),v+.45,1.5,rise*.24,{frame:frame(),bars:[2,2],sill:false,out:.12});box(b,q,-ww*.62,ww*.62,v+.36,.34,r,low)
  b.bar(O,q.at(0,v+rise-.4,o),q.at(0,v+rise+1.3,o),.18,.18)
 }
 for(const x of [-23.6,-15.6,15.6,23.6,-52,52]){const y=16.4,q=new Face(b,x,0,-17.6),v=y;q.sheet(C,-1.5,v-1.2,1.5,v+1.7);q.window(k,0,v,1.7,1.4,{frame:frame(),bars:[2,2]});gable(q,{u0:-1.6,u1:1.6,v:v+1.6,rise:1.5,deep:5.4,over:.4,tiles:red(),trim:O,wall:paint('timber',0xe6dcc2),step:2,ridge:red()[0]});for(const s of [-1,1]){const e=q.turned(s*1.5,0,-2.4,s*PI/2);e.sheet(C,-2.4,v-1.2,2.4,v+1.7)}}
 // Chimneys of field stone.
 for(const x of [-29.4,29.4]){b.slab(field(),x,20.4,-26,2.6,9,1.9,'b');b.slab(paint('stone',0x7f766a),x,24.95,-26,3,.24,2.3);for(const s of [-.7,.7])b.turn(paint('brick',0x8f4a35),x+s,-26,[[.34,25.05],[.28,25.7],[.34,25.8],[.2,25.82]],low?6:10)}
 // Rear wall, and ends of boards that climb with the rows.
 const back=new Face(b,0,0,-34.4,PI);back.sheet(C,-half,0,half,13);back.box(field(),-half,half,0,1.6,0,.3,'k');for(let i=0;i<=22;i++){const u=-half+i*5.25;back.box(O,u-.16,u+.16,1.6,13,0,.1,'ktb');if(i<22)for(const v of [2.6,crest+.6,crest+4])if(v<9||i%2)back.window(k,u+2.62,v,2,1.6,{frame:frame(),bars:[2,2]})}for(const v of [5.6,9.4])back.box(O,-half,half,v,v+.3,0,.12,'k')
 for(const s of [-1,1]){flank(b,s*half,s,[[-3.25,2],[-3.7,2],[-15.4,crest+.6],[-15.41,crest]],-34.4,log());const e=new Face(b,s*half,0,-24.6,s*PI/2),lim=(o:number)=>under(-24.6+(s>0?-o:o))-.15;for(let i=0;i<14;i++){const a=-9.8+i*1.4,c=a+1.4;b.quad(C,e.at(a,crest,0),e.at(c,crest,0),e.at(c,max(crest,lim(c)),0),e.at(a,max(crest,lim(a)),0),e.way(1,0));e.box(O,a-.1,a+.1,crest,max(crest+.2,lim(a)),0,.09,'ktb')}for(const v of [crest+.1,y1-.2,13.4])e.box(O,-9.8,9.8,v,v+.3,0,.12,'k');for(const u of [-5.6,0,5.6])for(const v of [crest+.7,y1+.5,14.6])if(v<14||!u)e.window(k,u,v,2,1.7,{frame:frame(),bars:[2,2],out:.05})
  b.bar(O,[s*(L+.02),eave[0]-.1,eave[1]],[s*(L+.02),ridge[0]-.05,ridge[1]],.14,.5);b.bar(O,[s*(L+.02),tail[0]-.1,tail[1]],[s*(L+.02),ridge[0]-.05,ridge[1]],.14,.5)}
 for(let i=0,n=low?22:84;i<n;i++){const up=i%2;k.person((r()-.5)*2*(half-1),up?y1+.02:crest,up?z0+.7+1.2*r():-16.2-1.2*r(),false)}
 return end()
}

// ---------------------------------------------------------------- banks
// Two shoulders of turf, and between them the stair up to the tower.
const high=7.4
function bankAt(x:number,z:number){
 const q=ease(9.2,15.5,abs(x))*ease(66,52,abs(x)),h=high*ease(-64.4,-81.5,z)**.92*ease(-108,-94,z)*q;return h>.03?h+.05*sin(x*.8+z*.3)*min(1,h):-.4
}
// Eleven points and a stalk, half of it: the other half mirrors.
const leaf=[[0,1],[.13,.74],[.27,.8],[.2,.44],[.36,.6],[.41,.5],[.66,.55],[.6,.36],[.7,.28],[.4,.04],[.45,-.1],[.06,-.06],[.05,-.42],[0,-.42]]
const inside=(p:number[][],x:number,y:number)=>{let q=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if(p[i][1]>y!==p[j][1]>y&&x<(p[j][0]-p[i][0])*(y-p[i][1])/(p[j][1]-p[i][1])+p[i][0])q=!q;return q}
function beds(k:Work,low:boolean){
 // Drawn taller than wide on the slope, so that it stands upright to a rider.
 const {b,r}=k,step=low?.72:.4,plant=(x:number,z:number,s:number,c?:number[])=>{const h=bankAt(x,z);if(h>.1)bloom(b,x,h-.05,z,s,r,low,c)},half=[...leaf.map(([x,y])=>[-x,y]).reverse(),...leaf]
 for(const s of [-1,1])for(let u=-6.4;u<=6.4;u+=step)for(let v=-6.6;v<=7.6;v+=step*1.12){const x=s*30+u+(r()-.5)*.12,z=-74.4-v+(r()-.5)*.12,p=u/6.6,q=v/7.4;if(s<0){if(inside(half,p,q))plant(x,z,1.2)}else{const a=hypot(p*1.15,(q-.12)*1.02),t=Math.atan2(p,-(q-.12));if(a>.5&&a<.86&&abs(t)>.62)plant(x,z,1.2,abs(((t*4.4)%1+1)%1-.5)<.13&&a>.62&&a<.76?[0xf4efe2]:petals)}}
 // White stones around each bed, and red down both sides of the stair.
 for(const s of [-1,1])for(let i=0,n=low?40:90;i<n;i++){const a=2*PI*i/n,x=s*30+7.6*cos(a),z=-74.6-8.6*sin(a),h=bankAt(x,z);b.turn(paint('stone',0xe9e6dc),x,z,[[.2,h-.05],[.19,h+.1],[0,h+.17]],5)}
 for(const s of [-1,1])for(let z=-65.6;z>-83;z-=low?.85:.42)for(let j=0;j<(low?3:6);j++){const x=s*(9.9+j*(low?.9:.48)+(r()-.5)*.15);plant(x,z,1.15,j===(low?2:5)?[0xf4efe2,0xf7f3ea]:petals)}
}
// Bells of the carillon under a little roof, the largest nearest the tower.
function carillon(b:Body,x:number,z:number,s:number,low:boolean){
 const G=log(),y=bankAt(x,z)-.2,f=new Face(b,x,y,z),h=4.6;for(const u of [-4.4,4.4])for(const o of [-1.1,1.1]){b.slab(field(),x+u,y+.4,z+o,.7,.9,.7,'b');b.bar(G,f.at(u,.8,o),f.at(u,h,o*.7),.28,.28)}for(const o of [-.75,.75])b.bar(G,f.at(-5.2,h,o),f.at(5.2,h,o),.26,.3);for(const u of [-4.4,4.4])for(const t of [-1,1])b.bar(G,f.at(u,h-1.5,-.8),f.at(u-Math.sign(u)*1.3,h-.1,-.8*t),.16,.18)
 for(let i=0;i<6;i++){const u=s*(-3.5+i*1.4),q=.62-.065*i,p=f.at(u,0,0),Y=y+h-.25;b.bar(oak(),f.at(u,h+.05,-.8),f.at(u,h+.05,.8),.18,.2);b.turn(paint('zinc',0x8a7440),p[0],p[2],[[q,Y-q*2.1],[q*.86,Y-q*1.8],[q*.62,Y-q*1.1],[q*.5,Y-q*.5],[q*.3,Y-q*.24],[0,Y-q*.2]],low?8:16);b.turn(paint('steel',0x2a241c),p[0],p[2],[[0,Y-q*.6],[q*.4,Y-q*1.1],[q*.9,Y-q*2.08]].reverse(),low?8:12);b.pipe(P.dark(),[[p[0],Y-q,p[2]],[p[0],Y-q*2.25,p[2]]],.05,4)}
 gable(new Face(b,x-5.6,y,z,-PI/2),{u0:-1.5,u1:1.5,v:h+.2,rise:1.7,deep:11.2,over:.4,tiles:red(),trim:oak(),wall:paint('timber',0xe6dcc2),step:2,ridge:red()[0]})
}
function rug(b:Body,x:number,z:number,c:number){const h=bankAt(x,z),e=bankAt(x,z-1);b.quad(paint('canvas',c),[x-1,h+.05,z+.6],[x+1,h+.05,z+.6],[x+1,h+.06+(e-h)*.8,z-.8],[x-1,h+.06+(e-h)*.8,z-.8])}
function build(m:Making){
 const {k,end}=begin(m,()=>1,277),{b,r}=k,low=m.low,land=group(m.sc);land.name='Foothills'
 mound(land,turfed('foothills',{wild:.05,mown:2.4,bare:0x8a7a52}),{x0:-67,x1:67,z0:-109,z1:-63.8,nx:low?50:134,nz:low?22:60,h:bankAt,name:'Family bank'})
 // The stair: broad treads of sandstone, landings with tubs, a paved court before the tower.
 const S=paint('stone',0xc7b592),n=24;b.slab(S,0,.05,-63.6,19,.1,3,'b');for(let i=0;i<n;i++){const y=4*(i+1)/n,z=-65-i*.56;b.slab(S,0,y-.2,z-.28,18.6,.4,.6,'kb')}b.slab(S,0,3.8,-81.4,20,.4,6.2,'b');for(const s of [-1,1]){for(let i=0;i<4;i++){const z=-65.2-i*4.4,y=min(4,max(0,4*(-64.8-z)/13.4));b.slab(field(),s*9.5,y/2+.35,z,1.1,y+1,1.1,'b');b.slab(S,s*9.5,y+.92,z,1.3,.16,1.3);b.turn(paint('timber',0x7d5a3c),s*9.5,z,[[.42,y+1],[.5,y+1.35],[.44,y+1.7],[.36,y+1.7]],low?8:14);for(let q=0;q<(low?4:11);q++){const a=q*2.4,e=.1*Math.sqrt(q);bloom(b,s*9.5+e*cos(a),y+1.62,z+e*sin(a),1.3,r,low)}}
  b.bar(S,[s*9.5,.75,-65.2],[s*9.5,4.45,-78.4],.5,.7);b.bar(P.dark(),[0+s*3.1,.95,-65],[s*3.1,4.95,-78.4],.06,.06);for(let i=0;i<7;i++){const t=i/6;b.slab(P.dark(),s*3.1,.45+4*t,-65-13.4*t,.05,1,.05,'b')}}
 beds(k,low);for(const s of [-1,1])carillon(b,s*17.6,-86,s,low)
 // Families on the grass in rows, rugs and cool boxes, children who roll down.
 const cloth=[0xb23a3a,0x2f5b86,0xe6d9b0,0x47744e,0xd98a3a,0x6d7fa8];for(let i=0,c=low?70:250;i<c;i++){const s=i%2?1:-1,x=s*(17+43*r()),z=-66.8-13*r();if(hypot((x-s*30)/8.6,(z+74.6)/9.6)<1||bankAt(x,z)<.5)continue;if(i%3===0)rug(b,x+.5,z+.2,cloth[i%6]);if(i%11===0)b.slab(paint('steel',[0xb8322f,0x2f6aa0,0xe9e4d6][i%3]),x+1.6,bankAt(x+1.6,z)+.16,z,.5,.34,.32);for(let j=0,q=2+floor(3*r());j<q;j++)k.person(x-.6+j*.62,bankAt(x-.6+j*.62,z)-.34,z+.3*r(),true,(r()-.5)*.7)}
 for(let i=0,c=low?20:80;i<c;i++){const x=(r()<.5?-1:1)*(16+40*r()),z=-84-7*r();k.person(x,bankAt(x,z),z,false,(r()-.5)*1.4)}for(let i=0,c=low?8:30;i<c;i++){const t=r();k.person((r()-.5)*15,.3+3.7*t,-65.3-13*t,r()<.4,(r()-.5))}for(let i=0,c=low?6:18;i<c;i++)k.person((r()-.5)*16,4,-79.4-1.6*r(),false,(r()-.5)*2)
 // Lanterns on trunks along the crest.
 for(const s of [-1,1])for(let i=0;i<4;i++){const x=s*(24+i*9.6),z=-83,y=bankAt(x,z);b.pipe(log(),[[x,y-.2,z],[x,y+4.6,z]],.15,low?6:9,.11);b.bar(log(),[x-.1,y+4.2,z],[x+.9,y+4.2,z],.12,.14);b.slab(oak(),x+.8,y+4.0,z,.42,.08,.42);b.slab(paint('glass',0xf0ddae),x+.8,y+3.7,z,.3,.5,.3);b.slab(oak(),x+.8,y+3.42,z,.36,.06,.36)}
 rockies(land,low);prairie(land,low);const root=end();root.name='Clock tower stair';return root
}

// ---------------------------------------------------------------- Rockies
const tent=(x:number)=>abs(x-floor(x)-.5)*2,wave=(u:number)=>{const q=.46*tent(u*3.1+.18)**1.25+.27*tent(u*7.3+.61)+.15*tent(u*16.7+.2)+.08*tent(u*37+.4)+.04*tent(u*83);return q}
const tops=(u:number)=>(26+232*wave(u)*(.36+.64*ease(.12,.36,u)*ease(.8,.56,u)))*ease(0,.04,u)*ease(1,.88,u)
function rockies(root:T.Group,low:boolean){
 const [ax,az]=[-1000,-690],[bx,bz]=[1000,-800],L=hypot(bx-ax,bz-az),dx=(bx-ax)/L,dz=(bz-az)/L,nx=low?120:420,nz=low?10:24,p:number[]=[],uv:number[]=[],ix:number[]=[],deep=230
 for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const u=i/nx,v=j/nz,R=tops(u),spur=tent(u*41+.8*v)*.6+tent(u*23-v*1.3+.3)*.7;p.push(ax+dx*L*u+dz*deep*v,-8+R*v**1.12+R*.34*(spur-.62)*v*(1-v)*2.1,az+dz*L*u-dx*deep*v+18*spur*(1-v));uv.push(u,v);if(i&&j){const a=j*(nx+1)+i;ix.push(a-nx-2,a-nx-1,a-1,a-nx-1,a,a-1)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals()
 // Snow above, bare rock in bands that dip to one side, spruce up to the tree line.
 const c=document.createElement('canvas'),w=low?1024:2048,H=low?128:256,x=(c.width=w,c.height=H,c.getContext('2d')!),q=(n=>()=>(n=n*16807%2147483647)/2147483647)(71);x.fillStyle='#76777a';x.fillRect(0,0,w,H)
 for(let i=0;i<w;i+=2){const u=i/w,R=tops(u);for(let y=0;y<H;y+=3){const alt=(1-y/H)*R,n=tent(u*41+.8*(1-y/H)),band=sin(alt*.55+u*95)+.6*sin(alt*1.3-u*160),snow=alt-104+22*(n-.5)+14*(q()-.5)-9*band,tree=50+18*sin(u*60)+10*q()-alt;x.fillStyle=snow>0?(q()<.8?'#eef1f5':'#cfd8e2'):tree>0?(q()<.7?'#2f4336':'#3a5040'):band>.5?'#8d8a86':band<-.6?'#5c5f66':'#74757a';x.fillRect(i,y,2,3)}}
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;const e=new T.Mesh(g,distant(new T.MeshStandardMaterial({map,roughness:1}),1.5,6));e.name='Rockies';e.frustumCulled=false;e.userData.noShadow=true;root.add(e)
 // Foothills in between: spruce, gold aspen, hay.
 range(root,{from:[-900,-400],to:[900,-440],deep:170,h:(u,v)=>(15+15*(.5+.3*sin(u*9+2)+.2*sin(u*23)))*ease(0,.08,u)*ease(1,.92,u)*(1-(1-v)**1.7),foot:-6,murk:1.4,k:3,low,name:'Foothills',size:low?[1024,128]:[2048,256],paint(c,w,H){
  const r=(n=>()=>(n=n*16807%2147483647)/2147483647)(29);c.fillStyle='#8d8a4e';c.fillRect(0,0,w,H);for(let i=0;i<70;i++){c.fillStyle=['#a89a5a','#7f8a48','#b5a566','#6f7f42'][floor(4*r())];c.beginPath();c.ellipse(r()*w,H*r(),w*(.01+.03*r()),H*(.04+.08*r()),0,0,7);c.fill()}for(let i=0;i<3000;i++){const x=r()*w,k=sin(x*.013)+sin(x*.031+2)+r()*1.6;if(k<.2)continue;const y=H*r();c.fillStyle=r()<.16?['#c79a35','#b98f3a'][floor(2*r())]:['#2c4230','#36503a','#263a2b'][floor(3*r())];c.beginPath();c.moveTo(x-3,y+7);c.lineTo(x,y-7*r()-4);c.lineTo(x+3,y+7);c.fill()}}})
}
const spruce=(x:number,z:number,h:number)=>({kind:'cypress' as const,x,z,h,w:h*.3,yaw:x*1.7+z,tint:.7+.24*sin(x*3+z)**2})
export const calgary:Setting={
 roofs:{3:{build:lodge,way:'planks',open:shade,full:.82}},build,
 fair:{open:[false,false,true,false],clear:[52,30,30,40]},
 land:{keep:(x,z,h)=>!(h&&z<-60&&z>-420&&x>-190&&x<240)&&!(z>136&&z<186&&x>-25&&x<85),built:uptown,plants:[...Array.from({length:11},(_,i)=>spruce(25+i*4.4+2*sin(i*5),-97-9*abs(sin(i*3.1)),12+7*abs(sin(i*7.7)))),spruce(-70,-70,17),spruce(-76,-62,14),spruce(68,-74,18),spruce(75,-66,15),spruce(-66,-84,20),spruce(70,-90,21)]}
}
