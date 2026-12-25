// What flies when a horse touches a fence of open country. Through the top of a hedge he takes leaves and twigs with
// him, timber gives dust, and a hard knock a splinter. All of it is worked out from what the ride has written down:
// which leg, how deep, at which moment. So a replay, a rival's round and a picture show the very same leaves.
import * as T from 'three'
import type {Course,Gate} from '../../content/courses'
import {groundAt} from '../../content/courses'
import {Happens,type Detail} from '../../content/ride-events'
import {clip,rand} from '../mesh'
import {runOf} from './run-of'
import {onVenue} from '../venue/parts'
import {bendBrush} from './bent'
import type {Through} from '../physics/brush'

export type Blow={tick:number,type:number,index:number,value:number,limb:number,plane:number}&Detail
type C=readonly [number,number,number]
// One thing in the air. Everything it does is a function of the seconds since the touch.
export type Bit={kind:'leaf'|'twig'|'chip'|'puff',at:[number,number,number],go:[number,number,number],late:number,drag:number,fall:number,long:number,wide:number,spin:number,turn:number,floor:number,ink:C,stay:number}
// Leaves of the season: young green, old green, dry.
const leaves:Record<string,readonly C[]>={plain:[[.070,.125,.030],[.045,.085,.022],[.20,.17,.06]],autumn:[[.34,.155,.035],[.42,.27,.055],[.17,.075,.030]],heather:[[.075,.105,.035],[.22,.12,.22],[.13,.10,.045]],blossom:[[.085,.150,.035],[.055,.105,.028],[.12,.18,.05]],jungle:[[.055,.135,.022],[.095,.180,.035],[.14,.15,.04]],shore:[[.115,.130,.060],[.20,.19,.10],[.07,.09,.04]],lavender:[[.085,.105,.045],[.13,.14,.065],[.22,.18,.08]]}
// The brush itself is cut from evergreens, whatever the season does to the wood around it.
const evergreen:readonly C[]=[[.040,.082,.022],[.085,.150,.036],[.15,.080,.042]]
const dust:Record<string,C>={plain:[.34,.26,.17],shore:[.52,.45,.33],jungle:[.34,.17,.09],lavender:[.46,.37,.25],heather:[.22,.18,.13]}
export const lasts=430
// What counts: any leg in the green of a brush, and on timber one that is more than a stroke of the hoof.
export function counts(e:Blow,g:Gate|undefined){return !!g&&g.k>=3&&g.k<6&&(e.type===Happens.Rattle&&(g.k===5||e.value>.028)||e.type===Happens.Cleared&&g.k===5||e.type===Happens.Solid)}
export function bits(c:Course,g:Gate,e:Blow,across:number,pace:number,low:boolean):Bit[]{
 const r=rand(e.tick*131+e.index*17+(e.limb+2)*7),out:Bit[]=[],land=c.land??'plain',w=g.w/2-.1,side=e.limb<0?0:e.limb<2?-.17:.17,[dx,dv]=g.d
 const brush=g.k===5,deep=clip(e.value/.30),through=e.type===Happens.Cleared,hard=e.type===Happens.Solid?1:clip((e.value-.02)/.16),share=low?.45:1
 // From the fence to the world: to the right, up, and on in the direction of the ride.
 const put=(x:number,y:number,z:number):[number,number,number]=>{const u=g.p[0]+x*dv+z*dx,v=g.p[1]-x*dx+z*dv;return [u,groundAt(c,...g.p)+y,-v]},way=(x:number,y:number,z:number):[number,number,number]=>[x*dv+z*dx,y,x*dx-z*dv]
 const add=(kind:Bit['kind'],x:number,y:number,z:number,go:[number,number,number],o:Partial<Bit>)=>{const at=put(Math.max(-w-.2,Math.min(w+.2,x)),y,z);out.push({kind,at,go:way(...go),late:r()*.05,drag:2.4,fall:1,long:.03,wide:.5,spin:(r()-.5)*16,turn:r()*6.28,floor:groundAt(c,at[0]+way(...go)[0]*.4,-at[2]-way(...go)[2]*.4)+.012,ink:[.1,.1,.1],stay:3.2,...o})}
 const shade=(k:C,q=.7+.7*r()):C=>[k[0]*q,k[1]*q,k[2]*q]
 if(brush){
  const own=leaves[land]??leaves.plain,n=Math.round((through?22:14+54*deep)*share),z0=e.plane===1?g.l*.8:e.plane===0?g.l*.25:g.l*.5
  // A leaf of box, the tip of a spruce, and now and then one that the wind had left there.
  for(let i=0;i<n;i++){const s=(r()-.5)*(through?.95:.42),up=r()*r();add('leaf',across+side+s,g.h-.10+.26*r(),z0+(r()-.5)*.34,[s*1.6+(r()-.5)*1.1,.5+(1.5+1.7*deep)*up+.4*r(),pace*(.10+.34*r())],{drag:2.1+1.5*r(),fall:.75+.7*r(),...(r()<.10?{long:.020+.016*r(),wide:.52+.2*r(),ink:shade(own[r()<.5?0:1])}:r()<.45?{long:.020+.022*r(),wide:.17,ink:shade(evergreen[r()<.6?0:1])}:{long:.009+.009*r(),wide:.5+.2*r(),ink:shade(evergreen[r()<.45?0:r()<.7?1:2])}),late:r()*(through?.11:.05)})}
  for(let i=0,m=Math.round((through?2:3+11*deep)*share);i<m;i++){const s=(r()-.5)*.4;add('twig',across+side+s,g.h-.06+.2*r(),z0+(r()-.5)*.3,[s*2+(r()-.5),.8+2.0*r()*(.5+deep),pace*(.18+.30*r())],{drag:.8+.4*r(),fall:4.2,long:.07+.13*r()*r(),wide:.055,spin:(r()-.5)*22,ink:shade([.12,.075,.042])})}
 }else{
  const z0=e.plane===1?g.l:.0,own=dust[land]??dust.plain
  for(let i=0,m=low?2:Math.round(3+4*hard);i<m;i++){const s=(r()-.5)*.3;add('puff',across+side+s,g.h-.02-.10*r(),z0,[s*1.4+(r()-.5)*.5,.25+.5*r(),pace*.07*(.4+r())],{drag:2.8,fall:.04,long:.09+.10*r()+.10*hard,wide:1,spin:(r()-.5)*1.4,ink:shade(own,.85+.3*r()),stay:.55+.55*r()})}
  if(hard>.10)for(let i=0,m=Math.round((3+15*hard)*share);i<m;i++){const s=(r()-.5)*.28,big=i<2&&hard>.45,pale=r()<.55;add('chip',across+side+s,g.h-.01-.05*r(),z0,[s*4+(r()-.5)*1.6,1.0+2.6*r()*(.4+hard),pace*(.12+.36*r())],{drag:.35,fall:8.2,long:big?.13+.09*r():.022+.05*r()*r(),wide:big?.13:.18+.35*r(),spin:(r()-.5)*34,ink:shade(pale?[.50,.36,.19]:[.13,.085,.055])})}
 }
 return out
}
// Where it is after t seconds. Undefined before it is loose and when it has gone.
export function whereIs(b:Bit,t:number){
 t-=b.late;if(t<0||t>b.stay)return undefined
 const k=b.drag,e=(1-Math.exp(-k*t))/k,v=b.fall>3?undefined:b.fall
 // A leaf soon sinks at an even pace, wood falls as wood does.
 const h=v===undefined?b.go[1]*e-b.fall*(t-e)/k:(b.go[1]+v)*e-v*t,y=b.at[1]+h,lies=b.kind!=='puff'&&y<=b.floor
 return {x:b.at[0]+b.go[0]*e,y:lies?b.floor:y,z:b.at[2]+b.go[2]*e,lies,left:clip((b.stay-t)*2.2),t}
}
// What the physics has seen go through the green, as a touch: this leg, at this place, so far below the loose tips.
export const touch=(t:Through):Blow=>({tick:t.at,type:t.limb===4?Happens.Cleared:Happens.Rattle,index:t.fence,value:Math.max(0,t.low+.2)*.8,limb:-1,plane:2})
const most=260,clouds=36
onVenue('brushed',({scene,course,low})=>{
 if(course.mode!==2||!course.land)return
 // A leaf with a fold along its rib. The same shape, stretched, is a twig or a splinter.
 const shape=new T.BufferGeometry();shape.setAttribute('position',new T.Float32BufferAttribute([0,0,-1, -.8,.16,-.25, 0,0,-.2, .8,.16,-.25, -.62,.14,.42, 0,-.04,.4, .62,.14,.42, 0,0,1],3));shape.setIndex([0,1,2,0,2,3,1,4,5,1,5,2,2,5,6,2,6,3,4,7,5,5,7,6]);shape.computeVertexNormals()
 const loose=new T.InstancedMesh(shape,new T.MeshStandardMaterial({name:'Leaves and splinters',roughness:.8,side:T.DoubleSide}),low?120:most);loose.name='Brushed off';loose.frustumCulled=false;loose.castShadow=!low;loose.visible=false;loose.count=0
 const soft=new T.MeshLambertMaterial({name:'Dust of a knock',transparent:true,depthWrite:false,opacity:.42});Object.assign(soft,{defines:{USE_UV:''}})
 soft.onBeforeCompile=s=>{s.vertexShader='attribute float thin;varying float thin_;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nthin_=thin;');s.fragmentShader='varying float thin_;\n'+s.fragmentShader.replace('#include <opaque_fragment>','float r_=length(vUv-.5)*2.;diffuseColor.a*=thin_*smoothstep(1.,.15,r_)*(.75+.25*sin(vUv.x*19.+vUv.y*13.));\n#include <opaque_fragment>')}
 const thin=new T.InstancedBufferAttribute(new Float32Array(clouds),1),card=new T.PlaneGeometry(2,2);card.setAttribute('thin',thin)
 const puffs=new T.InstancedMesh(card,soft,clouds);puffs.name='Dust of a knock';puffs.frustumCulled=false;puffs.visible=false;puffs.count=0;puffs.renderOrder=3;scene.add(loose,puffs)
 const held=new Map<string,Bit[]>(),m=new T.Matrix4(),q=new T.Quaternion(),turn=new T.Euler(),size=new T.Vector3(),at=new T.Vector3(),ink=new T.Color()
 return {update(s,_cam,rails){
  const run=runOf(rails),events=(run as {rec?:{events?:readonly Blow[]}}|undefined)?.rec?.events,through=run?.brush?.through,now=s[0];let n=0,p=0
  bendBrush(course,through,now)
  const wanted:string[]=[]
  if(events)for(let i=events.length-1;i>=0;i--){const e=events[i];if(e.tick>now)continue;if(now-e.tick>lasts)break
   const g=course.g[e.index];if(!counts(e,g)||through&&g.k===5)continue
   const id=[e.tick,e.type,e.index,e.limb,e.plane].join();wanted.push(id);let all=held.get(id)
   if(!all){
    // He crosses the fence in a straight line, so the place is known from wherever he is now.
    const x=s[1]-g.p[0],v=s[2]-g.p[1],along=x*g.d[0]+v*g.d[1],over=Math.sin(s[3])*g.d[0]+Math.cos(s[3])*g.d[1],out=Math.sin(s[3])*g.d[1]-Math.cos(s[3])*g.d[0],across=x*g.d[1]-v*g.d[0]-(over>.5&&Math.abs(along)<9?along*out/over:0)
    let j=i;while(j>0&&!(events[j].type===Happens.TakeOff&&events[j].index===e.index)&&i-j<30)j--
    held.set(id,all=bits(course,g,e,Math.max(-g.w/2,Math.min(g.w/2,across)),events[j]?.jump?.forward??Math.max(5,s[4]),low))
   }
   show(all,(now-e.tick)/120)
  }
  if(through)for(let i=through.length-1;i>=0;i--){
   const t=through[i];if(t.at>now)continue;if(now-t.at>lasts)break
   const id='through'+[t.at,t.fence,t.limb].join();wanted.push(id);let all=held.get(id)
   if(!all){const g=course.g[t.fence];held.set(id,all=bits(course,g,touch(t),(t.x-g.p[0])*g.d[1]-(t.v-g.p[1])*g.d[0],Math.hypot(t.vx,t.vv),low))}
   show(all,(now-t.at)/120)
  }
  function show(all:readonly Bit[],age:number){
   for(const b of all){const o=whereIs(b,age);if(!o)continue
    if(b.kind==='puff'){if(p>=clouds)continue;const grow=b.long*(.6+2.1*Math.sqrt(o.t));m.makeRotationY(-s[3]).multiply(new T.Matrix4().makeRotationZ(b.turn+b.spin*o.t)).scale(size.set(grow,grow,1)).setPosition(o.x,o.y,o.z);puffs.setMatrixAt(p,m);thin.setX(p,Math.min(1,o.left*.9)*Math.min(1,o.t*18+.3));puffs.setColorAt(p++,ink.setRGB(...b.ink));continue}
    if(n>=loose.instanceMatrix.count)continue
    const a=o.lies?b.turn:b.turn+b.spin*o.t,k=b.long*o.left;turn.set(o.lies?.12:a*.9+Math.sin(o.t*7+b.turn)*.6,o.lies?b.turn*3:a*.6,o.lies?.1:a*.7);m.compose(at.set(o.x,o.y,o.z),q.setFromEuler(turn),size.set(k*b.wide,k*(b.kind==='leaf'?.7:b.wide),k));loose.setMatrixAt(n,m);loose.setColorAt(n++,ink.setRGB(...b.ink))
   }
  }
  for(const id of held.keys())if(!wanted.includes(id))held.delete(id)
  loose.count=n;loose.visible=n>0;if(n){loose.instanceMatrix.needsUpdate=true;loose.instanceColor!.needsUpdate=true}
  puffs.count=p;puffs.visible=p>0;if(p){thin.needsUpdate=true;puffs.instanceMatrix.needsUpdate=true;puffs.instanceColor!.needsUpdate=true}
 },clear(){held.clear();loose.visible=puffs.visible=false},dispose(){held.clear();scene.remove(loose,puffs)}}
})
