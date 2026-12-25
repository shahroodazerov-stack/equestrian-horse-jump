// The fixed viewpoints of the yard. They never move, so that two pictures
// taken on different days can be laid side by side.
import {buckled} from '../../web/yard/barn/halter'
import * as T from 'three'
import type {Stage,Lens} from '../../web/yard/barn/stage'
import type {Loose} from '../../web/yard/loose'
import type {Horse} from '../../content/wardrobe'
import {box,doorLens,greeting,type Box} from '../../web/yard/barn/door'
import {loadThings} from '../../web/yard/barn/things'
import {loadOwnHands} from '../../web/people/hand-own'
import type {Manner} from '../../web/yard/hands'
import {haystacks} from '../../web/yard/barn/haystack'
import {groom,type Groom} from '../../web/yard/barn/groom'
import {wear} from '../../web/yard/barn/arm'
import {daylight} from '../../web/yard/barn/hour'
import {workday,worklight} from '../../web/yard/barn/workday'
import {metered} from '../../web/yard/barn/key'
const clamp=(x:number)=>Math.max(0,Math.min(1,x))
import {gate,type Gate} from '../../web/yard/barn/gate'
import {lead} from '../../web/yard/barn/lead'
import {feed} from '../../web/yard/barn/feed'
import {night} from '../../web/yard/barn/night'
import {horseOf} from '../../content/wardrobe'
type Fields=Record<string,string>
type Show=(t:number,cut:boolean)=>Lens
export async function fixed(set:Stage){
 const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),h=set.heading,wide=()=>innerWidth/innerHeight*9
 // From the frame of the horse into the barn.
 const world=(p:T.Vector3)=>p.applyAxisAngle(V(0,1,0),h)
 let horse:Loose|undefined,stall:Box|undefined,work:{dispose:()=>void}|undefined
 await Promise.all([loadThings(),loadOwnHands()])
 const manner=(f:Fields):Manner=>({itch:'withers',tickle:'belly',door:(f.door??'comes') as Manner['door'],lively:Number(f.lively??.5),greed:Number(f.greed??.6),pull:.5,ease:.5,startles:f.startles?f.startles.split('+'):[],...(f.pull?{pull:Number(f.pull)}:{}),...(f.ease?{ease:Number(f.ease)}:{}),...(f.itch?{itch:f.itch as Manner['itch']}:{}),...(f.tickle?{tickle:f.tickle as Manner['tickle']}:{})})
 let hay:ReturnType<typeof haystacks>|undefined
 const bring=(look:Horse,f:Fields)=>{
  if(horse){set.world.remove(horse.root);set.horses.length=0}
  stall?.dispose();stall=undefined;work?.dispose();work=undefined
  // A foal of so many weeks, by its measures: trunk, depth, width, neck, head, ear, leg, bone.
  const b=f.build?.split('/').map(Number)
  horse=set.add(look,{seed:Number(f.seed??3),lively:Number(f.lively??.5)},b?{trunk:[b[0],b[1],b[2]],neck:b[3],head:b[4],ear:b[5],leg:b[6],bone:b[7]}:undefined)
  if(f.bare!=='1')buckled(horse,f.leather)
  return horse
 }
 const clamp11=(x:number)=>Math.max(-.99,Math.min(.99,x))
 const orbit=(at:T.Vector3,turn:number,rise:number,far:number)=>{const a=turn*Math.PI/180,b=rise*Math.PI/180;return at.clone().add(V(far*Math.cos(b)*Math.cos(a),far*Math.sin(b),far*Math.cos(b)*Math.sin(a)))}
 // The brush of a groom who knows the job: down the neck and over the
 // shoulder, with the hair, lifted on the way back.
 const strokes=(where:string,t:number)=>{
  const lanes:Record<string,number[][]>={neck:[[1.00,1.93,.72,1.62],[.98,1.80,.74,1.46],[.86,1.80,.60,1.50],[.84,1.62,.60,1.28],[.66,1.62,.44,1.34],[.62,1.40,.50,1.05]],withers:[[.62,1.66,.30,1.55],[.52,1.63,.22,1.52]],tour:[[1.00,1.93,.72,1.62],[.62,1.40,.50,1.05],[.52,1.63,.22,1.52],[.25,1.48,-.35,1.44],[.10,1.06,-.35,1.02],[.84,1.62,.60,1.28]],belly:[[.30,1.10,-.10,1.02],[.10,1.06,-.35,1.02]],back:[[.25,1.48,-.35,1.44],[.15,1.36,-.40,1.34]]}
  // Pick out a foot: short scrapes from heel to toe.
  if(where.startsWith('foot')){const k=Number(where[4]),u=(t/.55)%1,fore=k%2===1;return {p:V((fore?.70:-.70)+(t<2.2?0:.04-.09*u),t<2.2?.22:0,(k<2?-1:1)*.15),down:true}}
  if(where.startsWith('leg')){const k=Number(where[3]),u=clamp((t-1.6)/2.4);return {p:V((k%2?.66:-.78),.80-.72*u,(k<2?-1:1)*.19),down:true}}
  const own=lanes[where]??lanes.neck,beat=.80,n=Math.floor(t/beat),u=t/beat-n,[x0,y0,x1,y1]=own[Math.floor(n/2)%own.length],on=u<.68,k=on?u/.68:1-(u-.68)/.32,e=k*k*(3-2*k)
  return {p:V(x0+(x1-x0)*e,y0+(y1-y0)*e,-.22),down:on}
 }
 // What he answers to. act=itch scratches the place he likes from from_ to stop, waits with the
 // hand on him and goes on at again. act=tickle rubs hard where it tickles until stop. act=long
 // are quiet strokes down the neck. act=face strokes his cheek, act=touch only lays the hand on.
 // act=lanes are n= strokes as a player makes them, one beside the other from from_ on, .8 s each; then the
 // brush waits where it is, or is gone with off=1. set=1 draws them all over again with the body brush.
 const beside=[[.98,1.82,.60,1.46],[.88,1.90,.48,1.60],[1.00,1.66,.66,1.28],[.70,1.40,.42,1.05],[.56,1.62,.14,1.44],[.40,1.40,.20,1.02],[.20,1.50,-.30,1.42],[.18,1.32,-.32,1.24],[.16,1.15,-.34,1.08]]
 const acts=(g:Groom,f:Fields,t:number)=>{
  const {itchAt:i,tickleAt:k}=g.state,a=Number(f.from_??1),b=Number(f.stop??99),c=Number(f.again??99),works=t>a&&(t<b||t>c),z=-.22
  if(f.act==='lanes'){const n=Number(f.n??1),k=Math.max(0,Math.min(n-1,Math.floor((t-a)/.8))),u=clamp(((t-a)/.8-k)/.70),[x0,y0,x1,y1]=f.lane?f.lane.split(',').map(Number):beside[k%beside.length];return {p:V(x0+(x1-x0)*u,y0+(y1-y0)*u,z),down:t>a&&u>0&&u<1&&(t-a)/.8<n,on:!(f.off==='1'&&t>a+.8*n)}}
  if(f.act==='itch'){const s=works?Math.sin((t-a)*2*Math.PI*1.9):0;return {p:V(i[0]-.055*s,i[1]-.014*s,z),down:t>a}}
  if(f.act==='tickle'){const s=works?Math.sin((t-a)*2*Math.PI*1.7):0;return {p:V(k[0]-.10*s,k[1]-.02*s,z),down:works}}
  if(f.act==='touch'){const at=(f.at??'.70,1.55').split(',').map(Number);return {p:V(at[0],at[1],z),down:works}}
  const lane=f.act==='face'?[1.20,1.82,1.25,1.64]:[.90,1.74,.36,1.42],every=f.act==='face'?1.5:1.75,u=((t-a)/every)%1,on=u<.72,q=on?u/.72:1-(u-.72)/.28,e=q*q*(3-2*q);return {p:V(lane[0]+(lane[2]-lane[0])*e,lane[1]+(lane[3]-lane[1])*e,z),down:works&&on}
 }
 return {
  async groom(look:Horse,f:Fields):Promise<Show>{
   if(!hay)set.world.add((hay=haystacks()).root);hay.show(f.hay!=='0')
   wear((f.wear??'wool') as never)
   const l=bring(look,f),g:Groom=groom(set,l,set.light!,manner(f),{open:metered(look.coat??'bright').lens,soil:Number(f.soil??.8),...(f.bearing?{heading:-Number(f.bearing)*Math.PI/180}:{})}),hand={x:0,y:0,down:false,on:true};work=g;g.take((f.tool??'dandy') as never)
   // The light of the game: hour= and wet= as in the yard, light=game without what grooming makes of it.
   {const d=daylight({at:Number(f.hour??10.5),wet:Number(f.wet??0)},Number(f.week??20));set.shine(f.light==='game'?d:workday(d));if(f.light!=='game')worklight(set,d)}
   let clock=0
   // done=dandy or done=body: the whole of this side has been gone over with it before you look.
   for(const tool of (f.done??'').split('+').filter(Boolean))for(let y=.70;y<2.05;y+=.055)for(let x=1.15;x>-1;x-=.02)for(const z of [-.2,.2])g.coat.stroke(V(x,y,z),tool as never,2,1,{x:-1,y:-.2})
   return t=>{
    while(clock<t-1e-4){const q=f.act&&clock>0?acts(g,f,clock):strokes(f.where??'neck',clock),b=f.back==='1';if(clock===0){if(f.side==='right')g.cross();g.step(1/60,hand,wide(),9)}if(f.side==='right')q.p.z=-q.p.z;const rests=f.act&&(clock>Number(f.stop??99)&&clock<Number(f.again??99)),[x,y]=rests?[hand.x,hand.y]:g.screen(b?strokes(f.where??'neck',1e3-clock).p:q.p).map((v,i)=>v-(i?g.state.slip.y:g.state.slip.x));if(f.pad){const far=Math.hypot(x-hand.x,y-hand.y),go=Math.min(1,.0217/Math.max(far,1e-6));hand.x=clamp11(hand.x+(x-hand.x)*go);hand.y=clamp11(hand.y+(y-hand.y)*go)}else{hand.x=clamp11(x);hand.y=clamp11(y)}hand.down=q.down&&Math.abs(x)<1&&Math.abs(y)<1;hand.on=(q as {on?:boolean}).on??true;g.step(1/60,hand,wide(),9);clock+=1/60;if(f.log==='2'&&Math.round(clock*60)%12===1)console.log(JSON.stringify([+clock.toFixed(2),[x,y].map(v=>+v.toFixed(2)),g.state.holding,g.state.region,g.state.lifted,g.last?.rest.toArray().map(v=>+v.toFixed(2)),g.last?.leg]))}
    // find=x,y says which place of the standing body is at a point of the picture.
    if(f.find){const [x,y]=f.find.split(',').map(Number);let best=9,o:number[]=[];for(let i=-95;i<140;i+=2)for(let j=20;j<210;j+=2)for(const z of [-.08,-.14,-.2,-.26]){const q=g.screen(V(i/100,j/100,z)),d=Math.hypot(q[0]-x,q[1]-y);if(d<best){best=d;o=[i/100,j/100,z]}}console.log('find',f.find,o.join(),best.toFixed(3))}
    if(f.log)console.log(JSON.stringify([{...hand},g.hand.other.on,g.hand.other.held.toArray(),g.state,g.deed(),g.hand.root.visible,g.hand.root.matrix.elements.slice(12,15)]))
    // rows=left|right says of the sleeve where each row of it is in the picture, how far from the lens, and how rough it is in millimetres.
    if(f.rows){const m=g.hand[f.rows as 'left'].group.getObjectByName('Sleeve') as T.Mesh,p=m.geometry.attributes.position,uv=m.geometry.attributes.uv,ring=64+1;for(let i=0;i+1<p.count/ring;i+=6){const mid=V(),q=V();for(let j=0;j<64;j++)mid.add(q.fromBufferAttribute(p,i*ring+j));mid.divideScalar(64);const r=Array.from({length:64},(_,j)=>q.fromBufferAttribute(p,i*ring+j).distanceTo(mid)),x=mid.clone().project(set.camera);console.log(i,'v',uv.getY(i*ring).toFixed(3),'px',Math.round((x.x+1)*480),Math.round((1-x.y)*270),'far',mid.distanceTo(set.camera.position).toFixed(2),'r',(1e3*Math.min(...r)).toFixed(0),(1e3*Math.max(...r)).toFixed(0))}}
    l.root.visible=f.alone!=='1'
    // hide=a|b leaves out parts of him by name, parts=1 prints what there is. crest=1 goes near the crest of his neck.
    if(f.parts)l.root.traverse(q=>{if((q as {isMesh?:boolean}).isMesh)console.log('part',q.name,q.visible)})
    if(f.hide)l.root.traverse(q=>{if(f.hide.split('|').includes(q.name))q.visible=false})
    if(f.crest){const [a,b]=g.screen(V(.70,1.86,-.02)),at=V(a,b,.5).unproject(set.camera).sub(g.lens.from).normalize();return {from:g.lens.from.clone(),to:g.lens.from.clone().addScaledVector(at,1.1),fov:Number(f.crest),open:.002,bright:1.3}}
    if(f.close){const at=V(0,.03,0).applyMatrix4(g.hand.root.matrix),e=g.hand.root.matrix.elements,out=V(e[4],e[5],e[6]),up=V(-e[8],-e[9],-e[10]),by=V(e[0],e[1],e[2]),a=Number(f.close)*Math.PI/180;return {from:at.clone().addScaledVector(out,.38).addScaledVector(up,.30*Math.cos(a)).addScaledVector(by,.30*Math.sin(a)),to:at,fov:34,open:.002}}
    // zoom=left goes near the left hand, turn= so many degrees round it.
    if(f.zoom==='left'){const o=g.hand.other,at=o.held.clone(),out=g.lens.from.clone().sub(at).normalize().applyAxisAngle(V(0,1,0),Number(f.turn??0)*Math.PI/180);return {from:at.clone().addScaledVector(out,Number(f.far??.55)),to:at,fov:34,open:.002,bright:1.3}}
    // zoom=eye goes near his eye, on the line on which one sees it.
    if(f.zoom==='eye'){const at=V(1.225,1.835,-.10).applyMatrix4(g.face()),out=g.lens.from.clone().sub(at).normalize();return {from:at.clone().addScaledVector(out,Number(f.far??.55)),to:at,fov:30,open:.002,bright:1.3}}
    // zoom=lips goes near his mouth, on the line on which one sees it.
    if(f.zoom){const at=g.lips(),out=g.lens.from.clone().sub(at).normalize();return {from:at.clone().addScaledVector(out,Number(f.far??.75)),to:at,fov:30,open:.002,bright:1.3}}
    return {...g.lens,from:g.lens.from.clone(),to:g.lens.to.clone()}
   }
  },
  async door(look:Horse,f:Fields):Promise<Show>{
   const l=bring(look,f),b=stall=box(set),m=manner(f),lens=doorLens(b);b.shade(l);b.open(Number(f.open??0))
   return t=>{set.ground(l,l.pose(t,greeting(b,m,lens.from,Number(f.since??t))));return {...lens,from:lens.from.clone(),to:lens.to.clone()}}
  },
  // The first night of a foal: t is the moment of the score in barn/newborn.ts.
  async night(look:Horse,f:Fields):Promise<Show>{
   for(const h of set.horses.splice(0))set.world.remove(h.root)
   stall?.dispose();stall=undefined;work?.dispose()
   const n=night(set,set.light!,{mare:{look:{...horseOf(undefined,Number(f.dam??0)),mane:'long',bonnet:'none'},who:{seed:3,lively:.4}},foal:{look:{...look,mane:'hogged',clip:'none',marks:'none',tail:'natural'},who:{seed:7,lively:.7}},trust:Number(f.trust??.6),still:true,few:f.few==='1'}),hand={x:0,y:0,down:false,on:true};work=n;let began=false;if(f.nofur)n.foal.root.traverse(q=>{if(q.name==='Short hair')q.visible=false});if(f.list)n.foal.root.traverse(q=>{if((q as {isMesh?:boolean}).isMesh)console.log(q.name,(q as never as {geometry:{userData:unknown}}).geometry.userData)});if(f.shade==='0')n.spot.castShadow=false;if(f.lamp==='0')n.spot.intensity=0;if(f.nomark==='1')set.shine({tone:[.012,.013,.020],pane:[.004,.006,.014],around:[.07,.08,.118],sun:[0,0,0],from:[0,1],lamp:0})
   return t=>{
    const lead=Number(f.lead??1.6);if(!began||n.state.t>t){began=true;n.to(Math.max(0,t-lead));if(f.came)n.state.came=Number(f.came);if(f.dry)n.state.rubbed=9*Number(f.dry)}
    hand.down=f.hold==='1';if(f.allowed==='1')n.state.allowed=true;if(f.at){const [x,y]=f.at.split(',').map(Number);hand.x=x+.05*Math.sin(n.state.clock*7);hand.y=y}
    for(let i=0;n.state.t<t-1e-3&&i<(f.for?Number(f.for)*30:900);i++)n.step(1/30,hand,wide(),9)
    if(f.log)console.log(JSON.stringify(n.state),JSON.stringify(n.foalPose?.bend),JSON.stringify(n.damPose?.bend),n.box.root.worldToLocal(n.dam.lips.clone().applyMatrix4(n.damPose!.face).applyMatrix4(n.damPose!.root)).toArray().map(v=>v.toFixed(2)).join(' '));if(f.aim){const q=f.aim.split(',').map(Number);const to=n.box.at(q[0],q[1],q[2]);return {...n.lens,from:f.eye?n.box.at(...f.eye.split(',').map(Number) as [number,number,number]):n.lens.from.clone(),to,focus:undefined}}return {...n.lens,from:n.lens.from.clone(),to:n.lens.to.clone()}
   }
  },
  async feed(look:Horse,f:Fields):Promise<Show>{
   const l=bring(look,f),g=feed(set,l,manner(f),{...(f.bearing?{heading:-Number(f.bearing)*Math.PI/180}:{})}),hand={x:0,y:0,down:false,on:true};work=g;let clock=0
   // Two armfuls of hay, two scoops of oats, one of balancer.
   const plan=(f.plan??'hay+hay+oats+oats+balancer').split('+') as ('hay'|'oats'|'balancer')[],each=2.1
   return t=>{
    while(clock<t-1e-4){
     const n=Math.floor((clock-.5)/each),u=((clock-.5)/each-n)*each,k=clock>.5?plan[n]:undefined
     if(k){const a=g.spots[k],b=g.spots.manger,v=clamp((u-.55)/.75),p=a.clone().lerp(b,v*v*(3-2*v)),[x,y]=g.screen(p);hand.x=x;hand.y=y;hand.down=u>.3&&u<1.45}else if(!(f.treat&&clock>Number(f.at??20))){hand.down=false;hand.x+=(.9-hand.x)*.05;hand.y+=(-.9-hand.y)*.05}
     if(f.treat&&clock>Number(f.at??20)){if(!g.state.treat)g.offer(f.treat);const [x,y]=g.screen(g.nose());hand.x+=(x-hand.x)*.05;hand.y+=(y-hand.y)*.05}
     g.step(1/60,hand,wide(),9);clock+=1/60
    }
    if(f.log)console.log(JSON.stringify([g.state,g.deed()]))
    // zoom=12 looks at his mouth through a long lens, from where one stands.
    if(f.zoom)return {from:g.lens.from.clone(),to:g.nose().clone().add(V(0,-.02,0)),fov:Number(f.zoom),open:.003,bright:1.25}
    return {...g.lens,from:g.lens.from.clone(),to:g.lens.to.clone()}
   }
  },
  async lead(look:Horse,f:Fields):Promise<Show>{
   const l=bring(look,f),g=await lead(set,l,manner(f)),hand={x:0,y:Number(f.y??.1),down:true,on:true};work=g;let clock=0
   return t=>{
    // Somebody who knows how: walks, and stands when the horse stands.
    while(clock<t-1e-4){const s=g.state;hand.down=clock>.6&&(f.bad==='1'||!s.fright);g.step(1/60,hand);clock+=1/60;if(f.log==='2'&&Math.round(clock*60)%30===1)console.log(JSON.stringify([+clock.toFixed(1),s.phase,s.fright??'',...[s.horse,s.pace,s.me,s.mine,s.going,s.square,s.tight,s.head].map(v=>+v.toFixed(2))]))}
    if(f.close){const at=V(0,.03,0).applyMatrix4(g.hand.matrix),a=Number(f.close)*Math.PI/180,r=at.clone().sub(g.lens.from).normalize(),side=r.clone().cross(V(0,1,0)).normalize();return {from:at.clone().addScaledVector(r,-.42*Math.cos(a)).addScaledVector(side,.42*Math.sin(a)).add(V(0,Number(f.up??.12),0)),to:at,fov:40,open:.002}}
    if(f.log)console.log(JSON.stringify([g.door,g.way.length,g.deed()]))
    return {...g.lens,from:g.lens.from.clone(),to:g.lens.to.clone()}
   }
  },
  async gate(look:Horse,f:Fields):Promise<Show>{
   const l=bring(look,f),g:Gate=await gate(set);work=g
   const far=Number(f.far??1.2),place=g.middle.clone().addScaledVector(g.u,-far).addScaledVector(g.v,.3).setY(0),heading=Math.atan2(-g.u.z,g.u.x)
   return t=>{
    g.light(place);const from=g.middle.clone().addScaledVector(g.u,-far-Number(f.behind??1.6)).addScaledVector(g.v,Number(f.side??-.85)).setY(1.64);g.eye(from)
    set.ground(l,l.pose(t,{place,heading,level:.4}));return {from,to:from.clone().addScaledVector(g.u,3).addScaledVector(g.v,Number(f.aim??.9)).setY(1.4),fov:52,open:.006}
   }
  },
  async pair(look:Horse,f:Fields):Promise<Show>{
   const l=bring(look,f)
   return t=>{
    const to=V(.16,1.22,0),lens={from:world(orbit(to,Number(f.turn??58),Number(f.rise??2.5),Number(f.far??6.1))),to:world(to),fov:31,open:.030}
    const eye=f.look==='me'?lens.from.clone():undefined
    set.ground(l,l.pose(t,{heading:h,look:eye,heed:eye?Number(f.heed??1):0,level:Number(f.level??0),doze:Number(f.doze??0)}))
    return lens
   }
  },
  async head(look:Horse,f:Fields):Promise<Show>{
   const l=bring(look,f)
   return t=>{
    const w={heading:h,level:Number(f.level??0),lip:Number(f.lip??0),chew:Number(f.chew??0),stretch:Number(f.stretch??0),pin:Number(f.pin??0),doze:Number(f.doze??0)},c=l.pose(t,w);set.ground(l,c)
    const to=V(1.20,1.80,0).applyMatrix4(c.face)
    return {from:world(orbit(to,Number(f.turn??52),Number(f.rise??2),Number(f.far??2.25))),to:world(to),fov:30,open:.018}
   }
  },
  async low(look:Horse,f:Fields):Promise<Show>{
   const l=bring(look,f)
   return t=>{
    const to=V(.35,.85,0),point=world(V(Number(f.x??1.25),Number(f.y??.02),Number(f.z??0)))
    set.ground(l,l.pose(t,{heading:h,reach:point,near:Number(f.near??1),chew:Number(f.chew??0)}))
    return {from:world(orbit(to,Number(f.turn??70),Number(f.rise??4),Number(f.far??5.4))),to:world(to),fov:31,open:.02}
   }
  }
 }
}
