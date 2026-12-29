// The part of strip.mjs that runs in the page. It rides on without a cut and
// draws every few ticks as the game does, so that a sheet shows how the lens moves.
import {hang} from '../../web/wardrobe'
import * as T from 'three'
import {PoseBuffer} from '../../web/pose'
import {open as studio} from './page'
import {Run} from '../../web/run'
import {empty} from '../../web/sim'
import {loadCore,newest} from '../../web/riding-core'
import {travel} from '../../web/travel'
import {open as shutters} from '../../web/lens'
import {nearSettled} from '../../web/near-trees'
import {coursesAt,visit,tracks,stops} from '../../content/circuit'
import {raised} from '../../content/classes'
import {dressage,schooling as source,type Course} from '../../content/courses'
import {trails} from '../../content/country'
import {neutral} from '../../content/horse'
import {traitsOf} from '../../content/horses'
import {packAssists,presets as presetHelps} from '../../content/ride-events'
import {Rider,skills} from '../riding/players'
import {asks,tests} from '../riding/asking'
import {act,type Moment} from './moments'
import {presets} from '../../web/view/presets'
import {rug} from '../../web/show/honour/rug'
import {rosette} from '../../web/show/honour/rosette'
// from: a tick, or near=[jump, metres]. every: ticks between two pictures of the
// sheet, step: ticks between two drawn frames. lead: frames drawn before the first.
// between: how far into the last tick each picture is drawn, .3 for instance, as a screen does it. Without it on whole ticks.
// open: the shutter behind the horse and in the saddle, 200 for 1/200 s.
// act: one of the moments in moments.ts, and from counts from its tick.
// rider: who rides, a name from tools/riding/players.ts, good:7 with other dice.
// tall: the Grand Prix of this arena with its highest fence that many centimetres high, in place of the
// schooling round. off=[n, seconds] begins so long before or after the n-th take-off of the ride.
// side=[ahead,up,side,ahead,up,side,opening] is a lens that goes along beside the horse, from and to.
// face=[ahead,up,side,opening] is a lens that keeps the rider's face in the middle, from so far away. It draws every picture twice.
// track: one of the courses of that town, by its number, as a player meets it there.
// horse: what he wears otherwise than the first horse of the yard, e.g. {"breast":"martingale"}.
export type Reel={horse?:Record<string,string>,site:number,cam:number,track?:number,from?:number,near?:number[],between?:number,n?:number,every?:number,step?:number,lead?:number,cols?:number,wide?:number,mount?:number,calm?:boolean,weather?:number[],evening?:boolean,night?:boolean,dist?:number,fov?:number,shake?:number,low?:boolean,note?:string,open?:number,rider?:string,act?:Moment,tall?:number,off?:number[],side?:number[],face?:number[],rug?:boolean}
let wears='{}'
export async function open(canvas:HTMLCanvasElement){
 const worn=(a:ReturnType<typeof import('../../web/pair').pair>)=>{const r=rug(a.horse,'Grand Prix','La Baule');if(r){a.root.add(r.root);a.hangs.push(r.fly,rosette(a,1).hang)}return r}
 const {view}=await studio(canvas),schooling=tracks.find(t=>t.id===source.id)!,runs:Record<string,Run>={},acts:Partial<Record<Moment,ReturnType<typeof act>>>={}
 // The dice are the same as in scripted.ts, so that a tick found there is the same moment here.
 const ride=async(c:Course,mount:number,name:string)=>{
  const [who,dice]=name.split(':') as [keyof typeof skills,string?],version=newest(c.mode),wasm=await loadCore(version),skill=skills[who],set={version,mount:{...neutral,...traitsOf(mount)}}
  // The riding of open country is older and is guided along its line, at a gallop.
  if(version<22){
   const r=new Run(wasm,c,mount%3,0,0,0,undefined,{version});while(!r.finished&&r.s[0]<120*c.limit*1.8){const m=empty();m[6]=0;if(r.s[0]<4)m[5]=1;m[1]=.6;r.step(m)}
   const d=structuredClone(r.finish(r.finished?0:6));d.c=c;return new Run(wasm,c,mount%3,0,0,0,d)
  }
  // A dressage test is ridden by somebody who asks for each figure.
  if(c.mode===1){
   const r=new Run(wasm,c,mount%3,packAssists(presetHelps.guided),0,2,undefined,set),hand=asks()
   while(!r.finished&&r.s[0]<120*700){const x=empty();hand(r.s,r.judge!,r.judge!.m,x,r.sim as never);r.step(x)}
   const d=structuredClone(r.finish(r.finished?0:6));d.c=c;return new Run(wasm,c,mount%3,d.help,0,2,d)
  }
  // Who takes his leg away: he comes down from the canter to a trot and to a walk, as in balk() of scripted.ts.
  if(name.startsWith('balk')){
   const seed=+(dice??60),[f,g,z]=[schooling.g[0],schooling.g[3],schooling.g[schooling.g.length-1]],on=(o:typeof g,v:number,num:number)=>({...o,p:[0,v] as [number,number],d:[0,1] as [number,number],num})
   const way={...schooling,spawn:[0,-38] as [number,number],yaw:0,g:[on(f,-30,0),on({...g,h:1.05+seed%4*.1},2+seed%13*.28,1),on(z,30,2)]},help=packAssists(skills.good.help)
   const r=new Run(wasm,way,0,help,0,3,undefined,{version,mount:{...neutral,courage:5+seed*37%50,trust:20+seed*53%60}});for(let i=0;i<1700&&!r.finished;i++){const m=empty();m[1]=-.3-.25*(seed%3);m[3]=.5;m[6]=help;r.step(m)}
   const d=structuredClone(r.finish(r.finished?0:6));d.c=way;return new Run(wasm,way,0,d.help,0,3,d)
  }
  const r=new Run(wasm,c,mount%3,packAssists(skill.help),0,3,undefined,set),rider=new Rider(c,skill,dice??(who==='near'?'7':'1'))
  while(!r.finished&&r.s[0]<120*c.limit*1.8)r.step(rider.ride(r.s))
  const d=structuredClone(r.finish(r.finished?0:6));d.c=c
  return new Run(wasm,c,mount%3,d.help,0,3,d)
 }
 // The courses of a town, as a player meets them there.
 const towns:Record<string,Course>={},of=(site:number,n:number)=>towns[site+':'+n]??=visit(coursesAt(site)[n],site,0,stops[site].sand)
 // The first of them with its fences at one height. The ride has to know what the town builds: over the bare course the poles that lie crossed there jumped into
 // the cups at the take-off, because the ride took them for straight ones.
 const lifted=(site:number,cm:number)=>towns[site+'+'+cm]??=visit(raised(coursesAt(site)[0],cm),site,0,stops[site].sand)
 let key=''
 const usual=shutters.ride
 // The place, the ride and the moment of a reel, and the way to draw its next picture.
 const begin=async(o:Reel,before:number)=>{
  const {site,cam,mount=0,every=6,step=every,rider='good'}=o,town=site>99?site-90:site,court=site>=300,country=site>=200&&!court,played=o.act&&(acts[o.act]??=act(await loadCore(newest(0)),o.act)),course=played?played.run.course:court?dressage(tests[site-300],''):country?trails[site-200]:o.track!==undefined?of(town,o.track):o.tall?lifted(town,o.tall):schooling
  const worn_=JSON.stringify(o.horse??{});if(worn_!==wears){wears=worn_;hang({horses:[0,1,2,3,4,5].map(()=>o.horse??{})})}
  const run=played?.run??(runs[(court||country||o.tall||o.track!==undefined?site+':'+(o.tall??'')+':'+(o.track??'')+':':'arena:')+mount+rider]??=await ride(course,mount,rider)),next=[o.act,site,mount,o.evening,o.night,o.weather,o.low,o.tall,o.track,wears].join()+run.rec.version
  if(next!==key){
   let place:Course=court||country||o.track!==undefined&&!o.evening&&!o.night?course:o.track!==undefined?visit(coursesAt(town)[o.track],town,0,stops[town].sand,!!o.night,!!o.evening):visit(played?schooling:o.tall?raised(coursesAt(town)[0],o.tall):course,site>99?site-90:site,mount,site>99?stops[site-90].sand:!!o.night||site>=5,!!o.night,!!o.evening)
   if(played){const {g,route,spawn,yaw,len}=course;place={...place,g,route,spawn,yaw,len}}
   if(o.weather){const [wet=0,rain=0,cloud=rain?1:.5,mist=0,wind=4]=o.weather;place={...place,conditions:{seed:7,hour:14,cloud,rain,wet,mist,wind:[wind,.6]}}}
   await travel(place)
   const preset=o.low?presets.performance:presets.cinematic
   view.prepare(place,mount%3,!!o.low,!o.low,false,preset);key=next
  }
  // Also when only the rider or his dice are others: he stumbled after the events of the sheet before.
  const own=(view.actor as any).way;if(own)own.ride=run.rec
  view.resize(1);view.optics.still=false;shutters.ride=o.open?1/o.open:usual;view.optics.shake=o.shake??.6
  let from=(played?.at??0)+(o.from??0)
  if(o.off){const jumps=run.rec.events.filter(e=>e.type===3);if(!jumps[o.off[0]])throw Error(`He jumps ${jumps.length} times in this ride, up to tick ${run.rec.ticks} of riding ${run.rec.version}: `+run.rec.events.slice(-3).map(e=>e.type+' at '+e.tick).join(', '));from=Math.round(jumps[o.off[0]].tick+120*o.off[1])}
  if(o.near){const g=run.course.g[o.near[0]];run.seek(0);while((g.p[0]-run.s[1])**2+(g.p[1]-run.s[2])**2>o.near[1]**2&&run.s[0]<run.rec.ticks-20)run.seek(run.s[0]+4);from=run.s[0]}
  view.reset();view.land.clear();run.seek(Math.max(0,from-before*step));run.restoreFooting(view.land.footing!.stepAt)
  const s=run.s,motion=o.between===undefined?undefined:new PoseBuffer();let shown=s
  const gl=view.r.getContext() as WebGL2RenderingContext,dot=new Uint8Array(4)
  const lens=(o.side||o.face)&&new T.PerspectiveCamera(o.side?.[6]??o.face?.[3]??30,innerWidth/innerHeight,.03,1800)
  const along=()=>{
   if(!lens)return
   if(o.face){
    const [ahead,up,side,open_=12]=o.face,eyes=(view.actor.face as T.Object3D).getWorldPosition(new T.Vector3()),s=shown,fx=Math.sin(s[3]),fz=-Math.cos(s[3])
    lens.fov=open_;lens.updateProjectionMatrix();lens.position.set(eyes.x+fx*ahead-fz*side,eyes.y+up,eyes.z+fz*ahead+fx*side);lens.lookAt(eyes);view.lend(lens,{focus:lens.position.distanceTo(eyes),aperture:.02});return
   }
   const e=o.side!,s=shown,fx=Math.sin(s[3]),fz=-Math.cos(s[3]),at=(d:number,u:number,l:number)=>new T.Vector3(s[1]+fx*d-fz*l,s[33]+u,-s[2]+fz*d+fx*l)
   lens.position.copy(at(e[0],e[1],e[2]));const to=at(e[3],e[4],e[5]);lens.lookAt(to);view.lend(lens,{focus:to.distanceTo(lens.position),aperture:.02})
  }
  if(!lens)view.lend()
  const frame=(dt=step/120):ReturnType<typeof view.draw>=>{if(o.face&&dt)frame_(dt);return frame_(o.face?0:dt)},frame_=(dt:number)=>{along();const s=shown;if(o.rug)view.actor.root.userData.rug_??=worn(view.actor);return view.draw(s,dt,s[0]/120,cam,!!o.calm,o.dist??6.1,o.fov??47,0,0,run.sinceTouchdown(s),false,false,run.prepared,run.leanAt(s),run.lookAt(s),run.rec.version,run.travelAt(s),run.shoesAt(s),run.rails)}
  const track:{t:number,pos:number[],at:number[],fov:number,aspect:number,m:number[],s:number[],ground:number,roll:number}[]=[]
  const look=()=>{const c=view.camera;c.updateMatrixWorld();track.push({t:s[0],pos:c.position.toArray(),at:c.getWorldDirection(new T.Vector3()).toArray(),fov:c.fov,aspect:c.aspect,m:new T.Matrix4().multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse).toArray(),s:[...s.slice(0,48)],ground:s[33],roll:Math.asin(c.matrixWorld.elements[1])})}
  view.syncInstances(s[0]);frame();await nearSettled()
  // Trees and turf arrive after the first look.
  frame();await new Promise(requestAnimationFrame)
  const ride_=(to:number)=>{
   while(s[0]<to&&!run.finished){motion?.previous.set(s);run.step(empty(),e=>{if(e.type===1)view.land.step(e.u,e.v,s[3],e.tick,e.limb,e.value,e.impression);if(e.type===6||e.type===5)view.jolt(e.type===5?.35:.8)})}
   if(motion)shown=motion.sample(s,o.between!,run.rec.version)
   frame();gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,dot);look()
  }
  return {run,s,from,step,every,track,frame,ride:ride_,played}
 }
 // Where the sun stands for somebody who rides that way: degrees to the right of where they look, and degrees of height.
 const sunOn=(yaw:number)=>{let to:T.Vector3|undefined;view.scene.traverseVisible(l=>{if(!to&&l instanceof T.DirectionalLight&&l.castShadow)to=l.position.clone().sub(l.target.position).normalize()});if(!to)return ''
  const fx=Math.sin(yaw),fz=-Math.cos(yaw);return `  sun ${Math.round(Math.atan2(to.z*fx-to.x*fz,to.x*fx+to.z*fz)*180/Math.PI)}, ${Math.round(Math.asin(to.y)*180/Math.PI)} high`}
 const film=async(o:Reel)=>{
  const {n=12,lead=6,cols=4,wide=480}=o,{s,from,step,every,track,ride,played}=await begin(o,lead)
  const h=Math.round(wide*innerHeight/innerWidth),sheet=document.createElement('canvas'),rows=Math.ceil(n/cols),ink=sheet.getContext('2d')!
  sheet.width=cols*wide;sheet.height=rows*h
  let last=0
  for(let k=1-lead;k<=(n-1)*every/step;k++){
   ride(from+k*step)
   if(k>=0&&k*step%every===0){
    ink.drawImage(canvas,last%cols*wide,Math.floor(last/cols)*h,wide,h)
    if(o.note!==''){ink.font='12px sans-serif';ink.fillStyle='#fff';ink.strokeStyle='#000';ink.lineWidth=3;const text=(o.note??'')+' '+(played?((s[0]-played.at)/120).toFixed(1)+' s':s[0])+'  '+s[4].toFixed(1)+' m/s'+(o.face?sunOn(s[3]):'');ink.strokeText(text,last%cols*wide+8,Math.floor(last/cols)*h+16);ink.fillText(text,last%cols*wide+8,Math.floor(last/cols)*h+16)}
    last++
   }
   await new Promise(requestAnimationFrame)
  }
  return {jpg:sheet.toDataURL('image/jpeg',.9).split(',')[1],track}
 }
 // A film: begin once, then so many pictures at a time, each as a JPEG.
 let going:Awaited<ReturnType<typeof begin>>|undefined,at=0
 const reel=async(o:Reel)=>{const lead=o.lead??4;going=await begin({...o,every:o.every??4,step:o.every??4},lead);for(at=1-lead;at<0;at++)going.ride(going.from+at*going.step);going.track.length=0;return going.from}
 const more=async(n:number,type='image/jpeg')=>{
  const out:string[]=[],g=going!
  for(let i=0;i<n;i++,at++){g.ride(g.from+at*g.step);out.push(canvas.toDataURL(type,.93).split(',')[1]);await new Promise(requestAnimationFrame)}
  return {out,track:g.track.splice(0).map(({t,pos,at,fov,roll,s})=>({t,pos,at,fov,roll,s}))}
 }
 // The moment that the film stands at, drawn once more. For edges.mjs.
 const same=(dt:number)=>going!.frame(dt)
 Object.assign(window,{film,reel,more,same,going:()=>going,view,T,runs})
}
// Pixels a second that the ground moves in the middle of the picture, 720 lines high.
// At the lower edge, beside the horse, and ten strides ahead.
export function flow(track:any[],height=720){
 const out={edge:0,horse:0,ahead:0,horizon:0,n:0},a=new T.Matrix4(),b=new T.Matrix4(),p=new T.Vector3(),q=new T.Vector3()
 for(let i=1;i<track.length;i++){
  const [u,v]=[track[i-1],track[i]],dt=(v.t-u.t)/120;if(dt<=0)continue
  a.fromArray(u.m);b.fromArray(v.m);const back=b.clone().invert()
  const ground=(x:number,y:number)=>{p.set(x,y,.5).applyMatrix4(back);const e=v.pos,d=[p.x-e[0],p.y-e[1],p.z-e[2]],k=(v.ground-e[1])/d[1];return [e[0]+d[0]*k,v.ground,e[2]+d[2]*k]}
  const moved=(w:number[])=>{p.fromArray(w).applyMatrix4(b);q.fromArray(w).applyMatrix4(a);return Math.hypot((p.x-q.x)*v.aspect,p.y-q.y)*height/2/dt}
  const s=v.s,f=[Math.sin(s[3]),-Math.cos(s[3])]
  out.edge+=moved(ground(0,-1));out.horse+=moved([s[1]-f[1]*1.2,v.ground,-s[2]+f[0]*1.2]);out.ahead+=moved([s[1]+f[0]*35,v.ground,-s[2]+f[1]*35])
  p.set(v.pos[0]+f[0]*1e5,v.pos[1],v.pos[2]+f[1]*1e5).applyMatrix4(b);out.horizon+=50-50*p.y;out.n++
 }
 for(const k of ['edge','horse','ahead','horizon'] as const)out[k]=Math.round(out[k]/out.n)
 return out
}
