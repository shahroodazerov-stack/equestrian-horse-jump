// A place that builds its whole ring itself (web/arena/real/stage.ts). This does for it what
// stands.ts does for the others once their stands are up: seats and guests, screens, shade and light.
import {blowing} from '../arena/surfaces'
import {islandDiscs} from '../arena/real/islands'
import * as T from 'three'
import {stops} from '../../content/circuit'
import type {Course} from '../../content/courses'
import {floorOf} from '../../content/small'
import {airlight} from '../airlight'
import {arenaLight} from '../arena-light'
import {settings} from '../arena/places'
import type {Built,Stage} from '../arena/real/stage'
import {chair} from '../batches'
import {switchOn} from '../bulbs'
import {photographed} from '../daylit'
import {galleryBounce} from '../gallery-bounce'
import {galleryShade} from '../gallery-shade'
import type {Plant} from '../groves'
import {fly} from '../arena/real/flag-cloth'
import {handFlags,hoist} from '../hand-flags'
import {ledWall} from '../led-wall'
import {group} from '../mesh'
import {terraces,type Bay,type Patron} from '../terrace'
import {outside} from '../arena/glance'
import {illumination} from './illumination'
import {spotFor} from '../light/places'
import {cells,instances,plane} from './kit'
// The air between the stands and the light that comes back from them only need to know the large
// faces. They are gathered here once, in metres of the world, and thrown away afterwards.
function bulk(root:T.Group){
 const at:number[]=[],n:number[]=[],c:number[]=[],a=new T.Vector3(),b=new T.Vector3(),d=new T.Vector3(),u=new T.Vector3(),v=new T.Vector3(),tint=new T.Color()
 root.updateMatrixWorld(true)
 root.traverse(o=>{
  if(!(o instanceof T.Mesh)||o.parent===root||!o.castShadow||o instanceof T.InstancedMesh)return
  const g=o.geometry as T.BufferGeometry,p=g.attributes.position,i=g.index,k=g.attributes.color,m=(Array.isArray(o.material)?o.material[0]:o.material) as T.MeshStandardMaterial,whole=i?i.count:p.count
  for(let j=0;j<whole;j+=3){
   const x=i?i.getX(j):j,y=i?i.getX(j+1):j+1,z=i?i.getX(j+2):j+2
   a.fromBufferAttribute(p,x);b.fromBufferAttribute(p,y);d.fromBufferAttribute(p,z);u.subVectors(b,a);v.subVectors(d,a);u.cross(v);const s=u.length(),edge=Math.max(a.distanceTo(b),b.distanceTo(d),d.distanceTo(a));
   // A post or a rail is long and still not a wall.
   if(s<.5||s/edge<.45)continue
   u.divideScalar(s).transformDirection(o.matrixWorld);if(k)tint.setRGB(k.getX(x),k.getY(x),k.getZ(x));else tint.copy(m.color??tint.set(0x888888))
   for(const q of [a,b,d]){q.applyMatrix4(o.matrixWorld);at.push(q.x,q.y,q.z);n.push(u.x,u.y,u.z);c.push(tint.r,tint.g,tint.b)}
  }
 })
 const g=new T.BufferGeometry(),all=new T.Group();if(!at.length)return all
 g.setAttribute('position',new T.Float32BufferAttribute(at,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(Array.from({length:at.length/3},(_,i)=>i))
 all.add(new T.Mesh(g));return all
}
export function* realStands(sc:T.Scene,c:Course,low:boolean,rich:boolean,crowns:Plant[]=[]){
 const site=c.circuit!.site,stop=stops[site],floor=floorOf(c),lit=illumination(c),guests:Patron[]=[],bays:Bay[]=[],chairs:number[][]=[],root=group(sc)
 root.name='Arena'
 const stage:Stage={sc,root,c,site,floor,low,rich,night:!!c.night,evening:c.circuit?.hour==='evening',sun:lit.sun,guests,chairs,bays,flown:[],moves:[]}
 const work=settings[stop.place??stop.hall??stop.scene]?.whole?.(stage)
 const built:Built=(work&&'next' in work?yield* work:work)||{}
 yield
 root.userData.gallerySeats=true
 const wind=fly(sc,stage.flown,{low})
 switchOn(sc,c.night)
 const large=bulk(root),{cover}=galleryShade([root,large],lit.sun,lit.soft,c.night,low)
 // White air stays white with a low sun in it: what lies before the far stand in the photographs of Aachen is grey, not copper.
 if(rich&&!c.night&&lit.sun.y>0&&stop.scene!=='hall')sc.userData.airlight=airlight(spotFor(c)?.rig?.milky?{...lit,key:0xfff4dc,sky:0xf1f4ea}:lit,cover,crowns,c.circuit?.hour==='evening')
 yield
 const {indirect}=galleryBounce([root,large],{...lit,site,sand:!!c.circuit?.sand,night:c.night,low,cover},rich?arenaLight(site,c.night):undefined)
 yield
 terraces(bays,guests)
 hoist(bays,c)
 const flags=handFlags(sc,bays,c)
 if(chairs.length){
  if(low){const m=instances(sc,chair(true),chairs);m.computeBoundingSphere();m.userData.cell=true}
  else cells(sc,chair(false),chairs,68)
 }
 sc.userData.ringThings={things:[...built.things??(floorOf(c).keep??[]).map(([x,z,r])=>({x,z,r,h:1.8})),...islandDiscs(c)]}
 if(!c.night&&photographed(c))outside(sc,floor)
 const main=built.board??ledWall(c),cards=[main,...(built.screens??[]).flatMap(v=>v.board&&v.board!==main?[v.board]:[])],draw:typeof main.draw=(...a)=>{for(const card of cards)card.draw(...a)}
 for(const {x,y,z,yaw,w,h,round,board} of built.screens??[]){const at=group(sc,x,y,z),{mat,tune}=board??main;at.rotation.y=yaw;const p=plane(at,mat,w,h,0,0,0);if(round){p.geometry.dispose();p.geometry=new T.CircleGeometry(w/2,72)}tune(p)}
 return {indirect,seating:(s:Float32Array)=>flags?.(s),weather:built.seldom,step:(s:Float32Array)=>{built.step?.(s);wind(s[0]/120);blowing(s[0]/120);for(const go of stage.moves!)go(s[0]/120)},board:built.screens?.length?draw:()=>{},relay:undefined,show:built.show}
}
