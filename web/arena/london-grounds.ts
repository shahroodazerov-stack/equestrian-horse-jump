// The South Grounds of the Royal Hospital in the week of the show: the road between the ring and the terraces, the long clipped
// hedge with its square trees, three lawns that climb to the court, burnt by August, and the gravel between them. Taken off a
// picture from the air of that very week and set right by photograph 0477 (arenas/real/london/venue.md).
import * as T from 'three'
import type {Corner} from '../../content/small'
import {M,type P3} from './fences-craft'
import {Face} from './joinery'
import {lot} from './lived'
import {statue} from './masonry'
import type {Work} from './parts'
import {coat} from './planters'
import {laid} from './real/edge'
import {garden} from './real/hedge'
import {slabs} from './real/yard'
import type {Stage} from './real/stage'
import {ease,mound,turfed} from './sward'
import {paint} from './surfaces'

const {PI,max,sin,cos,round}=Math
export const path={z0:15.5,z1:28},court={x0:127.2,x1:204.2,z0:-12.6,z1:56.1,y:2.42}
const mid=(path.z0+path.z1)/2,west=-112,east=151
// How high the ground lies: level with the ring as far as the first lawn, then three low banks.
export const rise=(x:number)=>.55*ease(69.6,72.4,x)+.65*ease(93,95.6,x)+.30*ease(104.8,109,x)
// ---- What lies on the ground
export function floors(s:Stage,k:Work){
 const {b}=k,box=(x0:number,x1:number,z0:number,z1:number):Corner[]=>[[x0,z1],[x0,z0],[x1,z0],[x1,z1]],{half}=s.floor,ring={x:half+1,z0:-s.floor.north-1,z1:60}
 // The road of the hospital: old asphalt gone grey, a gutter of slabs along it.
 laid(s,{kind:'asphalt',tone:0x8d8b85,strewn:0xc7a673,cover:.10,lane:2.5,along:'x'},[box(24.5,29.7,west,east)],.004)
 slabs(b,paint('precast',0xb4aa98),box(29.7,32.2,west,east),.006,{w:.83,d:1.2,tone:(i,j)=>{const t=.86+.2*lot([i,j,8])-(lot([i,j,9])<.08?.16:0);return [t,t*.98,t*.95]}})
 // Hoggin, the binding gravel of the parks of London, on both sides of the hedge, and all round the ring under the tents.
 const G={kind:'gravel' as const,tone:0xbf9b6c,strewn:0x8d7552,cover:.14}
 laid(s,G,[box(32.2,50.7,west,east),box(ring.x-.02,24.5,ring.z0,ring.z1),box(-127,24.5,west,ring.z0),box(-127,24.5,ring.z1,east),box(-127,-ring.x+.02,ring.z0,ring.z1)],0)
 // Chips of bark and wood along the seats of the public, trodden out to the carpet.
 laid(s,{kind:'gravel',tone:0xdcb784,strewn:0xb08a55,cover:.42},[box(-25,24.5,-24.9,-22.6)],.006)
 // The broad way up to the court, the three walks across it and the two at the sides.
 laid(s,G,[box(50.7,69.6,path.z0,path.z1),box(66.9,69.6,west,path.z0),box(66.9,69.6,path.z1,east),box(50.7,66.9,-69,-63),box(50.7,66.9,104.8,110.4)],.02)
 laid(s,G,[box(72.4,93,path.z0,path.z1),box(89.6,93,west,path.z0),box(89.6,93,path.z1,east),box(72.4,89.6,-69,-63),box(72.4,89.6,104.8,110.4)],.57)
 laid(s,G,[box(95.6,104.8,path.z0,path.z1)],1.22)
 laid(s,G,[box(109,127.2,path.z0,path.z1),box(104.8+4.2,109.9,west,-13),box(104.8+4.2,109.9,56.5,east),box(121.6,127.2,-13,path.z0),box(121.6,127.2,path.z1,56.5)],1.52)
 laid(s,G,[box(court.x0,court.x1,court.z0,court.z1)],court.y)
 // Lawns, in one sheet with their banks. After four dry weeks only the shade is still green.
 const dry=turfed('chelsea',{bare:0xbd9a66,wild:.20,lawn:0xa38a54,field:0xb89a62,shade:1.02}),low=s.low
 const lawn=(x0:number,x1:number,z0:number,z1:number,y=0)=>mound(turf(s),dry,{x0,x1,z0,z1,nx:max(2,round((x1-x0)/(low?6:2.2))),nz:max(2,round((z1-z0)/(low?24:9))),h:(x,z)=>y?y:rise(x)+.012+.05*sin(x*.31+z*.043)*sin(z*.09+1)*ease(50.7,53,x)*ease(z0,z0+2,z)*ease(z1,z1-2,z),name:'Lawns of the hospital'})
 for(const [z0,z1] of [[west,-69],[-63,path.z0],[path.z1,104.8],[110.4,east]])for(const [x0,x1] of [[50.7,66.9],[69.6,89.6],[93,109]])lawn(x0,x1,z0,z1)
 lawn(109,121.6,-13,path.z0,1.51);lawn(109,121.6,path.z1,56.5,1.51)
 for(const [x0,x1] of [[137,159],[163,193]])for(const [z0,z1] of [[-5.5,path.z0-1.5],[path.z1+1.5,49]])lawn(x0,x1,z0,z1,court.y+.012)
 // The last bank has no steps: gravel runs up it.
 b.quad(paint('render',0xb8976b),[104.8,1.212,path.z1],[109,1.512,path.z1],[109,1.512,path.z0],[104.8,1.212,path.z0],[0,0,1])
}
const lawns=new WeakMap<Stage,T.Group>()
const turf=(s:Stage)=>{let g=lawns.get(s);if(!g){lawns.set(s,g=new T.Group());g.name='Lawns';s.root.add(g)}return g}
// ---- What stands on it
export function furniture(s:Stage,k:Work){
 const {b,low}=k,S=paint('stone',0xd8d2c6),I=paint('steel',0x1c1e20),step=(x:number,y0:number,n:number,rise_:number,z0:number,z1:number)=>{for(let i=0;i<n;i++){const t=.90+.13*lot([x,i,z0]);b.hue=[t,t*.985,t*.95];b.slab(S,x+i*.36+.2,y0+rise_*(i+.5),(z0+z1)/2,.42,rise_,z1-z0,'b')}b.hue=undefined}
 // Flights of worn stone as wide as the way, in three with black rails between; the middle one is trodden pale. Short walls hold them at
 // the ends, a lamp stands on either side of the last one.
 for(const [x,y,n] of [[70.6,.0,4],[93.6,.55,4],[125.4,1.52,5]] as const){const last=x>100,w=last?3.1:6.35,h=last?.9:.62,c=x+n*.36+.3,a=x-.2;for(const [z0,z1] of last?[[-w,w]]:[[-w,-2.2],[-2.2,2.2],[2.2,w]])step(x,y,n,h/n,mid+z0,mid+z1)
  for(const z of last?[-3.2,-1.05,1.05,3.2]:[-2.2,2.2])b.pipe(I,[[a,y,mid+z],[a,y+.95,mid+z],[c,y+h+.95,mid+z],[c,y+h,mid+z]],.026,low?4:6);for(const e of [-1,1]){const z=mid+e*(w+.28);b.slab(S,x+.75,y+.36,z,2.3,1.05,.42,'b');b.slab(S,x+.75,y+.92,z,2.45,.10,.56,'');b.slab(S,x-.25,y+.5,z,.62,1.2,.62,'b')}}
 // A low wall holds the court. Iron rails stand on it, square piers at the gap.
 for(const [z0,z1] of [[court.z0,mid-4.6],[mid+4.6,court.z1]] as const){b.slab(S,court.x0,1.98,(z0+z1)/2,.42,1.0,z1-z0,'b');b.slab(S,court.x0,2.52,(z0+z1)/2,.56,.10,z1-z0,'b');const n=round((z1-z0)/(low?1.2:.32));for(let i=0;i<=n;i++){const z=z0+(z1-z0)*i/n;b.bar(I,[court.x0,2.55,z],[court.x0,3.42,z],i%8?.022:.05,i%8?.022:.05,false)}for(const y of [2.72,3.34])b.bar(I,[court.x0,y,z0],[court.x0,y,z1],.035,.03,false)}
 for(const e of [-4.6,4.6]){b.slab(S,court.x0,2.75,mid+e,.95,2.5,.95,'b');b.slab(S,court.x0,4.06,mid+e,1.2,.16,1.2,'')}
 // The king in gilded bronze, dressed as a Roman, and the flag of the house before him.
 b.slab(S,167.6,court.y+.9,mid,1.9,1.8,1.9,'b');b.slab(S,167.6,court.y+1.86,mid,2.2,.14,2.2,'');statue(b,paint('zinc',0xd9a83c),167.6,court.y+1.93,mid,2.3,low,-PI/2)
 b.pipe(paint('steel',0x5b4b45),[[135.6,court.y,mid],[135.6,19.4,mid]],.10,low?5:9,.06);b.turn(paint('zinc',0xc99a35),135.6,mid,[[0,19.35],[.16,19.5],[0,19.68]],7);b.slab(S,135.6,court.y+.2,mid,1.3,.5,1.3,'b')
 // No wind: the flag hangs down the pole in four heavy folds.
 {const z0=mid+.1,fold=[[0x23305c,.0,.34,.10],[0xc9c4bc,.20,.52,-.06],[0xa02a34,.34,.66,.12],[0x23305c,.50,.86,-.04]] as const;for(const [i,[c,a,d,o]] of fold.entries()){const y1=18.9-i*.22,y0=15.6-i*.10+.35*lot([i,3,z0]);b.quad(paint('canvas',c),[135.5-o,y0,z0+a+.12],[135.5+o,y0+.2,z0+d+.02],[135.5+o*.6,y1,z0+d*.55],[135.5-o*.6,y1+.1,z0+a*.4],[0,1,0])}}
 // The guns taken at Waterloo, on their carriages, and a heap of shot at each end of the row.
 const gun=(x:number,z:number,yaw:number)=>{const f=new Face(b,x,1.52,z,yaw),W=paint('timber',0x4a4d47),B=paint('zinc',0x3d4a43),R=low?8:14
  for(const u of [-.72,.72]){const q=(r:number,a:number):readonly [number,number,number]=>f.at(u,.68+r*sin(a),r*cos(a));for(let i=0;i<R;i++){const a=2*PI*i/R,c=2*PI*(i+1)/R;b.bar(I,q(.66,a),q(.66,c),.075,.075,false);if(!low&&i%2<1)b.bar(W,q(.1,a),q(.62,a),.05,.05,false)}b.pipe(W,[f.at(u-.1,.68,0),f.at(u+.1,.68,0)],.11,6)}
  b.bar(W,f.at(0,.74,.5),f.at(0,.12,-1.9),.24,.26);b.pipe(W,[f.at(-.75,.68,0),f.at(.75,.68,0)],.06,5);b.pipe(B,[f.at(0,.98,-.75),f.at(0,1.10,1.35)],.17,low?6:10,.115);b.pipe(B,[f.at(0,1.09,1.28),f.at(0,1.105,1.42)],.15,low?6:10)}
 for(const e of [-1,1]){for(let i=0;i<4;i++)gun(117.6,mid+e*(13+i*4.6),-PI/2);const z=mid+e*31.5,D=paint('render',0x25282b);for(const [x,Z,y] of [[-.55,-.52,.48],[.55,-.55,.48],[-.5,.52,.48],[.52,.5,.48],[.03,0,1.17]])b.turn(D,117.6+x,z+Z,Array.from({length:7},(_,i)=>[.50*sin(PI*i/6),1.52+y-.50*cos(PI*i/6)] as [number,number]),low?7:12)}
 // Benches of teak along the walks, each with a different age.
 const bench=(x:number,y:number,z:number,yaw:number)=>{const f=new Face(b,x,y,z,yaw),t=.7+.5*lot([x,z,2]),m=paint('timber',0x7d6748);b.hue=[t,t,t*1.02];for(const u of [-.9,.9]){f.box(m,u-.04,u+.04,0,.62,-.02,.06,'b');f.box(m,u-.04,u+.04,0,.96,-.52,-.44,'b');f.box(m,u-.04,u+.04,.60,.66,-.5,.08,'')}for(let i=0;i<4;i++)f.box(m,-.95,.95,.42,.45,-.42+i*.115,-.34+i*.115,'');for(const v of [.55,.68,.81,.93])f.box(m,-.95,.95,v-.04,v+.035,-.50,-.47,'');b.hue=undefined}
 for(const [x,z] of [[93.4,-23],[93.4,-2.5],[93.4,47],[93.4,72],[93.4,-52],[70.2,-41],[70.2,3.4],[70.2,41.6],[70.2,88],[109.6,-24],[109.6,68]] as const)bench(x,x>100?1.52:x>80?.6:.02,z,-PI/2+.04*sin(z))
 // Black lamp posts along the walk before the front.
 if(!low)for(const [x,z] of [[110,-19.5],[110,63.5]] as const){const y=x>100?1.5:.02;b.turn(I,x,z,[[.22,y],[.2,y+.3],[.09,y+.5],[.065,y+3.3],[.12,y+3.4]],8);b.turn(paint('glass',0xb9c2c0),x,z,[[.12,y+3.42],[.23,y+3.95],[.21,y+4.0]],6);b.turn(I,x,z,[[.25,y+3.98],[.06,y+4.25],[0,y+4.36]],6)}
 // Black iron before the way, as high as a chest, where the hedge leaves off.
 for(let i=0,n=low?26:86;i<=n;i++){const z=path.z0-.6+(path.z1-path.z0+1.2)*i/n,post=i%(low?13:14)===0;b.bar(I,[46.6,0,z],[46.6,post?1.42:1.30,z],post?.05:.018,post?.05:.018,false)}for(const y of [.16,1.16])b.bar(I,[46.6,y,path.z0-.6],[46.6,y,path.z1+.6],.034,.012,false)
 // Notices, bins, and the low chain that keeps feet off the grass on the show side.
 for(let i=0;i<(low?14:52);i++){const z=-108+i*(low?18.4:5);if(z>path.z0-1&&z<path.z1+1)continue;b.bar(I,[45.4,0,z],[45.4,.62,z],.03,.03,false)}
}
export function planting(s:Stage){
 // The square heads are looked at from thirty metres, everything else from further away: that takes larger leaves.
 const g=garden(s.site,s.low,61),far=garden(s.site,true,62),Z=[-104,-88,-72.5,-57.5,-32.5,-12.5,14.0,29.5,57.5,76.5,92,101.5,115.5,133]
 // Yew, breast high and as old as the lawns: the shears have been over it in July.
 for(const [a,c] of [[west,path.z0-.4],[path.z1+.4,east]] as const)far.bank([[47.7,a,0,2.0,1.72],[47.75,a+(c-a)*.33,0,2.1,1.80],[47.65,a+(c-a)*.7,0,2.05,1.70],[47.7,c,0,2.0,1.76]],{loose:.12,gap:2.1})
 // Heads of hornbeam on bare stems. They are clipped square, but nobody has laid a string for years: round at the edges, wider above
 // the middle, a different belly on each, and six weeks of shoots over the top.
 for(const [i,z] of Z.entries()){const near=Math.abs(z-21.8)<24,q=(n:number)=>lot([i,n,z]),w=1.12+.16*q(3),d=1.12+.16*q(5),h=1.22+.20*q(4),y=1.62+h,on=(a:number,c:number)=>{const t=2*PI*a,v=1-2*c,o=Math.sqrt(max(0,1-v*v)),D=[o*cos(t),v,o*sin(t)],e=(D[0]**4+D[1]**4+D[2]**4)**-.25,bump=1+.055*sin(D[0]*4+q(6)*9)*cos(D[2]*5+q(7)*9)+.035*sin(D[1]*7+t*2+q(8)*6),f=e*bump,W=(.93+.09*D[1]*e);const l=max(.01,Math.hypot(D[0]**3/w,D[1]**3/h,D[2]**3/d));return {p:[47.7+D[0]*f*w*W,y+D[1]*f*h,z+D[2]*f*d*W] as P3,n:[D[0]**3/w/l,D[1]**3/h/l,D[2]**3/d/l] as P3}}
  g.k.skin(M('hedge',0x5b7a30,{rough:.9,wear:0}),near&&!s.low?18:9,near&&!s.low?12:6,(u,v)=>{const {p,n}=on(u,.002+.996*v);return [p[0]-.05*n[0],p[1]-.05*n[1],p[2]-.05*n[2]]})
  g.dyed(0xf2f29a,()=>{coat(g.g,8.2*w*d+8*w*h,s.low?.30:near?.125:.22,on,s.low?.7:near?.95:.8);const r=g.l.r;for(let j=0,m=s.low?20:near?260:70;j<m;j++){const a=r(),{p,n}=on(a,r()<.55?.02+.22*r():.25+.7*r());g.l.twig('bayT',p[0],p[1],p[2],[n[0]+(r()-.5)*.8,n[1]*.6+.35+r()*.5,n[2]+(r()-.5)*.8],.16+.26*r(),r()*9,{ao:.72+.40*r(),sway:.2})}},1.9);g.k.turn(boughs(),[[.10,0],[.075,.5],[.065,1.75]],47.7,0,z,{n:7})}
 // Cones of yew at both ends of every lawn, either side of the way.
 for(const [x,y] of [[52.6,.0],[65.4,0],[74.4,.56],[87.8,.56],[97.2,1.22],[107.2,1.42],[119.6,1.5]] as const)for(const z of [path.z0-1.9,path.z1+1.9]){const h=1.2+.55*lot([x,z,1]);(x<60?g:far).cone(x+.5*lot([z,x,3]),z,.50+.13*lot([x,z,2]),h,{y,tint:0x9fae93})}
 for(const [x,z,y] of [[74.4,-60.4,.56],[87.8,-60.4,.56],[74.4,102,.56],[87.8,102,.56],[52.6,-60.4,0],[65.4,-60.4,0],[52.6,102,0]] as const)far.cone(x,z,.64,1.9,{y,tint:0x9fae93})
 g.end(s.root);far.end(s.root)
}
const boughs=()=>M('bark',0x5d5142,{rough:1})
