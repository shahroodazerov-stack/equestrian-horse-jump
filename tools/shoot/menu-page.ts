// The part of menu.mjs that runs in the page. It looks for the fence that a row
// can be photographed at and takes the picture of horse and rider over it.
import * as T from 'three'
import {horses} from '../../content/horses'
import {open as reels} from './strip-page'
// One picture. site: number of the arena, later ones plus 90, landscapes from 200.
// track: one of the courses of that town. A hall has its own, and without it an older one is ridden
// that is shown in the open air, see shownIn in content/small.ts.
// look: where the lens points, degrees from the top of the plan to the right, so 0 is
// the far side. The fence is the one that he jumps towards the lens at a quarter turn,
// unless fence says which. off: seconds before (-) or after the middle of the jump.
// beside, with fence and in place of look: how many degrees beside straight ahead of him the lens
// stands, to his left below nought.
// second, with beside: no fence, he is where he is at that second of the ride.
// metre, with beside: the same by the metres of the course, as web/nature/rooms.ts counts them, in the next beat of the stride.
// at: where he stands, a share of the width. back, up: the lens in metres from him.
// fov: height of the picture in degrees. foot: share of the picture under the ground at the fence.
// way: no fence, he canters there. The degrees say where he goes to, seen by the lens: 0 away
// from it, -90 to the left, 180 towards it. beat: the moment of the stride. nth: the second
// best moment, the third best and so on. bare: the place alone, before he has come in. kind: which part of it the lists show, see menu.py. free: metres between him and the next fence.
export type Row={name:string,site:number,beside?:number,second?:number,metre?:number,track?:number,look:number,fence?:number,off?:number,at?:number,back?:number,up?:number,fov?:number,foot?:number,mount?:number,evening?:boolean,night?:boolean,rider?:string,weather?:number[],pupil?:number,way?:number,beat?:number,nth?:number,free?:number,bare?:boolean,kind?:string}
export async function open(canvas:HTMLCanvasElement){
 await reels(canvas)
 const w=window as any,deg=Math.PI/180
 const turn=(a:number)=>Math.abs(((a%360)+540)%360-180)
 const take=async(row:Row,frames:number)=>{
  const {site,beside,off=-.08,at=.7,back=8,up=.62,fov=36,foot=.17,mount=0,evening,night,rider='good',weather,pupil=.012,way,beat=.28,nth=0,free=9,track,bare}=row
  // Begin anywhere to have the place and the ride.
  const o={site,cam:0,from:240,every:2,lead:1,mount,evening,night,rider,weather,track}
  await w.reel(o)
  const run=w.going().run,s=run.s as Float32Array,gates=run.course.g as {k:number,p:number[],d:number[],alt?:number}[]
  let best=row.fence??-1,near=1e9,second=row.second
  if(row.metre!==undefined){
   // The place on the course that he has come to only goes on, so that a course which crosses itself is no riddle.
   const R=run.course.route as number[][];let k=0,gone=0
   for(run.seek(0);s[0]<run.rec.ticks-20;run.seek(s[0]+1)){
    for(;k<R.length-1&&Math.hypot(R[k+1][0]-s[1],R[k+1][1]-s[2])<Math.hypot(R[k][0]-s[1],R[k][1]-s[2]);k++)gone+=Math.hypot(R[k+1][0]-R[k][0],R[k+1][1]-R[k][1])
    if(gone>=row.metre&&s[19]<0&&Math.abs(((s[7]-beat+1.5)%1)-.5)<.02)break
   }
   second=s[0]/120+off
  }
  if(second!==undefined)run.seek(Math.round(second*120))
  const goes=second!==undefined?s[3]:best<0?0:Math.atan2(gates[best].d[0],gates[best].d[1]),look=beside===undefined?row.look:goes/deg+180+beside,to=[Math.sin(look*deg),-Math.cos(look*deg)]
  // He comes towards the lens, 35 degrees from straight on.
  if(best<0&&second===undefined)gates.forEach((g,i)=>{if(!g.k||g.alt||i<1)return;const way=Math.atan2(g.d[0],g.d[1])/deg,miss=Math.abs(turn(way+180-look)-35)+(g.k===3?25:0);if(miss<near){near=miss;best=i}})
  const g=gates[best]
  // The tick at which he is nearest to the middle of the fence.
  let tick=0,close=1e9
  if(second!==undefined){tick=Math.round((second-off)*120);best=-1}else
  // On the flat: where he goes the right way, with no fence near him or between him and the lens.
  if(way!==undefined){
   const at=gates.filter(g=>g.k).map(g=>g.p),wide=Math.max(...at.map(p=>Math.abs(p[0])))+6,deep=Math.max(...at.map(p=>Math.abs(p[1])))+6,found:{t:number,bad:number}[]=[]
   for(run.seek(120);s[0]<run.rec.ticks-60;run.seek(s[0]+1)){
    if(s[6]<3||s[19]>=0||Math.abs(((s[7]-beat+1.5)%1)-.5)>.02)continue
    const x=s[1],y=s[2],ex=x-to[0]*back,ey=y+to[1]*back
    let bad=Math.abs(turn(s[3]/deg-look-way))/6+4*Math.max(0,Math.abs(ex)-wide)+4*Math.max(0,Math.abs(ey)-deep)
    for(const p of at){
     const k=Math.max(0,Math.min(1,((p[0]-ex)*(x-ex)+(p[1]-ey)*(y-ey))/back**2)),off=Math.hypot(p[0]-ex-k*(x-ex),p[1]-ey-k*(y-ey))
     bad+=2*Math.max(0,(k>.93?free:3.6+3*k)-off)
    }
    found.push({t:s[0],bad})
   }
   found.sort((a,b)=>a.bad-b.bad)
   // Moments half a second apart, not the next stride.
   const apart:typeof found=[];for(const f of found)if(apart.every(a=>Math.abs(a.t-f.t)>90))apart.push(f)
   const got=apart[Math.min(nth,apart.length-1)];tick=got.t-Math.round(off*120);near=got.bad;best=-1
  }else
  for(run.seek(0);s[0]<run.rec.ticks-20;run.seek(s[0]+4)){const d=(g.p[0]-s[1])**2+(g.p[1]-s[2])**2;if(d<close){close=d;tick=s[0]}else if(close<9&&d>close+60)break}
  const from=Math.max(40,Math.round(tick+off*120)-2*(frames-1))
  await w.reel({...o,from,lead:3})
  const lens=new T.PerspectiveCamera(fov,innerWidth/innerHeight,.05,1800),view=w.view
  run.seek(Math.round(tick+off*120));const x=s[1],z=-s[2],floor=s[33];await w.reel({...o,from,lead:3})
  lens.position.set(x-to[0]*back,floor+up,z-to[1]*back)
  // The lens stays level and is shifted, so that posts and towers stand upright.
  lens.lookAt(lens.position.x+to[0],lens.position.y,lens.position.z+to[1])
  const high=2*Math.tan(fov/2*deg),base=.5+up/back/high   // where the ground at the fence lies, from the top
  lens.setViewOffset(innerWidth,innerHeight,-innerWidth*(at-.5),-innerHeight*((1-foot)-base),innerWidth,innerHeight)
  lens.updateProjectionMatrix()
  // The big screen shows him with his name and his time, as in a round.
  const next=gates[s[24]]as{num?:number}|undefined
  const boardOf=()=>['GRE','12','Elena Vardis',horses[run.course.circuit?.mount??mount].name].join('   ')
  view.land.board((s[26]+.001).toFixed(2),String(s[27]),boardOf(),'NEXT   '+(next?.num??''))
  view.lend(lens,{focus:back,aperture:pupil,travel:undefined})
  if(bare){view.actor.root.visible=false;view.land.board('0.00','0',boardOf(),'NEXT   1')}
  const {out}=await w.more(frames,'image/png');view.lend();view.actor.root.visible=true
  return {png:out.at(-1),fence:best,miss:Math.round(near),tick}
 }
 // The rows are asked for from outside. The film page knows the ride.
 Object.assign(w,{take})
}
