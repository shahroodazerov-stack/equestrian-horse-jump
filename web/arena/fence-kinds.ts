// What stands under the poles, lies before them or between the two planes of a spread, for
// every kind of fence that is not the panel of the place itself (fences-fill.ts). `under`
// keeps to four hands below the top pole and says with `room` how high it is, as the physics
// takes it. `ground` is all the rest: what is flat, or stands before the fence, and the upper
// courses of a wall. Nothing lies further than .40 m before the front plane.
import * as T from 'three'
import {dyes} from '../flora'
import {iron,M,painted,type Craft,type Mat,type P3} from './fences-craft'
import {cos,max,min,PI,round,sin,steel,type Job} from './fences-parts'
import {masonry,type Tones} from './fence-posts'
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
 if(style===0){ // Hollow boxes, painted, stacked with their joints over each other's middles.
  const n=max(2,round(H/.24)),h=H/n,a=painted(A,{wear:.65}),b=painted(B,{wear:.65}),c=max(4,round(2*w/.56));for(let r=0;r<n;r++){const lo=r*h+.028,hi=(r+1)*h+.020;if(hi<=y0||hi>y1)continue;const sh=r%2?.5:0,s=2*w/c;for(let i=0;i<c+(sh?1:0);i++){const x0=max(-w,-w+(i-sh)*s),x1=min(w,-w+(i+1-sh)*s);k.box((i*2+r*3+seed)%5<2?b:a,(x0+x1)/2,(lo+hi)/2,z+(k.r()-.5)*.014,x1-x0-.010,hi-lo-.008,.205,{b:.010,ry:(k.r()-.5)*.012})}}
 }else{
  const n=max(3,round(H/(style===1?.155:.20))),h=(H-.02)/n,stone=m;for(let r=0;r<n;r++){const lo=r*h+.022,hi=lo+h;if(hi<=y0||hi>y1)continue;const c=max(4,round(2*w/(style===1?.44:.62)));let x=-w,i=0;while(x<w-.02){const s=(i===0&&r%2?.5:1)*2*w/c*(style===1?1:.78+.44*k.r()),e=w-x-s<.12?w:min(w,x+s);k.box(stone,(x+e)/2,(lo+hi)/2,z+(k.r()-.5)*(style===1?.006:.022),e-x-.008,hi-lo-.007,style===1?.185:.20,{b:style===1?.005:.013});x=e;i++}}
 }
}
const coping=(j:Under)=>{const {k,w,site,seed,tones:[,,C],d}=j,[,cap]=masonry(site),y=d.room,style=(site+seed)%3,z=-.02
 // The row that comes down when it is touched is light and only laid on.
 if(style===0)each(w,.46,(x,s,i,n)=>k.box(painted(i===(seed*3)%n?C:0xf4f0e4,{wear:.6}),x,y-.030,z+(k.r()-.5)*.016,s-.008,.060,.235,{b:.018,ry:(k.r()-.5)*.02}));else if(style===1)each(w,.62,(x,s)=>k.box(cap,x,y-.030,z+(k.r()-.5)*.010,s-.006,.056,.245,{b:.014}));else each(w,.105,(x,s)=>k.box(cap,x,y-.045-.012*k.r(),z,s-.008,.085,.21,{b:.020,rz:(k.r()-.5)*.07}));}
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
 // Birch, cut in winter and stood on end in a frame. The brush is not level, the frame is.
 brush(j){const {k,l,w,F,seed,site,tones:[A,B]}=j,z=.03,d=.26,h=min(.30,F*.40)+.04*(seed%2),m=painted(A,{wear:.65}),p=raw(),box=seed%3===0?p:m;blocks(k,w,z,d+.04);each(w,1.4,(x,s)=>{k.box(box,x,.028+(h-.028)/2,z,s-.012,h-.028,d,{b:.007});for(const e of [-1,1])k.box(painted(B,{wear:.6}),x+e*(s/2-.09),.028+(h-.028)/2,z+d/2+.006,.075,h-.05,.016)});k.box(seed%3===0?m:p,0,h+.008,z+d/2-.010,2*w,.045,.040,{b:.006});k.box(seed%3===0?m:p,0,h+.008,z-d/2+.010,2*w,.045,.040,{b:.006})
  // What the woods of the place give in that month: birch in leaf, fir from the thinning, pine.
  // Whole twigs stand in it, close, in rows that lean outwards; in the dark between them one
  // sees nothing, and a few bare ones stick out.
  const wood=(['birchS','firS','pineT'] as const)[site%3],bare=[0x8a6846,0xa9855a,0x6d5138].map(c=>M('bark',c,{rough:.95})),core=M('bark',0x232a1a,{rough:1}),top=F-.008,rise=(x:number)=>.84+.09*sin(x*2.3+seed)+.05*sin(x*6.1)
  for(const e of [1,-1])k.skin(core,k.low?10:40,1,(u,v)=>{const x=e*(-w+.05+(2*w-.10)*u);return [x,h-.01+(top-h)*(rise(x)-.42-.10*abs_(sin(u*47))-.08*abs_(sin(u*83)))*v,z+e*(.070-.05*v)]},{t:0,back:false,scale:[5,.5]})
  const rows=l.low?2:5,n=round(2*w/(l.low?.13:.075));for(let g=0;g<rows;g++)for(let i=0;i<n;i++){const o=rows===2?g-.5:(g-2)/4,t=((i+.5+.31*g)/n)%1,x=-w+.07+(2*w-.14)*t,q=((i*.618034+g*.37)%1),H=(top-h)*rise(x)*(.72+.30*q)*(1-.10*abs_(o))+.05,len=twigs[wood]
   l.twig(wood,x,h-.05,z+o*.19,[.34*sin(i*2.4+g),1,o*.62+.10*sin(i*3.1)],H/len*1.04,.9*sin(i*4.7+g*2),{wide:.92,ao:.50+.42*q,sway:.05,tint:tints[(i+g)%3]})}
  const m_=round(w*(k.low?5:26));for(let i=0;i<m_;i++){const t=(i*.7548777)%1,x=-w+.05+(2*w-.10)*t,q=z+.17*(((i*.5698403)%1)-.5),y=h+(top-h)*min(1,rise(x)*(.86+.26*((i*.381966)%1)));spike(k,bare[i%3],[x,h-.02,q],[min(w-.01,max(-w+.01,x+.09*sin(i*2.4))),y,q+.03*cos(i*1.7)],.0024+.0022*((i*.7236)%1))}},
 // Five casks that somebody rolled into place. Where there is no wine they are drums, in
 // the woods it is what was felled.
 casks(j){const {k,w,F,site,seed}=j;if([2,3,10,16,18].includes(site)||F<.45){logs(j);return}
  const R=F/2-.006,n=4+(site+seed)%2,L=2*w/n-.05,z=.34-R;for(let i=0;i<n;i++)cask(j,-w+2*w*(i+.5)/n+(k.r()-.5)*.02,L-.02*(i%2),R*(1-.02*((i+seed)%2)),z+(k.r()-.5)*.02,i)},
 // A wall goes up to the pole. This is what of it lies four hands below.
 wall(j){wall(j,0,j.F);blocks(j.k,j.w,-.02,.16,masonry(j.site)[1])}
}
const abs_=Math.abs,tints=[new T.Color(1,1,1),new T.Color(1.18,1.14,.88),new T.Color(.84,.90,.82)]
// Three facets and no lid: a hundred of them are seen at once and none by itself.
const spike=(k:Craft,m:Mat,a:P3,b:P3,r:number)=>{const pos:number[]=[],nor:number[]=[],idx:number[]=[];for(let i=0;i<3;i++){const g=i*2.0944,c=cos(g),s=sin(g);pos.push(a[0]+r*c,a[1],a[2]+r*s,b[0]+r*.45*c,b[1],b[2]+r*.45*s);nor.push(c,.2,s,c,.2,s);const p=2*i,q=2*((i+1)%3);idx.push(p,p+1,q,p+1,q+1,q)}k.raw(m,pos,nor,idx)}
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
 // A liner as blue as the maker could get it, in a frame of planks, three fingers of water.
 water(j){const {k,w,spread,seed,tones:[A,B]}=j,z0=.33,z1=-max(.55,spread-.12),x=w-.05,m=painted(seed%2?A:B,{wear:.7}),t=.075,h=.052;for(const z of [z0,z1])k.box(m,0,h/2,z,2*x,h,t,{b:.012});for(const e of [-1,1])k.box(m,e*(x-t/2),h/2,(z0+z1)/2,t,h,z0-z1-t,{b:.012});const u=x-t-.004,a=z0-t/2-.003,b=z1+t/2+.003,flat=(mat:Mat,y:number,s:number)=>{const n=k.low?6:16,q=k.low?2:6,pos:number[]=[],nor:number[]=[],idx:number[]=[],sh:number[]=[];for(let i=0;i<=n;i++)for(let g=0;g<=q;g++){const X=-u+2*u*i/n,Z=a+(b-a)*g/q;pos.push(X,y,Z);nor.push(s*sin(X*7+Z*3)+s*.7*sin(X*17-Z*11),1,s*cos(X*5-Z*9)+s*.6*sin(Z*23+X*4));sh.push(.86+.14*sin(X*2.1+Z*3));if(i<n&&g<q){const o=i*(q+1)+g;idx.push(o,o+q+1,o+1,o+1,o+q+1,o+q+2)}}k.raw(mat,pos,nor,idx,undefined,sh)}
  flat(M('glaze',0x0a3d86,{rough:.03,wear:.01}),.036,.045);for(let i=0;i<4;i++)k.ball(painted(0x9a8b62,{rough:.9}),-u+.2+2*u*((i*.618+seed*.17)%1)*.9,.037,a+(b-a)*((i*.41+.2)%1),[.030,.002,.012],5)
  // Folds of the sheet where it goes over the frame, stones that hold its corners.
  if(!k.low)for(const e of [-1,1]){k.in(e*(x-.10),h+.024,z0+.004,()=>k.ball(M('stone',0x9a968c),0,0,0,[.075,.036,.045],8),{ry:e})}},
 // Boards and gates have a light ground line, not all of them.
 planks(j){const {k,w,seed,pole}=j;if(seed%3===0)pole(k,[-w+.09,.030,.26],[w-.13,.029,.245])},
 gate(j){const {k,w,seed,tones:[A,B]}=j;if(seed%2)return;for(const [a,b,s] of [[-w+.03,-.02,1],[.02,w-.08,-1]] as const)k.cut(painted(s>0?A:B,{wear:.7}),[[a,.004],[b,.004],[b,.125-.02*s],[a,.125+.02*s]],.235+.012*s,.045,{b:.008});for(const x of [-w*.7,-w*.2,w*.25,w*.72])k.box(raw(),x,.022,.215,.05,.044,.20,{b:0})},
 sign(j){const {k,w,seed,pole,d}=j;if(d.rails>1&&(d.num??1)%3!==1||seed%4===0)pole(k,[-w+.14,.030,.245],[w-.08,.028,.265])}
}
