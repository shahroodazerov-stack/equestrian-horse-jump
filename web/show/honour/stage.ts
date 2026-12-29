// The prize-giving. After a class in which you won a rosette the horses
// come back in: the winner in front, a rosette on each bridle, a salute to the
// stand, after a Grand Prix the hymn for the winner, and the lap of honour. Television
// shows how they strike off, and then you have the reins and ride it yourself: lap.ts.
// Any press goes on, to the lap first and then to the page of the result, and it comes
// once for each ride.
//
// results() asks here first (web/app/pages/results.ts). Nothing of it exists while
// anybody rides: the other two pairs are made when it begins and dropped at its end.
import {PerspectiveCamera,Vector3} from 'three'
import type {Mesh,Object3D,InstancedBufferAttribute,DirectionalLight,Data3DTexture} from 'three'
import {tr} from '../../../content/text'
import type {Course} from '../../../content/courses'
import {floorOf} from '../../../content/small'
import {btn,el,ui} from '../../ui'
import {coreOf} from '../../riding-core'
import {lookOf} from '../../wardrobe'
import {on} from '../../app/actions'
import {page} from '../../app/flow'
import {entryName,mountOf,ordinal,scenery,teamFlag} from '../../app/format'
import {results} from '../../app/pages/results'
import {canDraw,discardDraw} from '../../app/preview'
import {onRide} from '../../app/ride/listen'
import {onScreen} from '../../app/screens'
import {input} from '../../app/input'
import {app,canvas} from '../../app/state'
import {aid} from '../../glyph'
import {sightOf,type Sight} from '../opening/sights'
import {goes,scene} from '../scene'
import {rider} from '../../interface/names'
import {hymnFace} from '../../faces/close-up'
import {prizeFace,waitFace} from '../../faces/prize'
import {attend,fetchGivers,giversPending} from '../../people/givers'
import {handing,type Handing} from '../../people/handing'
import {given,lasts as gestures,moment} from '../../people/ride-moments'
import {firstView} from '../../present'
import {honourLight} from '../../light/palace'
import {onVenue} from '../../venue/parts'
import {contactShadows} from '../../venue/shade'
import {panning} from '../pan'
import {through} from '../replay/film'
import {Soft} from '../soft'
import {onWall} from '../wall'
import {crowned,takeSoon} from '../../interface/taken'
import {close as shut,closed,closing,open as lift} from '../replay/wipe'
import type {At} from '../replay/stock'
import {aloud,announcer,shelf} from '../voice/shared'
import {bowed,calls,short,shots,slowly,type Spoken} from './calls'
import {brief,cupped,given as giving,hymn,facing,lapping,lasts,lift as lifting,lifts,off,still,together,type Cut,type Name} from './cuts'
import {apartAll,coatOf,fetching,fine,friend,looksOf,ready,wornBy,type Friend} from './company'
import {named} from '../../horse/feature'
import {Reins,greets,hail,hailing,rests,rides,shoulder,type Hail} from './lap'
import {Marcher,bare,gap,loose,standing} from './march'
import {along,beside,enough,eyeAt,fullest,infront,lane,parade,post,stride,wide,type Lane,type Parade,type Post} from './place'
import {rosette} from './rosette'
import {cup} from './cup'
import {about} from './round'
import {abreast,apart,company,follows,late,made as madeRoom,needs,picture,place as endAt,quiet,rode,says,wait,type Spot} from './together'
import {carry} from './carry'
import {also,cleared,emptied,type Emptied} from './crew'
import {rug} from './rug'
import {ended,fromOutcome,holds,inCareer,takes,waits,type Honour} from './when'
import './honour.css'

// The music of the prize-giving goes here. It gets the seconds that it has, and gives
// back how to end it before that. Until there is music of our own, nothing plays.
export let anthem=(_seconds:number):(()=>void)=>()=>{}
export const setAnthem=(play:typeof anthem)=>{anthem=play}
// And here the two pieces after the names: the hymn, and the lap, which goes round until
// what it gives back is called.
export const pieces={hymn:():unknown=>0,lap:():(()=>void)=>()=>{}}

type One={who:Honour['in'][number],s:Float32Array,run?:Marcher,friend?:Friend,ribbon?:ReturnType<typeof rosette>,rug?:ReturnType<typeof rug>,cup?:ReturnType<typeof cup>,shade?:(s:Float32Array,shoes?:number[])=>void,marks?:Object3D[],seed:number,hands?:Reins}
type Show={soft:Soft,honour:Honour,course:Course,cuts:Cut[],at:number,cut:number,built:number,painted:number,ticks:number,carry:number,ones:One[],people?:ReturnType<typeof attend>,hands?:Handing,asked?:number,ground:Parade,lane:Lane,post:Post,eye:PerspectiveCamera,loose:(()=>void)[],drawn:boolean,said:Spoken[],called:number,clapped:number,
 // The names that are not on the screen yet, with the second of this shot at which they come.
 waiting:{el:HTMLElement,at:number}[],
 // And who is called in the picture of all of them, and when.
 names:{who:number,at:number}[],
 // The music that plays, and how to end it. When the player last greeted the stand, in
 // seconds of this lap, and how often.
 known?:Sight,crew?:Emptied,music?:()=>void,greeted:number,again?:boolean,hail?:Hail,times:number,lap?:boolean,shown?:number,round:boolean,cam:number,
 // The last picture: who is in it, from the stand inwards, and where on the way it begins.
 end?:{who:number[],spot:Spot},front?:boolean,lens:ReturnType<typeof shoulder>}
let show:Show|undefined,next:Show|undefined,sun:DirectionalLight|undefined
let able=false
void ready().then(()=>{able=true})
const {sin,cos,atan2,min,max,hypot,PI}=Math,mix=(a:number,b:number,t:number)=>a+(b-a)*t
const ease=(t:number)=>{const u=max(0,min(1,t));return u*u*(3-2*u)}

// A ride that ended a moment ago, and the page that asks for its result.
onRide({end:ride=>ended(ride.id)})
const fits=(c:Course)=>(c.mode===0||c.mode===3)&&!c.land&&app.lessonAt<0&&!app.rehearsal
function due():Honour|undefined{
 const r=app.lastResult;if(!r||!fits(app.course))return
 // Whoever came off in the jump-off does not ride in with the others.
 if([5,8].includes(r.result.status))return
 return app.course.entry?inCareer(app.disk.career):fromOutcome(app.outcome)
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
 next=made(due()!);const k=next.ones.findIndex(o=>!o.who.you);if(k>=0&&!fetching(next.ones[k].who,app.course.entry?.rider))join(next,k)
}
onRide({begin(){if(next)drop(next);next=undefined},leave(){queueMicrotask(()=>{if(next&&app.screen!=='honour'){drop(next);next=undefined}})}})
 // If a picture of it cannot be made, the clock of the show stands. The way out stays open.
 let opened=0
const start=(w:Show,k:number)=>w.cuts.slice(0,k).reduce((t,c)=>t+c.long,0),riding=(w:Show)=>w.cut>=0&&w.cuts[w.cut].shot==='ride'
// Whether the player has the reins in one of them.
const ridden=(cuts:readonly Cut[])=>cuts.some(q=>q.shot==='ride')
// On: into the saddle for the lap, and from there to the page of the result.
const go=()=>{
 const w=show;if(!w)return
 if(w.at<=.7){if(performance.now()-opened>4000)results();return}
 const k=w.cuts.findIndex(q=>q.shot==='ride');if(k<0||w.cut<0||w.cut>=k){results();return}
 w.at=start(w,k);w.called=w.clapped=w.said.length;announcer.stop()
}
const press=(e:Event)=>{
 if(!show)return
 // Not the keys that belong to the computer: a picture of the screen is not a farewell.
 if(e instanceof KeyboardEvent&&(e.repeat||/^(Shift|Control|Alt|Meta|CapsLock|PrintScreen|Tab|F\d+|Audio.*)$/.test(e.key)))return
 e.preventDefault();e.stopImmediatePropagation()
 if(!riding(show)){go();return}
 // On the lap the keys are the reins. A tap on the picture greets the stand.
 if(!(e instanceof KeyboardEvent)){if((e.target as HTMLElement).closest?.('button'))go();else greet(show);return}
 const k=input.find(e.code);input.use('keys')
 if(e.key==='Enter'||k==='pause')go();else if(k)input.press(k,true)
}
on('onward',go)

// Metres of the way that are behind them when the player has the reins, or more than once
// round: on the whole ring, where the pictures before that are counted as well with so many
// metres a second, and on the long side alone.
const after=74,covers=5.7,begun=42
// And from where to where on it the first picture goes.
const opens=[26,56] as const
function made(honour:Honour):Show{
 const {course:ring}=app,seats=app.view.scene.getObjectByName('Seated public') as Mesh|undefined
 const best=seats?fullest((seats.geometry.getAttribute('place') as InstancedBufferAttribute).array,floorOf(ring)):1
 let way=lane(ring,best);
 // The lap takes a hundred and fifteen metres. A side that is cut short by a pond or a bank gives way to the other one.
 if(way.room<1.4||way.way.length*stride<115){const other=lane(ring,best===1?-1:1);if(way.room<1.4?other.room>way.room:other.room>=1.4&&other.way.length>way.way.length)way=other}
 // Once round the whole ring, wherever a horse gets through. Otherwise the long side has to
 // do. Without a free lane nobody canters, and without a free view the tripod stays at home.
 const slow=app.cfg.reduced||app.view.software&&!held,round=slow?undefined:about(ring,best)??about(ring,best===1?-1:1),track=slow||round?undefined:emptied(ring,best),whole=round??track?.lane;if(whole)way=whole
 // From here on the ring is what the crew has left of it.
 const ground=parade(track?.course??ring,best,honour.in.length),room=whole&&cleared(ring,track??{course:ring,lane:whole,gone:[],stuff:[]},ground.slots[0]),place=post(room?.course??ring,way,...opens)
 let crew=room&&also(ring,room,infront(room.course,place,way,...opens)),course=crew?.course??ring
 const heard=aloud(),said=calls(honour,(c,t)=>heard?announcer.long(c,t):undefined),quick=short(honour),ride=!slow&&!quick&&way.room>=enough
 const laps=[...whole&&place.room>=-.15?[off]:[],...whole&&honour.mine<honour.in.length-1?[facing]:[]],own=honour.grand||ride||quick,all=shots(honour,said),names=own&&!honour.alone?slowly(honour,all,said):all.filter(q=>!lapping(q.shot)),cuts=app.cfg.reduced?still:slow?honour.alone?all:brief:[...names,...honour.grand&&!quick?[giving,...hymn,lifting]:[],...ride?[...laps,{shot:'ride' as const,long:rides(way.way.length*stride-(whole?after+covers*lasts(laps):begun))}]:[]]
 // They end it side by side, wherever the ring has room for that, or where the crew can make it. An upright screen has room for two.
 const sideBySide=()=>{const who=honour.mine?[honour.mine-1,honour.mine]:[1,0],m=crew&&cuts.at(-1)?.shot==='ride'&&honour.in.length>1?madeRoom(ring,crew,way,2):undefined;if(m){crew=m.crew;course=m.crew.course;return {who,spot:m.spot}}}
 const last=cuts.at(-1),end=round||track?[...(innerWidth<innerHeight&&honour.mine>1?[]:[company(honour.mine,honour.in.length)]),[honour.mine-1,honour.mine]].flatMap(who=>{const spot=last?.shot==='ride'&&who.length>1&&who[0]>=0?endAt(course,way,who.length):undefined;return spot?[{who,spot}]:[]})[0]??sideBySide():undefined
 if(end){last!.long=min(last!.long,rode);cuts.push(together)}
 return {...(end?{end}:{}),soft:new Soft(app.view.scene),honour,course,cuts,at:0,cut:-1,built:0,painted:0,ticks:app.run.s[0],carry:0,ones:apartAll(honour.in,course.entry?.rider).map((who,i)=>({who,s:new Float32Array(0),seed:i})),ground,lane:way,post:place,eye:new PerspectiveCamera(30,1,.04,1800),loose:[],drawn:false,said:cuts===still||cuts===brief?said.filter(q=>q.who===honour.mine).map(q=>({...q,at:.35,until:q.until-q.at+.35})):said,called:0,clapped:0,waiting:[],names:[],round:ride,cam:app.cam,lens:shoulder(),known:sightOf(course),crew,greeted:-9,times:0}
}
function open(w:Show){
 const {honour,cuts}=w
 void shelf.warm();page('honour','results');show=w;opened=performance.now();w.ticks=app.run.s[0];for(const o of w.ones)seen(o,true)
 if(!app.cfg.reduced&&!closing())shut(canvas,{no:String(honour.mine+1),word:honour.alone?tr`Lap of honour`:tr`Prize-giving`})
 ui.innerHTML=`<div class="honour"><div id="plate" role="status"></div><div class="on">${btn('onward',tr`Continue`)}</div></div>`
 for(const k of ['keydown','click'])addEventListener(k,press,{capture:true})
 const names=cuts.findIndex(q=>q.shot==='honoured'||ridden(cuts)&&lapping(q.shot));w.music=anthem(lasts(names<0?cuts:cuts.slice(0,names)));w.loose.push(()=>w.music?.())
 app.view.scene.userData.paper=.8;app.lastView=0
}
function close(){
 const w=show;if(!w)return
 show=undefined;app.view.scene.userData.paper=undefined;goes(undefined)
 for(const k of ['keydown','click'])removeEventListener(k,press,{capture:true})
 drop(w);lift();announcer.stop();delete app.view.actor.root.userData.mien
 app.view.lend();app.view.reset();app.view.land.clear();app.audio.endRide()
}
function drop(w:Show){w.soft.off();w.hands?.drop();w.people?.drop();moment(app.view.actor);app.view.actor.way.row=undefined;if(app.lap&&w.ones.some(o=>o.run?.run===app.lap)){app.lap=undefined;input.clear()}for(const f of w.loose)f();for(const o of w.ones){const {hangs}=o.friend?.actor??app.view.actor;for(const f of [o.ribbon?.hang,o.rug?.fly])if(f)hangs.splice(hangs.indexOf(f),1);o.ribbon?.drop();o.rug?.drop();o.cup?.drop();o.friend?.drop()}}
// One piece for each picture of the display, behind the bars: first the pairs, then
// the lap. The place in the list decides the rank, your own pair is the one of the scene.
function build(w:Show){
 if(w.ones.some(q=>!q.who.you&&fetching(q.who,w.course.entry?.rider)))return true
 const {ones,course:c}=w,k=w.built++,rec=app.lastResult
 if(!k&&w.crew)w.loose.push(carry(app.view.scene,w.crew))
 if(ones[k]){if(!ones[k].s.length&&(w.cuts!==still||ones[k].who.you))join(w,k);return true}
 // The people who hand over the prize, beside your horse. Nobody looks at the title for longer
 // than this because of them: then they come in with a later picture.
 if(!w.people&&!w.honour.alone&&(!app.view.software||held)){if(giversPending()&&performance.now()-(w.asked??=performance.now())<2500)return true;hosts(w)}
 if(w.cuts.some(q=>lapping(q.shot)))for(const [i,q] of ones.entries())q.run??=new Marcher(coreOf(rec.version),bare(c),q.who.you?app.horse:(app.horse+1+i)%3,rec.version,rec.help,w.lane,16+ones.slice(i+1).reduce((n,_,k)=>n+(w.round?loose(!!ones[i+k].who.you):gap),0),i*23)
 return false
}
function hosts(w:Show){const o=w.ones[w.honour.mine];w.people??=attend(app.view.scene,{actor:o.friend?.actor??app.view.actor,ribbon:o.ribbon,place:o.who.place,s:o.s,cuts:w.cuts,all:w.ones,...roar(w)})}
// When the stand is up for the winner: his name is out, and nobody bows any more.
function roar(w:Show){const won=w.said.find(q=>w.honour.in[q.who].place===1),k=w.cuts.findIndex(q=>q.shot==='salute');if(!won||k<0)return {};const at=max(won.until-.7,start(w,k)+bowed);return start(w,k+1)-at>2?{roar:at}:{}}
function join(w:Show,k:number){
 const {ones,honour:h,course:c}=w,view=app.view,rec=app.lastResult,o=ones[k]
 o.s=standing(coreOf(rec.version),bare(c),c.entry?0:app.horse,rec.version,w.ground.slots[k])
 const own=lookOf(c.entry?.mount??mountOf(c,app.horse));let worn={jacket:own.rider.jacket,coat:own.horse.coat}
 if(!o.who.you){
  const taken=[c.entry?lookOf(c.entry.mount).horse.coat:lookOf(mountOf(c,app.horse)).horse.coat],model=view.models(),near=fine(view.actor)
  for(const q of ones.slice(0,k))if(!q.who.you)taken.push(coatOf(q.who,taken))
  o.friend=friend(view.scene,model.light??model.full,c,o.who,taken,view.land.indirect as Data3DTexture|undefined,near&&o.who.place===1&&w.cuts.some(q=>cupped(q.shot)),near)
  const as=looksOf(o.who,taken);named(o.friend.actor.way,o.who.horse,as.mount);worn={jacket:as.rider.jacket,coat:as.horse.coat}
  const from=view.scene.children.length;o.shade=contactShadows(view.scene,c,c.mode!==2,!!view.land.court)
  o.marks=view.scene.children.slice(from);w.loose.push(()=>{for(const m of o.marks as Mesh[]){view.scene.remove(m);m.geometry.dispose();(m.material as {dispose:()=>void}).dispose()}})
  seen(o,w===show)
 }
 const actor=o.friend?.actor??view.actor
 if(!h.alone){o.ribbon=rosette(actor,o.who.place);actor.hangs.push(o.ribbon.hang)}
 if(o.who.place===1){o.rug=rug(actor.horse,h.class,h.city,c.circuit?.site??0);if(o.rug){actor.root.add(o.rug.root);actor.hangs.push(o.rug.fly)}if(w.cuts.some(q=>cupped(q.shot))){o.cup=cup(actor,worn);o.cup.root.visible=false}}
}
// Whoever is made ahead of time is not in the picture yet.
const seen=(o:One,on:boolean)=>{if(o.friend)o.friend.actor.root.visible=on;for(const m of o.marks??[])m.visible=on}
const cut=(w:Show)=>w.cuts[w.cut],lap=(w:Show)=>w.cuts.find(q=>lapping(q.shot))?.shot
// Which lines stand in the picture. The last shots belong to the horses.
function plate(w:Show){
 const h=w.honour,me=h.in[h.mine],box=el('plate'),name=cut(w).shot,first=lap(w)
 // Names as the sport writes them: the family name in capitals.
 const at=(q:Honour['in'][number])=>q.place?ordinal(q.place).toLocaleUpperCase():''
 // A name comes when it is called: so many seconds after the change to this shot. One
 // that is called later than this shot lasts has no place in it.
 const from=w.cuts.slice(0,w.cut).reduce((t,c)=>t+c.long,0),plain=w.cuts===still||w.cuts===brief||!!h.side
 const due=(who:number)=>{if(plain)return .2+.2*who;const c=w.said.find(q=>q.who===who);return c?max(0,c.at+(c.until-c.at)*(h.in[who].place===1?.5:.3)-from):.3+.35*(h.in.length-1-who)},soon=(who:number)=>due(who)<cut(w).long-.6
 const row=(q:Honour['in'][number],i:number)=>`<div class="row${q.you?' me':''}" data-at="${due(i).toFixed(2)}"><i>${at(q)}</i>${teamFlag(q.team)}<b>${rider(q.name)}</b><span>${q.horse}</span></div>`
 const big=(i:number)=>{const q=h.in[i];return soon(i)?`<div class="one${q.you?' me':''}" data-at="${due(i).toFixed(2)}"><i class="big">${at(q)}</i>${teamFlag(q.team)}<b>${rider(q.name)}</b><span>${q.horse}</span></div>`:''}
 const text=name==='line'?`${h.side||w.cuts===still?`<small>${h.side??h.class}</small>`:''}${h.in.map((q,i)=>soon(i)?row(q,i):'').join('')}`:
  name==='you'?big(h.mine)+(w.cuts.length>2||short(h)&&w.cuts!==brief&&w.cuts!==still?'':h.lines.map(l=>`<p>${l}</p>`).join('')):
  name==='salute'?big(0)+(first?'':`<p>${h.lines[0]}</p>`):name===first?`<p>${h.lines[0]}</p>`:name==='lead'?`<p>${h.lines[1]}</p>`:''
 box.className=name;box.innerHTML=text;box.hidden=!text
 w.waiting=[...box.querySelectorAll<HTMLElement>('[data-at]')].map(e=>({el:e,at:+e.dataset.at!}))
 w.names=name==='line'&&!plain?h.in.flatMap((_,who)=>soon(who)?[{who,at:due(who)}]:[]).sort((a,b)=>a.at-b.at):[]
}
const runs=panning()
// How strong the soft lamp beside the lens is in each picture, see soft.ts. The spot comes from high up, and
// under a helmet it leaves the eyes in the dark. They need a hint and no more: with twice as much the
// shade of the peak was gone, and a fair face was white without eyes.
const lamps:Partial<Record<Name,number>>={line:1,you:1.3,given:1.2,honoured:1.4,hall:.7,lift:1.7,salute:1,post:.7,lead:1.2,ride:1,together:1.5}
// Seconds that lens takes from one of them to the next.
const goes_=1.05
const heading=(s:Float32Array)=>[sin(s[3]),-cos(s[3])]
// Where the lens stands and what it looks at. `t` runs from 0 to 1 through the shot.
function frame(w:Show,t:number,aspect:number):{at:At,to:At,fov:number,open:number}{
 const {slots}=w.ground,mine=w.ones[w.honour.mine],slim=aspect<1,name=cut(w).shot,u=ease(t),s=mine.s
 // The angle that shows so many metres above and below, and to each side.
 const lens=(at:At,to:At,tall:number,half:number)=>2*Math.atan(max(tall,half/aspect)/hypot(at[0]-to[0],at[1]-to[1],at[2]-to[2]))*180/PI
 if(name==='line'){
  // They stand above and to the right of the list of names.
  const more=slots.length>3?1:0,at=eyeAt(slots[0],wide[0]-.9*u,wide[1]-.6-1.1*u+1.6*more,wide[2]),to=eyeAt(slots[0],-.9,(slim?0:-1.05)+2.1*more,slim?1.0:.98);let fov=lens(at,to,2.05,(slim?3.6:4.9)+1.5*more),open=.012
  // Then it goes in on whoever is called, from one to the next, and has each of them large
  // when the name comes. They stand to the right of the words.
  // On the way from the third to the second the winner stands before the lens, so it widens until all are in it.
  if(!more)for(const [i,n] of w.names.entries()){
   const k=ease((t*cut(w).long-n.at+goes_)/goes_);if(!k)continue
   const aim=eyeAt(slots[n.who],.62,0,1.78),away=hypot(at[0]-aim[0],at[2]-aim[2]),side=slim?0:.62/away,own:At=[aim[0]+side*(aim[2]-at[2]),aim[1],aim[2]-side*(aim[0]-at[0])]
   for(const j of [0,1,2] as const)to[j]=mix(to[j],own[j],k);fov=mix(fov,lens(at,own,.98,slim?.8:1.3),k)*(i?1+.9*sin(PI*k):1);open=mix(open,.03,k)
  }
  return {at,to,fov,open}
 }
 if(name==='you'){
  // Head, rosette and rider, yours on the right of the words. The lens rises a little from
  // the horse to the face.
  const q=slots[w.honour.mine],at=eyeAt(q,3.5-.15*u,2.55,1.62+.1*u),aim=eyeAt(q,.62-.12*u,-.02,1.86+.08*u),k=slim?0:.42*1.05/hypot(at[0]-aim[0],at[2]-aim[2]),to:At=[aim[0]+k*(aim[2]-at[2]),aim[1],aim[2]-k*(aim[0]-at[0])];return {at,to,fov:lens(at,to,.80,slim?.62:1.05),open:.022}
 }
 if(name==='given'){
  // It waits at the table until the cup is up, goes along beside him across the sand, and is before the two
  // of them when it changes hands. Then it is on the face that looks down at it.
  const q=slots[0],s=t*cut(w).long,go=ease((s-1.15)/3.4),near=ease((s-given.let-.2)/2.6),at=eyeAt(q,5.05-1.75*go-.25*near,.70+.95*go-.30*near,1.42+.18*go+.10*near),to=eyeAt(q,2.15-1.90*go-.18*near,3.05-2.62*go-.33*near,1.16+.72*go+.14*near)
  return {at,to,fov:lens(at,to,.66+.10*sin(PI*go)-.10*near,(slim?.46:1.0)-.12*near),open:.03}
 }
 if(name==='honoured'){
  // The hymn. From the ribbon up to the face of whoever has won, through a long lens, and then in on
  // the eyes, because what happens there is all there is to see now.
  const q=slots[0],k=ease(t*2.1),near=ease((t-.38)/.55),at=eyeAt(q,5.4-.5*u,-3.7,1.5+.12*u),to=eyeAt(q,1.02-.9*k-.04*near,-.02,1.95+.2*k+.26*near);return {at,to,fov:lens(at,to,.66-.13*u-.2*near,(slim?.42:.8)-.2*near),open:.045}
 }
 if(name==='hall'){
  // From the eyes of the winner to the whole place, and then down to the three, who grow until the last chord.
  // The other way round one looked for six seconds at small people for whom nothing happens.
  const q=slots[0],far=w.known,low=eyeAt(q,-.6,0,1.5),high:At=far?[far.at[0],far.tall*.72,far.at[2]]:eyeAt(q,-42,0,11),r=.86*(1-u),k=.62*r
  return {at:eyeAt(q,8.4+6.4*r,1.3,1.35+4.4*r),to:[low[0]+(high[0]-low[0])*k,low[1]+(high[1]-low[1])*k,low[2]+(high[2]-low[2])*k],fov:(slim?46:31)+19*r,open:.01}
 }
 if(name==='lift'){
  // The one second everybody waits for. Close on him and what he has in his hands, from below the eyes of
  // the horse, and as it goes up the lens falls back, so that the stand is in it when it answers.
  const q=slots[0],s=t*cut(w).long,k=ease((s-lifts-.05)/.85),near=ease((s-2)/2.4),at=eyeAt(q,5.6+1.2*k,-3.3-.5*k,1.25-.30*k),to=eyeAt(q,.24-.10*k,-.02,1.98+.50*k);return {at,to,fov:lens(at,to,.60+.56*k-.10*near,(slim?.42:.95)+.5*k-.1*near),open:.03}
 }
 if(name==='salute'){
  // From the right, where the arm goes down. All three are whole in it, the winner right of the middle
  // and the third left of it: an edge that cuts a horse in two is the first thing one sees.
  const at=eyeAt(slots[0],6.2,-3.3+.9*u,1.5),to=eyeAt(slots[0],-.75,slim?.25:-.35,1.42);return {at,to,fov:lens(at,to,1.75,slim?2.5:3.9),open:.016}
 }
 if(name==='post'){
  // It goes with the first, lets him leave the picture, and has the others in it at the end.
  const [a,...rest]=w.ones.map(o=>o.s),[x,z]=heading(a),n=rest.length||1,k=rest.length?ease((t-.3)/.7):0,mid=(i:1|2)=>rest.reduce((q,s)=>q+s[i],0)/n,back=1.4+.9*u,to:At=[(a[1]-x*back)*(1-k)+k*(rest.length?mid(1):0),1.35,-(a[2]*(1-k)+k*(rest.length?mid(2):0))-z*back*(1-k)],at=w.post.at
  return {at,to,fov:min(46,lens(at,to,2.2,(slim?2.8:5.2)+k*(rest.length>1?1.6:0))),open:.02}
 }
 const d=mine.run!.at
 if(name==='together'){const all=w.end!.who.map(i=>w.ones[i]);return picture(w.lane,w.ones[min(...w.end!.who)].run!.at,all.map(o=>o.s),aspect,t,w.end!.spot.inside)}
 if(name==='lead'){
  // Low in front of him and a little inside, on a way as smooth as his. It looks past him, so
  // that the others have the other half of the picture.
  const c=along(w.lane.way,d+5.3-.5*u),off=min(1.7,max(.5,w.lane.room-.9)),p=beside(c.p,c.yaw,0,off),at:At=[p[0],.82,-p[1]],[x,z]=heading(s),to:At=[s[1]-x*.7,1.52,-s[2]-z*.7]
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
// The second at which the cup is over his head.
const upAt=(w:Show)=>{const k=w.cuts.findIndex(q=>q.shot==='lift');return k<0?Infinity:start(w,k)+lifts+.36}
// It is handed over, and he has it in his hands from the first note of the hymn.
function holding(w:Show,o:One){
 if(!o.cup||!cupped(cut(w).shot))return false
 if(cut(w).shot==='given'){
  const on=o.friend?.actor??app.view.actor,k=w.hands,u=into(w,'given');o.cup.carried.at=k?.cup.at;o.cup.carried.his=k?.cup.his??0
  if(k)moment(on,'given',u,{ears:k.ears});else moment(on,'cup',u,{hand:99})
  return true
 }
 o.cup.carried.his=0
 const from=start(w,w.cuts.findIndex(q=>q.shot==='honoured'));moment(o.friend?.actor??app.view.actor,'cup',w.at-from,{hand:lasts(hymn)+lifts});return true
}
// The clock and the horses go on by so many seconds. False when it is over.
function advance(w:Show,step:number){
 w.at+=step;w.ticks+=step*120;w.carry+=step*120
 let from=0;const was=w.cut;w.cut=w.cuts.findIndex(c=>{from+=c.long;return w.at<from})
 if(w.cut<0){w.cut=was;return false}
 const {shot}=cut(w);goes(shot==='honoured'||shot==='hall'?'hymn':shot==='lift'||lapping(shot)?'lap':'names',w.at);const up=upAt(w);scene.greeted=min(w.at-w.greeted,w.at<up?Infinity:w.at-up)
 // The cup is over his head, and the roof comes off.
 if(w.at>=up&&w.at-step<up)app.audio.farewell({clean:true,faults:0,lead:true,home:w.honour.in[0].team===w.honour.nation})
 // Side by side they greet the stand, and it answers all of them.
 if(cut(w).shot==='together'){const all=start(w,w.cut)+says.all;if(w.at>=all&&w.at-step<all){w.greeted=w.at;app.audio.farewell({clean:true,faults:0,lead:true,home:w.honour.in[w.honour.mine].team===w.honour.nation})}}
 // Whoever has not greeted the stand for a while does it by himself, and the lens has him from the front.
 else if(riding(w)&&w.end&&w.at-start(w,w.cut)>quiet[0]&&w.at-w.greeted>quiet[1]&&start(w,w.cut+1)-w.at>wait.seconds+rests)greet(w)
 // His voice, and the hands of the stand when he has said the name.
 const q=w.said[w.called],r=w.said[w.clapped]
 if(q&&w.at>=q.at){w.called++;billed(w,q.who);if(!held&&aloud())void announcer.say(q.call,q.told)}
 if(r&&w.at>=r.until-.7){w.clapped++;const {place,team}=w.honour.in[r.who];app.audio.farewell({clean:true,faults:0,lead:place===1,home:team===w.honour.nation||r.who===w.honour.mine,next:true})}
 if(w.cut!==was){plate(w);turned(w);if(cut(w).shot===lap(w)&&!ridden(w.cuts))app.audio.farewell({clean:true,faults:0,lead:true,home:w.honour.in[0].team===w.honour.nation})}
 if(!lapping(cut(w).shot)){w.carry=0;return true}
 // Its last bar follows when they leave the ring.
 if(ridden(w.cuts)&&w.at>lasts(w.cuts)-1.9){w.music?.();w.music=undefined}
 const all=[...w.ones.entries()]
 for(;w.carry>=1;w.carry--)for(const [i,o] of all)o.run!.tick(before(w,i),e=>{
  if(e.type!==1)return
  // Every horse has a clock. For the ear there is one.
  const s=o.run!.run.s,tick=Math.floor(w.ticks-w.carry);app.view.land.step(e.u,e.v,s[3],tick,e.limb,e.value,e.impression);app.audio.play({...e,tick},w.course,s,app.horse)
 },0,reins(w,o,i))
 app.audio.flush(w.ticks,w.course)
 return true
}
// Where the one is after whom he goes: the one before him in the line, and in the last picture the first of those beside him.
const before=(w:Show,i:number)=>{const who=cut(w).shot==='together'?w.end!.who:[],first=min(...who),q=who.includes(i)?first:i-1;return q<0||q===i?undefined:w.ones[q].run!.at}
// The big screen has whoever is called, and from the hymn on the winner: the faults of your round have no
// business behind him.
// What the horses in the row have about them. The stand goes up with every name and again with the cup, and a horse hears
// that before anything else. The one who has won sees the cup come across the sand, until it is over his shoulder.
function rowOf(w:Show,o:One){
 const up=upAt(w),heard=[...w.said.map(q=>q.until-.7),up].filter(t=>t<=w.at),rung=heard.length?w.at-max(...heard):1e3,row={thrill:.24,rung:rung-.12*o.seed}
 // While his rider has a word for the winner, the second horse wants to know who that is beside him.
 if(cut(w).shot==='salute'&&o===w.ones[1]&&w.ones[0].s.length){
  const t=into(w,'salute'),a=w.ones[0].s,[x,z]=heading(o.s),dx=a[1]+1.3*sin(a[3])-o.s[1]-1.1*x,dz=-a[2]-1.3*cos(a[3])+o.s[2]-1.1*z
  return {...row,to:atan2(dx*z-dz*x,dx*x+dz*z),keen:.9*ease((t-.9)/.8)*(1-ease((t-3.3)/.8))}
 }
 if(!w.hands||o!==w.ones[0])return row
 const e=w.hands.cup.at.elements,u=into(w,'given'),[x,z]=heading(o.s),dx=e[12]-o.s[1]-1.1*x,dz=e[14]+o.s[2]-1.1*z
 return {...row,to:atan2(dx*z-dz*x,dx*x+dz*z),keen:ease((u-.9)/.9)*(1-ease((u-given.raise+.1)/.9))}
}
const placeOf=(s:Float32Array)=>({x:s[1],z:-s[2],turn:PI/2-s[3]}),into=(w:Show,shot:Name)=>w.at-start(w,w.cuts.findIndex(q=>q.shot===shot))
const billed=(w:Show,who:number)=>{
 const q=w.honour.in[who]
 app.view.land.board('FINAL',ordinal(q.place),q.team+'   '+q.name,tr`Prize-giving`,q.you?undefined:wornBy(q))
}
// What begins with a shot: the hymn, the music of the lap, and the reins for the player.
function turned(w:Show){
 const {shot}=cut(w)
 if(shot==='you'&&!w.honour.alone&&(!app.view.software||held))hosts(w)
 // With the rosette on, and before the next cut: that is the picture of this evening.
 if(shot==='you'&&app.run){const now=w.cut;crowned.add(app.run);takeSoon('pair',scenery(app.course),entryName(app.course,app.horse),max(0,cut(w).long-.9)*1000,()=>show===w&&w.cut===now)}
 if(shot==='given'){billed(w,0);if(w.people)w.hands??=handing(app.view.scene,w.people,placeOf(w.ones[0].s))}
 if(shot==='honoured'){w.music=undefined;pieces.hymn();billed(w,0)}
 if(lapping(shot)&&ridden(w.cuts)&&!w.lap){w.lap=true;w.music=pieces.lap()}
 if(shot==='together')ends(w)
 if(shot!=='ride')return
 input.clear();app.lap=w.ones[w.honour.mine].run!.run;w.cam=app.cam;app.view.reset()
 const box=ui.querySelector('.honour .on');if(box&&!box.querySelector('p'))box.insertAdjacentHTML('afterbegin',`<p>${aid(input,'jump')}${tr`Greet the stand`}</p>`)
}
// Behind the cut they are before the stand: the one in front in his place, and whoever comes up beside him a
// little behind. The others follow.
function ends(w:Show){
 const {who,spot:{at}}=w.end!,first=min(...who);let back=0
 for(const [i,o] of w.ones.entries()){
  const k=who.indexOf(i);o.hands=new Reins(w.course,w.lane);o.hands.aside=k<0?0:-apart*k
  o.run!.put(k<0?i<first?at+follows*(first-i)+needs:at-late-follows*++back:i===first?at:at-late,o.hands.aside)
 }
 w.greeted=-9;w.hail=undefined;w.again=false;input.clear();app.lap=undefined;app.view.reset();ui.querySelector('.honour .on p')?.remove()
}
// One tick of the hands on the way round. Yours are on the keys once you have the reins.
function reins(w:Show,o:One,i:number){
 if(!w.round)return
 const m=o.run!,hands=o.hands??=new Reins(w.course,w.lane),c=o.who.you&&riding(w)?input.read(0):undefined;if(c&&(c[5]&8||w.again&&w.at-w.greeted>=rests))greet(w)
  const left=start(w,w.cuts.length-1)-w.at,first=w.end?min(...w.end.who):0,k=cut(w).shot==='together'?w.end!.who.indexOf(i):-1,most=min(...w.ones.filter((_,j)=>k<0||w.end!.who.includes(j)).map(q=>hands.most(q.run!.at)))
 if(k>=0)return {turn:hands.turn(m.at,m.run.s,0,1/120,-apart*k),...abreast(i===first,most,-apart*k)}
 // At the end of it whoever is before you sits down and waits.
 if(riding(w)&&w.end&&left<wait.seconds&&i<=w.honour.mine+1)return {turn:hands.turn(m.at,m.run.s,c?.[0]??0),most:min(most,i<max(1,w.honour.mine)&&w.honour.mine?wait.pace:1),gap:wait.gap}
 // One comes back before a bend, and so do all of them.
 return {turn:hands.turn(m.at,m.run.s,c?.[0]??0),gap:loose(!!w.ones[i-1]?.who.you),most:min(...w.ones.map(q=>hands.most(q.run!.at))),...(c&&c[1]?{pace:.6*c[1]}:{})}
}
// An arm goes up, and the whole stand is on its feet and answers. The lens has him from the front for that, with the stand
// behind him, and then he is yours again. Whoever presses while the last greeting comes down gets the next one as soon as
// the hand is back.
function greet(w:Show){
 const since=w.at-w.greeted;if(since<rests){w.again=since>1.2;return}
 const {run}=w.ones[w.honour.mine];w.again=false;w.greeted=w.at;w.times++;w.hail=run&&hailing(w.course,w.lane,run.at,run.run.s[4]);app.audio.wave(w.course,w.times,Math.round(w.course.limit)*7+w.times)
}
// On the lap everybody greets the stand in a way of his own, and never twice the same: the one with your reins when you
// say so, whoever is filmed in front once in each picture, and the others behind him when they feel like it. Whoever leads
// the lap has an arm up as they strike off and then thanks his horse for it (`clear`): `since` counts from there.
function greeting(w:Show,o:One,name:Name,t:number,since:number):readonly ['stand'|'clear',number,number]|undefined{
 if(name==='together')return ['stand',t-says.all-.18*o.seed,o.seed]
 if(name==='ride'&&o.who.you)return w.times?['stand',w.at-w.greeted,w.times-1]:undefined
 if(o===w.ones[0]&&since>=0&&since<gestures.clear)return ['clear',since,0]
 if(name!=='ride'&&o===w.ones[0])return since-t<gestures.clear&&since>=0?undefined:['stand',t-.6,w.cut]
 const often=11.5+1.3*o.seed,on=t+(name==='ride'?0:4*w.cut)-2.2-3.7*o.seed;return on<0?undefined:['stand',on%often,Math.floor(on/often)+o.seed]
}
// All in the row at once, when the winner has been named. The second thanks the mare and has a word for whoever won, who
// lays a hand on the heart and gives it back, and the third waves up to the last row. At first everybody only sat there
// with the right arm down, and for five seconds nothing happened in the widest picture of the evening.
const row_=[{at:1.2,way:4},{at:.2,way:3},{at:.65,way:1}] as const,word=-.2
// Whether q is to the right or to the left of o.
const sideOf=(o:One,q:One):1|-1=>cos(o.s[3])*(q.s[1]-o.s[1])-sin(o.s[3])*(q.s[2]-o.s[2])<0?-1:1
function honours(w:Show,o:One,on:{root:Object3D},t:number,cheer?:number){
 const i=w.ones.indexOf(o),q=row_[i],to=w.ones[i?0:1];if(!q||!to?.s.length)return
 // With time enough all of them bow, and the winner has an arm for the stand (web/people/ride-moments.ts). Then the second has a word for the winner.
 if(cheer!==undefined){const u=w.at-cheer-word;if(i===1&&u>=0&&u<=gestures.stand)moment(on,'stand',u,{way:q.way,side:sideOf(o,to)});return}
 const u=t-q.at;moment(on,u>=0&&u<=gestures.stand?'stand':undefined,u,{way:q.way,side:sideOf(o,to)})
}
function gesture(w:Show,o:One,on:{root:Object3D},name:Name,t:number,since:number){
 // Side by side they thank each other first: he has his hand on his heart and gives it to you, and you clap your
 // horse and show him to the stand. Then all of them have an arm up.
 if(name==='together'&&t<says.all-.2){
  const {who}=w.end!,first=min(...who),i=w.ones.indexOf(o),k=who.indexOf(i),u=t-(i===first?says.first:says.answer)
  // Towards the first, and the first towards you. If that is you, towards the one who comes.
  const at=who.indexOf(i!==first?first:o.who.you?who[0]:w.honour.mine)
  if(k>=0){moment(on,u>=0&&u<=gestures.stand?'stand':undefined,u,{way:i===first?4:3,side:at>k?-1:1});return}
 }
 // The stand is on the side that looks away from the middle of the ring.
 const g=greeting(w,o,name,t,since),s=o.s,f=floorOf(w.course),right=cos(s[3])*s[1]-sin(s[3])*(s[2]-(f.north-f.south)/2)
 moment(on,g&&g[1]<=gestures[g[0]]?g[0]:undefined,g?.[1],{nth:g?.[2],...(name==='together'?{way:o.who.you?0:1}:{}),side:right<0?-1:1})
}
function draw(w:Show,now:number,dt:number){
 const name=cut(w).shot,begun=w.cuts.slice(0,w.cut).reduce((t,c)=>t+c.long,0),t=w.at-begun,mine=w.ones[w.honour.mine],moving=lapping(name),clock=w.ticks/120
 const ride=name==='ride',named_=name==='salute'?roar(w).roar:undefined,all_=name==='salute'&&w.ones.length>1,salute=name==='salute'&&(named_!==undefined||!all_)?ease((t-.2)*1.25)*ease((bowed-t)*1.2):0,led=w.cuts.findIndex(q=>q.shot==='lead'),since=led<0?-1:w.at-start(w,led)-.2,version=app.lastResult.version
 if(moving)for(const o of w.ones)o.s=o.run!.pose.sample(o.run!.run.s,w.carry,o.run!.run.rec.version)
 // One clock for the paper from the rail and the lights of the telephones, and it runs on through the cuts:
 // from the first picture, which is still behind the bars and puts the pigeons up, again when the cup is up,
 // and whenever you greet the stand. During the hymn nothing flies.
 const last=app.course.g.length-1,up=upAt(w),cheer=w.drawn?1.25+w.at-(w.greeted>0?w.greeted:w.at<up?0:up+.45):.7
 // Where the cup is comes before the two hands that go for it.
 if(w.hands&&cupped(name)){const a=w.ones[0].friend?.actor??app.view.actor;a.face.updateWorldMatrix(true,false);w.hands.pose(into(w,'given'),w.eye.position,saddle.setFromMatrixPosition(a.face.matrixWorld))}
 for(const o of w.ones){
  if(!o.s.length)continue
  // When their name falls, or the lens is on nobody else: web/faces/prize.ts. In the hymn the
  // lens is on the winner alone, and his eyes are on the flags.
  const all=o.friend?.actor??app.view.actor;all.root.userData.mien=name==='honoured'&&o===w.ones[0]?hymnFace(t,o.who.name,cut(w).long):name==='given'&&o===w.ones[0]?waitFace(t,o.who.name):prizeFace(w.at+3*o.seed,name==='line'?t-1-.8*o.seed:name==='you'?o===mine?t-.35:-1:t+2,o.who.place,o.who.name)
  // Each of them greets the stand on the lap, and whoever has the cup has no hand for it.
  if(o.cup)o.cup.root.visible=cupped(name)
  // Yours is pinned before your eyes. The others have theirs with the first picture after their name.
  if(o.ribbon&&o!==mine)o.ribbon.root.visible=w.cut>0&&start(w,w.cut)>=(w.said.find(q=>w.honour.in[q.who]===o.who)?.until??0)-1.2
  if(!holding(w,o)&&moving)gesture(w,o,all,name,t,since)
  if(!moving)o.s[0]=w.ticks
  all.way.row=moving?undefined:rowOf(w,o)
  if(all_)honours(w,o,all,t,named_)
  const a=o.friend?.actor,r=moving?o.run!.run:undefined;if(!a)continue
  a.pose(o.s,clock+o.seed*1.7,salute,Infinity,false,1,r?.leanAt(o.s)??0,r?.lookAt(o.s)??{head:0,eye:0},version,r?.shoesAt(o.s))
  o.shade?.(o.s,r?.shoesAt(o.s));a.root.updateMatrixWorld(true)
 }
 for(const q of w.waiting)if(t>=q.at)q.el.classList.add('called')
 w.waiting=w.waiting.filter(q=>t<q.at)
 const s=mine.s,r=moving?mine.run!.run:undefined,kept=[s[0],s[24]];s[0]=w.ticks;s[24]=last
 // On the lap it is this lens until he asks for the cameras of the ride.
 if(ride&&app.cam!==w.cam){app.view.lend();w.soft.off()}
 else{
  const aspect=innerWidth/innerHeight,fresh=w.shown!==w.cut,front=ride&&!!w.hail&&w.at-w.greeted<greets,own=ride?w.lens(s,dt,fresh,aspect<1):undefined,e=front?hail(w.lane,mine.run!.at,s,w.hail!,aspect<1):own??frame(w,t/cut(w).long,aspect),turn=fresh||front!==w.front;w.front=front;through(w.eye,e,0)
  const seen=name==='you'?mine:name==='honoured'?w.ones[0]:undefined;if(seen)onWall(w.eye,seen.who.name,seen.friend?.actor)
  w.soft.beside(e.at,e.to,front?1.2:lamps[name]??0,.7)
  app.view.lend(w.eye,{focus:hypot(e.at[0]-e.to[0],e.at[1]-e.to[1],e.at[2]-e.to[2]),aperture:e.open*Number(app.cfg.depth),...runs(w.eye,s,turn)});w.shown=w.cut
 }
 // They stand beside him until he canters off, and then they have left the ring.
 if(w.people&&moving){w.hands?.drop();w.hands=undefined;w.people.drop();w.people=undefined}
 w.people?.pose(w.at,w.eye.position,!w.hands);holding(w,mine);if(all_)honours(w,mine,app.view.actor,t,named_)
 app.view.draw(s,dt,clock,ride&&app.cam!==w.cam?app.cam:5,!ride||app.cfg.reduced,app.cfg.dist,app.cfg.fov,salute,0,cheer,false,false,1,r?.leanAt(s)??0,r?.lookAt(s)??{head:0,eye:0},version,r?.travelAt(s)??0,r?.shoesAt(s))
 s[0]=kept[0];s[24]=kept[1];w.drawn=true;app.lastView=now
 if(app.view.software)app.pendingDraw=firstView(app.view.r)
 app.audio.loop(false,s,false,w.course)
}
let held=false
const saddle=new Vector3()
onScreen('honour',{open:go,frame(now,dt){
 const w=show;if(!w||document.hidden)return
 // The bars have to be closed before anything takes time behind them. Without them the
 // last picture of the round stands still until the first one of these is there.
 if(closing()&&!closed()||w.painted++<1)return
 if(w.cut<0){if(!able||build(w))return;w.loose.push(honourLight(app.view.scene));w.cut=0;if(!closing())plate(w)}
 else{
  // A slow machine keeps to the clock on the wall. Everybody else never jumps.
  if(held||!canDraw()||w.cuts===still&&w.drawn&&w.at<lasts(still)-.1&&(w.at+=min(dt,.1),true))return
  app.audio.impacts.listen(app.view.listener())
  if(!advance(w,min(dt,app.view.software?1.5:.1))){results();return}
 }
 discardDraw();draw(w,now,dt)
 // The first picture has made whatever the card did not know yet. The second one is seen.
 if(closing()&&w.at){lift();plate(w)}
}})
// For the pictures of a test: hold the clock, and show one moment.
export const trial={
 hold(on:boolean){held=on},
 // `wins`: when he begins to call the winner, and when the name is out and the stand cheers.
 get state(){const won=show?.said.find(q=>show!.honour.in[q.who].place===1);return show&&{at:show.at,cut:show.cut,shot:show.cuts[show.cut]?.shot,wins:won&&[won.at,won.until-.7] as const}},
 // On by so many seconds without a picture.
 step(by:number){const w=show;return !!w&&w.cut>=0&&advance(w,by)},
 to(t:number){
  const w=show;if(!w||w.cut<0)return
  if(t&&closing()){lift();plate(w)}
  while(w.at<t-1e-6)if(!advance(w,min(1/60,t-w.at)))break
  discardDraw();draw(w,performance.now(),1/60);return {...this.state,ones:w.ones.map(o=>[o.s[1],o.s[2],o.s[4]].map(v=>+v.toFixed(1)).join(' ')),eye:w.eye.position.toArray().map(v=>+v.toFixed(1)).join(' '),fov:+w.eye.fov.toFixed(1)}
 }
}
