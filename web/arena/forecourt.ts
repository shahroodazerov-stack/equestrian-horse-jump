// What a rider sees when he turns round: the houses, tents and terraces of the show
// behind the gate, as this place would put them up. Five makes (lodge, arcade, tents,
// tea house, terrace), each with a manner of its own for every arena, one row each.
// Nothing here is higher than 6 m at the front, so the view behind stays in sight.
// World metres: the rail lies at z 60, the forecourt from 66 to 81. Five metres on
// each side of the middle of the gate stay free for the horses all the way out.
import * as T from 'three'
import {group,V} from '../mesh'
import {pane} from '../glazing'
import {cast} from '../crowd'
import {potted,sow} from '../flora'
import {Body,type P3} from './body'
import {identity} from './identity'
import {Face,courses,gable} from './joinery'
import {shed,shedded} from './forecourt-sheds'
import {came,lorries,type Parked} from './lorries'
import {arches,ball,parapet,urn} from './masonry'
import {P} from './parts'
import {paint,settle} from './surfaces'

const {sin,cos,PI,abs,min,max,round}=Math
type M=T.Material
// What the show village lends: its people, horses, tables, parasols, strings of lamps and loose boxes.
export type Hands={r:()=>number,low:boolean,
 person:(x:number,y:number,z:number,yaw:number,who?:number)=>void
 table:(x:number,z:number,y:number)=>void,parasol:(x:number,z:number,y:number,paint:number,R?:number)=>void
 festoon:(a:T.Vector3,c:T.Vector3,sag?:number,gap?:number)=>void,lantern:(x:number,y:number,z:number,size?:number,pool?:number)=>void
 horse?:(x:number,y:number,z:number,yaw:number)=>void,loose:(x:number,z:number,w:number,deep:number)=>void
 cloth:(rows:T.Vector3[][],paint:number,lit?:number)=>void,flag:(x:number,y:number,z:number,w:number,h:number,paint:number)=>void}
type Lodge={kind:'lodge',wall:number,trim:number,roof:number[],post:number,make?:'logs'|'boards'|'sheet',rise?:number,gables?:number}
type Arcade={kind:'arcade',wall:number,trim:number,roof?:number[],back:number,brick?:boolean,band?:number,w?:number,urns?:boolean,flat?:boolean}
type Tents={kind:'tents',a:number,b:number,peak?:'pole'|'bell'|'low',wood:number,back?:number,rug?:number}
type Tea={kind:'tea',wood:number,tile:number[],screen:number,red?:boolean}
type Terrace={kind:'terrace',deck:number,shade:'cane'|'sails'|'cabana'|'slab'|'pergola',a:number,b:number,bar:number}
type Style=(Lodge|Arcade|Tents|Tea|Terrace)&{
 // What stands in the short piece on the other side of the gate, and at the far end.
 beside?:'lorries'|'boxes'|'none',seats?:'parasol'|'bare'|'none',hedge?:boolean,rows?:number}
const slate=[0x59626b,0x505962,0x646d75],clay=[0xb9653c,0xa85832,0xc67448],dark=[0x44494c,0x3b4043,0x4e5356]
const styles:Record<number,Style>={
 0:{kind:'arcade',wall:0xf3f0e6,trim:0xfbf9f2,back:0x3f7fc0,flat:true,urns:true,band:0x1a5fa0,w:3.2,hedge:true},
 1:{kind:'tents',a:0x17503f,b:0xf6f3e6,peak:'pole',wood:0x8a6a48,beside:'lorries',hedge:true},
 2:{kind:'lodge',wall:0x9a6a40,trim:0xf0e6cf,roof:[0x7c2c24,0x6d2620,0x8a342a],post:0x8b5d38,make:'logs',beside:'lorries',seats:'bare'},
 3:{kind:'tents',a:0x1b5a3f,b:0xf4f0e4,peak:'pole',wood:0x7a5f44,beside:'lorries',hedge:true},
 4:{kind:'arcade',wall:0xd8a766,trim:0xe6d8ba,roof:clay,back:0xb9803f,band:0xc48f50,seats:'parasol'},
 6:{kind:'terrace',deck:0xb0814e,shade:'sails',a:0xfaf6ee,b:0xb32a35,bar:0x8c4a26},
 7:{kind:'tents',a:0xead9b4,b:0x7a1838,peak:'low',wood:0x7d5636,back:0xd9c29a,rug:0x7a1838,seats:'none'},
 9:{kind:'tents',a:0x1a2a4f,b:0xf5f0e2,peak:'bell',wood:0x6d5038,hedge:true},
 10:{kind:'lodge',wall:0xf3f0e6,trim:0x24456b,roof:clay,post:0xf7f5ee,make:'boards',beside:'lorries',hedge:true},
 11:{kind:'arcade',wall:0xe4d8bc,trim:0xf0e6cf,back:0xcdbf9e,flat:true,urns:true,w:3.6,hedge:true},
 12:{kind:'arcade',wall:0xdccba8,trim:0xe9dcbf,roof:slate,back:0xb7a582,w:3.4,hedge:true},
 13:{kind:'tents',a:0x1f5fa8,b:0xfaf7ee,peak:'bell',wood:0xd0b48a,seats:'bare'},
 14:{kind:'lodge',wall:0x8a4432,trim:0xf1eadb,roof:[0x7a5c44,0x6d523c,0x866850],post:0x2f4f3a,make:'boards',rise:2.3,beside:'boxes',hedge:true},
 15:{kind:'lodge',wall:0xd9a94c,trim:0xf5f0e2,roof:[0x4a3a34,0x54433b,0x41332e],post:0xf1ead8,make:'boards',beside:'boxes'},
 16:{kind:'lodge',wall:0xa9764a,trim:0xf3ead6,roof:[0x8d7458,0x7f684e,0x9a8064],post:0x8a5f3a,make:'logs',rise:2.4,seats:'bare',beside:'boxes'},
 17:{kind:'terrace',deck:0xb59468,shade:'pergola',a:0xef7d22,b:0xfbfaf4,bar:0x1f4e9c,beside:'lorries',hedge:true},
 18:{kind:'lodge',wall:0xa4382c,trim:0xfaf8f0,roof:[0x6f7478,0x666b6f,0x7a7f83],post:0xf6f3ea,make:'boards',gables:3,beside:'boxes',seats:'bare'},
 19:{kind:'arcade',wall:0xf6f2e8,trim:0xe2d6bb,roof:clay,back:0xe4dcc8,w:3.2},
 20:{kind:'terrace',deck:0xd8c39c,shade:'cabana',a:0xf2a7a0,b:0x7fd0cb,bar:0xfbf7ee,seats:'parasol'},
 21:{kind:'lodge',wall:0x7a4433,trim:0x2a2f35,roof:[0x6e7780,0x656e77,0x79828b],post:0x2f353b,make:'sheet',rise:1.3,gables:0},
 22:{kind:'arcade',wall:0xe0873a,trim:0xf7efdc,roof:clay,back:0xb8456a,band:0xd9487a,w:3.3},
 23:{kind:'terrace',deck:0x9d7449,shade:'slab',a:0xf1eee6,b:0x1b7a50,bar:0x24282a},
 24:{kind:'tea',wood:0xa42828,tile:[0x3c4a48,0x35423f,0x43514d],screen:0xf0e2c4,red:true,seats:'bare'},
 25:{kind:'tea',wood:0x8a6240,tile:dark,screen:0xf6f1e2,seats:'none'},
 26:{kind:'lodge',wall:0xe6ddc6,trim:0x2f5a46,roof:[0x9ba3a6,0x90989b,0xa7afb2],post:0x2f5a46,make:'sheet',rise:1.7,gables:1,beside:'lorries'},
 27:{kind:'tents',a:0x4a3226,b:0xe0c79c,peak:'low',wood:0x6d4a30,back:0xc99a68,rug:0xb0452f,seats:'none'},
 28:{kind:'terrace',deck:0xcdb48a,shade:'cane',a:0xfaf6ec,b:0x9fc3d2,bar:0xf3ede0},
 29:{kind:'arcade',wall:0xf7f3e8,trim:0xeee6d2,roof:clay,back:0x9fb8d8,band:0x2456a4,w:3.3},
 30:{kind:'arcade',wall:0xfcfaf3,trim:0xfcfaf3,roof:clay,back:0xe9e2d0,band:0xd9a040,w:3.5,seats:'bare',beside:'boxes'},
 31:{kind:'arcade',wall:0xa8603e,trim:0xe2cfa6,back:0xcfa77c,brick:true,flat:true,band:0x1f7f95,w:3.4}
}
export const courted=(site:number)=>!!styles[site]
const t_=(c:number)=>paint('timber',c)
type Site={b:Body,h:Hands,x0:number,x1:number,z:number,windows:T.Object3D}
// The deck in front of a house, two steps down to the grass.
const deck=(b:Body,x0:number,x1:number,z0:number,z1:number,y:number,c:number,low:boolean)=>{const n=low?4:round((z1-z0)/.16),m=[c,new T.Color(c).multiplyScalar(.90).getHex(),new T.Color(c).multiplyScalar(1.07).getHex()].map(t_);for(let i=0;i<n;i++){const d=(z1-z0)/n;b.slab(m[(i*7)%3],(x0+x1)/2,y-.03,z0+(i+.5)*d,x1-x0,.06,d-.012,'b',[1,0,0])}b.slab(t_(0x4a3d30),(x0+x1)/2,(y-.06)/2,z0+.06,x1-x0-.1,y-.06,.06,'b');for(const x of [x0,x1])b.slab(t_(0x4a3d30),x,(y-.06)/2,(z0+z1)/2,.06,y-.06,z1-z0,'b')}
const window_=(w:T.Object3D,x:number,y:number,z:number,W:number,H:number)=>{const g=group(w,x,y,z);g.rotation.y=PI;pane(g,0x5d747c,0,0,0,W,H,.02)}

// A long house with a veranda, its ridge along the rail, cross gables over the doors.
function lodge({b,h,x0,x1,z,windows}:Site,q:Lodge){
 const {low}=h,y=.42,eave=y+2.85,D=7.2,vz=z+2.3,rise=q.rise??2.0,trim=t_(q.trim),post=t_(q.post),wall=paint(q.make==='sheet'?'brick':'timber',q.wall),tiles=q.roof.map(c=>paint(q.make==='sheet'?'zinc':'timber',c)),w=x1-x0,n=max(2,round(w/3.1)),d=w/n,f=new Face(b,(x0+x1)/2,y,vz,PI),half=w/2
 deck(b,x0,x1,z-.1,vz,y,q.make==='boards'?0xa58a68:0x9a744c,low);b.slab(paint('stone',0x9d978b),(x0+x1)/2,y/2,vz+D/2-.6,w,y,D-1.2,'b')
 if(q.make==='logs'){const k=12;for(let i=0;i<k;i++)b.pipe(wall,[[x0-.25,y+.12+i*.235,vz],[x1+.25,y+.12+i*.235,vz]],.128,low?5:9,.128,true)}else if(q.make==='sheet')f.sheet(wall,-half,0,half,2.95);else f.boards(wall,-half,half,0,2.95,0,.17)
 for(const s of [-1,1])b.slab(wall,s<0?x0:x1,y+1.45,vz+D/2-.6,.2,2.9,D-1.2,'b')
 // A bay has a door or a window, and a lamp by each door.
 for(let i=0;i<n;i++){const u=-half+(i+.5)*d,x=(x0+x1)/2-u,door=i%4===1,W=door?1.5:min(1.7,d-1.1);if(door){f.box(trim,u-.92,u+.92,0,2.36,.0,.13,'kb');for(const e of [-1,1]){f.box(t_(q.make==='boards'?q.trim:0x4a3626),u+e*.41-.38,u+e*.41+.38,.02,2.2,.13,.16,'k');window_(windows,x-e*.41,y+1.5,vz-.18,.52,1.05)}h.lantern(x+1.2,y+2.05,vz-.24,.085,3)}
  else{f.box(trim,u-W/2-.12,u+W/2+.12,.78,2.28,.0,.14,'k');window_(windows,x,y+1.53,vz-.16,W,1.26);for(let j=1;j<3;j++)f.box(trim,u-W/2+j*W/3-.02,u-W/2+j*W/3+.02,.9,2.16,.17,.20,'k');f.box(trim,u-W/2,u+W/2,1.52,1.56,.17,.20,'k');if(q.make!=='sheet')for(const e of [-1,1])f.box(t_(q.trim===0xf3ead6||q.trim===0xf0e6cf?q.roof[0]:q.trim),u+e*(W/2+.30)-.17,u+e*(W/2+.30)+.17,.80,2.26,.02,.08,'k')
   if(q.make==='logs'||q.make==='boards'){f.box(t_(q.post),u-W/2,u+W/2,.50,.74,.14,.40,'k')}}}
 for(let i=0;i<n;i++)if(i%4!==1&&!low){const x=x0+w-(i+.5)*d;sow(b_(windows),'bed0',V(x,y+.62,vz-.28),i*1.3,.75,potted[(i+2)%potted.length])}
 // Posts, braces, a rail with bars, and the eave.
 for(let i=0;i<=n;i++){const x=x0+i*d;q.make==='logs'?b.pipe(post,[[x,y,z+.12],[x,eave-.05,z+.12]],.12,low?6:10,.10):b.slab(post,x,(y+eave)/2,z+.12,.14,eave-y,.14,'b',[0,1,0]);for(const e of [-1,1])if(i+e>=0&&i+e<=n)b.bar(post,[x,eave-.75,z+.12],[x+e*.62,eave-.1,z+.12],.07,.09)}
 b.slab(trim,(x0+x1)/2,eave+.02,z+.12,w+.3,.22,.18,'',[1,0,0]);const rail=new Face(b,(x0+x1)/2,y,z+.12,PI);for(let i=0;i<n;i++)if(i%4!==1)rail.balustrade(post,-half+i*d,-half+(i+1)*d,0,0,.92,low,.16,99)
 const E=.55,back=vz+D-1.1,ridge=eave+rise,mid=(z+back)/2;courses(b,tiles,[x1+E,eave+.05,z-.45],[x0-E,eave+.05,z-.45],[x0-E,ridge,mid],[x1+E,ridge,mid],q.make==='sheet'?.9:.3,t_(0x8a7458));courses(b,tiles,[x0-E,eave+.05,back+.5],[x1+E,eave+.05,back+.5],[x1+E,ridge,mid],[x0-E,ridge,mid],.6)
 b.slab(tiles[0],(x0+x1)/2,ridge+.06,mid,w+2*E,.13,.26);for(const s of [-1,1]){const x=s<0?x0:x1;b.tri(wall,...(s<0?[[x,eave,z+.3],[x,eave,back],[x,ridge-.1,mid]]:[[x,eave,back],[x,eave,z+.3],[x,ridge-.1,mid]]) as [P3,P3,P3]);b.bar(trim,[x+s*E,eave,z-.45],[x+s*E,ridge-.05,mid],.07,.26);b.bar(trim,[x+s*E,ridge-.05,mid],[x+s*E,eave,back+.5],.07,.26)}
 const m=q.gables??max(1,round(w/16));for(let i=0;i<m;i++){const u=-half+(i+.5)*w/m;gable(new Face(b,(x0+x1)/2,0,z-.25,PI),{u0:u-1.9,u1:u+1.9,v:eave+.12,rise:1.5,deep:(mid-z)*.86,over:.34,tiles,trim,wall:q.make==='sheet'?t_(q.trim):wall,step:.3});const x=(x0+x1)/2-u;window_(windows,x,eave+.78,z-.29,.62,.62)}
 if(q.make!=='sheet')for(const u of [.22,.8]){const x=x0+w*u;b.slab(paint('brick',0x8f4f3c),x,ridge+.35,mid+.7,.7,1.5,.6);b.slab(paint('stone',0xb9b2a4),x,ridge+1.14,mid+.7,.84,.1,.74);for(const e of [-.17,.17])b.turn(paint('brick',0xb0633c),x+e,mid+.7,[[.10,ridge+1.18],[.09,ridge+1.5]],low?6:10)}
 for(let i=0,k=low?4:round(w*.42);i<k;i++)h.person(x0+1+(w-2)*h.r(),y,z+.5+1.2*h.r(),PI+(h.r()-.5)*2.2)
}
let holder:T.Object3D|undefined
const b_=(o:T.Object3D)=>holder??o
// Round arches before a cool walk, under tiles or under a balustrade.
function arcade({b,h,x0,x1,z,windows}:Site,q:Arcade){
 const {low}=h,y=.22,w=x1-x0,n=max(2,round(w/(q.w??3.3))),wall=paint(q.brick?'brick':q.urns?'stone':'render',q.wall),trim=paint('stone',q.trim),back=paint('render',q.back),f=new Face(b,(x0+x1)/2,y,z,PI),half=w/2,d=w/n,top=4.05,D=3.4
 b.slab(paint('stone',0xc9bda2),(x0+x1)/2,y/2,z+D/2-.3,w+.8,y,D+1.4,'b');arches(f,wall,{u0:-half,u1:half,n,v0:0,v1:top,w:d*.68,spring:2.05,rise:1,deep:.45,trim:q.brick?trim:q.urns?trim:undefined,low});f.box(trim,-half-.08,half+.08,top,top+.18,-.5,.16);
 for(let i=0;i<=n;i++){const u=-half+i*d;f.box(trim,u-.20,u+.20,0,.45,0,.09,'k');if(q.urns||q.brick)f.box(trim,u-.15,u+.15,.45,top,0,.06,'k')}if(q.band!==undefined)f.box(paint('render',q.band),-half,half,0,.42,.0,.03,'k')
 for(const s of [-1,1])b.slab(wall,s<0?x0+.05:x1-.05,y+top/2,z+D/2,.35,top,D,'b')
 // The wall at the back of the walk: doors, windows, lamps.
 const g=new Face(b,(x0+x1)/2,y,z+D,PI);g.sheet(back,-half,0,half,top);for(let i=0;i<n;i++){const u=-half+(i+.5)*d,x=(x0+x1)/2-u;g.box(trim,u-.72,u+.72,i%3?.9:0,2.75,0,.07,'k');i%3?window_(windows,x,y+1.85,z+D-.09,1.2,1.65):g.box(t_(q.band??0x5a4a38),u-.58,u+.58,0,2.6,.07,.10,'k');if(i%2===0)h.lantern(x,y+3.1,z+D*.5,.12,3.4)}
 b.slab(paint('render',new T.Color(q.back).multiplyScalar(.9).getHex()),(x0+x1)/2,y+top-.02,z+D/2,w,.06,D,'t')
 if(q.flat){parapet(f,trim,-half,half,top+.18,-.12,.82,low,d*2,.36);b.slab(trim,(x0+x1)/2,y+top+.1,z+D/2+.2,w,.12,D);b.slab(wall,(x0+x1)/2,y+top/2,z+D+2.2,w-1,top+.1,4.2,'b');if(q.urns)for(let i=0;i<=n;i+=2)urn(b,trim,x0+i*d,y+top+1.05,z+.12,.62,low);else for(let i=0;i<=n;i+=2)ball(b,paint('glass',i%4?0xe9b53a:0x1f7f95),x0+i*d,y+top+1.25,z+.12,.24,low?8:14)}
 else{const tiles=(q.roof??clay).map(c=>paint(q.roof===slate?'stone':'brick',c)),e=y+top+.16;courses(b,tiles,[x1+.5,e,z-.55],[x0-.5,e,z-.55],[x0-.5,e+1.55,z+3.6],[x1+.5,e+1.55,z+3.6],.26,t_(0x8a6a48));courses(b,tiles,[x0-.5,e,z+7.6],[x1+.5,e,z+7.6],[x1+.5,e+1.55,z+3.6],[x0-.5,e+1.55,z+3.6],.6);b.slab(tiles[1],(x0+x1)/2,e+1.6,z+3.6,w+1,.14,.3);b.slab(wall,(x0+x1)/2,y+top/2,z+D+1.9,w-.4,top,3.7,'b');for(const s of [-1,1]){const x=s<0?x0:x1;b.tri(wall,...(s<0?[[x,e,z],[x,e,z+7.2],[x,e+1.5,z+3.6]]:[[x,e,z+7.2],[x,e,z],[x,e+1.5,z+3.6]]) as [P3,P3,P3])}
  if(!low)for(let i=0;i<w/.55;i++)b.slab(t_(0x7a5c40),x0+i*.55,e-.10,z-.3,.09,.12,.6)}
 for(let i=0,k=low?4:round(w*.4);i<k;i++)h.person(x0+1+(w-2)*h.r(),y,z+.9+1.8*h.r(),PI+(h.r()-.5)*2.4)
}
// A row of tents drawn up to a mast each: striped, bell-topped, or the low house of hair.
function tents({b,h,x0,x1,z}:Site,q:Tents){
 const {low}=h,w=x1-x0,kind=q.peak??'pole',n=max(1,round(w/(kind==='low'?9:7.4))),d=w/n,D=kind==='low'?6.5:7.2,y=.18,eave=kind==='low'?2.15:2.75,top=kind==='low'?3.5:kind==='bell'?5.5:5.0,wood=t_(q.wood),N=low?6:12,V_=low?5:10
 deck(b,x0-.2,x1+.2,z-1.2,z+D,y,q.wood===0x7d5636||q.wood===0x6d4a30?0xb08a5c:0xb09470,low)
 for(let i=0;i<n;i++){const cx=x0+(i+.5)*d,cz=z+D/2,at=(e:number,u:number,v:number)=>{// Four sides rise to the mast: e names the side, u runs along it, v up.
   const a=e*PI/2,hw=e%2?D/2:d/2,hd=e%2?d/2:D/2,k=kind==='bell'?(1-v)*(1-.42*sin(PI*min(1,v*1.02))*.5):(1-v),X=(u*2-1)*hw*k,Z=hd*k+.02,yy=kind==='low'?eave+(top-eave)*(1-(1-v)**1.5)-.10*sin(PI*u)*(1-v):kind==='bell'?eave+(top-eave)*(.22*v+.78*v**2.6)-.05*sin(PI*u)*(1-v):eave+(top-eave)*(.42*v+.58*v**2.1)-.09*sin(PI*u)*(1-v);return V(cx+X*cos(a)+Z*sin(a),y+yy,cz-X*sin(a)+Z*cos(a))}
  // Stripes run up the slope.
  for(let e=0;e<4;e++){const m=low?6:e%2?10:10;for(let j=0;j<m;j++){const u0=j/m,u1=(j+1)/m,c=kind==='low'?(j%5===2?q.b:q.a):j%2?q.b:q.a;h.cloth(Array.from({length:V_+1},(_,v)=>[0,.5,1].map(t=>at(e,u0+(u1-u0)*t,v/V_))),c,.45);const p=at(e,u0,0),r=at(e,u1,0),mid=at(e,(u0+u1)/2,0),o=e%2?0:.03*(e?-1:1);if(kind!=='low'||e%2===0){const S=kind==='low'?.16:.42;h.cloth([[p,mid,r],[p.clone().add(V(0,-S*.72,o)),mid.clone().add(V(0,-S,o)),r.clone().add(V(0,-S*.72,o))]],kind==='low'?q.b:c===q.a?q.b:q.a,.4)}}}
  b.pipe(wood,[[cx,y,cz],[cx,y+top+.55,cz]],.06,low?6:9,.045);if(kind!=='low'){ball(b,P.white(),cx,y+top+.6,cz,.09,8);h.flag(cx+.02,y+top+.95,cz,.95,.5,i%2?q.b:q.a);b.pipe(P.white(),[[cx,y+top+.5,cz],[cx,y+top+1.35,cz]],.022,6)}
  h.lantern(cx,y+eave+.15,cz-1.2,.15,4.6)
  for(const s of [0,1])for(const t of [z+.05,z+D-.05])b.pipe(wood,[[x0+(i+s)*d,y,t],[x0+(i+s)*d,y+eave,t]],.05,6);for(const s of [.25,.75]){const x=x0+(i+s)*d;b.pipe(P.pale(),[[x,y+eave-.05,z],[x-.2,.03,z-1.9]],.010,3)}
  // Back wall in the pale cloth, a bar or cushions before it.
  const folds=low?6:14;h.cloth([eave-.05,eave/2,.02].map(v=>Array.from({length:folds+1},(_,j)=>V(cx+(j/folds-.5)*d,y+v,z+D-.12+.06*sin(j*2.2)))),q.back??q.b,.75)
  if(kind==='low'){// Carpets, long cushions, brass trays.
   const rug=[q.rug??q.b,0x2b3a52,0xc99b4c];for(let j=0;j<3;j++)b.slab(paint('canvas',rug[j]),cx+(j-1)*d*.30,y+.012,z+D*.55,d*.27,.024,D*.62,'b');for(let j=0;j<(low?3:7);j++){const x=cx+(j/((low?3:7)-1)-.5)*d*.82;b.slab(paint('canvas',j%2?q.rug??q.b:0xe6d3ac),x,y+.17,z+D-.75,d*.12,.32,.72,'b');b.slab(paint('canvas',j%2?0xe6d3ac:q.rug??q.b),x,y+.50,z+D-.42,d*.12,.42,.18)}for(const x of [cx-1.6,cx+1.6]){b.turn(paint('zinc',0xc99b4c),x,z+D*.5,[[.16,y+.02],[.10,y+.10],[.10,y+.30],[.42,y+.34],[.42,y+.37],[0,y+.37]],low?8:16);b.turn(paint('zinc',0xd9b060),x+.12,z+D*.5,[[.06,y+.37],[.08,y+.45],[.03,y+.55],[0,y+.6]],8);h.lantern(x,y+1.7,z+.9,.09)}h.person(cx+(h.r()-.5)*3,y,z+1.3,PI,cast.official[i%3]);h.person(cx+(h.r()-.5)*5,y,z+2.4,PI+h.r())}
  else{if(i%2===0){b.slab(wood,cx,y+.55,z+D-1.2,d*.7,1.1,.55,'b');b.slab(paint('timber',0xe9dfc8),cx,y+1.13,z+D-1.2,d*.74,.06,.72);for(let j=0;j<(low?6:16);j++)b.turn(paint('glass',[0x2f5a3a,0xc28f3c,0xe8e1cf,0x7d2c2b][j%4]),cx+(j/15-.5)*d*.62,z+D-1.25+.12*(j%2),[[.035,y+1.16],[.038,y+1.36],[.014,y+1.42],[.014,y+1.50]],6);for(const e of [-1,1])h.person(cx+e*.9,y,z+D-.7,PI,cast.steward[(i+(e>0?1:0))%3])}
   h.table(cx-d*.26,z+1.7,y);h.table(cx+d*.24,z+2.5,y);if(!low)h.table(cx+.2,z+3.9,y)}}
 for(let i=0,k=low?3:round(w*.3);i<k;i++)h.person(x0+1+(w-2)*h.r(),y,z-.6+D*.5*h.r(),PI+(h.r()-.5)*2.6)
}
// A raised hall of screens under a deep roof of dark tiles, open to the garden.
function tea({b,h,x0,x1,z,windows}:Site,q:Tea){
 const {low}=h,wood=paint(q.red?'steel':'timber',q.wood),lt=t_(q.red?0xc79a4a:0xb58a5a),tiles=q.tile.map(c=>paint('stone',c)),st=paint('stone',0x9a968c),scr=paint('canvas',q.screen),w=x1-x0,n=max(1,round(w/13)),W=w/n
 for(let i=0;i<n;i++){const a=x0+i*W+(i?1.1:.3),c=x0+(i+1)*W-(i<n-1?1.1:.3),big=i%2===0,D=big?7.0:5.2,y=.62,eave=y+2.75,X=(a+c)/2,half=(c-a)/2,z0=z+(big?0:1.4),m=max(2,round((c-a)/2.0)),d=(c-a)/m
  b.slab(st,X,.14,z0+D/2,c-a+.4,.28,D+.6,'b');deck(b,a-.5,c+.5,z0-.7,z0+D,y,q.red?0x8a5a3c:0xb08c5e,low);for(let j=0;j<=m;j++){const x=a+j*d;q.red?b.turn(wood,x,z0+.2,[[.17,y],[.15,y+.1],[.15,eave]],low?7:12):b.slab(wood,x,(y+eave)/2,z0+.2,.16,eave-y,.16,'b',[0,1,0]);b.slab(st,x,.2,z0-.5,.3,.4,.3,'b')}
  for(const v of [y+.05,y+2.05,eave-.1])b.slab(wood,X,v,z0+1.5,c-a,.12,.12,'',[1,0,0]);b.slab(wood,X,eave-.06,z0+.2,c-a+.4,.20,.20,'',[1,0,0])
  const f=new Face(b,X,y,z0+1.5,PI);for(let j=0;j<m;j++){const u=-half+j*d,open=j%3===1;if(open){f.box(t_(0x3a2c22),u+.04,u+d-.04,.1,2.0,-3.0,-2.94);h.lantern(X-u-d/2,y+1.7,z0+3,.13,2.6);continue}for(const e of [0,1]){f.box(scr,u+e*d/2+.05,u+(e+1)*d/2-.05,.30,1.98,.02,.04,'k');for(let k=1;k<3;k++)f.box(wood,u+(e+k/3)*d/2-.012,u+(e+k/3)*d/2+.012,.30,1.98,.04,.06,'k');for(let k=1;k<4;k++)f.box(wood,u+e*d/2+.05,u+(e+1)*d/2-.05,.30+k*.42-.012,.30+k*.42+.012,.04,.06,'k');f.box(wood,u+e*d/2+.02,u+e*d/2+.09,.06,2.02,.02,.08,'k');f.box(lt,u+e*d/2+.05,u+(e+1)*d/2-.05,.08,.30,.02,.05,'k')}}
  for(const s of [-1,1])b.slab(paint('render',q.red?0xc9b08a:0xf3efe5),X+s*half,(y+eave)/2,z0+D/2+.8,.14,eave-y,D-1.6,'b');b.slab(paint('render',0xf3efe5),X,(y+eave)/2,z0+D,c-a,eave-y,.14,'b')
  // Eaves that lift at the corners, the ridge with its end tiles.
  const O=1.35,rx=half+O,rz=D/2+O,cz=z0+D/2,R=eave+(big?2.35:1.8),k0=max(.2,half-D*.30)/rx,N=low?8:18,V2=low?3:6,at=(e:number,u:number,v:number):P3=>{const long=e%2===0,L=long?rx:rz,H=long?rz:rx,s=1-v,lx=long?(k0+(1-k0)*s):s,p=u*L*lx,o=(long?H*s:H*(k0+(1-k0)*s)),yy=eave+(R-eave)*(.42*v+.58*v*v)+(q.red?.62:.30)*abs(u)**3.2*(1-v)**2,a_=e*PI/2;return [X+p*cos(a_)+o*sin(a_),yy,cz-p*sin(a_)+o*cos(a_)]}
  for(let e=0;e<4;e++){for(let i2=0;i2<N;i2++)for(let j=0;j<V2;j++)b.quad(tiles[(i2*2+j)%3],at(e,-1+2*i2/N,j/V2),at(e,-1+2*(i2+1)/N,j/V2),at(e,-1+2*(i2+1)/N,(j+1)/V2),at(e,-1+2*i2/N,(j+1)/V2),[0,1,0]);if(!low)for(let i2=0;i2<=N*2;i2++)b.pipe(tiles[i2%3],[0,.3,.65,1].map(v=>{const p=at(e,-1+i2/N,v);return [p[0],p[1]+.03,p[2]] as P3}),.055,4);for(let i2=0;i2<N;i2++){const p=at(e,-1+2*i2/N,0),r=at(e,-1+2*(i2+1)/N,0);b.bar(q.red?lt:wood,[p[0],p[1]-.08,p[2]],[r[0],r[1]-.08,r[2]],.08,.16,false);b.quad(lt,[r[0],r[1]-.05,r[2]],[p[0],p[1]-.05,p[2]],[X+(p[0]-X)*.70,eave+.05,cz+(p[2]-cz)*.70],[X+(r[0]-X)*.70,eave+.05,cz+(r[2]-cz)*.70])}}
  b.slab(tiles[1],X,R+.16,cz,2*k0*rx+.3,.36,.30);b.pipe(tiles[0],[[X-k0*rx-.2,R+.38,cz],[X+k0*rx+.2,R+.38,cz]],.10,low?6:10,.10,true);for(const s of [-1,1])b.pipe(q.red?lt:tiles[1],[[X+s*(k0*rx+.1),R+.2,cz],[X+s*(k0*rx+.35),R+.45,cz],[X+s*(k0*rx+.30),R+.85,cz]],.12,7,.04,true)
  for(let j=0;j<(q.red?m+1:2);j++){const x=q.red?a+j*d:X+(j?1:-1)*half*.62;h.lantern(x,eave-.42,z0-.25,q.red?.17:.13);b.turn(paint('canvas',q.red?0xc8232a:0xf6efdc),x,z0-.25,[[.09,eave-.66],[.17,eave-.56],[.18,eave-.44],[.17,eave-.32],[.09,eave-.22]],low?7:14)}
  for(let j=0;j<(low?2:5);j++)h.person(a+.8+(c-a-1.6)*h.r(),y,z0+.55+.6*h.r(),PI+(h.r()-.5)*1.8)
 }
}
// A deck with a bar, and shade of the coast over it.
function terrace({b,h,x0,x1,z}:Site,q:Terrace){
 const {low}=h,w=x1-x0,y=.34,D=8,n=max(2,round(w/6)),d=w/n,wood=t_(q.deck),wh=P.white(),bar=paint(q.shade==='cabana'||q.shade==='cane'?'render':q.shade==='slab'?'stone':'timber',q.bar)
 deck(b,x0,x1,z-1.6,z+D,y,q.deck,low)
 // The bar at the back with its shelves, white tops and those who serve.
 for(let i=0;i<n;i+=2){const W=min(d*1.35,9),X=min(x0+(i+.75)*d,x1-W/2-.15);b.slab(bar,X,y+.55,z+D-1.9,W,1.1,.6,'b');b.slab(paint('stone',0xf2eee2),X,y+1.14,z+D-1.9,W+.2,.07,.8);b.slab(t_(0x6d5238),X,y+1.4,z+D-.3,W,2.8,.12,'b');for(let r=0;r<3;r++){b.slab(t_(0xc9a878),X,y+1.2+r*.5,z+D-.48,W-.3,.04,.28);const k=low?7:round(W/.24);for(let j=0;j<k;j++)b.turn(paint('glass',[0x2f5a3a,0xc28f3c,0xe8e1cf,0x7d2c2b,0x3a6f86][(j*3+r)%5]),X+(j/(k-1)-.5)*(W-.6),z+D-.48,[[.035,y+1.22+r*.5],[.038,y+1.42+r*.5],[.013,y+1.48+r*.5],[.013,y+1.55+r*.5]],5)}for(let j=0;j<2;j++)h.person(X+(j-.5)*2.2,y,z+D-1.1,PI,cast.steward[(i+j)%3]);for(let j=0;j<(low?1:4);j++)h.person(X+(h.r()-.5)*W,y,z+D-2.7,(h.r()-.5)*1.2)}
 for(let i=0;i<n;i++){const X=x0+(i+.5)*d
  if(q.shade==='sails'){const hi=y+4.7,lo=y+2.9,pts=[[x0+i*d+.2,i%2?hi:lo,z-.6],[x0+(i+1)*d-.2,i%2?lo:hi,z-.6],[x0+(i+1)*d-.2,i%2?hi:lo,z+5.2],[x0+i*d+.2,i%2?lo:hi,z+5.2]],k=low?5:10,P_=(u:number,v:number)=>{const f=(a:number)=>(1-u)*(1-v)*pts[0][a]+u*(1-v)*pts[1][a]+u*v*pts[2][a]+(1-u)*v*pts[3][a],c=.10;return V(f(0)+c*d*(.5-u)*4*v*(1-v)*.9,f(1),f(2)+c*6*(.5-v)*4*u*(1-u)*.9)};h.cloth(Array.from({length:k+1},(_,j)=>Array.from({length:k+1},(_,l)=>P_(l/k,j/k))),i%3===1?q.b:q.a,.5);for(const [x,Y,t] of pts)b.pipe(wh,[[x,y,t],[x,Y+.15,t]],.055,low?6:10,.045)}
  else if(q.shade==='cane'||q.shade==='pergola'){for(const t of [z-.4,z+4.8]){b.pipe(wood,[[x0+i*d,y,t],[x0+i*d,y+3.0,t]],.10,low?6:9,.09);if(i===n-1)b.pipe(wood,[[x1,y,t],[x1,y+3.0,t]],.10,low?6:9,.09);b.pipe(wood,[[x0+i*d-.4,y+3.05,t],[x0+(i+1)*d+.4,y+3.05,t]],.08,6)}
   if(q.shade==='cane'){const k=low?14:44;for(let j=0;j<k;j++)b.pipe(paint('timber',[0xc9b283,0xbda574,0xd4c094][j%3]),[[x0+i*d-.1,y+3.20+.02*(j%2),z-1.2+7.0*j/k],[x0+(i+1)*d+.1,y+3.20+.02*(j%3),z-1.2+7.0*j/k]],.045,4)}
   else for(let j=0;j<(low?4:9);j++){b.slab(wood,x0+(i+(j+.5)/(low?4:9))*d,y+3.2,z+2.2,.07,.16,7.0);if(j%3===1)h.cloth([0,.25,.5,.75,1].map(t=>[0,1].map(s=>V(x0+(i+(j-1+s*3)/(low?4:9))*d,y+3.12-.22*sin(PI*((t*3)%1)),z-1+6.4*t))),i%2?q.a:q.b,.5)}}
  else if(q.shade==='cabana'){if(i%2===0){const cx=X,cz=z+2.2,s=2.1,hi=2.9,c=i%4?q.b:q.a;for(const u of [-1,1])for(const v of [-1,1])b.slab(wh,cx+u*s,y+hi/2,cz+v*s,.11,hi,.11,'b');for(let e=0;e<4;e++){const a=e*PI/2,at=(u:number,Y:number,r:number)=>V(cx+u*cos(a)+r*sin(a),Y,cz-u*sin(a)+r*cos(a));for(let j=0;j<6;j++){const u0=-1+j/3,u1=u0+1/3;h.cloth([[at(u0*s,y+hi,s+.05),at(u1*s,y+hi,s+.05)],[at(u0*s*.5,y+hi+.62,s*.5),at(u1*s*.5,y+hi+.62,s*.5)],[at(u0*.03,y+hi+1.35,.03),at(u1*.03,y+hi+1.35,.03)]],j%2?0xfbf7ee:c,.5);h.cloth([[at(u0*s,y+hi,s+.06),at((u0+u1)/2*s,y+hi,s+.06),at(u1*s,y+hi,s+.06)],[at(u0*s,y+hi-.26,s+.08),at((u0+u1)/2*s,y+hi-.40,s+.08),at(u1*s,y+hi-.26,s+.08)]],j%2?c:0xfbf7ee,.45)}if(e===0||e===1||e===3)for(const s_ of [-1,1])h.cloth([hi-.1,1.3,.05].map((Y,l)=>[0,1,2].map(t=>at(s_*(s-.05-t*.16*(l===1?.5:1)),y+Y,s-.02+.05*(t%2)))),0xfbf7ee,.6)}
   for(const e of [-1,1]){b.slab(paint('canvas',0xfbf7ee),cx+e*.85,y+.36,cz+.3,.8,.18,1.9);b.slab(wood,cx+e*.85,y+.20,cz+.3,.84,.14,1.94)}b.slab(paint('canvas',c),cx,y+.52,cz+1.5,2.9,.5,.28);h.lantern(cx,y+hi-.1,cz,.14,3.6)}else h.parasol(X,z+1.5,y,i%4===1?q.a:q.b,1.9)}
  else{// A thin slab of white concrete on round columns, its edge a wave.
   const k=low?6:14,E=(t:number)=>1.1*sin((X+t*d)*.42);for(let j=0;j<k;j++){const a=-.5+j/k,c=-.5+(j+1)/k,p=(t:number,Y:number,s:number):P3=>[X+t*d,Y,s<0?z-1.1-E(t):z+6.3],m=paint('concrete',q.a);b.quad(m,p(c,y+3.42,-1),p(a,y+3.42,-1),p(a,y+3.42,1),p(c,y+3.42,1));b.quad(m,p(a,y+3.20,-1),p(c,y+3.20,-1),p(c,y+3.20,1),p(a,y+3.20,1));b.quad(m,p(c,y+3.20,-1),p(a,y+3.20,-1),p(a,y+3.42,-1),p(c,y+3.42,-1))}for(const t of [z+.6,z+4.6])b.turn(paint('concrete',q.a),X,t,[[.16,y],[.14,y+2.5],[.24,y+3.2]],low?8:14);h.lantern(X,y+3.12,z+2.6,.14,4)}
  h.table(X-d*.28,z+.5,y);h.table(X+d*.18,z+1.9,y);if(!low)h.table(X-.2,z+3.6,y);if(q.shade==='sails'||q.shade==='slab')h.lantern(X,y+2.7,z+3,.09)
 }
 // Rope between posts at the front, planters at its feet.
 const m=max(3,round(w/2.2));for(let i=0;i<=m;i++){const x=x0+i*w/m;if(abs(i-m/2)<1)continue;b.pipe(q.shade==='sails'?wh:wood,[[x,y,z-1.45],[x,y+.95,z-1.45]],.035,6);if(i<m&&abs(i+1-m/2)>=1)b.pipe(paint('canvas',0xe6dcc0),[0,.25,.5,.75,1].map(t=>[x+t*w/m,y+.88-.6*t*(1-t),z-1.45] as P3),.018,4)}
 for(let i=0,k=low?4:round(w*.4);i<k;i++)h.person(x0+1+(w-2)*h.r(),y,z-1+5*h.r(),PI+(h.r()-.5)*2.6)
}
export function forecourt(root:T.Object3D,site:number,entry:number,h:Hands){
 const q=styles[site];if(!q)return
 const parked:Parked[]=[],yard=came(site),b=new Body(),g=group(root),frame=group(root),low=h.low;g.name='Forecourt windows';frame.name='Forecourt';holder=root
 const runs=([[-43,entry-5.4],[entry+5.4,43]] as [number,number][]).filter(([a,c])=>c-a>5).sort((p,r)=>(r[1]-r[0])-(p[1]-p[0])),z=71.6
 const build=(x0:number,x1:number,Z:number)=>{const s:Site={b,h,x0,x1,z:Z,windows:g};q.kind==='lodge'?lodge(s,q):q.kind==='arcade'?arcade(s,q):q.kind==='tents'?tents(s,q):q.kind==='tea'?tea(s,q):terrace(s,q)}
 for(const [i,[a,c]] of runs.entries()){
  const near=entry<(a+c)/2?1:-1,len=c-a
  if(len<20){// The short piece: a small house of the same family, or horses.
   if(q.beside==='boxes'&&shedded(site))shed(site,b,h,a+.4,c-.4,z+.4)
   // Parked by people in a hurry: a step out of line, one turned about, one door open.
   else if(q.beside==='lorries')yard.slice(0,Math.floor((len-1)/3.9)).forEach(([make,paint,band],j)=>parked.push({make,x:a+2.1+j*(len-3.6)/Math.max(1,Math.floor((len-1)/3.9)-1||1),z:z+5.6+[0,.7,-.3][j%3],yaw:-PI/2+[.05,-.07,.03][j%3],paint,band,open:j!==1}))
   else build(a,c,z)
   continue
  }
  // The long piece: the house first, near the gate where it is seen, then a yard, then a second wing.
  const first=min(len,q.kind==='tents'?31:q.kind==='tea'?27:29),x=(u:number,v:number)=>near>0?[a+u,a+v]:[c-v,c-u],one=x(0,first);build(one[0],one[1],z)
  if(len>first+14){const from=first+4.5,place=x(from,min(len,from+17));yard.forEach(([make,paint,band],j)=>parked.push({make,x:place[0]+2.4+j*5.0+(site%3)*.5,z:z+6.4+[.4,0,1.1][(j+site)%3],yaw:(site+j)%3===2?PI/2+.06:-PI/2+.05*(j-1),paint,band,open:(site+j)%2===0}))
   if(len>from+31){const two=x(from+20,len);build(two[0],two[1],z)}}
 }
 b.into(frame);settle(frame);lorries(frame,site,low,parked);holder=undefined
 return {seats:q.seats??'parasol',hedge:q.hedge??false}
}
