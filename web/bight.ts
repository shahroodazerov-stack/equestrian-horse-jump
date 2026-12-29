// The two reins join beyond the thumbs. The bight can hang clear
// at the walk, or rest across the lifted crest on a jumping effort.
import {strap,measured} from './horse/rein-strap'
import * as T from 'three'
import {derived,numbersIn} from './engine/kept'
import {V,clip,mix,mesh} from './mesh'
import {ramp} from './grip'
import {beside} from './costume/beside'
import {engineBight,type Rides} from './engine/neck'

// Heights in millimetres over the pommel and the front of the pad, every
// 50 mm forward from the withers and every 40 mm outward.
const saddle=[
 [1653,1647,1623,1592,1564,1527],[1660,1648,1611,1584,1557,1525],
 [1672,1658,1614,1586,1558,1524],[1689,1674,1633,1597,1564,1527],
 [1704,1690,1655,1612,1568,1519],[1704,1692,1635,1611,1563,1518]
]
const rows=18
type Rest={y:number,bones:number[],weights:number[]}
const rests=new WeakMap<T.BufferGeometry,Rest[][]>()
// Read the topline and what carries it from the coat itself.
function topline(g:T.BufferGeometry){
 const known=rests.get(g)
 if(known)return known
 const {position:p,skinIndex:joints,skinWeight:weights}=g.attributes
 const near:number[]=[]
 for(let i=0;i<p.count;i++)if(p.getY(i)>1.3&&Math.abs(p.getZ(i))<.24&&p.getX(i)>0&&p.getX(i)<.95)near.push(i)
 const found=derived('topline',numbersIn(g,'position','skinIndex','skinWeight'),()=>Array.from({length:rows},(_,i)=>Array.from({length:11},(_,j):Rest=>{
  const x=(i+1)*.05,z=(j-5)*.04
  for(let reach=.022;;reach*=1.6){
   const over=near.map(k=>({k,d:Math.hypot(p.getX(k)-x,p.getZ(k)-z)})).filter(v=>v.d<reach)
   const top=Math.max(...over.map(v=>p.getY(v.k))),upper=over.filter(v=>p.getY(v.k)>top-.06)
   if(upper.length<3&&reach<.2)continue
   if(!upper.length)return {y:1.3,bones:[0],weights:[1]}
   let sum=0,y=0
   for(const {k,d} of upper){const w=1/(d*d+4e-6);sum+=w;y+=w*p.getY(k)}
   const k=upper.reduce((a,b)=>b.d<a.d?b:a).k,carried=[0,1,2,3].filter(n=>weights.getComponent(k,n)>0)
   return {y:y/sum,bones:carried.map(n=>joints.getComponent(k,n)),weights:carried.map(n=>weights.getComponent(k,n))}
  }
 })),'mine')
 rests.set(g,found)
 return found
}
function support(horse:T.SkinnedMesh,braids:boolean){
 const grid=topline(horse.geometry).map((row,i)=>row.map(({y,bones,weights},j)=>{
  const x=(i+1)*.05,z=(j-5)*.04
  // The mane falls to the off side. Buttons sit just over the crest.
  const hair=braids?[0,0,0,0,.004,.015,.030,.006,0,0,0]:[0,0,0,0,.004,.017,.022,.026,.024,.010,0]
  const bind=V(x,Math.max(y+clip((x-.30)/.062)*hair[j],i<saddle.length?.001*saddle[i][Math.abs(j-5)]:0),z)
  return {bind,point:bind.clone(),bones,weights}
 }))
 const next=V()
 function fit(){
  for(const row of grid)for(const {point,bind,bones,weights} of row){
   point.set(0,0,0)
   for(let k=0;k<bones.length;k++)point.addScaledVector(next.copy(bind).applyMatrix4(horse.skeleton.bones[bones[k]].matrix),weights[k])
  }
 }
 // Intersect a vertical plane through the leather with the deformed
 // grid, then interpolate up the crest in that plane.
 function floor(x:number,z:number){
  let px=0,py=0
  for(let i=0;i<grid.length;i++){
   const row=grid[i]
   let j=1
   while(j<10&&row[j].point.z<z)j++
   const a=row[j-1].point,b=row[j].point
   const t=clip((z-a.z)/(b.z-a.z))
   const qx=mix(a.x,b.x,t),qy=mix(a.y,b.y,t)
   if(i&&qx>=x)return mix(py,qy,clip((x-px)/(qx-px)))
   px=qx;py=qy
  }
  return py
 }
 // front: on the crest a hand's breadth before the saddle.
 const front=grid[9][5].point,neck=horse.skeleton.bones.find(b=>b.name==='NeckRoot')
 // How far to the side the crest stands at this length. In a turn horse and rider lean, and the neck stands half a metre
 // beside the middle: all that lies on it goes over with it.
 const beside=(x:number)=>{let i=1;while(i<grid.length-1&&grid[i][5].point.x<x)i++;const a=grid[i-1][5].point,b=grid[i][5].point;return mix(a.z,b.z,clip((x-a.x)/(b.x-a.x)))}
 // And how much further for each metre up.
 const lean=()=>{const e=neck?.matrix.elements;return e?e[6]/Math.max(.3,Math.hypot(e[4],e[5])):0}
 return {fit,floor,front,beside,lean,spots:grid.flat()}
}

// The loose end. Between the fists it lies over the mane, falls down on the off side between the neck and the right
// rein, and comes up again to the right hand: that is how it falls when a rider throws it over. From the saddle one sees a
// short piece of it cross the crest. When it hung between the hands as a wide bow it said that nobody holds the horse.
const LONG=.84        // metres from thumb to thumb
const AIR=.012,MANE=.012 // how far the middle of the strap lies above coat, and above hair that is not plaited
type Own={crest(a:T.Vector3,b:T.Vector3,out:T.Vector3):T.Vector3,drape(hands:readonly T.Vector3[],top:T.Vector3,drop:number,sway:number,raw:readonly T.Vector3[]):void}
// ends: where the rein leaves each fist over the first finger, and which way, in the frame of the hand.
export function bight(parent:T.Group,horse:T.SkinnedMesh,low:boolean,braids:boolean,kind='havana',ends:readonly {over:T.Vector3,way:T.Vector3}[]=[-1,1].map(k=>({over:V(.015,.050,-.034*k),way:V(.86,-.13,-.49*k)}))){
 const crest=support(horse,braids),neck=beside(horse),hair=braids?0:MANE
 const n=low?28:72
 const points=Array.from({length:n+1},()=>V())
 // The same strap as the reins. The rubber ends a hand's breadth behind the
 // glove, the ends are sewn together in the middle.
 const {geometry,lay,done,material}=strap(n,kind,'rubber'),strip=measured(mesh(parent,geometry,material))
 const engine=engineBight(neck.engine,crest.spots,n,hair,ends,geometry)
 strip.name='Rein bight';strip.frustumCulled=false
 const tangents=points.map(()=>V()),wides=points.map(()=>V())
 const wide=V(),thin=V(),u=V(),v=V(),knots=Array.from({length:9},()=>V()),held=[0,1,7,8].map(i=>knots[i])
 const fine=2*n,raw=Array.from({length:fine+1},()=>V()),run=new Float64Array(fine+1)
 const over=(a:number,b:number,soft:number)=>.5*(a+b+Math.sqrt((a-b)*(a-b)+soft))
 // How wide the neck is there, half of it. Where nobody has measured it, below the shoulder, it gets wider evenly.
 let top=0,over_=0,lean=0,drawn=false
 const middle=(y:number)=>over_+lean*(y-top)
 const side=(x:number,y:number)=>neck.out(x,y,1,middle(y)+.075+.40*clip((top-y)/.30)*.30,true)+AIR+hair
 // beyond: whether the left end lies beside the neck, on its own side, and not above it.
 let beyond=0
 const outside=(p:T.Vector3,much:number)=>{p.z-=(over(-p.z,neck.out(p.x,p.y,-1,.075-middle(p.y),true)+AIR,.00002)+p.z)*much}
 // On top the strap lies on the crest, further down beside the neck.
 function rest(p:T.Vector3,t:number){
  const under=ramp(top-p.y,.0,.09),later=mix(ramp(t,.15,.30),ramp(p.z-middle(p.y),-.02,.02),beyond),down=under*later,near=ramp(middle(p.y)-p.z,.12,.06)
  // A left hand that lies beside the neck: up to the crest it runs over the outside of it.
  const up=under*beyond*(1-later);if(up)outside(p,up)
  if(down<1)p.y+=(over(p.y,crest.floor(p.x,p.z)+AIR,.00002)-p.y)*(1-down)*(1-up)*near
  if(down)p.z+=(over(p.z,side(p.x,p.y),.00002)-p.z)*down
 }
 // Through all knots in one even curve, the first and the last three times: it begins and ends there.
 function curve(own:Own|undefined,drop:number,sway:number){
  if(own)own.drape(held,knots[3],drop,sway,raw);else{
  const m=knots.length-1
  for(let i=0;i<=fine;i++){
   const at=i/fine*(m+2)-1,k=Math.floor(at),t=at-k,w0=(1-t)**3/6,w1=(3*t**3-6*t*t+4)/6,w2=(-3*t**3+3*t*t+3*t+1)/6,w3=t**3/6
   const p=raw[i].setScalar(0),K=(j:number)=>knots[j<0?0:j>m?m:j]
   p.addScaledVector(K(k-1),w0).addScaledVector(K(k),w1).addScaledVector(K(k+1),w2).addScaledVector(K(k+2),w3)
   rest(p,i/fine)
  }
  raw[0].copy(knots[0]);raw[fine].copy(knots[m])
  }
  for(let i=1;i<=fine;i++)run[i]=run[i-1]+raw[i].distanceTo(raw[i-1])
  return run[fine]
 }
 // own: under his own eyes it lies on the skin itself (web/people/ride-spare.ts).
 // flies: with the engine it swings by its own weight on a horse who moves in the world.
 // joined: how far the left end and the right one are held by the other hand, 0 to 1. There both come out of the same fist.
 function pose(left:T.Group,right:T.Group,clock:number,close:number,swing:number,own?:Own,joined:readonly number[]=[0,0],flies?:Rides){
  // Under his own eyes it lies on what is drawn there, and that is known to script alone.
  drawn=!own&&!!engine;if(engine&&!own){neck.engine!.fitCrest();engine.lay([left,right],clock,close,swing,crest.lean(),joined,flies);return}
  crest.fit()
  const [k0,k1,k2,k3,k4,k5,k6,k7,k8]=knots
  // The thumb presses it on the index finger, over which it falls to the front. The first
  // piece lies over the end of the rubber that the glove holds, so that it is one strap.
  const from=(q:T.Vector3,hand:T.Group,j:number,on:number,down:number)=>{const {over,way}=ends[j];return q.set(over.x+way.x*on,over.y+way.y*on-down,over.z+way.z*on).applyQuaternion(hand.quaternion).add(hand.position)}
  from(k0,left,0,-.010,-.0006);from(k1,left,0,.030,.002);from(k8,right,1,-.010,-.0006);from(k7,right,1,.030,.002)
  if(joined[1]){k8.lerp(u.copy(k0).add(v.set(.002,.0035,.003)),joined[1]);k7.lerp(u.copy(k1).add(v.set(.004,.003,.012)),joined[1])}
  else if(joined[0]){k0.lerp(u.copy(k8).add(v.set(.002,.0035,-.003)),joined[0]);k1.lerp(u.copy(k7).add(v.set(.004,.003,-.012)),joined[0])}
  const x=(k1.x+k7.x)*.5,back=.030*ramp(close,0,.5)+.007*Math.sin(clock*6.6)*swing,sway=.004*Math.sin(clock*11+1)*swing
  // It falls in front of the saddle, however far back the hands are.
  let ahead=over(x,crest.front.x+.02,.002);lean=crest.lean()
  // Where a horse carries its neck steep, what stands above his hands is not what lies between them.
  if(own){own.crest(k1,k7,k3);ahead=k3.x;over_=k3.z;top=k3.y}else{over_=crest.beside(ahead);top=crest.floor(ahead,over_)}
  // Over the crest a little behind the thumbs, then down, and up again further ahead.
  k2.set(mix(x,ahead,.35)+.004,mix(k1.y,top+.02,.6),mix(k1.z,over_,.55));beyond=own?0:ramp(over_-k1.z,.0,.04)*ramp(top-k1.y,.0,.06);if(beyond)for(const k of [k1,k2])outside(k,beyond*ramp(top-k.y,.0,.03));if(!own)k3.set(ahead-.022,top+.012,over_+.030)
  let drop=.26,was=0,lacked=0
  for(let r=0;r<4;r++){
   const y=top-drop
   k4.set(ahead-.046-.5*back,mix(top,y,.55),0);k5.set(ahead-.004-back,y-.040,0);k6.set(ahead+.052-.6*back,mix(top,y,.55),0)
   for(const k of [k4,k5,k6])k.z=side(k.x,k.y)+(k===k5?.006:.002)+sway
   // The strap is as long as it is: it falls as far as that lets it.
   const short=LONG-curve(own,drop,-back);if(r===3)break
   const slope=r?clip((drop-was)/(lacked-short||1),.3,1.2):.6
   was=drop;lacked=short;drop=clip(drop+short*slope,.05,.42)
  }
  // Even steps along it.
  const all=run[fine];for(let i=0,j=0;i<=n;i++){const want=all*i/n;while(j<fine-1&&run[j+1]<want)j++;points[i].lerpVectors(raw[j],raw[j+1],clip((want-run[j])/(run[j+1]-run[j]||1)))}
  for(let i=0;i<=n;i++)tangents[i].subVectors(points[Math.min(i+1,n)],points[Math.max(i-1,0)]).normalize()
  // It comes out flat under the thumb. At the lowest place it bends as every strap does, over its flat side, and
  // stands on edge to the neck. The quarter turns between lie where it falls.
  const half=n>>1,mid=tangents[half],turns=[0,0];u.set(0,0,1).addScaledVector(mid,-mid.z).normalize()
  for(const [k,end,hand,step] of [[0,0,left,1],[1,n,right,-1]] as const){
   thin.set(0,1,0).applyQuaternion(hand.quaternion);wide.crossVectors(thin,tangents[end])
   for(let j=0;j<=half;j++){const t=tangents[end+step*j];wide.addScaledVector(t,-wide.dot(t)).normalize();if(j<half||!k)wides[end+step*j].copy(wide)}
   turns[k]=Math.atan2(v.crossVectors(wide,u).dot(mid),wide.dot(u))
  }
  // Both halves meet with the same face to the front, the way round on which neither turns far.
  const other=turns.map(q=>q>0?q-Math.PI:q+Math.PI);if(Math.max(...other.map(Math.abs))<Math.max(...turns.map(Math.abs)))turns.splice(0,2,...other)
  for(const [k,end,step] of [[0,0,1],[1,n,-1]] as const)for(let j=0;j<=half-k;j++)wides[end+step*j].applyAxisAngle(tangents[end+step*j],turns[k]*ramp(j/half,.35,1))
  for(let i=0;i<=n;i++){
   thin.crossVectors(tangents[i],wides[i])
   const t=i/n,hold=1-ramp(t,.10,.13)*(1-ramp(t,.87,.90))
   lay(i,points[i],tangents[i],thin,{width:.0084+.0011*hold,thick:.0019+.0008*hold,sewn:Number(Math.abs(t-.5)<.04),grip:hold})
  }
  done()
 }
 return {pose,engine,get points(){if(drawn)engine!.points(points);return points},strip}
}
