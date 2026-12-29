// The colours of the ground of a ring, before anything stands on it. Two million points and
// more, from numbers alone: so the second core can paint them (web/view/second.ts) while the
// first one builds the place. Nothing in here may ask for the page or for the scene.
import type {Course} from '../content/courses'
import {stops} from '../content/circuit'
import {bed,site as groundSite,table} from '../content/going'
import {bend,floorOf,inside,sheetOf} from '../content/small'
import {arenaLight,projectedRoof} from './arena-light'
import type {courtShadow} from './court-bed'
import {divots} from './divots'
import {harrow,sandTraffic} from './harrow'
import {shade as atHome,weather} from './home/sand'
import {castLight,castsLight,mastShade} from './mast'
import {clip,rand} from './mesh'
import {rollPattern} from './mowing'
import {turfAt} from './nature/show-turf'
import {sward} from './sward'
import {noiseRow} from './weather'

// How far the horses of the day so far have cut up the turf, 0 to 1. The ride
// takes its grip from the same rule, so the brown places are the loose ones.
const gone=17,cell=2
function cutUp(c:Course){
 const b=bed(c),of=sheetOf(floorOf(c)),nx=Math.ceil(of.wide/cell)+1,nz=Math.ceil(of.long/cell)+1,at=new Float32Array(nx*nz),half=table.turf.half,full=gone/(gone+half)
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const n=gone*groundSite(b,i*cell-of.x,of.z-j*cell).tread;at[j*nx+i]=n/(n+half)/full}
 return (x:number,z:number)=>{
  const u=clip((x+of.x)/cell,0,nx-1.001),v=clip((z+of.z)/cell,0,nz-1.001),i=Math.floor(u),j=Math.floor(v),f=u-i,g=v-j,k=j*nx+i
  return (at[k]*(1-f)+at[k+1]*f)*(1-g)+(at[k+nx]*(1-f)+at[k+nx+1]*f)*g
 }
}
// All that the colours depend on, as plain numbers.
export type Ground={c:Course,low:boolean,sun:{x:number,y:number,z:number},wet:number,cast:boolean}
export const groundOf=(c:Course,low:boolean,{x,y,z}:Ground['sun']):Ground=>({c,low,sun:{x,y,z},wet:weather.wet,cast:castsLight()})
export const seedOf=(c:Course)=>21337+211*(c.circuit?.site??0)
// The card takes a picture in blocks of four by four, and one that ends within a block goes there whole, 23 MB for Rome instead
// of 6. A few more points to the metre and both sides come out even: 1536 by 2816 there, and not 1530 by 2805.
export function wholeBlocks(density:number,width:number,length:number){
 for(let k=Math.ceil(density*width/4-1e-6);4*k<=1.06*density*width;k++){const high=k*length/width;if(Math.abs(high-Math.round(high))<1e-6)return 4*k/width}
 return density
}
export function sizeOf(c:Course,low:boolean){
 const court=c.mode===1,of=sheetOf(floorOf(c)),width=court?40:of.wide,length=court?80:of.long
 // A larger ring gets no larger picture. The turf itself comes from the ground's own shader.
 const density=wholeBlocks(court?low?16:32:Math.round((low?12:20)*Math.min(1,Math.sqrt(10800/(width*length)))),width,length)
 return {density,width,length,left:court?20:of.x,far:court?40:of.z,w:Math.round(width*density),h:Math.round(length*density)}
}
// The second core has a memory of its own. It is told there how wet the week is and whether the sun casts.
export function paintThere(q:Ground){weather.wet=q.wet;castLight(q.cast);const work=paintGround(q);for(;;){const r=work.next();if(r.done)return r.value}}
type Traffic=Pick<ReturnType<typeof sandTraffic>,'pixels'|'w'|'h'|'wear'>
// `traffic` and `shade` are those of the dressage court, which reads its own from the scene.
export function* paintGround({c,low,sun}:Ground,traffic?:Traffic,shade?:ReturnType<typeof courtShadow>):Generator<undefined,{data:Uint8ClampedArray<ArrayBuffer>,prior?:Pick<Traffic,'pixels'|'w'|'h'>},undefined>{
 const court=c.mode===1,sand=court||!!c.circuit?.sand,seed=seedOf(c),r=rand(seed)
 const grass=sand?undefined:sward(c,low),plot=turfAt(stops[c.circuit?.site??0].place),used=grass?cutUp(c):undefined
 const prior=traffic??(sand?sandTraffic(c):undefined)
 // For these roofs the projected shadow includes the lattice and pole.
 const mast=c.circuit?.site&&!projectedRoof(c.circuit.site)?mastShade(c.circuit.site,c.night):undefined
 const incidence=arenaLight(c.circuit?.site??0,c.night)
 const rake=harrow(c.circuit?.site??0),{tone}=rollPattern(c.circuit?.site??0,!!c.night)
 const {density,width,length,left,far,w,h}=sizeOf(c,low),ring=floorOf(c),arc=bend(ring)
 const data=new Uint8ClampedArray(4*w*h)
 // Everything that a whole column of the ring has in common is worked out before the rows.
 const xs=Float64Array.from({length:w},(_,i)=>(i+.5)/density-left)
 const [wide,middle,fine]=[.23,1.8,6.5].map(s=>noiseRow(seed,xs.map(x=>x*s))),drift=sand?rake.drift(xs):undefined
 // How far inside the rail each point of a row lies. What is more than twelve metres inside, or outside at all, is
 // painted alike however far it is, and a stretch of the row whose middle says so for all of it asks only once.
 const deep=court||!ring.outline?undefined:new Float64Array(w),stretch=32,reach=stretch/2/density+.01
 for(let j=0,n=0;j<h;j++){
  // A pause now and then, see view/parts.ts.
  if(j&&j%200===0)yield
  const z=(j+.5)/density-far
  const patches=wide(z*.23),clumps=middle(z*1.8),grains=fine(z*6.5),drifts=drift?.(z)
  if(deep)for(let a=0;a<w;a+=stretch){
   const b=Math.min(w,a+stretch),at=inside(ring,(xs[a]+xs[b-1])/2,z)
   if(at>12+reach||at<-reach)deep.fill(at,a,b);else for(let i=a;i<b;i++)deep[i]=inside(ring,xs[i],z)
  }
  for(let i=0;i<w;i++){
   const x=xs[i],patch=patches[i],clump=clumps[i],grain=grains[i]
   const dry=clip(.19+patch*.79+.45*clump+.34*grain)
   const boundary=clip((court?Math.max(Math.abs(x)-width/2+3,Math.abs(z)-length/2+3):3-(deep?deep[i]:inside(ring,x,z)))/3)
   const l=1+.053*patch+.062*clump+.096*grain+.08*(r()-.5)-.135*boundary
   const u=court?Math.max(Math.abs(x)-9,0):0,v=court?Math.max(Math.abs(z)-29,0):0
   const edge=court?Math.sqrt(u*u+v*v):deep?Math.max(0,12-deep[i]):arc(x,z)
   const rail=edge>4.2&&edge<11.6?clip((edge-4.2)*.47)*clip((11.6-edge)*.79):0
   // Ruts are only seen along the rail.
   const rut=rail?Math.sin(edge*4.97+.41*patch+clump):0
   if(sand){
    const moisture=clip(rake.soaked+patch*.81+.46*clump+.26*grain)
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
 // The roots that the prints tear out of the turf are wanted by the page itself.
 if(sand&&!court)divots(data,w,h,c,seed,sand,sun)
 return {data,prior:prior&&{pixels:prior.pixels,w:prior.w,h:prior.h}}
}
