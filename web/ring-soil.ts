import {stops} from '../content/circuit'
import {bridgeFooting} from './hall-floor'
import {courtTraffic,courtShadow,previousTests} from './court-bed'
import {bankFooting} from './fence-light'
import {fenceContact} from './fence-contact'
import {divots} from './divots'
import {mastShade} from './mast'
import {railShade} from './rail-shadow'
import {arenaLight,projectedRoof} from './arena-light'
import {sward} from './sward'
import {harrow,sandTraffic} from './harrow'
import {shade as atHome} from './home/sand'
import {photographGround} from './ground-scan'
import * as T from 'three'
import {clip,rand,canvasTexture} from './mesh'
import {trackWear} from './track-wear'
import {rollPattern} from './mowing'
import {turfAt} from './nature/show-turf'
import {treads} from './nature/treads'
import {noiseRow} from './weather'
import {bed,site as groundSite,table} from '../content/going'
import type {Course} from '../content/courses'
import {bend,floorOf,inside} from '../content/small'

// How far the horses of the day so far have cut up the turf, 0 to 1. The ride
// takes its grip from the same rule, so the brown places are the loose ones.
const gone=17,cell=2
function cutUp(c:Course){
 const b=bed(c),nx=90/cell+1,nz=120/cell+1,at=new Float32Array(nx*nz),half=table.turf.half,full=gone/(gone+half)
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const n=gone*groundSite(b,i*cell-45,60-j*cell).tread;at[j*nx+i]=n/(n+half)/full}
 return (x:number,z:number)=>{
  const u=clip((x+45)/cell,0,nx-1.001),v=clip((z+60)/cell,0,nz-1.001),i=Math.floor(u),j=Math.floor(v),f=u-i,g=v-j,k=j*nx+i
  return (at[k]*(1-f)+at[k+1]*f)*(1-g)+(at[k+nx]*(1-f)+at[k+nx+1]*f)*g
 }
}
// A single map covers the entire arena. Both the floor and the
// replacement shoe patches use the same [0,1] UVs, including at seams.
export const rakedWear=new WeakMap<T.Material,T.DataTexture>()
// `stands` is the course whose fences are in the ring, when they can change.
// Then `renew` puts the shade at the feet of the ones that stand there now.
export function* ringSoil(scene:T.Scene,c:Course,low:boolean,sun:T.Vector3,stands?:Course){
 let repaint:(()=>void)|undefined
 const floor=scene.getObjectByName('Competition surface') as T.Mesh<T.BufferGeometry,T.MeshLambertMaterial|T.MeshStandardMaterial>
 const court=c.mode===1
 const mat=floor.material,detail=mat.map!,sand=court||!!c.circuit?.sand
 const grass=sand?undefined:sward(c,low)
 const plot=turfAt(stops[c.circuit?.site??0].place),used=grass?cutUp(c):undefined
 const prior=court?courtTraffic():sand?sandTraffic(c):undefined
 if(prior){
  const {pixels,w,h}=prior
  const map=new T.DataTexture(pixels,w,h,T.RedFormat)
  map.minFilter=map.magFilter=T.LinearFilter;map.needsUpdate=true
  rakedWear.set(mat,map)
  mat.addEventListener('dispose',()=>map.dispose())
 }
 // For these roofs the projected shadow includes the lattice and pole.
 const mast=c.circuit?.site&&!projectedRoof(c.circuit.site)?mastShade(c.circuit.site,c.night):undefined
 const incidence=arenaLight(c.circuit?.site??0,c.night)
 const seed=21337+211*(c.circuit?.site??0),r=rand(seed)
 const rake=harrow(c.circuit?.site??0)
 const {tone,cut}=rollPattern(c.circuit?.site??0,!!c.night)
 const density=court?low?16:32:low?12:20
 const width=court?40:90,length=court?80:120,w=width*density,h=length*density,ring=floorOf(c),arc=bend(ring)
 const shade=court?courtShadow(scene,sun,w,h):undefined
 const data=new Uint8ClampedArray(4*w*h)
 // Everything that a whole column of the ring has in common is worked out before the rows.
 const xs=Float64Array.from({length:w},(_,i)=>(i+.5)/density-width/2)
 const [wide,middle,fine]=[.23,1.8,6.5].map(s=>noiseRow(seed,xs.map(x=>x*s))),drift=sand?rake.drift(xs):undefined
 for(let j=0,n=0;j<h;j++){
  // A pause now and then, see view/parts.ts.
  if(j&&j%200===0)yield
  const z=(j+.5)/density-length/2
  const patches=wide(z*.23),clumps=middle(z*1.8),grains=fine(z*6.5),drifts=drift?.(z)
  for(let i=0;i<w;i++){
   const x=xs[i],patch=patches[i],clump=clumps[i],grain=grains[i]
   const dry=clip(.19+patch*.79+.45*clump+.34*grain)
   const boundary=clip((court?Math.max(Math.abs(x)-width/2+3,Math.abs(z)-length/2+3):3-inside(ring,x,z))/3)
   const l=1+.053*patch+.062*clump+.096*grain+.08*(r()-.5)-.135*boundary
   const u=court?Math.max(Math.abs(x)-9,0):0,v=court?Math.max(Math.abs(z)-29,0):0
   const edge=court?Math.sqrt(u*u+v*v):arc(x,z)
   const rail=edge>4.2&&edge<11.6?clip((edge-4.2)*.47)*clip((11.6-edge)*.79):0
   // Ruts are only seen along the rail.
   const rut=rail?Math.sin(edge*4.97+.41*patch+clump):0
   if(sand){
    const moisture=clip(rake.damp+patch*.81+.46*clump+.26*grain)
    // The darker layer below the dry surface breaks through in
    // narrow clods where overlapping hoofprints cut into the bed.
    const pressure=prior!.wear(x,z)
    const churn=clip(pressure*(1+.67*clump+.82*grain))
    // The passes at a third of their strength: a tenth lighter or darker looks like the shadow of something that is not there.
    const ridges=.36*rake.tracks(x,z,patch,clump,grain,rail,drifts![i])*(1-.92*churn)
    const d=(c.home?atHome(x,z):1)*(1.027+.72*(l-1)+ridges+(.103+.16*churn)*(r()-.5)-.062*boundary
      -.097*moisture+rail*(.054*rut-.091)-churn*(.094+.082*moisture))
    data[n++]=d*(rake.red+dry*5);data[n++]=d*(rake.green+dry*9);data[n++]=d*(rake.blue+dry*14-9*churn)
   }else{
    const {wear,red,green,blue}=grass!
    const worn=rail*(.52-.31*rut+.24*grain)
    const stress=wear(x,z)
    const hay=.30*plot.dry*grass!.straw(x,z)*(1-.67*clip(stress))*(1+.42*grain)
    // Grass goes pale before it tears. A passing hoof exposes
    // soil where the roots have already been worked loose.
    const use=clip((stress-grass!.stress-.045)*1.79)*plot.worn*(.12+1.25*used!(x,z))
    const thin=clip(stress+.12*patch+.22*clump+.29*grain)
    const bare=.80*use*clip((thin-.52)*2.25+clump*.43+grain*.91)
    // Bright leaf edges and roller tracks lose contrast in the
    // diffuse light under the covered stand.
    const shadow=grass!.overcast?clip((1-incidence(x,z))*grass!.overcast):0
    const d=1+(l-1)*(.45+.6*plot.lumps)+.4*tone(x,z,rail,thin,patch)*(1-.54*shadow)-.038*patch+.012*clump-.066*rail+.032*rut*rail+.045*(thin-.25)-.074*bare
    data[n++]=(red+dry*3+thin*8+bare*27+worn*9+hay*28-5*shadow)*d
    data[n++]=(green+dry*4+thin*3-bare*24-worn*6+hay*6)*d
    data[n++]=(blue+dry*3+thin*4+bare*5-worn*3+hay*14+3*shadow)*d
   }
   if(shade){
    const pixel=j*w+i
    const shadeSun=shade.cast[pixel]/255,ambient=1-.43*shade.contact[pixel]/255
    data[n-3]*=ambient*(1-.423*shadeSun)
    data[n-2]*=ambient*(1-.363*shadeSun)
    data[n-1]*=ambient*(1-.26*shadeSun)
   }
   const cast=mast?.(x,z)??0
   if(cast>0){
    // Preserve the stand shade already in the floor vertices.
    const dim=Math.max(0,cast+incidence(x,z)-1)
    data[n-3]*=1-.69*dim;data[n-2]*=1-.6*dim;data[n-1]*=1-.42*dim
   }
   data[n++]=255
  }
 }
 const map=canvasTexture(w,h,ctx=>{
  const buffer=ctx.createImageData(w,h),show=()=>{buffer.data.set(data);ctx.putImageData(buffer,0,0)}
  // On grass the prints of the others are drawn one by one by the ground itself (nature/treads.ts).
  if(sand)divots(data,w,h,c,seed,sand,sun,undefined,court?previousTests:undefined)
  if(court){show();return}
  const bare=stands&&data.slice()
  const paint=()=>{
  fenceContact(scene,data,w,h)
  show()
  if(c.night&&!c.circuit?.site)bankFooting(scene,ctx)
  if(c.circuit?.site===8)bridgeFooting(scene,ctx,low)
  ctx.save();ctx.scale(density,density);ctx.translate(45,60)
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
  paint()
  if(bare)repaint=()=>{data.set(bare);paint()}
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
 const tread=grass&&treads(c,seed)
 if(tread)mat.addEventListener('dispose',()=>tread.dispose())
 const ground={width,length,mid:court?-30:0,sand,base:paint,colour,history,
  mower:sand?undefined:new T.Vector4(cut.x,cut.z,cut.rate,cut.phase),sward:sand?undefined:{...turfAt(stops[c.circuit?.site??0].place),half:[width/2,length/2] as const,tread},sun,
  harrow:sand?new T.Vector2(rake.x,-rake.z):undefined,
  lamps:c.night&&c.mode!==1&&!!stops[c.circuit?.site??0].place}
 photographGround(mat,ground)
 mat.addEventListener('dispose',()=>detail.dispose())
 const renew=repaint&&(()=>{repaint!();map.needsUpdate=true})
 // Sand has no sods and nothing to mow, but its shade at the fences moves with them too.
 return {renew,turf:grass&&{...grass,map,ground,plot}}
}
