// THE ROOM BEHIND THE RAIL, as the guests of a show have it: what stands in a hired tent once the lorries have gone. Heavy cloth in
// folds along the back with a framed picture here and there, a white counter with bottles on shelves behind it, televisions on
// posts, plants with leaves as long as an arm. Read off photographs of New York 2025 and Miami Beach 2022 to 2024.
//
//   const r=room(s,k,g)
//   r.drape(f,-12,-4,2.8,.1); r.bar(f,-3,3,.2,{staff:2}); r.tv(f,6,2.1,.4); r.leafy(x,y,z,1)
//   r.end()                      bottles and buckets of the whole ring, one draw each
//
// `f` stands on the floor at the back wall and looks into the room: u runs along the wall, o comes out of it.
import * as T from 'three'
import {picture} from '../../view/textures'
import type {P3} from '../body'
import {Face} from '../joinery'
import type {Prop} from '../ring-props'
import {paint} from '../surfaces'
import {lot} from './garden'
import type {garden} from './garden'
import type {Stage} from './stage'
import {stamp,type At,type Works} from './works'

const {PI,round,floor,max,sin,cos}=Math
// Wine, spirits, water: what a guest sees of a bar from thirty metres is its rows of coloured glass.
const glass=[0x17281b,0x1b2c1d,0x20140e,0x66431a,0x8f7032,0xa3aaa4,0x748f93,0x4c1b14,0xaba797,0x203f33]
const bottle=(b:Works['b'])=>b.turn(paint('glass',0xffffff),0,0,[[.036,0],[.038,.19],[.014,.245],[.013,.31],[0,.312]],5)
const bucket=(b:Works['b'])=>{const G=paint('glass',0x24402c);b.turn(paint('sheet',0xffffff),0,0,[[.080,0],[.086,.006],[.112,.205],[.117,.212],[.111,.214],[.106,.205],[.098,.17],[0,.168]],14)
 // Champagne: a shoulder that slopes, gold paper round the neck. It leans on the rim.
 for(const [r0,y0,r1,y1,m] of [[.040,.13,.039,.215,G],[.039,.215,.030,.250,G],[.030,.250,.0165,.292,G],[.0168,.292,.0165,.345,paint('sheet',0xb79a55)],[.0185,.345,.019,.362,paint('sheet',0xc4a964)],[.019,.362,.0,.371,paint('sheet',0xc4a964)]] as const)b.turn(m,.038,.014,[[r0,y0],[r1,y1]],8)}
// A bird of paradise bush: stems in a fan and blades that a wind has split.
const paradise:Prop=({k,l,r})=>{
 void k;for(let i=0;i<13;i++){const a=i*2.4+r()*.5,q=i/13,h=1.55-.95*q,x=.10*sin(a),z=.10*cos(a),e=[x+(.10+.30*q)*sin(a),h*(.80+.2*r()),z+(.10+.30*q)*cos(a)] as const
  l.frond('strap',x*.4,.02,z*.4,h*1.02,.07,a,1.48-.30*q,.10,{ao:.5,sway:.2});l.folded('jungle',e[0],e[1],e[2],a,1.15-.75*q,.86-.16*q,.36-.06*q,1.0,.30,{ao:.62+.38*(1-q),sway:.6})}
}
// What is in the frames is this game itself: three upright pictures over a long one on one sheet, as Shanghai's walls carry them.
function hang(root:T.Object3D,shots:readonly [P3[],number][]){
 if(!shots.length)return
 const p:number[]=[],u:number[]=[];for(const [[a,b,c,d],n] of shots){const [l,r,o,e]=n<3?[n/3+.012,(n+1)/3-.012,.42,.99]:[.16,.83,.012,.388];p.push(...a,...b,...c,...a,...c,...d);u.push(l,o,r,o,r,e,l,o,r,e,l,e)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.computeVertexNormals()
 const grey=new T.DataTexture(new Uint8Array([96,100,118,255]),1,1);grey.colorSpace=T.SRGBColorSpace;grey.needsUpdate=true
 const m=new T.MeshStandardMaterial({map:grey,roughness:.34}),o=new T.Mesh(g,m);o.name='Framed pictures';o.receiveShadow=true;root.add(o)
 if(typeof document!=='undefined')void picture('arena/show-pictures',{srgb:true}).then(t=>{m.map=t;grey.dispose()},e=>console.warn('No pictures in the frames',e))
}
export function room(s:Stage,k:Works,g:ReturnType<typeof garden>){
 const {b,low}=k,bottles:At[]=[],buckets:At[]=[],shots:[P3[],number][]=[]
 return {
  // Cloth on a rail, in folds as deep as a hand and none like the next. `art` hangs so many pictures on it.
  drape(f:Face,u0:number,u1:number,h:number,o=.06,colour=0x1e2024,art=0){
   const m=paint('canvas',colour),n=max(2,round((u1-u0)/(low?1.1:.27)));let u=u0,w=o
   for(let i=0;i<n;i++){const e=u0+(u1-u0)*(i+1)/n+(i<n-1?.07*(lot(i,u0)-.5):0),v=o+(i%2?.02:.085)+.03*lot(i,u1);b.quad(m,f.at(u,0,w),f.at(e,0,v),f.at(e,h,v-.012),f.at(u,h,w-.012));u=e;w=v}
   // Framed pictures hang on two wires each, upright ones and long ones by turns, no two of a wall the same and none quite level with the next.
   for(let i=0;i<art;i++){const n=(i+floor(9*lot(u0,u1,2)))%4,long=n===3,a=long?.80:.44+.05*lot(i,u1,4),t=long?.43:a*1.42,c=u0+(u1-u0)*(i+.5+.16*(lot(i,u0,3)-.5))/art,y=1.58+.07*lot(i,3),F=paint('timber',lot(i,u0,6)<.6?0x23211f:0xb39a74)
    f.box(F,c-a,c+a,y-t,y+t,o+.125,o+.155,'');f.box(paint('sheet',0xf1efe8),c-a+.028,c+a-.028,y-t+.028,y+t-.028,o+.155,o+.157,'k');if(!low)for(const e of [-.7,.7])b.pipe(paint('steel',0x8f9296),[f.at(c+e*a,y+t,o+.13),f.at(c+e*a,h-.03,o+.10)],.0025,3)
    const l=a-.105,m=t-.105;shots.push([[f.at(c-l,y-m,o+.159),f.at(c+l,y-m,o+.159),f.at(c+l,y+m,o+.159),f.at(c-l,y+m,o+.159)],n])}
  },
  // A counter, and behind it a shelf as wide with three rows of bottles. Whoever works there stands between the two.
  bar(f:Face,u0:number,u1:number,o=.2,q:{staff?:number,shelves?:boolean,front?:number,guests?:number}={}){
   const W=paint('sheet',q.front??0xf1f0ec),w=u1-u0,c=(u0+u1)/2;f.box(W,u0,u1,.02,1.04,o+1.35,o+1.95,'b');for(let i=1,n=round(w/1.2);i<n;i++)f.box(paint('sheet',0xc9c9c5),u0+w*i/n-.006,u0+w*i/n+.006,.04,1.0,o+1.95,o+1.954,'k');f.box(paint('timber',0xe7e4dc),u0-.04,u1+.04,1.04,1.09,o+1.28,o+2.0,'')
   f.box(paint('steel',0x2a2c30),u0,u1,.02,.12,o+1.95,o+1.956,'k')
   if(q.shelves!==false){const a=c-w*.42,d=c+w*.42;for(let i=0,n=max(2,round(w/1.5));i<=n;i++){const u=a+(d-a)*i/n;for(const e of [.02,.34])b.pipe(paint('steel',0xf0f0ec),[f.at(u,0,o+e),f.at(u,2.26,o+e)],.018,4)}
    for(const v of [1.10,1.52,1.94]){f.box(paint('sheet',0xf3f3ef),a-.02,d+.02,v-.025,v,o,o+.36,'');const n=round((d-a)/(low?.34:.125));for(let i=0;i<n;i++){const kind=Math.floor(lot(Math.floor(i/3),v,u0)*glass.length);if(lot(i,v,5)<.14)continue;const p=f.at(a+.06+(d-a-.12)*(i+.5+.3*(lot(i,v)-.5))/n,v,o+.12+.14*lot(i,v,2));bottles.push([...p,0,(.80+.34*lot(kind,i%2))*(.97+.06*lot(i,v,6)),glass[kind]])}}}
   for(let i=0,n=low?3:round(w*1.6);i<n;i++)if(lot(i,u0,8)<.6)bottles.push([...f.at(u0+.2+(w-.4)*(i+.5)/n,1.09,o+1.5+.3*lot(i,9)),0,.9,glass[Math.floor(lot(i,u1)*glass.length)]])
   for(let i=0,n=q.staff??1;i<n;i++)k.person(...f.at(u0+w*(i+.3+.4*lot(i,u0))/n,0,o+.86),false,f.yaw+.5*(lot(i,2)-.5),'waiter')
   for(let i=0,n=low?0:q.guests??3;i<n;i++)k.person(...f.at(u0+w*(i+.2+.6*lot(i,u0,4))/n,0,o+2.45+.35*lot(i,6)),false,f.yaw+(lot(i,7)<.6?PI:0)+1.2*(lot(i,8)-.5),'loge')
  },
  // A television on a black post, turned to the tables. What runs on it is the ring itself: sand, and a white line of figures.
  tv(f:Face,u:number,v:number,o:number,w=1.3){
   const D=paint('steel',0x17181b),h=w*.29,pic=k.print.face('tv',256,144,(c,W,H)=>{const q=c.createLinearGradient(0,0,0,H);q.addColorStop(0,'#6f93b8');q.addColorStop(.38,'#9fb4bf');q.addColorStop(.42,'#5f6f5c');q.addColorStop(.52,'#b3a58c');q.addColorStop(1,'#c3b69c');c.fillStyle=q;c.fillRect(0,0,W,H);c.fillStyle='#23242a';c.fillRect(W*.44,H*.40,W*.13,H*.24);c.fillStyle='#e9e9e6';for(const X of [.30,.66])c.fillRect(W*X,H*.42,W*.02,H*.30);c.fillStyle='#17223f';c.fillRect(W*.05,H*.84,W*.62,H*.10);c.fillStyle='#e6e8ec';c.fillRect(W*.08,H*.875,W*.30,H*.03);c.fillRect(W*.54,H*.875,W*.10,H*.03)})
   f.box(D,u-w/2-.03,u+w/2+.03,v-h-.03,v+h+.03,o-.05,o,'');k.print.quad(f.at(u-w/2,v-h,o+.004),f.at(u+w/2,v-h,o+.004),f.at(u+w/2,v+h,o+.004),f.at(u-w/2,v+h,o+.004),pic);b.pipe(D,[f.at(u,0,o-.09),f.at(u,v,o-.09)],.03,5);f.box(D,u-.34,u+.34,0,.03,o-.38,o+.2,'b')
  },
  // Black heads on a post under the roof, as every party tent has them, or a white loudspeaker.
  lights(f:Face,u:number,v:number,o:number,n=2){const D=paint('steel',0x15161a);for(let i=0;i<n;i++){const y=v-.42*i,a=.5*(lot(i,u)-.5),q=f.turned(u,y,o,a);q.box(D,-.13,.13,-.17,.0,-.02,.20,'');b.pipe(D,[q.at(0,-.09,.18),q.at(0,-.24,.42)],.085,low?5:12,.095,true)}},
  leafy(x:number,y:number,z:number,size=1){b.turn(paint('sheet',0xefeeea),x,z,[[.17*size,y],[.21*size,y+.42*size],[.18*size,y+.42*size],[0,y+.38*size]],low?7:12);g.put(paradise,x,z,6*lot(x,z),size*1.12,y+.38*size)},
  // Turquoise buckets with a bottle in them, as the champagne of these shows comes. At the edge of a table.
  bucket(x:number,y:number,z:number,colour=0x43b3b0){buckets.push([x,y,z,6*lot(x,z),1,colour])},
  end(){/* Few and light: one draw for the whole tent is cheaper than four that can be left out. */stamp(s,'Bottles',bottle,bottles,{open:k.under,cast:false,cell:900});stamp(s,'Buckets',bucket,buckets,{open:k.under,cast:false,cell:900});hang(s.root,shots)}
 }
}
