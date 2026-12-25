// What stands under the poles, lies before them or between the two planes of a spread, for
// every kind of fence that is not the panel of the place itself (fences-fill.ts). `under`
// keeps to four hands below the top pole and says with `room` how high it is, as the physics
// takes it. `ground` is all the rest: what is flat, or stands before the fence, and the upper
// courses of a wall. Nothing lies further than .40 m before the front plane.
import * as T from 'three'
import {dyes} from '../flora'
import {iron,M,painted,pool,type Craft,type Mat,type P3} from './fences-craft'
import {cos,max,min,PI,round,sin,steel,type Job} from './fences-parts'
import {luma} from './fence-colours'
import {masonry,type Tones} from './fence-posts'
import {quay} from './fences-paris'
import type {Design} from './fence-style'
import {identity} from './identity'
import {twigs,type Sprig} from './planters-leaves'
export type Under=Job&{d:Design,seed:number,tones:Tones,spread:number,pole:(k:Craft,a:P3,b:P3)=>void}
const raw=(c=0xa88c66)=>M('wood',c,{rough:.85,wear:.6}),heart=M('oak',0xd9b480,{rough:.8,wear:.3}),soil=M('soil',0x4a3626)
const each=(w:number,size:number,fn:(x:number,s:number,i:number,n:number)=>void)=>{const n=max(1,round(2*w/size)),s=2*w/n;for(let i=0;i<n;i++)fn(-w+s*(i+.5),s,i,n)}
// Blocks under a sill, so that rain runs through and a fork gets in.
const blocks=(k:Craft,w:number,z:number,d:number,m:Mat=raw(0x6b5a48))=>{for(const x of [-w+.10,-w*.36,w*.30,w-.12])k.box(m,x,.014,z,.10,.028,d,{b:0})}
// The flowers that a gardener of the place has in trays in that month.
const beds:Sprig[][]=[['geraniums','daisies'],['geraniums','daisies'],['geraniums','grass' as Sprig],['hydrangeas','lavenders'],['oleanders','geraniums'],['roses','lavenders'],['oleanders','daisies'],['bracts','lantana'],['geraniums','edelweiss'],['roses','foxgloves'],['daisies','cornflowers'],['roses','daisies'],['dahlias','roses'],['hydrangeas','agapanthus'],['rhodos','hydrangeas'],['cornflowers','geraniums'],['gentians','geraniums'],['hydrangeas','daisies'],['thrift','cornflowers'],['hibiscus','lantana'],['oleanders','agapanthus'],['daisies','lavenders'],['geraniums','dahlias'],['hibiscus','heliconia'],['bracts','roses'],['rhodos','daisies'],['paws','dahlias'],['lantana','grass' as Sprig],['oleanders','lavenders'],['hydrangeas','geraniums'],['geraniums','bracts'],['lantana','lavenders']]
// Plants in a row from a to b, no two clumps of one height, gaps where one did not take.
function planted({l,site,seed,r}:Under,a:number,b:number,y:number,z:number,h:number,deep:number){
 const [f0,f1]=beds[site],id=identity(site),low=l.low,n=round((b-a)/.21),gone=(seed*3+1)%n
 for(let i=0;i<n;i++){if(i===gone)continue;const x=a+(b-a)*(i+.5)/n+(r()-.5)*.05,s=h*(.72+.28*r()),q=z+(r()-.5)*deep*.3,[d0]=[...dyes(id.dyes[i%3===2?1:0]??id.dyes[0])]
  l.dome(['geranium','rose','broad'][site%3] as Sprig,[x,y+s*.36,q],[.17,s*.40,deep*.54],low?5:11,.14);l.dome(i%4===(seed&3)?f1:f0,[x+.03*sin(i*4),y+s*.50,q+.01],[.175,s*.46,deep*.58],low?7:19,.115+.03*r(),{bloom:true,tints:[d0,d0,...dyes(id.dyes[0])].slice(0,3),from:-.15,shade:.6})}
}
// Courses of a wall between two heights. The same wall goes on above in `ground`.
function wall(j:Under,y0:number,y1:number){
 const {k,w,site,seed,tones:[A,B],d}=j,style=(site+seed)%3,[m]=masonry(site),H=d.room-.075,z=-.02
 if(site===5){quay(k,w,H,y0,y1,seed);return}
 if(style===0){ // Hollow boxes, painted, stacked with their joints over each other's middles.
  const n=max(2,round(H/.24)),h=H/n,a=painted(A,{wear:.65}),b=painted(B,{wear:.65}),c=max(4,round(2*w/.56));for(let r=0;r<n;r++){const lo=r*h+.028,hi=(r+1)*h+.020;if(hi<=y0||hi>y1)continue;const sh=r%2?.5:0,s=2*w/c;for(let i=0;i<c+(sh?1:0);i++){const x0=max(-w,-w+(i-sh)*s),x1=min(w,-w+(i+1-sh)*s);k.box((i*2+r*3+seed)%5<2?b:a,(x0+x1)/2,(lo+hi)/2,z+(k.r()-.5)*.014,x1-x0-.010,hi-lo-.008,.205,{b:.010,ry:(k.r()-.5)*.012})}}
 }else{
  const n=max(3,round(H/(style===1?.155:.20))),h=(H-.02)/n,stone=m;for(let r=0;r<n;r++){const lo=r*h+.022,hi=lo+h;if(hi<=y0||hi>y1)continue;const c=max(4,round(2*w/(style===1?.44:.62)));let x=-w,i=0;while(x<w-.02){const s=(i===0&&r%2?.5:1)*2*w/c*(style===1?1:.78+.44*k.r()),e=w-x-s<.12?w:min(w,x+s);k.box(stone,(x+e)/2,(lo+hi)/2,z+(k.r()-.5)*(style===1?.006:.022),e-x-.008,hi-lo-.007,style===1?.185:.20,{b:style===1?.005:.013});x=e;i++}}
 }
}
// Dark, whatever the wall is made of: the pole lies just above it, and in the saddle one has
// to see that pole first.
const darker=(m:Mat,k:number):Mat=>{const c=m.c??0x8a8174;return {...m,c:[16,8,0].reduce((a,s)=>a|Math.round((c>>s&255)*k)<<s,0),wear:.7}}
const coping=(j:Under)=>{const {k,w,site,seed,tones:[A,,C],d}=j,[,cap]=masonry(site),lum=luma,top=darker(cap,Math.min(1,.40/Math.max(.05,lum(cap.c??0x8a8174)))),y=d.room,style=(site+seed)%3,z=-.02
 // The row that comes down when it is touched is light and only laid on.
 if(style===0)each(w,.46,(x,s,i,n)=>k.box(painted(i===(seed*3)%n&&lum(C)<.5?C:darker(painted(A),Math.min(.8,.30/lum(painted(A).c!))).c!,{wear:.75}),x,y-.030,z+(k.r()-.5)*.016,s-.008,.060,.235,{b:.018,ry:(k.r()-.5)*.02}));else if(style===1)each(w,.62,(x,s)=>k.box(top,x,y-.030,z+(k.r()-.5)*.010,s-.006,.056,.245,{b:.014}));else each(w,.105,(x,s)=>k.box(top,x,y-.045-.012*k.r(),z,s-.008,.085,.21,{b:.020,rz:(k.r()-.5)*.07}));}
// A staved cask on its belly, or a steel drum, with a wedge on either side.
function cask(j:Under,x:number,L:number,R:number,z:number,i:number){
 const {k,site,tones:[A,B]}=j,oak=[4,12,28,29,30,31].includes(site),n=k.low?9:16;k.in(x,R+.004,z,()=>{
  if(oak){const s=M('oak',0x9a6a3c,{rough:.6,wear:.5}),h=iron(0x4a4640,{wear:.8,rough:.6});k.turn(s,[[0,-L/2+.03],[R*.78,-L/2+.03],[R*.80,-L/2],[R*.86,-L/2],[R*.955,-L*.25],[R,0],[R*.955,L*.25],[R*.86,L/2],[R*.80,L/2],[R*.78,L/2-.03],[0,L/2-.03]],0,0,0,{n,rz:PI/2,rx:i*1.3});for(const [u,r] of [[-.43,.885],[-.27,.955],[.27,.955],[.43,.885]])k.turn(h,[[R*r,L*u-.020],[R*r+.006,L*u-.020],[R*r+.006,L*u+.020],[R*r,L*u+.020]],0,0,0,{n,rz:PI/2});if(!k.low)k.ball(raw(0xc9b28a),0,R*.98,0,.026,7)}
  else{const m=painted((i+j.seed)%3===1?B:A,{rough:.38,wear:.75}),r=R*.965;k.turn(m,[[0,-L/2+.012],[r-.012,-L/2+.012],[R,-L/2],[R,-L/2+.010],[r,-L/2+.020],[r,-L*.18],[R*.992,-L*.17],[r,-L*.16],[r,L*.16],[R*.992,L*.17],[r,L*.18],[r,L/2-.020],[R,L/2-.010],[R,L/2],[r-.012,L/2-.012],[0,L/2-.012]],0,0,0,{n,rz:PI/2,rx:i*.9})}
 },{ry:(k.r()-.5)*.03});for(const e of [-1,1])k.in(x+(k.r()-.5)*L*.3,.004,z+e*R*.62,()=>k.cut(raw(0x9a8058),e>0?[[-.0,0],[.13,0],[0,.085]]:[[-.13,0],[0,0],[0,.085]],0,.09,{b:0}),{ry:-PI/2})
}
export const under:Partial<Record<Design['kind'],(j:Under)=>void>>={
 // A planted trough, each time a little different from the last one.
 box(j){const {k,w,F,tones:[A,B],seed}=j,h=F*(.52+.12*(seed%2)),a=painted(A,{wear:.65}),b=painted(B,{wear:.6}),z=.02,d=.24,parts=2+seed%2;blocks(k,w,z,d);const s=2*w/parts;for(let i=0;i<parts;i++){const x=-w+s*(i+.5);k.box(i%2&&seed%3===0?b:a,x,.028+(h-.028)/2,z,s-.014,h-.028,d,{b:.008});k.box(i%2&&seed%3===0?a:b,x,h-.035,z+d/2+.003,s-.05,.028,.012,{b:0});k.box(soil,x,h-.004,z,s-.05,.012,d-.05,{b:0});planted(j,x-s/2+.06,x+s/2-.06,h-.01,z,F-h-.015,d*.75)}},
 // Trays of flowers on the ground, and the sill they stand on is the ground line.
 flowers(j){const {k,w,F,seed,tones:[A,B,C]}=j,z=.155,h=.135+.02*(seed%2);blocks(k,w,z,.30);const cuts=[-w,-w*.38-.1*(seed%3),w*.27+.08*(seed%2),w];for(let i=0;i<3;i++){const a=cuts[i]+.008,b=cuts[i+1]-.008,x=(a+b)/2,m=painted(seed%3===0&&i===1?C:A,{wear:.7});k.box(m,x,.028+(h-.028)/2,z,b-a,h-.028,.32,{b:.008,ry:(k.r()-.5)*.008});k.box(painted(B,{wear:.6}),x,h-.012,z+.163,b-a-.03,.022,.012,{b:0});k.box(soil,x,h-.002,z,b-a-.04,.012,.27,{b:0});planted(j,a+.05,b-.05,h-.01,z,F-h-.01,.30)}k.rod(painted(B,{wear:.7}),[-w+.12,.028,.352],[w-.18,.030,.346],.044,.044,k.low?7:11)},
 // Tops from the thinning, stood on end in a box as tight as a boot can tread them. The shears
 // have gone over them once, so the brush is nearly level, and the box is not.
 brush(j){const {k,l,w,F,seed,site,tones:[A,B]}=j,z=.03,d=.26,h=min(.24,F*.34)+.03*(seed%2),m=painted(A,{wear:.65}),p=raw(),box=seed%3===0?p:m;blocks(k,w,z,d+.04);each(w,1.4,(x,s)=>{k.box(box,x,.028+(h-.028)/2,z,s-.012,h-.028,d,{b:.007});for(const e of [-1,1])k.box(painted(B,{wear:.6}),x+e*(s/2-.09),.028+(h-.028)/2,z+d/2+.006,.075,h-.05,.016)});k.box(seed%3===0?m:p,0,h+.008,z+d/2-.010,2*w,.045,.040,{b:.006});k.box(seed%3===0?m:p,0,h+.008,z-d/2+.010,2*w,.045,.040,{b:.006})
  // Paris has a hedge of pine, clipped like box. Of spruce and birch one sees the single tops.
  if(site===5){hedge(j,h,z);return}
  const fir=site%3>0,H=F-.008-h,core=l.low?M('hedge',fir?0x2c3d22:0x3b4a22,{rough:1}):fir?M('hedge',0x1f2b18,{rough:1}):M('reed',0x33271b,{rough:1}),n=round(2*w/(l.low?.125:.078)),far=w-.05,own=[0,1,2,3].map(()=>k.r()*6.3)
  const rise=(x:number)=>.875+.030*sin(x*2.1+own[0])+.022*sin(x*5.3+own[1])+.014*sin(x*13+own[2]),q=(i:number,s:number)=>(i*s+own[3])%1
  // The dark between the stems, closed at the top: nothing behind it shows through. On low
  // there are too few sprays to hide it, so it is green itself.
  k.skin(core,k.low?8:22,3,(u,v)=>{const x=-far+2*far*u,t=round(v*3),y=t%3?h+H*(rise(x)-.24-.07*abs_(sin(u*61))):h-.02;return [x,y,z+[.118,.070,-.070,-.118][t]]},{t:0,back:false,scale:[2*w,.9]})
  const put=(x:number,y0:number,z0:number,lean:[number,number],top:number,roll:number,o:{wide?:number,ao:number,tint:T.Color,thin?:boolean})=>{const t=(fir?o.thin?'firS':'firT':o.thin?'birchS':'birchT') as 'firT',c=Math.hypot(1,...lean);l.twig(t,min(far,max(-far,x)),y0,z0,[lean[0],1,lean[1]],(top-y0)*c/twigs[t],roll,{wide:o.wide??1,ao:o.ao,sway:.035,tint:o.tint})}
  const [deep,mid,tip,dead]=site%3===2?blue_:fir?firs:birch_,rows=l.low?[[-.09,.55],[.01,.60],[.10,.70]]:[[-.095,.50],[-.050,.42],[-.005,.44],[.040,.50],[.080,.58],[.105,.72]]
  // Row by row from the back. Each spray shows its broad side to one of the two takers.
  rows.forEach(([o,ao],g)=>{for(let i=0;i<n;i++){const t=(i+.5+.9*(q(i+g*31,.754)-.5))/n,x=-far+2*far*t,cut=h+H*(rise(x)-.055*q(i+g*17,.618)**2),s=o>0?1:-1;put(x,h-.05,z+o,[.12*sin(i*2.4+g*1.7),s*(.06+.12*q(i,.57)+.5*abs_(o))],cut,.55*sin(i*4.7+g*2.1),{wide:(l.low?1.7:1.02)+.2*q(i+g,.33),ao:ao*.72+.36*q(i+g*7,.38)**2,tint:i%13===(g*5)%13?dead:q(i+g*3,.29)>.62?tip:q(i+g*5,.41)>.45?mid:deep})}})
  // What was pressed outwards hangs over the edge of the box and hides it here and there.
  if(!l.low)for(const s of [1,-1])for(let i=0;i<n*.8;i++){const x=-far+2*far*((i+.5)/(n*.8))+.05*sin(i*3.3+s);put(x,h-.02,z+s*.105,[.45*sin(i*1.9+s),s*(.30+.34*q(i,.67))],h+H*(.17+.24*q(i,.445)**2),.5*sin(i*5.1),{ao:.40+.2*q(i,.31),tint:i%9===4?dead:i%3?deep:mid})}
  // Single ends that the shears have missed, a few of them already brown.
  for(let i=0,m=round(w*(l.low?2:7));i<m;i++){const x=-far+2*far*q(i,.7549);put(x,h+H*.25,z+.15*(q(i,.5698)-.5),[.22*sin(i*2.9),(i%2?1:-1)*.14],h+H*min(1,rise(x)+.05+.09*q(i,.382)),.6*sin(i*3.7),{wide:.62,ao:.9,thin:true,tint:i%4===1?dead:tip})}
  const bare=(fir?[0x6b4a30,0x8a6a44]:[0x5a3d2c,0x7b5a40,0x94755a]).map(c=>M('bark',c,{rough:.95})),m_=round(w*(k.low?3:fir?9:34));for(let i=0;i<m_;i++){const x=-far+2*far*q(i,.7549+.01),y=h+H*min(.995,rise(x)*(.80+.30*q(i,.382))),a=z+.21*(q(i,.5698)-.5);spike(k,bare[i%bare.length],[x,h-.02,a],[min(w-.01,max(-w+.01,x+.10*sin(i*2.4))),y,a*1.2+.03*cos(i*1.7)],.0022+.002*q(i,.7236))}},
 // Five casks that somebody rolled into place. Where there is no wine they are drums, in
 // the woods it is what was felled.
 casks(j){const {k,w,F,site,seed}=j;if([2,3,10,16,18].includes(site)||F<.45){logs(j);return}
  const R=F/2-.006,n=4+(site+seed)%2,L=2*w/n-.05,z=.34-R;for(let i=0;i<n;i++)cask(j,-w+2*w*(i+.5)/n+(k.r()-.5)*.02,L-.02*(i%2),R*(1-.02*((i+seed)%2)),z+(k.r()-.5)*.02,i)},
 // A wall goes up to the pole. This is what of it lies four hands below.
 wall(j){wall(j,0,j.F);blocks(j.k,j.w,-.02,.16,masonry(j.site)[1])}
}
// Deep in the box, half way, at the tip, and dead: spruce, then birch as it is cut in June.
const tone=(...c:[number,number,number][])=>c.map(q=>new T.Color(...q)),firs=tone([.30,.43,.28],[.43,.58,.34],[.80,.92,.44],[1.75,.74,.40]),blue_=tone([.30,.42,.37],[.42,.55,.45],[.72,.86,.60],[1.70,.78,.46]),birch_=tone([.34,.45,.32],[.50,.63,.44],[.78,.90,.58],[1.40,.80,.46])
// What each place has for a water jump under poles, and the colour of its bottom. Dark, all of
// them: a horse looks at a dark tray, and water has no blue of its own.
const trays='p1f3550 p1a2b45 t4a3d2a p22364a t43392a p20262d p17304a p1c3d4c l15191a p1b2f45 t3f3c2a l1a1d1c t493c2b p27455a l14181a p1d3350 t3f3a24 p16283c l181c1c p23404f p2f5560 l161a1d p1f3a52 p1a3346 l12181a l171b1a p28435a t57452f p2a4c5c p1c3348 t4d4029 p1b3a4a'.split(' ')
const abs_=Math.abs,tints=[new T.Color(1,1,1),new T.Color(1.18,1.14,.88),new T.Color(.84,.90,.82)]
// Three facets and no lid: a hundred of them are seen at once and none by itself.
const spike=(k:Craft,m:Mat,a:P3,b:P3,r:number)=>{const pos:number[]=[],nor:number[]=[],idx:number[]=[];for(let i=0;i<3;i++){const g=i*2.0944,c=cos(g),s=sin(g);pos.push(a[0]+r*c,a[1],a[2]+r*s,b[0]+r*.45*c,b[1],b[2]+r*.45*s);nor.push(c,.2,s,c,.2,s);const p=2*i,q=2*((i+1)%3);idx.push(p,p+1,q,p+1,q+1,q)}k.raw(m,pos,nor,idx)}
function hedge(j:Under,h:number,z:number){
 const {k,l,w,F,seed}=j
 // Whole twigs stand in it, close, in rows that lean outwards; in the dark between them one
 // sees nothing, and a few bare ones stick out.
 const wood='pineT',bare=[0x8a6846,0xa9855a,0x6d5138].map(c=>M('bark',c,{rough:.95})),core=M('bark',0x232a1a,{rough:1}),top=F-.008,rise=(x:number)=>.84+.09*sin(x*2.3+seed)+.05*sin(x*6.1)
 for(const e of [1,-1])k.skin(core,k.low?10:40,1,(u,v)=>{const x=e*(-w+.05+(2*w-.10)*u);return [x,h-.01+(top-h)*(rise(x)-.42-.10*abs_(sin(u*47))-.08*abs_(sin(u*83)))*v,z+e*(.070-.05*v)]},{t:0,back:false,scale:[5,.5]})
 const rows=l.low?2:5,n=round(2*w/(l.low?.13:.075));for(let g=0;g<rows;g++)for(let i=0;i<n;i++){const o=rows===2?g-.5:(g-2)/4,t=((i+.5+.31*g)/n)%1,x=-w+.07+(2*w-.14)*t,q=((i*.618034+g*.37)%1),H=(top-h)*rise(x)*(.72+.30*q)*(1-.10*abs_(o))+.05,len=twigs[wood]
  l.twig(wood,x,h-.05,z+o*.19,[.34*sin(i*2.4+g),1,o*.62+.10*sin(i*3.1)],H/len*1.04,.9*sin(i*4.7+g*2),{wide:.92,ao:.50+.42*q,sway:.05,tint:tints[(i+g)%3]})}
 const m_=round(w*(k.low?5:26));for(let i=0;i<m_;i++){const t=(i*.7548777)%1,x=-w+.05+(2*w-.10)*t,q=z+.17*(((i*.5698403)%1)-.5),y=h+(top-h)*min(1,rise(x)*(.86+.26*((i*.381966)%1)));spike(k,bare[i%3],[x,h-.02,q],[min(w-.01,max(-w+.01,x+.09*sin(i*2.4))),y,q+.03*cos(i*1.7)],.0024+.0022*((i*.7236)%1))}
}
function logs(j:Under){const {k,w,F,seed}=j,bark=M('bark',j.site===18?0xa9a298:0x86694c,{rough:.95,wear:.05}),n=F>.45?3:2,r=[.125,.105,.095];let y=0;for(let i=0;i<n;i++){const q=min(r[(i+seed)%3],(F-y)/2-.002),z=.06-.045*i+.03*(i%2),e=.05*((seed+i)%3);y+=q;const a:P3=[-w+e,y,z],b:P3=[w-.02-.04*((seed+2*i)%3),y+.004,z+.02];k.rod(bark,a,b,q,q*.90,k.low?8:13);for(const [p,s,t] of [[a,q,1],[b,q*.90,-1]] as const)k.in(p[0],p[1],p[2],()=>k.turn(heart,[[s*.96,-.002],[s*.96,.002],[0,.005]],0,0,0,{n:k.low?8:13,rz:t*PI/2}));if(!k.low){k.rod(bark,[-w*.4+.5*i,y+q*.7,z+q*.5],[-w*.4+.5*i+.05,y+q*.95,z+q*1.05],.022,.018,6)}y+=q-.012}
 for(const x of [-w*.66,w*.58]){for(const z of [-.13,.235])k.rod(raw(),[x,0,z],[x+.01,F*.86,z-.01],.024,.020,7);k.rod(raw(0xb59a63),[x,F*.70,-.12],[x,F*.72,.225],.006,.006,4)}}
export const ground:Partial<Record<Design['kind'],(j:Under)=>void>>={
 wall(j){wall(j,j.F,9);coping(j)},
 // One pole on the ground, a step before the fence, trodden in on one side.
 open(j){const {k,w,seed,pole}=j,e=seed%2?1:-1;pole(k,[-w+.10,.030+.006*e,.300+.02*e],[w-.06,.030-.008*e,.325-.02*e]);for(const x of [-w*.72,w*.66])k.box(raw(0x6b5a48),x,.012,.305,.055,.024,.17,{b:0})},
 poles(j){const {k,w,seed,pole,d}=j;if(d.rails>3||seed%2)return;pole(k,[-w+.16,.030,.215],[w-.10,.028,.235])},
 // A pair of poles crossed in the front of a spread. The upper ends lie in hooks.
 cross(j){const {k,w,seed,d,pole}=j,y=d.level-.20,e=seed%2?1:-1,a:P3=[-e*(w-.015),y,.080],b:P3=[e*(w-.12),.058,.100],c:P3=[e*(w-.015),y-.03,.185],f:P3=[-e*(w-.16),.056,.200];pole(k,a,b);pole(k,c,f);for(const p of [a,c]){const s=Math.sign(p[0]);k.box(steel,s*(w+.004),p[1]-.064,p[2],.075,.012,.080,{b:0});k.box(steel,s*(w+.004),p[1]-.040,p[2]+.052,.075,.050,.010,{b:0});k.box(steel,s*(w+.040),p[1]-.05,p[2]*.5+.02,.012,.055,p[2]+.05,{b:0})}
  if(seed%2)pole(k,[-w+.13,.030,.345],[w-.22,.028,.325])},
 // Five centimetres of water in what the place had for it: p a tray of boards with a painted
 // bottom, l black liner drawn over a plank, t a brown puddle between two old timbers. The
 // water itself is a face of the one mesh and says to the shader of the craft what hangs
 // over it (fences-craft.ts), so that it mirrors the poles and costs no call.
 water(j){const {k,w,spread,seed,site,d,tones:[A,B]}=j,r=k.r,kind=trays[site][0],z0=.33,z1=-max(.55,spread-.12),x=w-.05,t=kind==='t'?.135:kind==='l'?.10:.075,h=kind==='p'?.052:.066,mid=(z0+z1)/2,sand=M('soil',[0x8f7a58,0x6f5a40][site%2],{rough:1,wear:0})
  if(kind==='p'){const m=painted(seed%2?A:B,{wear:.85});for(const [z,e] of [[z0,-.004],[z1,.005]])k.box(m,0,h/2,z,2*x,h,t,{b:.012,ry:e*.4});for(const e of [-1,1])k.box(m,e*(x-t/2),h/2,mid,t,h,z0-z1-t,{b:.012});for(const e of [-1,1])for(const z of [z0,z1])k.box(iron(0x6d6f70,{wear:.9,rough:.6}),e*(x-.02),h+.0015,z,.17,.004,t*.8,{b:0})}
  else if(kind==='t'){for(const [z,c,e] of [[z0-.012,0x5d5042,.006],[z1+.01,0x6b5c49,-.008]])k.box(M('oak',c,{wear:.95,rough:.95}),e*3,h/2,z,2*x+.06-abs_(e)*9,h,t,{b:.016,ry:e*.6});for(const e of [-1,1])k.box(M('oak',e>0?0x54483b:0x66594a,{wear:.95,rough:.95}),e*(x-t/2),h*.44,mid,t,h*.88,z0-z1-t-.02,{b:.014,ry:.012*e});for(const [e,z] of [[-1,z0-.02],[1,z1+.02]])k.rod(M('rust',0x5a4034),[e*(x-.09),h-.004,z],[e*(x-.09),h+.010,z],.011,.011,6)}
  // The liner goes over the plank and lies in folds outside, never twice the same.
  else{const m=M('glaze',0x1b1d1e,{rough:.46,wear:.8}),over=(len:number,X:number,Z:number,ry:number,q:number,out:number)=>k.in(X,0,Z,()=>k.skin(m,k.low?10:Math.round(len*13),5,(u,v)=>{const a=(u-.5)*len,f=.6*sin(a*7.3+q)+.4*sin(a*17+q*2.1),i=round(v*5);return [a,[.020,h-.004,h,h*.86,.016+.010*max(0,f),.006+.010*max(0,-f)][i],[-.052,-.044,.030,.048,out*(.66+.12*f),out*(1+.10*f)][i]]},{t:.003,back:false}),{ry});over(2*x+.02,0,z0-.028,0,seed,.092);over(2*x+.02,0,z1+.045,PI,seed+3,.16);for(const e of [-1,1])over(z0-z1-.03,e*(x-.05),mid,e*PI/2,seed+5+e*2,.075)
   for(const [u,z] of [[-.86,z0+.028],[-.18,z0+.034],[.47,z0+.024],[.80,z1-.05]])k.ball(M('stone',[0x8b8271,0x77705f,0x968c78][round(r()*2)],{wear:.7}),u*x,h*.55,z,[.055+.03*r(),.034,.036],8)}
  // It slops over at every other horse: wet patches on the frame, a few whole drops among them.
  if(!k.low&&kind!=='l')for(let i=0;i<22;i++){const q=i%4,e=q<2?1:-1,u=(i*.618034+seed*.21)%1-.5,s=.35+r()*r()*1.9,on=.022*(r()-.5),wet=M('glaze',i%3?0x2b2a27:0x3a3833,{rough:.02,wear:0});q%2?k.ball(wet,u*2*(x-.1),h-.0008,(e>0?z0:z1)+on,[.017*s,.0024,.010*s],i%3?6:7):k.ball(wet,e*(x-t/2)+on,h-.0008,mid+u*(z0-z1-.1),[.010*s,.0024,.016*s],6)}
  // Lines close together along the rim, where the bottom rises and is wet and dark.
  const u=x-t+(kind==='l'?.045:.004),a=z0-t/2+(kind==='l'?.0:.003),b=z1+t/2-(kind==='l'?.0:.003),lines=(p:number,q:number,n:number)=>{const L=q-p,e=[.012,.045,.12];return [p,...e.map(v=>p+v),...Array.from({length:n},(_,i)=>p+.12+(L-.24)*(i+1)/(n+1)),...e.map(v=>q-v).reverse(),q]},X=lines(-u,u,k.low?3:9),Z=lines(b,a,k.low?1:3),pos:number[]=[],nor:number[]=[],uv:number[]=[],idx:number[]=[],shade:number[]=[]
  X.forEach((p,i)=>Z.forEach((q,g)=>{pos.push(p,.036,q);nor.push(0,1,0);uv.push(p,q);const e=min(p+u,u-p,q-b,a-q);shade.push(.34+.66*min(1,e/.12)**.6);if(i<X.length-1&&g<Z.length-1){const o=i*Z.length+g;idx.push(o,o+1,o+Z.length,o+1,o+Z.length+1,o+Z.length)}}))
  k.raw(M('glaze',parseInt(trays[site].slice(1),16),{...pool(d.rails,d.level,spread,2*w,A,B),wear:.55}),pos,nor,idx,uv,shade)
  // What the hooves and the wind have brought: a tongue of the ring in one corner, leaves.
  const e=seed%2?1:-1;k.skin(sand,k.low?5:14,3,(p,q)=>{const f=.62+.24*sin(p*9+seed)+.14*sin(p*23+seed*2);return [e*(u-.005-(.45+.5*((seed*.37)%1))*p),.049-.020*q**1.4*(1+.2*f)-.014*p*p,a+.012-(.07+.30*f*(1-p)**.7)*q]},{t:0,back:false,scale:[.8,.4],shade:(p,q)=>1-.45*q})
  for(let i=0,n=k.low?3:4+(seed*5+site*7)%6;i<n;i++){const p=-u+.15+2*(u-.15)*((i*.618034+seed*.17+site*.23)%1),q=b+.06+(a-b-.12)*((i*.4142+seed*.29+site*.37)%1),s=.020+.016*r(),g=r()*6.3,m=M('bark',[0x8a7434,0x6b5a2c,0x7d8440,0x9a5a2a][(i+site)%4],{rough:.6,wear:0}),f=[[1.3,0],[.4,.55],[-.6,.45],[-1.2,0],[-.6,-.45],[.4,-.55]].map(([c,v]):P3=>[p+s*(c*cos(g)-v*sin(g)),.0375+.10*s*abs_(v)+(i%3?0:.006*(c+1)),q+s*(c*sin(g)+v*cos(g))]).reverse();const at:number[]=[];for(let o=1;o<f.length-1;o++)at.push(0,o,o+1);k.raw(m,f.flat(),f.flatMap(()=>[.05,1,0]),at)}},
 // Boards and gates have a light ground line, not all of them.
 planks(j){const {k,w,seed,pole}=j;if(seed%3===0)pole(k,[-w+.09,.030,.26],[w-.13,.029,.245])},
 gate(j){const {k,w,seed,tones:[A,B]}=j;if(seed%2)return;for(const [a,b,s] of [[-w+.03,-.02,1],[.02,w-.08,-1]] as const)k.cut(painted(s>0?A:B,{wear:.7}),[[a,.004],[b,.004],[b,.125-.02*s],[a,.125+.02*s]],.235+.012*s,.045,{b:.008});for(const x of [-w*.7,-w*.2,w*.25,w*.72])k.box(raw(),x,.022,.215,.05,.044,.20,{b:0})},
 sign(j){const {k,w,seed,pole,d}=j;if(d.rails>1&&(d.num??1)%3!==1||seed%4===0)pole(k,[-w+.14,.030,.245],[w-.08,.028,.265])}
}
