// The picture behind the years: one horse from the side, at the rail of the field,
// always from the same place, so that one sees how it grows. The page says how old it
// is, and body, coat and the time of the year follow softly.
import * as T from 'three'
import {V,clip,mix,withDetail} from '../../mesh'
import {subject} from '../../broadcast'
import {thrifty} from '../../lite'
import type {Horse} from '../../../content/wardrobe'
import type {Build as Frame} from '../../horse/build'
import {ease,idle,loose,type Foot,type Temper,type Wish} from '../loose'
import {coldAt,newAt,seasonAt,tailAt,wetAt,type Season} from '../years'
import {weekOf} from '../life'
import {partOf} from '../growth'
import {aged} from './ages'
import {field,meadow} from './meadow-set'
import {seasons} from './seasons'
import type {Models} from './stage'

export type Grown={look:Horse,who:Temper,body?:Readonly<Frame>,genes:string,born:number,all:number,seed:number}
export type Years=Awaited<ReturnType<typeof years>>
const {sin,cos,PI,exp,min,max,abs}=Math
// Where it stands: on the path along the rail, with the wood behind it. One looks a
// little along the rail, so that the sun of the afternoon comes over the right
// shoulder and lies on its side and its face.
const look_=V(-.93,0,.37).normalize(),ahead=V(-look_.z,0,look_.x)
export const spot={x:field.x0+2.35,z:10.4,heading:Math.atan2(-ahead.z,ahead.x),from:7.9,high:1.18,hour:15.9,week:36}
export async function years(r:T.WebGLRenderer,models:Models,quality:{low:boolean,rich:boolean,software:boolean},who:Grown){
 const place=await meadow(r,quality,{at:spot.hour,wet:0},spot.week,who.seed),{world,camera}=place,year=await seasons(place)
 const look={...who.look,mane:'long',bonnet:'none',marks:'none',tail:'natural',clip:'none'} as Horse
 const h=withDetail(quality.low,()=>loose(quality.low&&models.light?models.light:models.full,{look,who:who.who,low:quality.low,...(who.body?{body:who.body}:{})})),age=aged(h,look,who.genes,who.all)
 thrifty(h.root);subject(h.root);world.add(h.root)
 const at=V(spot.x,place.ground(spot.x,spot.z),spot.z),side=look_.clone().negate(),season:Season=seasonAt(who.born);let clouds=0
 let want=0,w=0,clock=who.seed%50,moved=0,first=true,cut=true
 // November is closed, February half, and the rest of the year has weather of its own.
 const cloudy=(n:number)=>clip(.85*exp(-(((n-45)/3.6)**2))+.55*exp(-(((n-8)/3)**2))+.35*exp(-(((n-19)/2)**2)))
 function feet(t:number):[Foot,Foot,Foot,Foot]{
  // A newborn stands on four stilts, as wide as it can, and not on the same spot for long.
  // Later one foot stands before the other, so that four legs are seen from the side.
  const n=newAt(w),k=partOf('leg',w),own=idle(t,who.who).feet.map((f,i)=>{const fore=i%2===1,out=i<2?-1:1,q=sin(t*1.7+i*2.1)*sin(t*.43+i);return {at:V(f.at.x+(1-n)*out*(fore?-.055:.085)+n*((fore?.10:-.12)+.012*q),f.at.y,f.at.z+out*n*(.115+.012*q)),flex:f.flex*(1-n),yaw:f.yaw+out*-.16*n}}) as [Foot,Foot,Foot,Foot]
  const c=cos(spot.heading),s=sin(spot.heading);return own.map(f=>({at:V(at.x+(f.at.x*c+f.at.z*s)*k,at.y+f.at.y*k,at.z+(-f.at.x*s+f.at.z*c)*k),flex:f.flex,yaw:f.yaw+spot.heading})) as [Foot,Foot,Foot,Foot]
 }
 function wish(t:number):Wish{
  const n=newAt(w),young=1-ease(w/110),cold=season.cold,fly=max(0,sin(t*.83+.9*sin(t*.37)))**2*sin(t*6.6)*(1-cold)
  // While the years run it looks ahead. Left alone it looks at whoever stands there.
  const heed=mix(.62,.10,clip(moved*2.2)),turn=ease(clip(sin(t*.23+1)*2.2-.6))
  return {place:at,heading:spot.heading,feet:feet(t),sway:[.012*n*sin(t*1.3),-.010*n+.004*n*sin(t*21),.018*n*sin(t*.9),.03*n*sin(t*1.1),.02*n*sin(t*.8+1),.02*n*sin(t*.6)],
   level:mix(.16,.42,young)+.08*sin(t*.31),look:camera.position.clone().add(V(0,-.2,0)),heed:heed*turn*(.45+.35*young),bend:[mix(0,.05,young),0,0,mix(-.10,-.02,young)],flare:.25*n,blow:.4*n,
   wag:[.42*fly+.05*sin(t*1.1),mix(.0,.10,young),tailAt(w)]}
 }
 function lens(W:number,H:number){
  const a=W/H,upright=clip((1.2-a)/.7),flat=clip((a-1.95)/.3),k=partOf('height',w),near=mix(.80,1,clip((k-.6)/.4))
  // As high as the horse needs, or as wide.
  const tall=mix(mix(3.05,3.35,flat),0,upright)*near,wide=3.05*near/a,high=max(tall,wide*mix(.55,1,upright)),fov=2*Math.atan(high/2/spot.from)*180/PI
  // The feet stand over the line, and there is more room where it looks.
  const foot=mix(mix(.265,.33,flat),.44,upright),up=high*(.5-foot),aside=mix(-.075*high*a,0,upright)
  camera.fov=fov;camera.aspect=a;camera.position.copy(at).addScaledVector(side,spot.from).setY(at.y+spot.high);const by=.10*k+aside;camera.position.addScaledVector(ahead,by);camera.lookAt(at.clone().addScaledVector(ahead,by).setY(at.y+up));camera.updateMatrixWorld()
 }
 function step(dt:number){
  clock+=dt;const before=w;w=first?want:w+(want-w)*(1-exp(-dt*11));if(abs(want-w)<.01)w=want
  const v=abs(w-before)/max(dt,1e-3)/max(20,who.all);moved+=(min(1,v*9)-moved)*(1-exp(-dt*(v>moved?8:1.6)))
  // The year goes by behind it. Too fast for the eye it becomes a mean of all.
  const q=seasonAt(who.born+w),e=first?1:1-exp(-dt*5.5);for(const k of ['cold','green','gold','snow'] as const)season[k]=mix(season[k],q[k],e);clouds=mix(clouds,cloudy(((weekOf(who.born+w)%52)+52)%52),e)
  age.set(w,who.born+w);year.set(season,clouds)
  h.pose(clock%900,wish(clock));place.step(clock,at,0);first=false
 }
 return {
  // Weeks from its birth.
  to(weeks:number,now=false){want=clip(weeks,0,who.all);if(now)first=true},get at(){return w},get season(){return season},probe:{h,place,camera,at,spot,age,year},
  tick(dt:number){for(let left=min(dt,.25);left>1e-5;left-=1/30)step(min(left,1/30))},
  draw(W:number,H:number){
   lens(W,H);place.draw({focus:camera.position.distanceTo(at),exposure:1,aperture:quality.low?0:.020,pair:h.root,...(cut?{cut:true}:{})});cut=false
  },
  cold:()=>coldAt(weekOf(who.born+w)),wet:()=>wetAt(w),
  async ready(){step(1e-3);await place.ready();first=true;step(1e-3)},
  dispose(){age.dispose();year.dispose();world.remove(h.root);h.dispose();place.dispose()}
 }
}
