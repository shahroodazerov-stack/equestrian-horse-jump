// The prize-giving. After a class in which you won a rosette the horses
// come back in: the winner in front, a rosette on each bridle, a salute to the
// stand, and the lap of honour. Under half a minute in six shots. Any press goes on
// to the page of the result, and it comes once for each ride.
//
// results() asks here first (web/app/pages/results.ts). Nothing of it exists while
// anybody rides: the other two pairs are made when it begins and dropped at its end.
import {PerspectiveCamera} from 'three'
import type {Mesh,Object3D,InstancedBufferAttribute,DirectionalLight,Data3DTexture} from 'three'
import {tr} from '../../../content/text'
import type {Course} from '../../../content/courses'
import {btn,el,ui} from '../../ui'
import {coreOf} from '../../riding-core'
import {lookOf} from '../../wardrobe'
import {on} from '../../app/actions'
import {page} from '../../app/flow'
import {mountOf,ordinal,teamFlag} from '../../app/format'
import {results} from '../../app/pages/results'
import {canDraw,discardDraw} from '../../app/preview'
import {onRide} from '../../app/ride/listen'
import {onScreen} from '../../app/screens'
import {app,canvas} from '../../app/state'
import {rider} from '../../interface/names'
import {prizeFace} from '../../faces/prize'
import {attend,fetchGivers,giversPending} from '../../people/givers'
import {firstView} from '../../present'
import {onVenue} from '../../venue/parts'
import {contactShadows} from '../../venue/shade'
import {through} from '../replay/film'
import {close as shut,closed,closing,open as lift} from '../replay/wipe'
import type {At} from '../replay/stock'
import {aloud,announcer,shelf} from '../voice/shared'
import {calls,shots,type Spoken} from './calls'
import {brief,full,lapping,lasts,still,type Cut} from './cuts'
import {coatOf,fetching,friend,ready,type Friend} from './company'
import {Marcher,bare,gap,standing} from './march'
import {along,beside,enough,eyeAt,fullest,lane,parade,post,wide,type Lane,type Parade,type Post} from './place'
import {rosette} from './rosette'
import {rug} from './rug'
import {ended,fromCareer,fromOutcome,holds,takes,waits,type Honour} from './when'
import './honour.css'

// The music of the prize-giving goes here. It gets the seconds that it has, and gives
// back how to end it before that. Until there is music of our own, nothing plays.
export let anthem=(_seconds:number):(()=>void)=>()=>{}
export const setAnthem=(play:typeof anthem)=>{anthem=play}

type One={who:Honour['in'][number],s:Float32Array,run?:Marcher,friend?:Friend,ribbon?:ReturnType<typeof rosette>,rug?:ReturnType<typeof rug>,shade?:(s:Float32Array,shoes?:number[])=>void,marks?:Object3D[],seed:number}
type Show={honour:Honour,course:Course,cuts:Cut[],at:number,cut:number,built:number,painted:number,ticks:number,carry:number,ones:One[],people?:ReturnType<typeof attend>,ground:Parade,lane:Lane,post:Post,eye:PerspectiveCamera,loose:(()=>void)[],drawn:boolean,toned:number,said:Spoken[],called:number,clapped:number,
 // The names that are not on the screen yet, with the second of this shot at which they come.
 waiting:{el:HTMLElement,at:number}[]}
let show:Show|undefined,next:Show|undefined,sun:DirectionalLight|undefined
let able=false
void ready().then(()=>{able=true})
const {sin,cos,min,max,hypot,PI}=Math
const ease=(t:number)=>{const u=max(0,min(1,t));return u*u*(3-2*u)}

// A ride that ended a moment ago, and the page that asks for its result.
onRide({end:ride=>ended(ride.id)})
const fits=(c:Course)=>(c.mode===0||c.mode===3)&&!c.land&&app.lessonAt<0&&!app.rehearsal
function due():Honour|undefined{
 const r=app.lastResult;if(!r||!fits(app.course))return
 // Whoever came off in the jump-off does not ride in with the others.
 if([5,8].includes(r.result.status))return
 return app.course.entry?fromCareer(app.disk.career):fromOutcome(app.outcome)
}
// Called before the page of the result opens. True while the ceremony takes its place.
export function ceremony():boolean{
 if(show){close();return false}
 const w=next,h=takes(app.lastResult?.id)?w?.honour??due():undefined;next=undefined;if(!h){if(w)drop(w);return false}
 open(w??made(h));holds(app.lastResult!.id);return true
}
// The class, if there is a prize to give after this ride.
export const ahead=()=>next?.honour.class??(waits(app.lastResult?.id)?due()?.class:undefined)
// While the pair still canters away: the first of the others is made and stays unseen.
export function prepare(){
 if(next||!able||!ahead())return
 if(!app.view.software||held)void fetchGivers()
 next=made(due()!);const k=next.ones.findIndex(o=>!o.who.you);if(k>=0&&!fetching(next.ones[k].who.name))join(next,k)
}
onRide({begin(){if(next)drop(next);next=undefined},leave(){queueMicrotask(()=>{if(next&&app.screen!=='honour'){drop(next);next=undefined}})}})
const go=()=>{if(show&&show.at>.7)results()}
const press=(e:Event)=>{
 if(!show)return
 // Not the keys that belong to the computer: a picture of the screen is not a farewell.
 if(e instanceof KeyboardEvent&&(e.repeat||/^(Shift|Control|Alt|Meta|CapsLock|PrintScreen|Tab|F\d+|Audio.*)$/.test(e.key)))return
 e.preventDefault();e.stopImmediatePropagation();go()
}
on('onward',go)

function made(honour:Honour):Show{
 const {course}=app,seats=app.view.scene.getObjectByName('Seated public') as Mesh|undefined
 const best=seats?fullest((seats.geometry.getAttribute('place') as InstancedBufferAttribute).array):1
 let way=lane(course,best);if(way.room<1.4){const other=lane(course,best===1?-1:1);if(other.room>way.room)way=other}
 // Without a free lane nobody canters, and without a free view the tripod stays at home.
 const place=post(course,way,26,56),heard=aloud(),said=calls(honour,(c,t)=>heard?announcer.long(c,t):undefined)
 const cuts=app.cfg.reduced?still:app.view.software&&!held?brief:shots(honour,said).filter(q=>!lapping(q.shot)||way.room>=enough&&(q.shot!=='post'||place.room>=-.15))
 return {honour,course,cuts,at:0,cut:-1,built:0,painted:0,ticks:app.run.s[0],carry:0,ones:honour.in.map((who,i)=>({who,s:new Float32Array(0),seed:i})),ground:parade(course,best,honour.in.length),lane:way,post:place,eye:new PerspectiveCamera(30,1,.04,1800),loose:[],drawn:false,toned:-1,said:cuts===still||cuts===brief?said.filter(q=>q.who===honour.mine).map(q=>({...q,at:.35,until:q.until-q.at+.35})):said,called:0,clapped:0,waiting:[]}
}
function open(w:Show){
 const {honour,cuts}=w
 void shelf.warm();page('honour','results');show=w;w.ticks=app.run.s[0];for(const o of w.ones)seen(o,true)
 if(!app.cfg.reduced&&!closing())shut(canvas,honour.class)
 ui.innerHTML=`<div class="honour"><div id="plate" role="status"></div><div class="on">${btn('onward',tr`Continue`)}</div></div>`
 for(const k of ['keydown','click'])addEventListener(k,press,{capture:true})
 w.loose.push(anthem(lasts(cuts)))
 app.lastView=0
}
function close(){
 const w=show;if(!w)return
 show=undefined
 for(const k of ['keydown','click'])removeEventListener(k,press,{capture:true})
 drop(w);lift();announcer.stop();delete app.view.actor.root.userData.mien
 app.view.lend();app.view.reset();app.view.land.clear();app.audio.endRide()
}
function drop(w:Show){w.people?.drop();for(const f of w.loose)f();for(const o of w.ones){o.ribbon?.drop();o.rug?.drop();o.friend?.drop()}}
// One piece for each picture of the display, behind the bars: first the pairs, then
// the lap. The place in the list decides the rank, your own pair is the one of the scene.
function build(w:Show){
 if(w.ones.some(q=>!q.who.you&&fetching(q.who.name)))return true
 const {ones,course:c}=w,k=w.built++,rec=app.lastResult
 if(ones[k]){if(!ones[k].s.length&&(w.cuts!==still||ones[k].who.you))join(w,k);return true}
 // The people who hand over the prize, beside your horse.
 if(!w.people&&(!app.view.software||held)){if(giversPending())return true;const o=ones[w.honour.mine];w.people=attend(app.view.scene,{actor:o.friend?.actor??app.view.actor,ribbon:o.ribbon,place:o.who.place,s:o.s,cuts:w.cuts})}
 if(w.cuts.some(q=>lapping(q.shot)))for(const [i,q] of ones.entries())q.run??=new Marcher(coreOf(rec.version),bare(c),q.who.you?app.horse:(app.horse+1+i)%3,rec.version,rec.help,w.lane,16+(ones.length-1-i)*gap,i*23)
 return false
}
function join(w:Show,k:number){
 const {ones,honour:h,course:c}=w,view=app.view,rec=app.lastResult,o=ones[k]
 o.s=standing(coreOf(rec.version),bare(c),c.entry?0:app.horse,rec.version,w.ground.slots[k])
 if(!o.who.you){
  const taken=[c.entry?lookOf(c.entry.mount).horse.coat:lookOf(mountOf(c,app.horse)).horse.coat],model=view.models()
  for(const q of ones.slice(0,k))if(!q.who.you)taken.push(coatOf(q.who,taken))
  o.friend=friend(view.scene,model.light??model.full,c,o.who,taken,view.land.indirect as Data3DTexture|undefined)
  const from=view.scene.children.length;o.shade=contactShadows(view.scene,c,c.mode!==2,!!view.land.court)
  o.marks=view.scene.children.slice(from);w.loose.push(()=>{for(const m of o.marks as Mesh[]){view.scene.remove(m);m.geometry.dispose();(m.material as {dispose:()=>void}).dispose()}})
  seen(o,w===show)
 }
 const actor=o.friend?.actor??view.actor
 o.ribbon=rosette(actor,o.who.place)
 if(o.who.place===1){o.rug=rug(actor.horse,h.class,h.city,c.circuit?.site??0);if(o.rug)actor.root.add(o.rug.root)}
}
// Whoever is made ahead of time is not in the picture yet.
const seen=(o:One,on:boolean)=>{if(o.friend)o.friend.actor.root.visible=on;for(const m of o.marks??[])m.visible=on}
const cut=(w:Show)=>w.cuts[w.cut],lap=(w:Show)=>w.cuts.find(q=>lapping(q.shot))?.shot
// Which lines stand in the picture. The last shots belong to the horses.
function plate(w:Show){
 const h=w.honour,me=h.in[h.mine],box=el('plate'),name=cut(w).shot,first=lap(w)
 // Names as the sport writes them: the family name in capitals.
 const at=(q:Honour['in'][number])=>ordinal(q.place).toLocaleUpperCase()
 // A name comes when it is called: so many seconds after the change to this shot. One
 // that is called later than this shot lasts has no place in it.
 const from=w.cuts.slice(0,w.cut).reduce((t,c)=>t+c.long,0),plain=w.cuts===still||w.cuts===brief||!!h.side
 const due=(who:number)=>{if(plain)return .2+.2*who;const c=w.said.find(q=>q.who===who);return c?max(0,c.at+(c.until-c.at)*(h.in[who].place===1?.5:.3)-from):.3+.35*(h.in.length-1-who)},soon=(who:number)=>due(who)<cut(w).long-.6
 const row=(q:Honour['in'][number],i:number)=>`<div class="row${q.you?' me':''}" data-at="${due(i).toFixed(2)}"><i>${at(q)}</i>${teamFlag(q.team)}<b>${rider(q.name)}</b><span>${q.horse}</span></div>`
 const big=(i:number)=>{const q=h.in[i];return soon(i)?`<div class="one" data-at="${due(i).toFixed(2)}"><i class="big">${at(q)}</i><b>${rider(q.name)}</b><span>${teamFlag(q.team)}${q.horse}</span></div>`:''}
 const text=name==='line'?`${h.side||w.cuts===still?`<small>${h.side??h.class}</small>`:''}${h.in.map((q,i)=>soon(i)?row(q,i):'').join('')}`:
  name==='you'?big(h.mine)+(w.cuts.length>2?'':h.lines.map(l=>`<p>${l}</p>`).join('')):
  name==='salute'?big(0)+(first?'':`<p>${h.lines[0]}</p>`):name===first?`<p>${h.lines[0]}</p>`:name==='lead'?`<p>${h.lines[1]}</p>`:''
 box.className=name;box.innerHTML=text;box.hidden=!text
 w.waiting=[...box.querySelectorAll<HTMLElement>('[data-at]')].map(e=>({el:e,at:+e.dataset.at!}))
}
// White letters on grass and in the evening, black ones on pale sand: what lies under
// them decides, once for each shot.
const under=document.createElement('canvas');under.width=12;under.height=6
function tone(){
 const box=el('plate'),b=box.getBoundingClientRect(),g=under.getContext('2d',{willReadFrequently:true}),kx=canvas.width/innerWidth,ky=canvas.height/innerHeight;if(!b.width||!g)return
 try{
  g.drawImage(canvas,b.left*kx,b.top*ky,b.width*kx,b.height*ky,0,0,12,6)
  const d=g.getImageData(0,0,12,6).data;let light=0;for(let i=0;i<d.length;i+=4)light+=.21*(d[i]/255)**2.2+.72*(d[i+1]/255)**2.2+.07*(d[i+2]/255)**2.2
  box.classList.toggle('dark',light/72>.24)
 }catch{/* A picture that cannot be read keeps white letters. */}
}
const heading=(s:Float32Array)=>[sin(s[3]),-cos(s[3])]
// Where the lens stands and what it looks at. `t` runs from 0 to 1 through the shot.
function frame(w:Show,t:number,aspect:number):{at:At,to:At,fov:number,open:number}{
 const {slots}=w.ground,mine=w.ones[w.honour.mine],slim=aspect<1,name=cut(w).shot,u=ease(t),s=mine.s
 // The angle that shows so many metres above and below, and to each side.
 const lens=(at:At,to:At,tall:number,half:number)=>2*Math.atan(max(tall,half/aspect)/hypot(at[0]-to[0],at[1]-to[1],at[2]-to[2]))*180/PI
 if(name==='line'){
  // They stand above and to the right of the list of names.
  const more=slots.length>3?1:0,at=eyeAt(slots[0],wide[0]-.9*u,wide[1]-.6-1.1*u+1.6*more,wide[2]),to=eyeAt(slots[0],-.9,(slim?0:-1.05)+2.1*more,slim?1.0:.98);return {at,to,fov:lens(at,to,2.05,(slim?3.6:4.9)+1.5*more),open:.012}
 }
 if(name==='you'){
  // Head, rosette and rider, on the right of the words. The lens rises a little from the
  // horse to the face.
  const q=slots[w.honour.mine],at=eyeAt(q,3.5-.15*u,2.55,1.62+.1*u),aim=eyeAt(q,.62-.12*u,-.02,1.86+.08*u),k=slim?0:.42*1.05/hypot(at[0]-aim[0],at[2]-aim[2]),to:At=[aim[0]+k*(aim[2]-at[2]),aim[1],aim[2]-k*(aim[0]-at[0])];return {at,to,fov:lens(at,to,.80,slim?.62:1.05),open:.022}
 }
 if(name==='salute'){
  // From the right, where the arm goes down.
  const at=eyeAt(slots[0],6.2,-3.3+.9*u,1.5),to=eyeAt(slots[0],-.75,.25,1.42);return {at,to,fov:lens(at,to,1.75,slim?2.5:3.7),open:.016}
 }
 if(name==='post'){
  // It follows the first and lets the second come into the picture behind.
  const a=w.ones[0].s,[x,z]=heading(a),back=1.4+.9*u,to:At=[a[1]-x*back,1.35,-a[2]-z*back],at=w.post.at;return {at,to,fov:min(44,lens(at,to,2.2,slim?2.8:5.2)),open:.02}
 }
 const d=mine.run!.at
 if(name==='lead'){
  // Low in front of him and a little inside, on a way as smooth as his.
  const c=along(w.lane.way,d+5.3-.5*u),off=min(1.7,max(.5,w.lane.room-.9)),p=beside(c.p,c.yaw,0,off),at:At=[p[0],.82,-p[1]],[x,z]=heading(s),to:At=[s[1]+x*.35,1.52,-s[2]+z*.35]
  return {at,to,fov:lens(at,to,1.42,slim?1.1:2.2),open:.02}
 }
 // Behind the shoulder, with the stand rising in front.
 const c=along(w.lane.way,d-2.15),p=beside(c.p,c.yaw,0,min(1.15,max(.5,w.lane.room-.8))),q=beside([s[1],s[2]],s[3],12,-6.2-2.6*u)
 return {at:[p[0],2.62,-p[1]],to:[q[0],2.95,-q[1]],fov:slim?62:48,open:.008}
}
// The shadow of the sun reaches fourteen metres. It has to hold all of them.
onVenue('honour',({sun:key})=>{sun=key;return {update(s){
 const w=show,i=w?w.cut:-1;if(!w||i<0||!sun)return
 const list=w.ones.filter(o=>o.s.length),n=list.length,x=list.reduce((a,o)=>a+o.s[1],0)/n-s[1]-5*sin(s[3]),z=-list.reduce((a,o)=>a+o.s[2],0)/n+s[2]+5*cos(s[3])
 sun.target.position.x+=x;sun.target.position.z+=z;sun.position.x+=x;sun.position.z+=z;sun.target.updateMatrixWorld()
}}})
const lapClap={from:13,beat:1.7375/4}
// The clock and the horses go on by so many seconds. False when it is over.
function advance(w:Show,step:number){
 w.at+=step;w.ticks+=step*120;w.carry+=step*120
 let from=0;const was=w.cut;w.cut=w.cuts.findIndex(c=>{from+=c.long;return w.at<from})
 if(w.cut<0){w.cut=was;return false}
 // His voice, and the hands of the stand when he has said the name.
 const q=w.said[w.called],r=w.said[w.clapped]
 if(q&&w.at>=q.at){w.called++;if(!held&&aloud())void announcer.say(q.call,q.told)}
 if(r&&w.at>=r.until-.7){w.clapped++;const {place,team}=w.honour.in[r.who];app.audio.farewell({clean:true,faults:0,lead:place===1,home:team===w.honour.nation})}
 if(w.cut!==was){plate(w);if(cut(w).shot===lap(w))app.audio.farewell({clean:true,faults:0,lead:true,home:w.honour.in[0].team===w.honour.nation})}
 // From here on the stand claps in time, to the end. The hands that are seen do the same.
 if(w.at>=lapClap.from&&w.at-step<lapClap.from){const left=w.cuts.reduce((n,c)=>n+c.long,0)-w.at;if(left>2)app.audio.inTime(w.course,lapClap.beat,Math.floor(left/lapClap.beat),w.ones.length)}
 if(!lapping(cut(w).shot)){w.carry=0;return true}
 for(;w.carry>=1;w.carry--)for(const [i,o] of w.ones.entries())o.run!.tick(i?w.ones[i-1].run!.at:undefined,e=>{
  if(e.type!==1)return
  // Every horse has a clock. For the ear there is one.
  const s=o.run!.run.s,tick=Math.floor(w.ticks-w.carry);app.view.land.step(e.u,e.v,s[3],tick,e.limb,e.value,e.impression);app.audio.play({...e,tick},w.course,s,app.horse)
 })
 app.audio.flush(w.ticks,w.course)
 return true
}
function draw(w:Show,now:number,dt:number){
 const name=cut(w).shot,begun=w.cuts.slice(0,w.cut).reduce((t,c)=>t+c.long,0),t=w.at-begun,mine=w.ones[w.honour.mine],moving=lapping(name),clock=w.ticks/120
 const bow=name==='salute'?ease((t-.5)*1.25)*ease((4.35-t)*1.2):0,version=app.lastResult.version
 if(moving)for(const o of w.ones)o.s=o.run!.pose.sample(o.run!.run.s,w.carry)
 // The stand is on its feet for five seconds after something to cheer about. Each cut
 // begins that anew, so nobody is seen to sit down. The first picture, still behind the
 // bars, is the moment at which the pigeons go up.
 const last=w.course.g.length-1,cheer=w.drawn?1.25+min(4.2,t):.7
 for(const o of w.ones){
  if(!o.s.length)continue
  // When their name falls, or the lens is on nobody else: web/faces/prize.ts.
  const all=o.friend?.actor??app.view.actor;all.root.userData.mien=prizeFace(w.at+3*o.seed,name==='line'?t-1-.8*o.seed:name==='you'?o===mine?t-.35:-1:t+2,o.who.place,o.who.name)
  if(!moving)o.s[0]=w.ticks
  const a=o.friend?.actor,r=moving?o.run!.run:undefined;if(!a)continue
  a.pose(o.s,clock+o.seed*1.7,bow,Infinity,false,1,r?.leanAt(o.s)??0,r?.lookAt(o.s)??{head:0,eye:0},version,r?.shoesAt(o.s))
  o.shade?.(o.s,r?.shoesAt(o.s));a.root.updateMatrixWorld(true);o.ribbon?.hang(w.drawn?dt:0)
 }
 for(const q of w.waiting)if(t>=q.at)q.el.classList.add('called')
 w.waiting=w.waiting.filter(q=>t<q.at)
 const s=mine.s,r=moving?mine.run!.run:undefined,kept=[s[0],s[24]];s[0]=w.ticks;s[24]=last
 const aspect=innerWidth/innerHeight,e=frame(w,t/cut(w).long,aspect);through(w.eye,e,0)
 app.view.lend(w.eye,{focus:hypot(e.at[0]-e.to[0],e.at[1]-e.to[1],e.at[2]-e.to[2]),aperture:e.open*Number(app.cfg.depth),travel:undefined})
 w.people?.pose(w.at,w.eye.position)
 app.view.draw(s,dt,clock,5,true,app.cfg.dist,app.cfg.fov,bow,0,cheer,false,false,1,r?.leanAt(s)??0,r?.lookAt(s)??{head:0,eye:0},version,r?.travelAt(s)??0,r?.shoesAt(s))
 // Yours is posed inside the picture, so its ribbon is one picture late. Nobody can see that.
 mine.ribbon?.hang(w.drawn?dt:0)
 s[0]=kept[0];s[24]=kept[1];w.drawn=true;if(w.toned!==w.cut){w.toned=w.cut;tone()}app.lastView=now
 if(app.view.software)app.pendingDraw=firstView(app.view.r)
 app.audio.loop(false,s,false,w.course)
}
let held=false
onScreen('honour',{open:go,frame(now,dt){
 const w=show;if(!w||document.hidden)return
 // The bars have to be closed before anything takes time behind them. Without them the
 // last picture of the round stands still until the first one of these is there.
 if(closing()&&!closed()||w.painted++<1)return
 if(w.cut<0){if(!able||build(w))return;w.cut=0;if(!closing())plate(w)}
 else{
  // A slow machine keeps to the clock on the wall. Everybody else never jumps.
  if(held||!canDraw()||w.cuts===still&&w.drawn&&w.at<lasts(still)-.1&&(w.at+=min(dt,.1),true))return
  app.audio.impacts.listen(app.view.listener())
  if(!advance(w,min(dt,app.view.software?1.5:.1))){results();return}
 }
 discardDraw();draw(w,now,dt)
 // The first picture has made whatever the card did not know yet. The second one is seen.
 if(closing()&&w.at){lift();plate(w);tone()}
}})
// For the pictures of a test: hold the clock, and show one moment.
export const trial={
 hold(on:boolean){held=on},
 get state(){return show&&{at:show.at,cut:show.cut,shot:show.cuts[show.cut]?.shot}},
 to(t:number){
  const w=show;if(!w||w.cut<0)return
  if(t&&closing()){lift();plate(w)}
  while(w.at<t-1e-6)if(!advance(w,min(1/60,t-w.at)))break
  discardDraw();draw(w,performance.now(),1/60);return {...this.state,ones:w.ones.map(o=>[o.s[1],o.s[2],o.s[4]].map(v=>+v.toFixed(1)).join(' ')),eye:w.eye.position.toArray().map(v=>+v.toFixed(1)).join(' '),fov:+w.eye.fov.toFixed(1)}
 }
}
