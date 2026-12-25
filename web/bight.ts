// The two reins join beyond the thumbs. The bight can hang clear
// at the walk, or rest across the lifted crest on a jumping effort.
import {strap,measured} from './horse/rein-strap'
import * as T from 'three'
import {V,clip,mix,mesh} from './mesh'
import {ramp} from './grip'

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
 const found=Array.from({length:rows},(_,i)=>Array.from({length:11},(_,j):Rest=>{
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
 }))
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
 return {fit,floor}
}

// ends: where the rein leaves each fist over the first finger, and which way, in the frame of the hand.
export function bight(parent:T.Group,horse:T.SkinnedMesh,low:boolean,braids:boolean,kind='havana',ends:readonly {over:T.Vector3,way:T.Vector3}[]=[-1,1].map(k=>({over:V(.015,.050,-.034*k),way:V(.86,-.13,-.49*k)}))){
 const crest=support(horse,braids)
 const n=low?24:44
 const points=Array.from({length:n+1},()=>V())
 // The same strap as the reins. The rubber ends a hand's breadth behind the
 // glove, the ends are sewn together in the middle.
 const {geometry,lay,done,material}=strap(n,kind,'rubber'),strip=measured(mesh(parent,geometry,material))
 strip.name='Rein bight';strip.frustumCulled=false
 const tangents=points.map(()=>V()),wides=points.map(()=>V()),bend=low?4:8
 const wide=V(),thin=V(),a=V(),b=V(),u=V(),v=V()
 const twist_=[0,1].map(()=>new Float64Array(n+1)),hull=new Int32Array(n+1),gap=new Float64Array(n+1)
 // own: under his own eyes a chain that falls onto the neck takes the place of the bow (web/people/ride-spare.ts).
 function pose(left:T.Group,right:T.Group,clock:number,close:number,swing:number,own?:{lay(a:T.Vector3,b:T.Vector3,points:readonly T.Vector3[],from:number,until:number):void,rest(points:readonly T.Vector3[],from:number,until:number):readonly T.Vector3[]}){
  if(!own)crest.fit()
  const anchor=(q:T.Vector3,hand:T.Group,side:number,x:number,y:number,z:number)=>
   q.set(x,y,side*z).applyQuaternion(hand.quaternion).add(hand.position)
  // The thumb presses it on the index finger, over which it falls to the front. The first
  // piece lies over the end of the rubber that the glove holds, so that it is one strap.
  const from=(q:T.Vector3,hand:T.Group,j:number,on:number,down:number)=>{const {over,way}=ends[j];return anchor(q,hand,1,over.x+way.x*on,over.y+way.y*on-down,over.z+way.z*on)}
  from(points[0],left,0,-.010,-.0006);from(points[n],right,1,-.010,-.0006)
  from(a,left,0,.026,.003);from(b,right,1,.026,.003)
  if(own){points[1].copy(a);points[n-1].copy(b);own.lay(a,b,points,1,n-1)}else{
  // Swing the hanging span back as the rider closes the hip angle.
  // At the canter the horse can also raise its crest between the
  // hands. Trade vertical drop for rearward swing at nearly fixed radius.
  const turn=ramp(close,0,.24)*(1-ramp(close,.24,.81))
  const space=(a.y+b.y)*.5-crest.floor((a.x+b.x)*.5-.062,(a.z+b.z)*.5)
  const sweep=(1-ramp(space,.076,.23))*ramp(space,-.084,.01)
  const drift=.048+.061*(1-(1-turn)*(1-sweep))+.006*Math.sin(clock*6.6)*swing
  // The spare rein keeps its length when the hands go apart or come together.
  const radius=Math.sqrt(Math.max(.004,.0204-.232*Math.min(.0625,a.distanceToSquared(b))))+.003*Math.sin(clock*11)*swing
  const drop=Math.sqrt(Math.max(.0025,radius*radius-drift*drift))
  let size=0
  // Subtract the freely hanging parabola. The shortest lift that
  // clears the neck is the upper concave envelope of the residuals.
  // Solve with a monotone stack so a replay seek needs no history.
  for(let i=1;i<n;i++){
   const t=(i-1)/(n-2),bow=4*t*(1-t)
   const p=points[i].lerpVectors(a,b,t)
   p.x-=drift*bow
   p.y-=drop*bow
   // A soft transition into contact rounds the tension change
   // over several ticks. The correction vanishes at each hand.
   const clearance=crest.floor(p.x,p.z)+.009-p.y
   gap[i]=i===1||i===n-1?0:.5*(clearance+Math.sqrt(clearance*clearance+.0004*bow))
   while(size>=2){
    const l=hull[size-2],j=hull[size-1]
    if((gap[j]-gap[l])*(i-j)>(gap[i]-gap[j])*(j-l))break
    size--
   }
   hull[size++]=i
  }
  for(let k=1;k<size;k++){
   const l=hull[k-1],h=hull[k]
   for(let j=l;j<h;j++)points[j].y+=mix(gap[l],gap[h],(j-l)/(h-l))
  }
  // Leather that the neck has lifted does not get shorter: it bulges back over the withers.
  let long=0
  for(let i=2;i<n;i++)long+=points[i].distanceTo(points[i-1])
  const spare=.300*.300-long*long,back=Math.sqrt(3/32*(spare+Math.sqrt(spare*spare+1e-5)))
  for(let i=2;i<n-1;i++){const t=(i-1)/(n-2);points[i].x-=back*4*t*(1-t)}
  }
  // Over the first finger it bends in a round bow, never in a corner.
  for(const [end,over,step] of [[0,a,1],[n,b,-1]] as const){
   u.copy(points[end]);v.copy(points[end+step*bend])
   for(let j=1;j<bend;j++){const t=j/bend;points[end+step*j].copy(u).multiplyScalar((1-t)*(1-t)).addScaledVector(over,2*t*(1-t)).addScaledVector(v,t*t)}
  }
  // The bulge and the bow have moved it, so where the crest has come close it is laid on once more.
  // The grid of the crest lies up to a centimetre under the coat between its knots.
  const flat=own?.rest(points,2,n-1)
  if(!own)for(let i=2;i<n-1;i++){const p=points[i],c=crest.floor(p.x,p.z)+.016-p.y;p.y+=.5*(c+Math.sqrt(c*c+1e-5))*ramp(Math.min(i,n-i)/(.5*bend+1),0,1)}
  for(let i=0;i<=n;i++)tangents[i].subVectors(points[Math.min(i+1,n)],points[Math.max(i-1,0)]).normalize()
  // It comes out flat under the thumb and hangs flat on the neck. The quarter turn between
  // them spreads over the whole way, as in any strap that nobody twists.
  const half=n>>1
  for(const [end,hand,step] of [[0,left,1],[n,right,-1]] as const){
   thin.set(0,1,0).applyQuaternion(hand.quaternion);wide.crossVectors(thin,tangents[end])
   for(let j=0;j<=half;j++){const t=tangents[end+step*j];wides[end+step*j].copy(wide.addScaledVector(t,-wide.dot(t)).normalize())}
   const t=tangents[half];u.set(1,0,0).addScaledVector(t,-t.x).normalize()
   const twist=Math.atan2(v.crossVectors(wide,u).dot(t),wide.dot(u))
   if(!flat){for(let j=0;j<=half;j++)wides[end+step*j].applyAxisAngle(tangents[end+step*j],twist*ramp(j/half,.10,1));continue}
   // On the neck it lies on its flat side: how far from what came down from the thumb that is, piece by piece.
   let turned=0;const list=twist_[step>0?0:1]
   for(let j=1;j<=half;j++){const i=end+step*j,t=tangents[i];u.crossVectors(flat[i],t).normalize();const w=wides[i],much=Math.atan2(v.crossVectors(w,u).dot(t),w.dot(u));turned+=Math.atan2(Math.sin(much-turned),Math.cos(much-turned));list[j]=turned}
  }
  if(flat){
   // It falls over the finger to the front and comes back under it, so what was on top there lies down here, all along. The turn
   // spreads out: leather twists over a hand's breadth and never in one place.
   const near=half>>1
   for(const [side,end,step] of [[0,0,1],[1,n,-1]] as const){
    const list=twist_[side],off=-Math.PI*(2*Math.round((list[near]/Math.PI-1)/2)+1);list[0]=0;for(let j=1;j<=half;j++)list[j]=(list[j]+off)*ramp(j/half,.06,.55)
    for(let r=0;r<(low?6:20);r++){let last=0;for(let j=1;j<half;j++){const own=list[j];list[j]=.25*last+.5*own+.25*list[j+1];last=own}}
    for(let j=0;j<half+side;j++)wides[end+step*j].applyAxisAngle(tangents[end+step*j],list[j])
   }
  }
  for(let i=0;i<=n;i++){
   thin.crossVectors(tangents[i],wides[i])
   const t=i/n,hold=1-ramp(t,.13,.17)*(1-ramp(t,.83,.87))
   lay(i,points[i],tangents[i],thin,{width:.0084+.0011*hold,thick:.0019+.0008*hold,sewn:Number(Math.abs(t-.5)<.06),grip:hold})
  }
  done()
 }
 return {pose,points,strip}
}
