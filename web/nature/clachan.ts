// What people left on the moor: a street of crofts that lost their roofs two hundred years ago, the bank where the peat
// was cut, and flat stones over a burn. Laid out in metres along the course and to its side. The walls are laid stone by
// stone once, in pieces as long as a man is tall, and every house is put together from those pieces.
import * as T from 'three'
import {nearRows} from '../cells'
import {rand} from '../mesh'
import {Kit,L,houseMaterial,type C} from '../wild-houses'
import {noise,smooth} from '../wild-relief'
import {creekAt,creekTop} from './rooms'
import {wayOf} from './progress'
import {limb,mix3,stone} from './place-kit'
import {rocks,type Slab} from './gneiss'
import {growStems,type Spot} from './stems'
import {placeProp} from './props'
import {inStream} from './streams'
import type {Ground} from './sites'

const schist:C=[.178,.171,.153],turf:C=[.085,.105,.035],silver:C=[.40,.375,.335],old:C=[.17,.145,.115]
const {sin,cos,PI,min,max,abs}=Math,up=new T.Vector3(0,1,0)
// One piece of wall, laid dry: two faces with rubble between them. `h` the height of its top along the piece.
const long=1.62
type Piece={near:T.BufferGeometry,far:T.BufferGeometry}
function laid(wide:number,h:(x:number)=>number,seed:number,hole?:readonly [x:number,y:number,w:number,h:number]):Piece{
 const k=new Kit(),q=rand(seed),x0=-wide/2,x1=wide/2,open=(x:number,y:number,w:number)=>!!hole&&abs(x-hole[0])<hole[2]/2+w*.42&&y>hole[1]-.02&&y<hole[1]+hole[3]
 for(const z of [1,-1]){let y=-.42,row=0;while(y<5){const c=.150+.080*q();let x=x0-.05-.2*(row%2),any=false;while(x<x1-.04){const w=min(x1+.06-x,.30+.44*q()*q()+.14*q()),m=x+w/2;if(y+c*.55<h(m)){any=true;if(!open(m,y+c/2,w)){const v=.84+.30*q(),warm=q(),t:C=mix3([schist[0]*v*(.96+.13*warm),schist[1]*v,schist[2]*v*(1.03-.20*warm)],q()<.5?[.25,.26,.215]:turf,q()<.30?.55*q():0);stone(k,m,y,z*(.17-.022*y),w*1.15,c*1.27,.29+.055*q(),t,row*7.3+m*11+z,.10*(q()-.5)+(z<0?PI:0),0,5)}}x+=w}if(!any)break;y+=c;row++}}
 // One looks into the shade between the stones, and on top the hearting lies open, with turf on it.
 const f=new Kit(),n=Math.ceil(wide/(wide>2?.25:.4));for(let i=0;i<n;i++){const a=x0+wide*i/n,b=x0+wide*(i+1)/n,m=(a+b)/2,H=h(m),v=.72+.35*noise(i*1.7+seed,3);if(H<-.2)continue
  const gap=!!hole&&abs(m-hole[0])<hole[2]/2,bands:[number,number][]=gap?[[-.4,hole[1]],[hole[1]+hole[3],H]]:[[-.4,H]]
  for(const [l,t] of bands){const z0=.33-.022*(l+.4),z1=.33-.022*(t+.4);const h_=t-.08,d_=.030,j_:C=[schist[0]*.80,schist[1]*.78,schist[2]*.74];if(h_>l){k.face([a,l,z0-d_],[b,l,z0-d_],[b,h_,z1-d_],[a,h_,z1-d_],L.rubble,j_,1,[a+seed,l]);k.face([b,l,d_-z0],[a,l,d_-z0],[a,h_,d_-z1],[b,h_,d_-z1],L.rubble,j_,1,[b+seed,l])}f.face([a,l,z0],[b,l,z0],[b,t,z1],[a,t,z1],L.rubble,schist,v,[a+seed,l]);f.face([b,l,-z0],[a,l,-z0],[a,t,-z1],[b,t,-z1],L.rubble,schist,v,[b+seed,l])}
  const z=.33-.022*(H+.4);f.face([a,H,z],[b,H,z],[b,H,-z],[a,H,-z],L.rubble,mix3(schist,turf,.45),.95);stone(k,m,H-.20,.05*(q()-.5),b-a+.09,.17+.10*q(),.40+.10*q(),mix3(schist,turf,q()),i*9+seed,.2*(q()-.5),.1*(q()-.5),5)}
 for(const e of [x0,x1]){const H=h(e*.98);if(H>0)f.face([e,-.4,e>0?.33:-.33],[e,-.4,e>0?-.33:.33],[e,H,e>0?-.25:.25],[e,H,e>0?.25:-.25],L.rubble,schist,.8)}
 return {near:k.geometry(),far:f.geometry()}
}
const deep=4.9
// The pieces: a wall as high as the eaves, two that have begun to come down, a gable, and one whose top has fallen.
const pieces:Record<string,()=>Piece>={
 wall:()=>laid(long,()=>1.92,41),
 rag:()=>laid(long,x=>1.05+.75*noise(x*1.9+4,2),57),
 heap:()=>laid(long,x=>.34+.55*noise(x*2.3+9,5),73),
 gable:()=>laid(deep,x=>max(1.6,4.35-abs(x)*1.0),91,[-.95,1.02,.52,.58]),
 stump:()=>laid(deep,x=>x>.4?1.55+.7*noise(x*2,3):max(1.6,3.75+.35*noise(x*4.1,8)+x*.62+min(0,x+1.7)*.9),113)
}
const kept=new Map<string,Piece>(),piece=(n:string)=>{let p=kept.get(n);if(!p)kept.set(n,p=pieces[n]());return {near:p.near.clone(),far:p.far.clone()}}
// A house: metre of its middle, side, how the long wall at the street stands (w wall, r half down, h a heap, d the door),
// the same for the back, its two gables (g whole, s broken, . gone), and what is in it now.
type Croft=readonly [m:number,side:-1|1,street:string,back:string,gables:string,inside:string,off?:number]
const street:readonly Croft[]=[
 [1541.5,-1,'rrdwwr','wwwrhh','sg','beam'],
 [1555.5,-1,'wwdwr','wwwww','gg','rowan'],
 [1571,-1,'hrwdwww','rwwwwwh','.g','nettle'],
 [1584.5,1,'wwdwww','wwwwrr','gs','beam'],
 [1590,-1,'rwdwr','wwrhh','gs','nettle'],
 [1599.5,1,'hhrdw','rwwww','sg','rowan2'],
 [1607.5,-1,'wwwdwr','wwwwww','gg','beam'],
 [1619,1,'hhhrh','hrrhh','s.','nettle']]
export function clachan(g:Ground){
 const {root,r,q,low,clock}=g,way=wayOf(r),p:[number,number,number]=[0,0,0],at:Record<string,T.Matrix4[]>={},tones:Record<string,T.Color[]>={},wood=new Kit(),lintels:Slab[]=[],weeds:Spot[]=[],grass:Spot[]=[],heath:Spot[]=[],loose:{x:number,v:number,s:number}[]=[]
 for(const [no,[m,side,front,behind,ends,inside,off=5.95]] of street.entries()){
  way.point(m,side*off,p);const t=p[2],[X,V]=p,wide=front.length*long,ax=cos(t),av=sin(t),bx=side*sin(t),bv=-side*cos(t)
  // `u` along the street, `w` away from it.
  const world=(u:number,w:number)=>({x:X+ax*u+bx*w,v:V+av*u+bv*w}),ground=(u:number,w:number)=>{const e=world(u,w);return r.height(e.x,e.v)}
  const put=(name:string,u:number,w:number,turn:number,span:number,sink=.04)=>{const e=world(u,w),half=span/2,du=turn?0:half,dw=turn?half:0;const free=[-1,0,1].every(k=>{const a=world(u+du*k,w+dw*k);return g.free(a.x,a.v)>5.0});if(!free||!g.clear(e.x,e.v,name==='gable'||name==='stump'?3:1.5))return false
   const y=(ground(u-du,w-dw)+ground(u+du,w+dw))/2,tilt=turn?0:(ground(u+half,w)-ground(u-half,w))/span,x=new T.Vector3(turn?bx:ax,turn?0:tilt,-(turn?bv:av)).normalize(),flip=q()<.5?-1:1;x.multiplyScalar(turn?turn:flip);const z=x.clone().cross(up).normalize(),y_=z.clone().cross(x);(at[name]??=[]).push(new T.Matrix4().makeBasis(x,y_,z).setPosition(e.x,y-sink,-e.v));(tones[name]??=[]).push(new T.Color().setScalar(.82+.36*q()));return true}
  const kinds:Record<string,string>={w:'wall',r:'rag',h:'heap'}
  for(const [line,w] of [[front,0],[behind,deep-.6]] as const)for(let i=0;i<line.length;i++){const u=(i+.5)*long-line.length*long/2,c=line[i];
   if(c==='d'){// The door: two stones on end, one across, a step worn hollow.
    const e=world(u,w),y=ground(u,w);if(g.free(e.x,e.v)<5||!g.clear(e.x,e.v,1.9))continue;for(const s of [-1,1]){const a=world(u+s*(long/2-.17),w);lintels.push({x:a.x,v:a.v,y:y-.2,turn:t,h:1.98,wide:.40,thick:.58,lean:[0,0],seed:no*3.1+s+7})}lintels.push({x:e.x,v:e.v,y:y+1.74,turn:t+PI/2,h:long+.35,wide:.62,thick:.24,lean:[0,0],seed:no*5.3+2,down:true});const b=world(u,w-.50);if(g.free(b.x,b.v)>4.7)lintels.push({x:b.x,v:b.v,y:r.height(b.x,b.v)-.10,turn:t+PI/2,h:1.15,wide:.55,thick:.2,lean:[0,0],seed:no*7.7+4,down:true})
   }else if(put(kinds[c],u,w,0,long)&&c!=='w')for(let j=0;j<(low?1:4);j++){const s=world(u+long*(q()-.5),w+(q()<.5?-1:1)*(.45+.8*q()*q()));loose.push({...s,s:.16+.24*q()})}
   if(c!=='d'&&q()<.8){const e=world(u+.4*(q()-.5),w+.22*(q()-.5)),h={w:1.80,r:1.25,h:.42}[c]!;if(g.free(e.x,e.v)>5)(q()<.75?grass:heath).push({x:e.x,y:r.height(e.x,e.v)+h,z:-e.v,s:.5+.35*q()})}}
  for(const [i,s] of [-1,1].entries()){const c=ends[i];if(c!=='.')put(c==='g'?'gable':'stump',s*(wide/2-.28),(deep-.6)/2,s,deep);else for(let j=0;j<(low?4:12);j++)loose.push({...world(s*(wide/2-.3)+1.3*(q()-.5),(deep-.6)*q()),s:.2+.3*q()})}
  // Nettles stand thick where the hearth and the byre were; along the foot of the walls long grass.
  for(let i=0,n=low?9:30;i<n;i++){const e=world((q()-.5)*(wide-1.4),.6+(deep-1.8)*q());if(g.free(e.x,e.v)>5.3)weeds.push({x:e.x,y:r.height(e.x,e.v)-.03,z:-e.v,s:.75+.5*q()})}
  for(let i=0,n=low?8:26;i<n;i++){const e=world((q()-.5)*(wide+1),q()<.62?-.45-.25*q():deep-.1+.5*q());if(g.free(e.x,e.v)>4.6)(q()<.28?weeds:grass).push({x:e.x,y:r.height(e.x,e.v)-.02,z:-e.v,s:.7+.6*q()})}
  const y=ground(0,2.2),spot=(u:number,w:number,h:number):[number,number,number]=>{const e=world(u,w);return [e.x,y+h,-e.v]}
  if(inside==='beam'){// The roof tree has come down with one end still on the gable, and two pairs of couples lie under it.
   const s=ends[1]==='g'?1:-1,c=mix3(silver,old,.3*q());limb(wood,[spot(s*(wide/2-.5),2.15,3.45),spot(s*wide*.10,2.0,2.05),spot(-s*(wide/2-1.3),1.7,.22)],.135,.105,low?6:9,c,.08,L.boards);for(const [a,b] of [[.28,-1],[.10,1],[-.12,-1]] as const)limb(wood,[spot(s*wide*a,2.1,1.35+a*3.6),spot(s*wide*(a+.02),2.1+b*1.1,.9+a*2),spot(s*wide*(a+.05),2.15+b*1.75,a>0&&b>0?1.75:.18)],.085,.06,low?5:7,mix3(silver,old,q()),.10,L.boards)}
 }
 for(const [name,list] of Object.entries(at)){const f=piece(name),wide=name==='gable'||name==='stump'?deep:long;nearRows(root,houseMaterial(0),list,'Croft walls '+name,low?[{g:f.far,to:190}]:[{g:f.near,to:23},{g:f.far,from:23,to:330}],{g:f.far.clone(),to:low?60:100,near:30},tones[name]);void wide}
 const heart=new Kit();stone(heart,0,-.3,0,1,.8,.85,[1,1,1],3.7,0,0,6);const rubble=loose.filter(e=>g.free(e.x,e.v)>4.9+e.s);
 if(rubble.length)nearRows(root,houseMaterial(0),rubble.map(e=>new T.Matrix4().compose(new T.Vector3(e.x,r.height(e.x,e.v)+.02,-e.v),new T.Quaternion().setFromEuler(new T.Euler((q()-.5)*.8,q()*6.283,(q()-.5)*.8)),new T.Vector3(e.s*(1+.6*q()),e.s*(.7+.4*q()),e.s*(.9+.4*q())))),'Fallen stones',[{g:heart.geometry(),to:low?60:110}],undefined,rubble.map(()=>{const v=.7+.6*q(),l=q()<.3?.3:0;return new T.Color().setRGB(schist[0]*v,schist[1]*v*(1+l*.3),schist[2]*v)}))
 rocks(root,lintels,low,'Lintels')
 if(wood.p.length){const o=wood.geometry();o.computeBoundingSphere();const e=new T.Mesh(o,houseMaterial(0));e.name='Fallen roof trees';e.castShadow=e.receiveShadow=true;e.userData.far=low?110:220;root.add(e)}
 growStems(root,'nettle',weeds,clock,low,'Nettles');growStems(root,'sedge',grass,clock,low,'Grass on the walls');growStems(root,'heath',heath,clock,low,'Heather on the walls')
}
// Where the peat was cut: a black bank as high as his knee and higher, cut in steps with the spade, heather hanging over it.
export function peatbank(g:Ground){
 const {root,r,o,q,low,clock}=g,way=wayOf(r),p:[number,number,number]=[0,0,0],k=new Kit(),lip:Spot[]=[],wool:Spot[]=[]
 for(const side of [-1,1]){const from=o.from+(side<0?8:20),to=o.to-(side<0?12:6),dm=low?.62:.24;let run=0
  for(let m=from;m<to;m+=dm,run++){
   const end=smooth(from,from+5,m)*(1-smooth(to-5,to,m)),cut=noise(m*.082+side*4.1,11),H=end*smooth(.34,.47,cut)*(.70+.95*noise(m*.13+side,2)+.22*(noise(m*.9,side)-.5)),wind=1.5*(noise(m*.11,side*5)-.5)+.40*(noise(m*.7,side*3)-.5)+.35*(1-smooth(.34,.50,cut));way.point(m,side*(5.75+wind),p);if(H<.12||g.free(p[0],p[1])<4.95||!g.clear(p[0],p[1],H))continue
   const [x,v,t]=p,y=r.height(x,v),bx=side*sin(t),bv=-side*cos(t),rows=low?2:4
   for(let j=0;j<rows;j++){const c=H/rows*(1+.34*(q()-.5)),back=.13*j+.07*q()*q()+(q()<.10?.13:0),w=.75-.07*j,s=.62+.75*q()*q()+.25*j/rows,wet=j===0?.6:1,d=back+w/2;k.box(x+bx*d,y+c*(j+.5)-.06,-(v+bv*d),dm*1.03,c+.02,w,L.rubble,[.036*s*wet,.0255*s*wet,.0185*s*wet],t+.05*(q()-.5))}
   // The turf: a dark mat, as thick as a hand, that hangs over, and behind it the ground comes up to meet it.
   const back=.13*rows+.02;for(const [a,b,h] of [[back-.17,back+.9,.11],[back+.8,back+2.3,.05]] as const){const d=(a+b)/2;k.box(x+bx*d,y+H*(a>1?.72:1)+h/2-.02,-(v+bv*d),dm*1.05,h+(a>1?H*.5:.04),b-a,L.rubble,mix3([.060,.058,.024],[.105,.072,.034],noise(m*.6,side*2)),t)}
   if(run%(low?3:2)===0)for(let i=0;i<2;i++){const d=back-.10+(i?1.7*q():.18*q()),X=x+bx*d,V=v+bv*d;lip.push({x:X,y:y+H*(d>1?.86:1)+.06,z:-V,s:.62+.5*q()})}
  }}
 if(k.p.length){const G=k.geometry();G.computeBoundingSphere();const e=new T.Mesh(G,houseMaterial(0));e.name='Peat bank';e.castShadow=e.receiveShadow=true;e.userData.far=low?160:320;root.add(e)}
 for(let i=0,n=low?60:260;i<n;i++){const m=o.from+(o.to-o.from)*q(),off=(q()<.5?-1:1)*(8+16*q()),e=g.at(m,off);if(e.free>5&&e.seen&&noise(e.x*.14,e.v*.14+7)>.52)wool.push({x:e.x,y:e.y,z:-e.v,s:.9+.5*q()})}
 growStems(root,'heath',lip,clock,low,'Heather on the peat');growStems(root,'cotton',wool,clock,low,'Cotton on the moss',1.2)
}
// Flat stones over the burn, on piers of flat stones: a way of the drovers, older than their road.
export function clapper(g:Ground){
 const {root,r,o,q,low,clock}=g,way=wayOf(r),c=o.creek!,p:[number,number,number]=[0,0,0],m=o.from+(o.to-o.from)*.55,[mid,half]=creekAt(o,m),list:Slab[]=[],at=(dm:number,off:number)=>{way.point(m+dm,c.side*off,p);return {x:p[0],v:p[1],t:p[2]}},top=creekTop(r.c,way,o,m),level=max(top+.62,r.height(at(0,mid-half-1.4).x,p[1])+.16)
 const first=max(5.35,mid-half-1.5),last=mid+half+1.7,span=(last-first)/2
 // Two spans, two stones side by side in each, none like the other.
 for(let i=0;i<2;i++)for(const e of [-1,1]){const w=.62+.16*q(),a=at(e*(w*.5+.03),first+span*(i+.5));list.push({x:a.x,v:a.v,y:level-.05+.05*(q()-.5)+(i?.05:0),turn:a.t,h:span+.42,wide:w,thick:.25+.06*q(),lean:[0,0],seed:31.7+i*5.1+e,down:true})}
 for(const off of [first+.35,first+span,last-.35])for(let j=0,n=off===first+span?4:3;j<n;j++){const a=at(.08*(q()-.5),off+.06*(q()-.5)),b=off===first+span?top-.62:r.height(a.x,a.v)-.25,h=(level-.10-b)/n;list.push({x:a.x,v:a.v,y:b+h*j-.03,turn:a.t+PI/2+.25*(q()-.5),h:1.55-.08*j,wide:.72+.18*q(),thick:h*1.15,lean:[0,0],seed:51.3+j*3.7+off,down:true})}
 // A stone on end beside it, so that one finds it in the snow.
 {const a=at(1.6,first+.55);if(g.free(a.x,a.v)>5.2)list.push({x:a.x,v:a.v,y:r.height(a.x,a.v),turn:a.t+.5,h:1.75,wide:.55,thick:.30,lean:[.05,.04],seed:77.7})}
 rocks(root,list,low,'Clapper bridge')
 const heath:Spot[]=[],sedge:Spot[]=[];for(let i=0,n=low?300:1500;i<n;i++){const M=o.from+4+(o.to-o.from-8)*q(),[a,h]=creekAt(o,M),near=q()<.62,off=near?a+(q()<.5?-1:1)*(h+.15+1.2*q()*q()):(q()<.5?-1:1)*(4.8+15*q()),e=g.at(M,c.side*off);if(e.free<4.65||!e.seen||inStream(r,e.x,e.v,.12)||abs(M-m)<1.2&&abs(off-mid)<3.2)continue;const wide=noise(e.x*.17+2,e.v*.17);if(near&&q()<.55)sedge.push({x:e.x,y:e.y-.02,z:-e.v,s:.75+.55*q()});else if(wide>.46)heath.push({x:e.x,y:e.y-.02,z:-e.v,s:.7+.6*q()})}
 growStems(root,'heath',heath,clock,low,'Heather at the burn');growStems(root,'sedge',sedge,clock,low,'Moor grass at the burn');void placeProp
}
