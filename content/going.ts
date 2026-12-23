// The state of the ground under a hoof: what it is, how well it holds and how
// deep it gives. The ride, the picture and the commentary read this one
// function, so a player can see where the grip falls.
//
// The answer must be the same number on every machine and in C++. Everything
// below `bed` uses only + - * /, comparisons, floor and an integer hash, in
// double precision and in the order written (compile with -ffp-contract=off).
// `bed` itself prepares plain numbers for one course, rounded to 1/1024, and
// is handed to C++ as data. tests/going.ts holds twenty values to compare with.
import type {Course} from './courses'
import {frame,landOf,river} from './country'

export type Surface='turf'|'sand'|'fibre'|'strand'|'track'|'gravel'|'mud'|'water'
export type Going={surface:Surface,grip:number,depth:number}
type Ground=Exclude<Surface,'mud'>
type Row={grip:readonly number[],depth:readonly number[],half:number,loss:readonly number[],rut:readonly number[]}

// grip and depth: at 0, 1/4, 1/2, 3/4 and all of the soaking a spot can take.
// half: how many horses do half of the damage that horses can do here.
// loss and rut: what they take from the grip and add to the depth in the end,
// on dry, damp and soaked ground.
//
// These are judgements for the game, set so that a rider would agree with the
// order of them. They are not measurements. What they lean on:
// - Sand with fibre: between 10 % and 25 % water by volume the shear of a test
//   bed moved by 1 to 9 %, within the noise (Animals 2021, 11, 2896,
//   PMC8532901). So its row is nearly flat.
// - Sand: Holt (2013, University of Central Lancashire) found more traction and
//   a softer landing on moist sand than on dry sand. So damp sand keeps its
//   grip and hardly wears, and only soaked sand turns heavy.
// - Turf, earth and mud: no source gives one number for grip against rain. The
//   rows follow the words of the official going on racecourses, from good
//   over soft to heavy.
export const table:Record<Ground,Row>={
 turf:  {grip:[1,.90,.77,.66,.57],depth:[0,.06,.18,.34,.52],half:40, loss:[.07,.15,.26],rut:[.08,.24,.46]},
 track: {grip:[1,.95,.80,.63,.50],depth:[0,.04,.18,.42,.66],half:60, loss:[.05,.10,.16],rut:[.08,.18,.34]},
 sand:  {grip:[1,1,1,.92,.80],    depth:[0,0,.04,.20,.46],  half:50, loss:[.12,.03,.10],rut:[.34,.08,.30]},
 fibre: {grip:[1,1,.99,.96,.91],  depth:[0,0,.01,.04,.10],  half:160,loss:[.04,.02,.05],rut:[.10,.04,.10]},
 strand:{grip:[1,1,1,.97,.88],    depth:[0,0,.02,.10,.26],  half:90, loss:[.06,.02,.08],rut:[.22,.05,.18]},
 gravel:{grip:[1,.99,.96,.92,.88],depth:[0,0,.01,.03,.06],  half:200,loss:[.03,.04,.06],rut:[.04,.05,.10]},
 water: {grip:[1,.98,.94,.90,.86],depth:[0,.04,.10,.16,.24],half:120,loss:[.02,.05,.08],rut:[.05,.10,.20]}
}
// How slowly a spot dries, as a ratio between wet and dry: high ground first,
// hollows last. Worn ground takes the next shower deeper than a closed sward.
export const drying={high:2.4,low:.34,poach:1.6,floor:.35,mud:.5}
// What each course is made of: the ground itself, what the route wears it down
// to, how far it does so before a single horse of the day, and the shore.
const grounds:Record<string,readonly [Ground,Ground,number]>={
 alps:['turf','track',.5],jungle:['turf','track',.7],shore:['sand','strand',0],autumn:['turf','track',.42],blossom:['turf','track',.45],
 lavender:['turf','track',.7],heather:['turf','track',.45],bluegrass:['turf','track',.2],field:['turf','track',.45]
}

export type Bed={
 base:Ground,path:Ground,bare:number,hilly:boolean
 route:readonly number[]            // x, v and how sharply the way turns there (0..1), every three metres or so
 gates:readonly number[]            // x, v and the direction of travel over each fence
 water:readonly number[]            // x, v of the river's middle, half its width and its level
 pools:readonly number[]            // x, v, direction, half the width and the length of a pool in the field
 strand:number}                     // where the level strand begins, or a number far away
const round=(a:number)=>Math.round(a*1024)/1024
const beds=new WeakMap<Course,Bed>()
export function bed(c:Course):Bed{
 const old=beds.get(c);if(old)return old
 const l=landOf(c),field=c.mode===2,[base,path,bare]=field?grounds[c.land??'field']:[c.circuit?.sand?'fibre':'turf',c.circuit?.sand?'fibre':'turf',0] as const
 const route:number[]=[],R=c.route,water:number[]=[],kept:number[]=[]
 {let run=9;for(let i=0;i<R.length;i++){if(i)run+=Math.hypot(R[i][0]-R[i-1][0],R[i][1]-R[i-1][1]);if(run>=3||i===R.length-1){kept.push(i);run=0}}}
 kept.forEach((i,k)=>{
  // Four points are about twelve metres: the arc a horse leans on.
  const a=R[kept[Math.max(0,k-4)]],b=R[i],d=R[kept[Math.min(kept.length-1,k+4)]],m=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.hypot(d[0]-b[0],d[1]-b[1])
  const straight=m&&n?((b[0]-a[0])*(d[0]-b[0])+(b[1]-a[1])*(d[1]-b[1]))/(m*n):1
  route.push(round(b[0]),round(b[1]),round(Math.min(1,Math.max(0,(1-straight)*2.6))))
 })
 if(l&&!l.strand){const f=frame(l),r=river(l);for(let s=-600;s<=600;s+=8){const [x,v]=f.at(s,r.centre(s));water.push(round(x),round(v),round(r.wide(s)),round(r.level(s)))}}
 const fences=c.g.filter(g=>g.k),pools=c.g.filter(g=>g.k&&(g.k===2||field&&!l&&(c.fords??[11,26]).includes(g.num)))
 const made:Bed={base,path,bare,hilly:field,route,water,strand:l?.strand??1e6,
  gates:fences.flatMap(g=>[...g.p,...g.d].map(round)),pools:pools.flatMap(g=>[...g.p,...g.d,g.w*.5+(g.k===2?0:3),g.k===2?g.l:14].map(round))}
 beds.set(c,made);return made
}

const ease=(a:number,b:number,x:number)=>{let t=(x-a)/(b-a);t=t<0?0:t>1?1:t;return t*t*(3-2*t)}
// A sine good to a thousandth, made of a parabola and its square.
const wave=(u:number)=>{let t=u*.15915494309189535;t=t-Math.floor(t+.5);const y=t*(8-16*(t<0?-t:t));return y*(.775+.225*(y<0?-y:y))}
const quarter=1.5707963267948966
// The rolling ground of the simulation, close enough to know a hollow from a rise.
const lie=(x:number,v:number)=>2.7*wave(x*.016)*wave(v*.011+quarter)+1.9*wave(v*.022)+.43*wave((x+v)*.045)
const hash=(i:number,j:number)=>{let h=Math.imul(i,374761393)+Math.imul(j,668265263)|0;h=Math.imul(h^h>>>13,1274126177);return ((h^h>>>16)>>>0)/4294967296}
const patch=(x:number,v:number)=>{
 const i=Math.floor(x),j=Math.floor(v),f=x-i,g=v-j,p=f*f*(3-2*f),q=g*g*(3-2*g),a=hash(i,j),b=hash(i+1,j),c=hash(i,j+1),d=hash(i+1,j+1)
 return a+(b-a)*p+(c-a)*q+(a-b-c+d)*p*q
}

// What never changes during a day: how much of the spot is worn to the path
// and how much lies under water, how long it stays wet, how much is ridden there.
export type Site={path:number,water:number,hold:number,tread:number}
export function site(b:Bed,x:number,v:number,near?:readonly number[]):Site{
 const own=.65*patch(x*.17,v*.17)+.35*patch(x*.61+9,v*.61+4)
 let hold=.45+.44*(own-.5),h=0
 if(b.hilly){
  h=lie(x,v);const round_=.25*(lie(x+22,v)+lie(x-22,v)+lie(x,v+22)+lie(x,v-22))
  hold=hold-.07*h+.55*(round_-h)
 }
 // Nearest point of the route, by the square of the distance.
 const R=b.route;let best=1e12,turn=0
 const span=(i:number)=>{
  const ax=R[i],av=R[i+1],dx=R[i+3]-ax,dv=R[i+4]-av,l=dx*dx+dv*dv;let t=l>0?((x-ax)*dx+(v-av)*dv)/l:0;t=t<0?0:t>1?1:t
  const ex=x-ax-t*dx,ev=v-av-t*dv,d=ex*ex+ev*ev;if(d<best){best=d;turn=R[i+2]+t*(R[i+5]-R[i+2])}
 }
 if(near)for(let k=0;k<near.length;k++)span(near[k]);else for(let i=0;i+5<R.length;i+=3)span(i)
 const ridden=1-ease(.8,8.5,best);let calm=1-ridden*(.26+.5*turn)
 // Take-off and landing take the most. A horse lands two metres behind the
 // fence and leaves two in front of it.
 const G=b.gates;for(let i=0;i<G.length;i+=4){
  const px=x-G[i],pv=v-G[i+1];if(px*px+pv*pv>196)continue
  const along=px*G[i+2]+pv*G[i+3],side=px*G[i+3]-pv*G[i+2],s=1-side*side/9;if(s<=0)continue
  const off=1-(along+2.2)*(along+2.2)/42,on=1-(along-2.6)*(along-2.6)/30;let k=off>on?off:on;if(k<=0)continue
  k=k>.6?1-(1-k)*(1-k)*1.25:k*4/3;calm=calm*(1-.92*s*k)
 }
 let water=0,by=0
 const W=b.water;if(W.length){
  let d2=1e12,wide=1,level=0
  for(let i=0;i+7<W.length;i+=4){
   const ax=W[i],av=W[i+1],dx=W[i+4]-ax,dv=W[i+5]-av,l=dx*dx+dv*dv;let t=((x-ax)*dx+(v-av)*dv)/l;t=t<0?0:t>1?1:t
   const ex=x-ax-t*dx,ev=v-av-t*dv,d=ex*ex+ev*ev;if(d<d2){d2=d;wide=W[i+2]+t*(W[i+6]-W[i+2]);level=W[i+3]+t*(W[i+7]-W[i+3])}
  }
  // Metres from the bank, exact at the bank itself.
  const out=(d2-wide*wide)/(2*wide);by=1-ease(-1,15,out)
  water=(1-ease(12,16,out))*ease(-.05,.05,level-h)
 }
 const P=b.pools;for(let i=0;i<P.length;i+=6){
  const px=x-P[i],pv=v-P[i+1],along=px*P[i+2]+pv*P[i+3],side=px*P[i+3]-pv*P[i+2],e=side<0?-side:side
  const k=ease(-.3,.3,along)*(1-ease(P[i+5]-.3,P[i+5]+.3,along))*(1-ease(P[i+4]-.3,P[i+4]+.3,e));if(k>water)water=k
  const n=ease(-9,0,along)*(1-ease(P[i+5],P[i+5]+9,along))*(1-ease(P[i+4],P[i+4]+9,e));if(b.hilly&&n>by)by=n
 }
 let path=b.bare*(1-ease(1.6,6.5,best))*(.55+.9*own)
 if(b.strand<1e5){path=ease(-34,-20,v-b.strand);by=ease(-30,-6,v-b.strand);const sea=ease(-.02,.02,-.16-h)*path;water=sea}
 hold=hold+(1-hold)*by;hold=hold<0?0:hold>1?1:hold;path=path<0?0:path>1?1:path
 return {path,water,hold,tread:(1-calm)*(.8+.2*own)}
}
// How far one spot is soaked when the whole place has had this much rain.
export const soaked=(hold:number,wet:number)=>{const w=wet<0?0:wet>1?1:wet;return w/(w+(1-w)*(drying.high+(drying.low-drying.high)*hold))}
const five=(a:readonly number[],w:number)=>{const u=w*4,i=u>=3?3:Math.floor(u);return a[i]+(a[i+1]-a[i])*(u-i)}
const three=(a:readonly number[],w:number)=>w<.5?a[0]+(a[1]-a[0])*w*2:a[1]+(a[2]-a[1])*(w*2-1)
// wet is 0 on a dry day and 1 when the ground can take no more. passes is the
// number of horses that have gone round since the ground was last made good.
export function feel(b:Bed,s:Site,wet:number,passes:number):Going{
 const w=soaked(s.hold,wet),n=(passes>0?passes:0)*s.tread*(1+drying.poach*w);let lost=0,depth=0
 // Count what is lost, so that nothing lost is exactly 1.
 const add=(row:Row,share:number)=>{const worn=n/(n+row.half);lost+=share*(1-five(row.grip,w)+worn*three(row.loss,w));depth+=share*(five(row.depth,w)+worn*three(row.rut,w))}
 const dry=1-s.water;add(table[b.base],dry*(1-s.path));add(table[b.path],dry*s.path);add(table.water,s.water)
 let grip=1-lost;grip=grip<drying.floor?drying.floor:grip>1?1:grip;depth=depth<0?0:depth>1?1:depth
 const main=s.water>.5?'water':s.path>.5?b.path:b.base
 return {surface:depth>drying.mud&&(main==='turf'||main==='track')?'mud':main,grip,depth}
}
const spots=new WeakMap<Bed,Map<number,number[]>>()
// The same search, over the few pieces of the route that can matter.
function around(b:Bed,x:number,v:number){
 let m=spots.get(b);if(!m){
  spots.set(b,m=new Map());const R=b.route
  for(let i=0;i+5<R.length;i+=3)for(let a=Math.floor((Math.min(R[i],R[i+3])-4)/16);a<=Math.floor((Math.max(R[i],R[i+3])+4)/16);a++)for(let e=Math.floor((Math.min(R[i+1],R[i+4])-4)/16);e<=Math.floor((Math.max(R[i+1],R[i+4])+4)/16);e++){
   const k=a*65536+e,l=m.get(k);if(l)l.push(i);else m.set(k,[i])}
 }
 return m.get(Math.floor(x/16)*65536+Math.floor(v/16))??[]
}
// Grip: 1 perfect, .85 good, .65 needs care, .45 slippery, never below .35.
// Depth: 0 hard, 1 deep mud.
export function going(c:Course,x:number,v:number,wet:number,passes:number):Going{const b=bed(c);return feel(b,site(b,x,v,around(b,x,v)),wet,passes)}

// The same for a picture. The four numbers of `site` go into a map over the
// landscape. The shader turns them into grip and depth with the same table.
export function goingMap(c:Course,x0:number,z0:number,step:number,nx:number,nz:number){
 const b=bed(c),out=new Uint8Array(nx*nz*4)
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const x=x0+i*step,v=-(z0+j*step),s=site(b,x,v,around(b,x,v)),o=4*(j*nx+i);out[o]=255*s.path+.5;out[o+1]=255*s.water+.5;out[o+2]=255*s.hold+.5;out[o+3]=255*s.tread+.5}
 return out
}
export function goingShader(c:Course){
 const b=bed(c),rows=[table[b.base],table[b.path],table.water],list=(k:'grip'|'depth'|'loss'|'rut')=>rows.flatMap(r=>[...r[k]]).map(v=>v.toFixed(3)).join(','),f=(v:number)=>v.toFixed(3)
 return `
 const float grip_[15]=float[15](${list('grip')}),depth_[15]=float[15](${list('depth')}),loss_[9]=float[9](${list('loss')}),rut_[9]=float[9](${list('rut')});const vec3 half_=vec3(${rows.map(r=>r.half.toFixed(1)).join(',')});
 // lie: share of the path, share under water, how long it stays wet, how much is ridden there.
 // Returns grip, depth and how far the spot is soaked.
 vec3 goingAt(vec4 lie,float wet,float passes){
  float w=wet/(wet+(1.-wet)*(${f(drying.high)}+${f(drying.low-drying.high)}*lie.z)+1e-5),n=passes*lie.w*(1.+${f(drying.poach)}*w),u=w*4.;int i=min(3,int(u));float t=u-float(i),s=w<.5?w*2.:w*2.-1.;int k=w<.5?0:1;
  vec3 share=vec3((1.-lie.y)*(1.-lie.x),(1.-lie.y)*lie.x,lie.y);vec2 sum=vec2(0.);
  for(int r=0;r<3;r++){int g=r*5+i,l=r*3+k;float worn=n/(n+half_[r]);sum+=share[r]*vec2(mix(grip_[g],grip_[g+1],t)-worn*mix(loss_[l],loss_[l+1],s),mix(depth_[g],depth_[g+1],t)+worn*mix(rut_[l],rut_[l+1],s));}
  return vec3(clamp(sum.x,${f(drying.floor)},1.),clamp(sum.y,0.,1.),w);
 }`
}
