import {settled} from '../../web/engine/render/pieces'
// The part of shoot.mjs and quick.mjs that runs in the page. It asks the game
// for one state and one camera and hands back the finished picture.
import {crowded,most} from './units'
import * as T from 'three'
import {loadEngine} from '../../web/engine/engine'
import {gameView} from '../../web/scene'
import {Run} from '../../web/run'
import {empty} from '../../web/sim'
import {loosely} from '../riding/loose'
import {look as grade} from '../../web/broadcast'
import {travel} from '../../web/travel'
import {hang} from '../../web/wardrobe'
import {nearSettled} from '../../web/near-trees'
import {prizeFace} from '../../web/faces/prize'
import {hymnFace} from '../../web/faces/close-up'
import {loadEngine} from '../../web/engine/engine'
import {loadRider} from '../../web/rider'
import {kitOf} from '../../web/people/ride-rivals'
import {castFor} from '../../web/faces/rival'
import {faceComes,lent} from '../../web/faces/kin'
import {relief} from '../../web/wild-relief'
import {courseAt,coursesAt,visit,tracks,stops} from '../../content/circuit'
import {floors} from '../../content/small'
import {schooling as source,dressage,xc,terrain,groundAt,type Course} from '../../content/courses'
import {trails} from '../../content/country'
import {parts as stretches} from '../../content/stretch'
import {freeId,freeRide} from '../../content/home'
import {homeCourse} from '../../content/exercises'
import {formerly,lessons,walkBefore} from '../../content/lessons'
import {yard} from '../../web/home/light'
import {neutral} from '../../content/horse'
import {traitsOf} from '../../content/horses'
import {packAssists,St,stateSize} from '../../content/ride-events'
import {Rider,skills} from '../riding/players'
import {presets} from '../../web/view/presets'
import {cropper,regionOf} from './crop'
import * as school from './school'
import {study} from '../../web/horse/pace-change'
import {told} from '../../web/people/crowd-mood'
import {tellOf} from '../../web/people/feature'
import {landingOf} from '../../web/horse/feature'
// 200 and on are the courses across the country, 300 and on their parts in the field school.
const countryOf=(site:number)=>site>=300?stretches[site-300]:trails[site-200]

type Eye={v:number[],world?:boolean,gate?:boolean,title?:boolean}
export type Ask={falls?:number,scene?:string[],prize?:number[],who?:number,rival?:string[],course?:string,hour?:number[],round?:boolean,calm?:boolean,weather?:number[],turn?:number[],feel?:number[],saved?:any,rider?:string[],site:number,tick:number,cam:number,night:boolean,evening:boolean,mount:number,eye?:Eye,near?:number[],ring?:number,title?:boolean,before?:boolean,at?:number[],home?:number[],herd?:number[],flock?:number[],done?:number,crop?:string|number[]}
export type Way={preset?:keyof typeof presets,frames:number,pace:number,low:boolean,rich:boolean,draft?:boolean,fresh?:boolean,look?:number[],yard?:unknown,crop?:string|number[],times?:number}

// Later versions of the game keep one simulation for each age of a ride.
const cores=Object.values(import.meta.glob('../../web/riding-core.ts'))[0] as undefined|(()=>Promise<{loadCore:(version:number)=>Promise<WebAssembly.Module>,newest:number|((mode:number)=>number)}>)
// What each department adds to a venue or loads for it, as the game finds it.
const added=import.meta.glob(['../../web/*/feature.ts','!../../web/speed/feature.ts'])
const plain=async()=>WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())

// Finish every single draw and add up what each thing has cost. Slower than the
// picture itself, because nothing runs side by side any more.
function slowest(r:any,settle:()=>void){
 return ()=>{
  const sums:Record<string,[number,number]>={},draw=r.renderBufferDirect,shadow=r.shadowMap.render;let pass='picture'
  const add=(k:string,t:number)=>{const q=sums[k]??=[0,0];q[0]+=t;q[1]++}
  r.shadowMap.render=(...a:unknown[])=>{const was=pass;pass='shadow';try{shadow.apply(r.shadowMap,a)}finally{pass=was}}
  r.renderBufferDirect=(camera:any,scene:any,geometry:any,material:any,object:any,group:any)=>{
   settle();const t=performance.now();draw.call(r,camera,scene,geometry,material,object,group);settle()
   let name=object.name;for(let q=object.parent;!name&&q;q=q.parent)name=q.name
   const screen=!name&&material.uniforms?.src
   add(screen?'screen '+(Object.keys(material.uniforms).filter(k=>!/^(src|pixel|depthMap|projection)$/.test(k)).join(' ')||'plain'):pass+' '+(name||material.name||material.type),performance.now()-t)
  }
  return {stop(){r.renderBufferDirect=draw;r.shadowMap.render=shadow},list:()=>Object.entries(sums).sort((a,b)=>b[1][0]-a[1][0]).slice(0,24).map(([k,[t,n]])=>k+' '+Math.round(t)+' ms in '+n)}
 }
}

export async function open(canvas:HTMLCanvasElement){
 // Lettering on boards waits for its typeface, or the first picture differs.
 // The engine as the game has it.
 await loadEngine()
 await Promise.all([600,700].map(w=>document.fonts.load(w+' 20px "Barlow Condensed"').catch(()=>[])))
 for(const [file,load] of Object.entries(added))try{await load()}catch(e){console.error(file.slice(6)+' is missing in this picture: '+(e as Error).message)}
 await loadEngine() // as the game does before it builds anything
 const view=await gameView(canvas),cut=cropper(view)
 const {contrast,colour}=grade
 const riding=await cores?.(),wasm=riding?await riding.loadCore(riding.ratedVersion??(typeof riding.newest==='function'?riding.newest(0):riding.newest)):await plain()
 const core=async(version:number)=>riding?riding.loadCore(version):wasm
 const schooling=tracks.find(t=>t.id===source.id)!
 const rides=await (await fetch('/rounds.json')).json() as any[]
 const data=rides.find(r=>r.id==='balanced')
 data.c=schooling;data.version=14
 const arena=new Run(await core(14),schooling,0,data.help,0,0,data)
 const test=rides.find(r=>r.id==='salute')
 test.c=dressage('test','Halt at X')
 const court=new Run(await core(test.version??0),test.c,0,test.help,0,0,test)
 const trace=await (await fetch('/tests/traces/xc.json')).json();trace.c=xc
 const old=await core(trace.version??0)
 // A guided round of a cross-country track, recorded so that any moment can be shown.
 const ridden=(c:any,mount:number)=>{const r=new Run(wasm,c,mount,0);while(!r.finished&&r.s[0]<120*c.limit*1.8){const m=empty();m[6]=0;if(r.s[0]<4)m[5]=1;m[1]=.12;r.step(m)}const d=structuredClone(r.rec);d.c=c;d.ticks=r.s[0];return new Run(wasm,c,mount,0,0,0,d)}
 // The arena rides above end after the first jump. This one is a whole schooling round.
 const whole=()=>{const d=rides[0];d.c=schooling;return rides_.round??=new Run(wasm,schooling,0,d.help,0,0,d)}
 // The same course by a scripted rider on the newest riding, who makes his own way.
 const played:Record<string,Run>={},play=async(c:any,mount:number,[who,seed='1',of]:string[])=>{
  const version=of?+of:typeof riding!.newest==='function'?riding!.newest(c.mode):riding!.newest,skill=skills[(who==='stop'?'near':who) as 'good'],wasm=await core(version)
  if(who==='old')return ridden(c,mount%3)
  if(who==='paces'){
   const c=school.place(),old=await core(22),d=school.teach(new Run(old,c,mount%3,school.help,0,0,undefined,{version:22,mount:{...neutral,...traitsOf(mount)}}))
   d.c=c;return new Run(old,c,mount%3,d.help,0,0,d)
  }
  const r=new Run(wasm,c,mount%3,packAssists(skill.help),0,3,undefined,{version,mount:{...neutral,...who==='stop'?{courage:5,trust:15}:traitsOf(mount)}}),rider=new Rider(c,skill,seed)
  // `stop` is a rider on a timid horse who takes all pace away before the third fence.
  const m=()=>{const k=rider.ride(r.s);if(who==='stop'&&r.s[24]===3&&r.s[21]<13&&r.s[19]<0){k[1]=-1;k[2]=0;k[3]=0;k[5]=r.s[21]<7&&r.s[5]>2?2:0}return k}
  while(!r.finished&&r.s[0]<120*c.limit*1.8)r.step(m())
  const d=structuredClone(r.finish(r.finished?0:6));d.c=c
  return new Run(wasm,c,mount%3,d.help,0,3,d)
 }
 // What is ridden at home, by its id. The newest riding makes the round.
 // Or a course of a venue, not in 10 and 11, which are places of their own here: 5:0:0:course=masters105h150.
 const homely=(id:string,site=-1):Course=>site>=0&&site<stops.length&&site!==10&&site!==11&&courseAt(site,id)?visit(courseAt(site,id)!,site,0,stops[site].sand):id===freeId?freeRide():homeCourse(id)??[...lessons,...formerly,walkBefore].find(c=>c.id===id)??(()=>{throw Error('There is no course '+id+' at home.')})()
 let field:Run|undefined,key='',run=arena,hung:string|undefined
 const rings:Run[]=[],rides_:Record<string,Run>={},visited=new Set<string>()
 // One pixel read back waits for everything that was asked before it.
 const gl=view.r.getContext() as WebGL2RenderingContext,dot=new Uint8Array(4)
 const settle=()=>{const was=gl.getParameter(gl.READ_FRAMEBUFFER_BINDING);gl.bindFramebuffer(gl.READ_FRAMEBUFFER,null);gl.finish();gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,dot);gl.bindFramebuffer(gl.READ_FRAMEBUFFER,was)}
 const watch=slowest(view.r,settle)
 const shoot=async(ask:Ask,way:Way)=>{
  let {site,tick,cam,night,evening,mount,eye,near,ring,title,at:at_,home,herd,flock,done,round,calm}=ask
  const preset=way.preset&&presets[way.preset],{low,rich}=preset??way,{frames,pace,look,draft}=way,wanted=ask.crop??way.crop
  const times:Record<string,number>={};let last=performance.now()
  const lap=(name:string)=>{if(way.times){settle();const t=performance.now();times[name]=(times[name]??0)+Math.round(t-last);last=t}}
  const t0=performance.now(),tall=innerWidth<innerHeight*1.1
  grade.contrast=look?.[0]??contrast;grade.colour=look?.[1]??colour
  const clothes=JSON.stringify(way.yard)
  if(clothes!==hung){hang(way.yard);hung=clothes;key=''}
  if(way.fresh&&key){hang(way.yard);key=''}
  const hour=ask.hour;yard.read=hour?()=>({at:hour[0],wet:hour[1]??0,week:hour[2]??19,seed:4,horses:[]}):undefined
  const next=[ask.course,hour,site,night,evening,mount,ring,low,rich,ask.weather,ask.turn,ask.rider,ask.saved?.id,round,way.preset,ask.who,ask.rival].join()
  if(next!==key){
   key='';visited.clear()
   // A small hall and a ring with a shape of its own have courses of their own, the practice tracks do not fit into them.
   const venue=site>99&&site<200?site-90:site===10||site===11?-1:site,hall=floors[venue]?coursesAt(venue)[ring??0]:undefined
   run=hall?(rides_[hall.id]??=new Run(wasm,hall,0,1)):site===10?court:site===11?(field??=new Run(old,xc,0,trace.help,0,0,trace)):site>=200?(rides_[site+':'+mount]??=ridden(countryOf(site),mount%3)):ring===undefined?round?whole():arena:(rings[ring]??=new Run(wasm,tracks[ring],0,1))
   if(ask.course)run=played[[ask.course,mount,ask.rider].join()]??=await play(homely(ask.course,site),mount,ask.rider??['good'])
   else if(ask.rider)run=played[[site>=200?site:hall?'at '+venue:'',ring,mount,ask.rider].join()]??=await play(hall??(site>=200?countryOf(site):ring===undefined?schooling:tracks[ring]),mount,ask.rider)
   if(ask.saved){const d=ask.saved;run=played[d.id]??=new Run(await core(d.version),d.c,d.horse,d.help,d.fatigue,d.start,d)}
   // Bypass the software compaction so this matches a real GPU.
   let place:Course=site>=200?countryOf(site):site===11?xc:site===10?test.c:visit((ask.saved&&courseAt(site,ask.saved.c.id))??hall??(ring===undefined?schooling:tracks[ring]),site>99?site-90:site,mount,site>99?stops[site-90].sand:night?stops[site].sand:site>=5,night,evening)
   if(ask.course)place=homely(ask.course,site)
   // The weather hangs on the course. A ride without water is built as ever.
   if(ask.weather||ask.turn){
    const [wet=0,rain=0,cloud=rain?1:.5,mist=0,wind=4,hour=14]=ask.weather??[],[from,to,then=0,clouds=then?1:.4]=ask.turn??[]
    place={...place,conditions:{seed:7,hour,cloud,rain,wet,mist,wind:[wind,.6],...(ask.turn?{change:{from,to,rain:then,cloud:clouds}}:{})}}
   }
   // Somebody else in the saddle. The three rivals are not loaded with the game.
   lent.clear()
   if(ask.rival){
    const [name,team='']=ask.rival,{who,kit}=castFor(name,-1,team);lent.set(who,kit);while(faceComes(who,kit.like))await new Promise(f=>setTimeout(f,20))
    place={...place,entry:{mount,rider:who,name,team,horse:''}}
   }
   if(ask.who!==undefined){await loadRider(ask.who);place={...place,entry:{mount,rider:ask.who,name:kitOf(ask.who)?.name??'',team:kitOf(ask.who)?.team??'NED',horse:''}}}
   await travel(place)
   lap('load the venue')
   view.prepare(place,mount%3,low,rich&&!low,false,preset)
   // What is drawn of a mesh from here is chosen by itself, once its pieces are made.
   await settled()
   lap('build the venue')
   key=next
  }
  const t1=performance.now(),known=visited.has(key)
  view.resize(1)
  await new Promise(requestAnimationFrame)
  if(known){
   // Trees and flower beds change their detail a little late, so that nothing
   // flickers in a ride. The last camera must not decide what this one gets.
   if(!run.course.land){const above=new T.PerspectiveCamera(50,1);above.position.y=50;above.rotation.x=-Math.PI/2;view.land.beds.select(above,1e7)}
   view.scene.traverse((o:any)=>{if(typeof o.userData.close==='function')o.userData.close(view.camera,.5,1)}) // the suit has a yes or no of this name
  }
  // Falls, spooks and stops are told by the ride. The old rides of the fixed views have none.
  view.actor.way.ride=run.version>=22||site>=200?run.rec:undefined
  // The public knows the same, and what goes on around the ride.
  const heard=ask.saved?tellOf(run):undefined,scene=ask.scene?{what:ask.scene[0] as 'arrives'|'prizes',age:Number(ask.scene[1]),...(ask.scene[0]==='arrives'?{sees:Number(ask.scene[1])}:{greeted:Number(ask.scene[2]??99),...(ask.scene[3]?{wins:[Number(ask.scene[3]),Number(ask.scene[4])] as const,quiet:ask.scene[5]==='hymn',lap:ask.scene[5]==='lap'?Number(ask.scene[1])-Number(ask.scene[4])-3:-1}:{})})}:undefined;told.of=()=>heard;told.scene=()=>scene
  if((ask.saved as {loose?:boolean}|undefined)?.loose)loosely(run)
  run.seek(tick);view.actor.way.crash=run.crash
  let s=run.s
  study.off=!!ask.before
  // Ride on until this many metres are left to a numbered jump.
  if(near){
   const g=run.course.g[near[0]]
   while((g.p[0]-s[1])**2+(g.p[1]-s[2])**2>near[1]**2&&s[0]<run.rec.ticks-20)run.seek(s[0]+20)
  }
  // Ride on until a flock takes off, then for this many seconds. A negative time looks at it at rest.
  let stride=pace
  const country=()=>view.scene.getObjectByName('Countryside')!.userData
  if(flock){
   const k=country().flocks[flock[0]];if(!k)throw Error('There is no such flock here.')
   if(flock[1]>=0){run.seek(0);s=run.s;while(Math.hypot(k.x-s[1]-.9*s[4]*Math.sin(s[3]),k.v-s[2]-.9*s[4]*Math.cos(s[3]))>k.alarm*.8&&s[0]<run.rec.ticks-20){run.seek(s[0]+8);s=run.s};stride=Math.round(flock[1]*120/(frames-1));run.seek(s[0]+stride*(frames-1));s=run.s}
   else{const n=flock[2]??5,a=flock[3]??0,R_=relief(run.course),x=k.x+n*Math.cos(a),v=k.v+n*Math.sin(a);at_??=[14,20];eye={world:true,v:[x,Math.max(R_.height(x,v),-.1)+1.2,-v,k.x,Math.max(R_.height(k.x,k.v),-.1)+.2,-k.v,flock[4]??40]}}
  }
  // Stand the pair in stride this many metres before any jump of the field.
  if(at_){
   s=s.slice();const g=run.course.g[at_[0]],[u,v]=g.d
   s[1]=g.p[0]-u*at_[1];s[2]=g.p[1]-v*at_[1];s[3]=Math.atan2(u,v);s[33]=run.course.mode===2?groundAt(run.course,s[1],s[2]):0
  }
  // Pretend that the round ended clear this many seconds ago.
  // Something happens to horse and rider that this ride does not know: number of the event in
  // content/ride-events.ts, strength, side, and how many seconds ago. After a fall the lens
  // is counted from where the horse was then.
  let from:Float32Array|undefined
  const feel=(v:Float32Array)=>{
   if(!ask.feel)return v
   const [type,value,side,ago]=ask.feel,w=new Float32Array(stateSize);w.set(v)
   if(!from){const now=v[0];run.seek(now-Math.round(ago*120));from=run.s.slice();run.seek(now)}
   const t=(w[0]-from[0])/120,events=[{type,value,side,limb:1,tick:from[0],approach:[from[1],from[2],from[3],from[4],from[33],from[7],from[8]]}]
   w[St.Tank]=w[St.Seat]=1;w[St.LookAt]=-1
   if(t>=0){
    if(type===29){w[St.Seat]=1-value/1.7*Math.exp(-.52*t);w[St.Lean]=side*value*Math.exp(-.9*t)}
    if(type===27)w[St.Irons]=side>0?2:1
    if(type===30){w[St.Down]=t+1/120;w[St.DownSide]=side}
   }
   view.actor.way.ride={events,c:run.course,version:22};return w
  }
  if(ask.saved&&s[St.Down]>0){const now=s[0];run.seek(now-Math.round(s[St.Down]*120));from=run.s.slice();run.seek(now)}
  // With a scene the clock of the public goes on, or the near ones would stand as they did in the last picture.
  const over=(v:Float32Array)=>{v=feel(v);if(scene){v=v.slice();v[0]+=Math.round(scene.age*120)}if(done===undefined)return v;v=v.slice();v[0]+=Math.round(done*120);v[24]=run.course.g.length-1;v[19]=-1;if(!ask.saved)v.fill(0,64,64+run.course.g.length);return v};s=over(s)
  if(title){s=s.slice();s.set(new Run(wasm,schooling,0,1).s);s[1]=-12;s[2]=-7;s[3]=(window as any).heading??1.9;eye??={title,v:[2.44,1.81,-2.05,tall?1.035:1.161,1.795,-.02,tall?42:Math.min(37,45*innerHeight/innerWidth)]}}
  const light=view.scene.userData,lit=look?.[2]??1
  if(lit!==(light.rated??1)){light.exposure*=lit/(light.rated??1);light.rated=lit}
  // The horse carries itself as in this ride, where it knows how to.
  const own=(view.actor as any).way;if(own&&!ask.feel){own.ride=run.rec;run.seek(s[0]);own.landed=landingOf(run)?.footing;own.footed=run.footing;own.crash=run.crash}
  // The face of the prize-giving: place, and seconds since the name fell. Place 0 is the winner in the hymn.
  if(ask.prize)view.actor.root.userData.mien=ask.prize[0]?prizeFace(ask.prize[1]+3,ask.prize[1],ask.prize[0],run.course.entry?.name??''):hymnFace(ask.prize[1],run.course.entry?.name??'');else delete view.actor.root.userData.mien
  // A still, however few frames it gathers.
  view.optics.still=true
  view.reset();view.land.clear();run.restoreFooting(view.land.footing!.stepAt)
  view.land.board(s[26].toFixed(2),String(run.score),'GRE  124  ELENA VARDIS',run===court?'HALT AT X':'NEXT   '+s[24])
  // He falls here, whatever this ride says. At the end of a ride that he has lost by a slip or a stumble it is that fall. What went before is drawn first, so that he falls with the speed of his legs.
  if(ask.falls!==undefined&&own){
   const at=s[0],index=s[24];for(const t of [at-2,at-1]){run.seek(t);view.actor.pose(run.s,t/120,0,Infinity,false,run.prepared,run.leanAt(run.s),run.lookAt(),run.rec.version,run.shoesAt())}
   run.seek(at);s=run.s.slice();if(s[29]!==5)own.ride={...run.rec,events:[...run.rec.events.filter(e=>e.tick<=at),{type:14,tick:at,index,limb:3,value:0}]};s[29]=5
  }
  const go=()=>view.draw(s,1/120,s[0]/120+(ask.falls??0),cam,!!calm,6.1,47,0,0,done??run.landingAt(s),false,false,run.prepared,run.leanAt(s),run.lookAt(),run.rec.version,run.travelAt(),run.shoesAt(),run.rails)
  if(eye?.gate){
   const [n,ahead,up,side,fov,aim=.6]=eye.v,g=run.course.g[n%run.course.g.length],[u,v]=g.d
   const y=run===field?terrain(g.p[0],g.p[1]):run.course.mode===2?relief(run.course).height(g.p[0],g.p[1]):0
   eye={world:true,v:[g.p[0]-u*ahead+v*side,up+y,-(g.p[1]-v*ahead-u*side),g.p[0],aim+y,-g.p[1],fov]}
  }
  if(herd){
   const h=country().herds[herd[0]],n=herd[1]??18,R_=relief(run.course),a=herd[2]??0,x=h.x+n*Math.cos(a),v=h.v+n*Math.sin(a);eye={world:true,v:[x,R_.height(x,v)+1.7,-v,h.x,R_.height(h.x,h.v)+.8,-h.v,herd[3]??38]}
  }
  if(home){
   // Stand in front of a house beside the track: which one, how far off, how far to the side.
   const R=run.course.route!,list=country().homes.map((h:any)=>{let d=1e9,at;for(const [x,v] of R){const q=Math.hypot(x-h.x,v+h.z);if(q<d){d=q;at=[x,-v]}}return {...h,d,at}}).sort((a:any,b:any)=>a.d-b.d)
   const h=list[home[0]],n=home[1]??26,o=home[2]??8,ux=Math.sin(h.turn),uz=Math.cos(h.turn),x=h.x+ux*n-uz*o,z=h.z+uz*n+ux*o,R_=relief(run.course)
   eye={world:true,v:[x,R_.height(x,-z)+1.9,z,h.x,h.y+3,h.z,home[3]??52]}
  }
  const lens=eye&&new T.PerspectiveCamera(eye.v[6],innerWidth/innerHeight,.03,1800)
  if(eye?.title)lens!.setViewOffset(innerWidth,innerHeight,-innerWidth*(tall?.117:.191),tall?innerHeight*.248:0,innerWidth,innerHeight)
  const end=run.s[0],still=at_||title||ask.falls!==undefined
  const aim=()=>{
   if(!eye||!lens)return
   const e=eye.v,o=(ask.saved||ask.feel?.[0]===30)&&from||s,fx=Math.sin(o[3]),fz=-Math.cos(o[3])
   const at=(d:number,u:number,l:number):[number,number,number]=>eye!.world?[d,u,l]:[o[1]+fx*d-fz*l,o[33]+u,-o[2]+fz*d+fx*l]
   lens.position.set(...at(e[0],e[1],e[2]));lens.lookAt(...at(e[3],e[4],e[5]))
   const to=at(e[3],e[4],e[5])
   // The picture begins as far from the lens as it does in the game (web/scene.ts). Three centimetres left so few steps of depth for the
   // far end of a ring that windows and letters there sank into their walls.
   lens.near=Math.min(.22,Math.max(.03,.05*Math.hypot(...to.map((v,i)=>v-lens.position.toArray()[i]))));lens.updateProjectionMatrix()
   view.lend(lens,{focus:Math.hypot(...to.map((v,i)=>v-lens.position.toArray()[i])),aperture:e[7]??.02,...(e[8]?{travel:undefined}:{})})
  }
  Object.assign(window,{again:go,view})
  // A film: ride so many ticks further and draw one picture from a place in the world. For tools/interface/film.mjs.
  // beside: the place is counted from the horse, as with eye=.
  Object.assign(window,{roll(ticks:number,v:number[],from?:number,beside=false){
   if(from!==undefined)run.seek(from)
   for(let i=0;i<ticks;i++)run.step(empty(),e=>{if(e.type===1)view.land.step(e.u,e.v,run.s[3],e.tick,e.limb,e.value,e.impression)})
   s=over(run.s);eye={world:!beside,v};aim();go();return canvas.toDataURL('image/jpeg',.96).split(',')[1]
  }})
  let part:ReturnType<typeof regionOf>|undefined
  const top=way.times===2?watch():undefined
  try{
   if(wanted!==undefined){
    // A small picture of the whole view comes first. It tells where the
    // subject is, how bright the view is, and what glows outside the part.
    aim();if(!known){go();await nearSettled()}
    view.resize(.5);cut.measure(go);part=regionOf(view,lens??view.camera,wanted,run,s);view.resize(1)
    cut.begin(part)
    lap('measure the whole view')
    aim();view.reset();go();await new Promise(requestAnimationFrame)
   }else if(!draft||!known){
    // The trees beside the horse arrive after the first look at them.
    go();lap('first draw');await nearSettled();await new Promise(requestAnimationFrame)
   }
   // Water that mirrors its surroundings took its picture of them before the last trees and boards had come in.
   view.scene.traverse((o:any)=>o.userData.mirrored?.())
   for(let f=frames-1;f>=0;f--){
    if(!still){
     run.seek(end-stride*f)
     // Water, sand and turf thrown up in the last half second.
     if(f===frames-1){
      const to=run.s[0];run.seek(Math.max(0,to-66))
      while(run.s[0]<to)run.step(empty(),e=>{if(e.type===1)view.land.step(e.u,e.v,run.s[3],e.tick,e.limb,e.value,e.impression)})
     }
     s=over(run.s)
    }
    aim()
    go()
    lap('frames')
   }
  }finally{view.lend();cut.end();top?.stop()}
  visited.add(key)
  const png=part?cut.read(part):canvas.toDataURL('image/png').split(',')[1]
  lap('png')
  const info=view.r.info.render as any
  if('getContext' in view.r)for(const q of crowded(view.r as T.WebGLRenderer))console.error(`A shader reads ${q.n} pictures, a graphics card reads ${most}: ${q.names.join(', ')}`)
  return {png,prep:Math.round(t1-t0),ms:Math.round(performance.now()-t1),calls:info.drawCalls??info.calls,tris:info.triangles,horse:[s[1],s[33],-s[2],s[3]],...(part?{crop:[part.x,part.y,part.w,part.h]}:{}),...(way.times?{times}:{}),...(top?{slowest:top.list()}:{})}
 }
 Object.assign(window,{view,shoot})
 return {shoot,view}
}
