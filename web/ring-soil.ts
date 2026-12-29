import {spotFor} from './light/places'
import {stops} from '../content/circuit'
import {courtTraffic,courtShadow,previousTests} from './court-bed'
import {bankFooting} from './fence-light'
import {fenceContact} from './fence-contact'
import {divots} from './divots'
import {railShade} from './rail-shadow'
import {sward} from './sward'
import {harrow} from './harrow'
import {layoutAhead} from './nature/arena-sand'
import {photographGround} from './ground-scan'
import * as T from 'three'
import {canvasTexture} from './mesh'
import {groundOf,paintGround,seedOf,sizeOf} from './soil-paint'
import {trackWear} from './track-wear'
import {rollPattern} from './mowing'
import {turfAt} from './nature/show-turf'
import {treads} from './nature/treads'
import type {Course} from '../content/courses'
import {floorOf} from '../content/small'

// A single map covers the entire arena. Both the floor and the
// replacement shoe patches use the same [0,1] UVs, including at seams.
export const rakedWear=new WeakMap<T.Material,T.DataTexture>()
const underLamps=(c:Course)=>c.night&&c.mode!==1&&!!stops[c.circuit?.site??0].place
// What another core can do before it is wanted here.
export function sandAhead(c:Course,low:boolean){const {width,length,far}=sizeOf(c,low);if(c.circuit?.sand)layoutAhead(c,{width,length,mid:length/2-far,lamps:underLamps(c)})}
// `stands` is the course whose fences are in the ring, when they can change.
// Then `renew` puts the shade at the feet of the ones that stand there now.
// `painted` says where the colours come from if they are not made here (view/second.ts).
export function* ringSoil(scene:T.Scene,c:Course,low:boolean,sun:T.Vector3,stands?:Course,painted?:()=>ReturnType<typeof paintGround>){
 let repaint:(()=>void)|undefined
 const floor=scene.getObjectByName('Competition surface') as T.Mesh<T.BufferGeometry,T.MeshLambertMaterial|T.MeshStandardMaterial>
 const court=c.mode===1
 const mat=floor.material,detail=mat.map!,sand=court||!!c.circuit?.sand
 const grass=sand?undefined:sward(c,low)
 const plot=turfAt(stops[c.circuit?.site??0].place)
 const seed=seedOf(c),rake=harrow(c.circuit?.site??0),{cut}=rollPattern(c.circuit?.site??0,!!c.night)
 const {density,width,length,left,far,w,h}=sizeOf(c,low)
 const drawn=yield* painted?painted():paintGround(groundOf(c,low,sun),court?courtTraffic():undefined,court?courtShadow(scene,sun,w,h):undefined)
 // The numbers of the ground are seventeen million bytes, and every closure of this function would keep them with the place.
 // So they are let go when the picture is painted, and only what is needed to paint it again stays.
 let data:Uint8ClampedArray|undefined=drawn.data
 if(drawn.prior){
  const {pixels,w,h}=drawn.prior;drawn.prior=undefined
  const map=new T.DataTexture(pixels,w,h,T.RedFormat)
  map.minFilter=map.magFilter=T.LinearFilter;map.needsUpdate=true
  rakedWear.set(mat,map)
  mat.addEventListener('dispose',()=>map.dispose())
 }
 const map=canvasTexture(w,h,ctx=>{
  const show=(of:Uint8ClampedArray)=>{const buffer=ctx.createImageData(w,h);buffer.data.set(of);ctx.putImageData(buffer,0,0)}
  // On grass the prints of the others are drawn one by one by the ground itself (nature/treads.ts).
  if(court)divots(data!,w,h,c,seed,sand,sun,undefined,previousTests)
  if(court){show(data!);data=undefined;return}
  const bare=stands&&data!.slice()
  const paint=(data:Uint8ClampedArray)=>{
  fenceContact(scene,data,w,h,{wide:width,long:length,x:left,z:far})
  show(data)
  if(c.night&&!c.circuit?.site)bankFooting(scene,ctx)
  ctx.save();ctx.scale(density,density);ctx.translate(left,far)
  if(sand)trackWear(ctx,c,seed,sand)
  railShade(ctx,c,sun)
  function shadow(x:number,z:number,u:number,v:number,opacity:number,angle=0){
   ctx.save();ctx.translate(x,z);ctx.rotate(angle);ctx.scale(u,v)
   const grad=ctx.createRadialGradient(0,0,0,0,0,1)
   grad.addColorStop(0,'rgba(16,20,18,'+opacity+')')
   grad.addColorStop(.4,'rgba(16,20,18,'+opacity*.72+')')
   grad.addColorStop(1,'rgba(16,20,18,0)')
   ctx.fillStyle=grad;ctx.fillRect(-1,-1,2,2);ctx.restore()
  }
  const dx=-sun.x/sun.y,dz=-sun.z/sun.y
  for(const g of (stands??c).g){
   if(g.k===1)continue // Fixed jumping feet were baked from the actual batch.
   const [x,v]=g.p,[a,b]=g.d,angle=Math.atan2(a,b)
   for(const side of [-1,1]){
    const d=(g.w/2+(g.k?.39:.14))*side
    const u=x+b*d,z=-v+a*d
    shadow(u+.39*dx,z+.39*dz,g.k?1.43:.58,g.k?1.05:.44,.39,angle)
    shadow(u,z,g.k?.91:.425,g.k?.87:.36,.63,angle)
   }
   if(g.k===2)for(const side of [-1,1]){
    for(let j=0;j<7;j++){
     const d=(g.w/2+.392)*side,m=g.l*(j+.5)/7
     shadow(x+b*d+a*m,-v+a*d-b*m,.62,.48,.52,angle)
    }
   }
  }
  ctx.restore()
  }
  paint(data!);data=undefined
  if(bare)repaint=()=>paint(bare.slice())
 })
 map.anisotropy=low?2:8
 mat.map=map
 const channel=(v:number)=>(v/255)**2.2
 const paint=(sand?[rake.red+2,rake.green+4,rake.blue+7]:[grass!.red+3,grass!.green+2,grass!.blue+3]).map(channel) as [number,number,number]
 const level=paint[0]*.2126+paint[1]*.7152+paint[2]*.0722
 // The paint values were mixed for flat light. A real sward reflects
 // about a tenth of the sun, and dry quartz sand about a third.
 // Its leaves carry more yellow than the paint: scale red up, blue down.
 const colour=paint.map((v,i)=>v*(sand?1:[1.26,1,.60][i])).map(v=>sand?.86*v:1.16*(level+(v-level)*.84)) as [number,number,number]
 const history=rakedWear.get(mat)
 // A lawn that is rolled and filled between the rounds shows a dozen horses, not forty.
 const tread=grass&&treads(c,seed,Math.round(40*Math.min(1,plot.worn*2)))
 if(tread)mat.addEventListener('dispose',()=>tread.dispose())
 const ground={low,width,length,mid:court?-30:length/2-far,sand,base:paint,colour,history,
  mower:sand?undefined:new T.Vector4(cut.x,cut.z,cut.rate,cut.phase),sward:sand?undefined:{...turfAt(stops[c.circuit?.site??0].place),half:[width/2,length/2] as const,mid:length/2-far,open:!!floorOf(c).outline,tread},sun,
  harrow:sand?new T.Vector2(rake.x,-rake.z):undefined,
  // Masts that stand where the real ones do light a dry lawn: in no picture of Cascais does it shine.
  lamps:underLamps(c)&&!(grass&&spotFor(c)?.floods)}
 photographGround(mat,ground)
 mat.addEventListener('dispose',()=>detail.dispose())
 const renew=repaint&&(()=>{repaint!();map.needsUpdate=true})
 // Sand has no sods and nothing to mow, but its shade at the fences moves with them too.
 return {renew,turf:grass&&{...grass,map,ground,plot}}
}
