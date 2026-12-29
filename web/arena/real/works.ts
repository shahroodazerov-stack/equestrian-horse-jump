// The bench of a place that builds its whole ring itself: one body of steel and canvas in metres of the
// world, the sheet of its printed signs, its glass, its seats and whoever comes, and end() to put it all up.
import * as T from 'three'
import {glazing} from '../../glazing'
import {group} from '../../mesh'
import {Body} from '../body'
import {live} from '../lived'
import {dice} from '../masonry'
import {Print,seats,type Seat,type Work} from '../parts'
import {settle,structure,type Open} from '../surfaces'
import {waving} from '../../people/crowd-wardrobe'
import type {Role} from '../../crowd'
import type {Stage} from './stage'

const {floor,round,max,min}=Math
// A tent, a roof or a bridge says how much of the sky is left at a point under it, or nothing where it covers nothing.
export type Shade=(x:number,y:number,z:number,ny:number)=>number|undefined
export type Works=Work&{cloth:Print,shades:Shade[],stage:Stage,under:(x:number,y:number,z:number)=>number}
export function works(s:Stage,seed:number,sheet:readonly [number,number]=[2048,2048]){
 live(s.site,s.low)
 const {low}=s,root=group(s.root),r=dice(7001+seed),flags=waving(s.site),list:Seat[]=[],shades:Shade[]=[],b=new Body()
 const open:Open=(x,y,z,_nx,ny)=>{let o=1;for(const f of shades){const v=f(x,y,z,ny);if(v!==undefined&&v<o)o=v}return o}
 const k:Works={b,glass:group(root),rooms:group(root),print:new Print(...sheet),cloth:new Print(1024,1024),low,r,open,seats:list,shades,stage:s,under:(x,y,z)=>open(x,y,z,0,1,0),fly:f=>s.flown.push(f),
  // One in four hundred in the seats has brought a small flag, most of them that of the country: on the photographs of a
  // real show one looks for it.
  person(x,y,z,sit,turn=0,as,lawn){
   const at=as==='leans'||as==='peers'?as:undefined,role=at?undefined:as as Role|undefined,p={x,y,z,yaw:turn+(r()-.5)*(role==='tv'?.06:at?.34:sit?.3:.9),size:.92+.14*r(),width:.86+.2*r(),kind:floor(r()*8),shirt:floor(r()*3),phase:r()*6.283,lean:0,shade:(1.02-.26*r())*(.5+.5*open(x,y+.9,z,0,1,0)),row:0,seated:sit,...(lawn===undefined?{}:{lawn}),...(at?{watches:at}:role?{role}:{})}
   if(!role&&sit&&p.phase*97%1<flags){if(!s.bays.length)s.bays.push({x:0,z:0,people:[]});s.bays[0].people.push({...p,team:[5,5,5,0,1,2][floor(p.phase*31)%6]})}else s.guests.push(p)}}
 // lamps: what colour the light behind the windows has at night. tent: one hall behind all of them, see web/glazing.ts.
 return {k,end(name='Ring',cast=true,lamps?:readonly [number,number,number],tent?:readonly [number,number,number]){
  const frame=group(root);frame.name=name;b.into(frame);settle(frame,{open,cast})
  glazing(s.sc,k.rooms as T.Group,s.night,false,name+', windows',false,0,{lamps,tent});glazing(s.sc,k.glass as T.Group,s.night,false,name+', glass',true)
  root.remove(k.glass,k.rooms);seats(root,list,low);k.print.into(root,name+', signs')
  // A name on the gable of a tent is dye in the cloth. When the sun stands behind the tent it comes through both.
  const dyed=k.cloth.into(root,name+', names on cloth');if(dyed){const m=dyed.material as T.MeshStandardMaterial;m.roughness=.9;/* Only the dye is drawn, so that no patch of another white shows round a name. */m.transparent=true;m.depthWrite=false;m.onBeforeCompile=c=>{c.fragmentShader=c.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n diffuseColor.a=clamp((.80-dot(diffuseColor.rgb,vec3(.3333)))*1.6,0.,1.);').replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
   #if NUM_DIR_LIGHTS > 0
   reflectedLight.directDiffuse+=directionalLights[0].color*max(0.,-dot(normal,directionalLights[0].direction))*diffuseColor.rgb*vec3(.27,.268,.255);
   #endif`)};m.customProgramCacheKey=()=>'dyed cloth'}
  return frame
 }}
}
// One piece that stands there many times: a chair, a table, a parasol. Drawn once about its own foot,
// +z is its front. at: [x, y, z, turn, size, colour]. Cells keep what is behind the lens from being drawn.
export type At=readonly [x:number,y:number,z:number,turn?:number,size?:number,colour?:number]
export function stamp(s:Pick<Stage,'root'|'low'>,name:string,make:(b:Body)=>void,at:readonly At[],o:{open?:(x:number,y:number,z:number)=>number,cast?:boolean,cell?:number}={}){
 if(!at.length)return
 const g=new T.Group(),b=new Body(),place_=group(s.root),cell=o.cell??46;make(b);b.into(g);settle(g)
 const form=(g.children[0] as T.Mesh).geometry,cells=new Map<string,At[]>(),to=new T.Matrix4(),turn=new T.Matrix4(),c=new T.Color(),dyed=at.some(a=>a[5]!==undefined)
 for(const a of at){const key=round(a[0]/cell)+','+round(a[2]/cell);cells.set(key,[...cells.get(key)??[],a])}
 for(const part of cells.values()){
  const own=cells.size>1?form.clone():form,m=new T.InstancedMesh(own,structure(s.low),part.length),dim=new Float32Array(part.length)
  part.forEach(([x,y,z,yaw=0,size=1,colour],i)=>{m.setMatrixAt(i,to.makeRotationY(yaw).multiply(turn.makeScale(size,size,size)).setPosition(x,y,z));m.setColorAt(i,colour===undefined?c.setRGB(1,1,1):c.set(colour));dim[i]=1-max(.04,min(1,o.open?.(x,y+.5,z)??1))})
  if(dyed||o.open)own.setAttribute('dim',new T.InstancedBufferAttribute(dim,1));else m.instanceColor=null
  m.name=name;m.castShadow=o.cast??true;m.receiveShadow=true;m.computeBoundingSphere();place_.add(m)
 }
}
// Level ground with a sharp edge: paint of a building part, or any material that reads metres.
export function level(k:Works,m:T.Material,edge:readonly (readonly [number,number])[],y:number){
 for(const [a,b,c] of T.ShapeUtils.triangulateShape(edge.map(p=>new T.Vector2(p[0],p[1])),[])){
  const [p,q,r]=[a,b,c].map(i=>edge[i]),turned=(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0])>0,at=(v:readonly [number,number])=>[v[0],y,v[1]] as const
  if(turned)k.b.tri(m,at(p),at(r),at(q),[1,0,0]);else k.b.tri(m,at(p),at(q),at(r),[1,0,0])
 }
}
// A lawn: a sheet with a material of its own.
export function sheet(s:Pick<Stage,'root'>,m:T.Material,edge:readonly (readonly [number,number])[],y:number,name:string){
 const p:number[]=[],n:number[]=[];for(const t of T.ShapeUtils.triangulateShape(edge.map(q=>new T.Vector2(q[0],q[1])),[])){const [a,b,c]=t.map(i=>edge[i]),turned=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])>0;for(const q of turned?[a,c,b]:[a,b,c]){p.push(q[0],y,q[1]);n.push(0,1,0)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3))
 const o=new T.Mesh(g,m);o.name=name;o.receiveShadow=true;group(s.root).add(o);return o
}
