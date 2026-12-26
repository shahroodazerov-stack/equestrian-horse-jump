// THE TARN. The two waters of the Highlands were one place built twice. The second of them is now what one rides into at
// Blair: a pool as brown as tea in a hollow of the moor, with a dry stone wall round it that comes down to the water at
// both ends. The river stays where it is, and so does every line he rides; the wall stands behind the public, opens where
// a way comes through, and leaves every sight of a fence free. Rushes stand in the shallows, cotton grass behind them.
import * as T from 'three'
import type {Course} from '../../content/courses'
import {riverOf,waterAt} from '../../content/country'
import {rand} from '../mesh'
import {noise,smooth,type Relief} from '../wild-relief'
import {raiseYard,wallPiece,yardOf} from './masonry'
import {growStems,type Spot} from './stems'
import {hides,sightsOf} from './rooms'

const {min,hypot}=Math
// Which water of a land it is: the last one of its fords, how far it reaches along the river, and its brown.
const tarns:Record<string,{ford:number,half:number,peat:readonly [number,number,number]}>={heather:{ford:-1,half:36,peat:[.026,.0135,.0052]}}
export function tarnOf(c:Course){
 const o=tarns[c.land??''],R=riverOf(c),num=o&&c.fords?.at(o.ford),g=num?c.g.find(g=>g.num===num&&g.k&&!g.alt):undefined;if(!o||!R||!g)return
 const s=R.f.local(g.p[0]+g.d[0]*13,g.p[1]+g.d[1]*13)[0],[x,v]=R.f.at(s,R.r.centre(s));return {...o,g,s,x,v,R}
}
const step=1.7,high=1.16
type Stone={x:number,v:number,dx:number,dv:number,y:number,up:number,no:number}
const walls=new WeakMap<Relief,Stone[]>()
export function tarnWall(r:Relief,keep?:{x:number,v:number,r:number}[]):readonly Stone[]{
 const had=walls.get(r);if(had||!keep)return had??[]
 const out:Stone[]=[],o=tarnOf(r.c);walls.set(r,out);if(!o)return out
 const {R,s,half}=o,sights=sightsOf(r.c).filter(e=>e.gx!==e.ex||e.gv!==e.ev),asked=r.c.g.filter(g=>g.k),above=(x:number,v:number)=>r.height(x,v)-(waterAt(r.c,x,v)??-99)
 for(const side of [-1,1]){
  // How far out of the water the wall runs: where the bank stands a good metre over the pool, and nowhere further than a stone's throw.
  const off:number[]=[],n=Math.ceil(2*half/1.0);for(let i=0;i<=n;i++){const a=s-half+i,mid=R.r.centre(a),w=R.r.wide(a);let d=2.5;for(;d<15;d+=.5){const [x,v]=R.f.at(a,mid+side*(w+d));if(above(x,v)>1.05)break}off.push(d)}
  const path:[number,number][]=[];for(let i=0;i<=n;i++){let m=0,k=0;for(let j=-7;j<=7;j++)if(off[i+j]!==undefined){m+=off[i+j];k++}
   // At both ends it swings down to the water and ends in it.
   const a=s-half+i,end=smooth(0,9,min(i,n-i)),d=-1.6+(m/k+1.6)*Math.sqrt(end);path.push(R.f.at(a,R.r.centre(a)+side*(R.r.wide(a)+d)) as [number,number])}
  let left=step/2,x0=path[0][0],v0=path[0][1],no=0
  for(let i=1;i<path.length;i++){let [x1,v1]=path[i],l=hypot(x1-x0,v1-v0);while(l>=left){const u=left/l,x=x0+(x1-x0)*u,v=v0+(v1-v0)*u,dx=(x1-x0)/l,dv=(v1-v0)/l
    // Nobody is walled in: it stands clear of the ways, and at a fence behind the public as well.
    if(r.near(x,v)>(asked.some(g=>hypot(g.p[0]-x,g.p[1]-v)<24)?13.5:7.5)&&above(x,v)>-.35&&!sights.some(e=>hides(e,x,v,.5))&&!keep.some(e=>hypot(e.x-x,e.v-v)<min(e.r,6)+.7))out.push({x,v,dx,dv,y:r.height(x,v),up:(r.height(x+dx*.85,v+dv*.85)-r.height(x-dx*.85,v-dv*.85))/step,no:no++})
    left=step;x0=x;v0=v;l=hypot(x1-x0,v1-v0)}left-=l;x0=x1;v0=v1}
 }
 for(const p of out)keep.push({x:p.x,v:p.v,r:1.1});return out
}
export function raiseTarn(root:T.Object3D,r:Relief,clock:T.IUniform<number>,low:boolean){
 const o=tarnOf(r.c),wall=tarnWall(r);if(!o)return
 const yard=yardOf(r,low),k=yard.k,q=rand(1919),up=new T.Vector3(0,1,0),linked=(a:Stone|undefined,b:Stone|undefined)=>!!a&&!!b&&hypot(a.x-b.x,a.v-b.v)<step*1.35
 const whole=(i:number)=>yard.shape('tarn'+i,()=>wallPiece(k,{wide:step,seed:1301+i*53,cope:true,top:x=>high+(.5-Math.abs(x)/step)*(.10*(noise(x*1.1+i*7,3)-.5))-(i===4?.34*smooth(.8,.1,Math.abs(x)):0)})),
  end=(e:1|-1)=>yard.shape('tarn end'+e,()=>wallPiece(k,{wide:step,seed:1377+e,cope:true,ends:[e<0,e>0],top:x=>high*(1-smooth(.45,1,(e*x+step/2)/step)*.45)}))
 wall.forEach((p,i)=>{const a=linked(wall[i-1],p),b=linked(p,wall[i+1]),x=new T.Vector3(p.dx,p.up,-p.dv).normalize(),z=x.clone().cross(up).normalize(),y=z.clone().cross(x)
  yard.pieces.put(a&&b?whole(Math.floor(q()*5)):end(b?-1:1),new T.Matrix4().makeBasis(x,y,z).setPosition(p.x,p.y-.05,-p.v),new T.Color().setScalar(.80+.34*q()))
  for(let j=0,n=q()<.25?2:0;j<n;j++){const e=(q()<.5?-1:1)*(.6+.8*q()),X=p.x+p.dv*e+p.dx*q(),V=p.v-p.dx*e+p.dv*q();yard.loose(X,r.height(X,V)+.02,-V,.8+.5*q(),q)}})
 raiseYard(root,r)
 // Rushes in the shallows and on the wet rim, cotton where the moss is soft.
 const reeds:Spot[]=[],wool:Spot[]=[],sedge:Spot[]=[],{R,s,half}=o,sights=sightsOf(r.c)
 for(let i=0,n=low?150:620;i<n;i++){
  const a=s-half+2*half*q(),side=q()<.5?-1:1,w=R.r.wide(a),d=-2.4+9*q()**1.5,[x,v]=R.f.at(a,R.r.centre(a)+side*(w+d)),h=r.height(x,v)-(waterAt(r.c,x,v)??-99),bed=noise(x*.13+5,v*.13+side*3)
  if(r.near(x,v)<8.5||sights.some(e=>hides(e,x,v,.4)))continue
  const spot={x,y:r.height(x,v)-.03,z:-v,s:.72+.42*q(),turn:q()*6.28}
  if(h>-.34&&h<.16&&bed>.44)reeds.push(spot);else if(h>.10&&h<.55&&bed>.40)sedge.push({...spot,s:.8+.4*q()});else if(h>.25&&h<1.4&&bed<.46)wool.push({...spot,s:.85+.5*q()})}
 growStems(root,'reed',reeds,clock,low,'Rushes of the tarn');growStems(root,'sedge',sedge,clock,low,'Sedge of the tarn');growStems(root,'cotton',wool,clock,low,'Cotton at the tarn',1.2)
}
