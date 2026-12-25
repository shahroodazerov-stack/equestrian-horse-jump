// The part of scenes.mjs that runs in the page: how each scene of the yard is entered in the
// real game, and whether the body of a horse is really in the picture.
import type * as T from 'three'
import {app,canvas} from '../../web/app/state'
import * as K from '../../web/career'
import {classes} from '../../web/contest'
import {calendar,places} from '../../content/season-plan'
import {peek as barnNow} from '../../web/interface/barn-front'
import {keep,lifeOf} from '../../web/yard/record'
import {moment} from '../../web/yard/life'
import {thisWeek,type Kind} from '../../web/yard/happens'
import {evenings} from '../../web/yard/evening'
import {eveOfParis} from '../../web/yard/hall/rules'
import {gate} from '../../web/yard/homecoming/rules'
import * as S from '../../web/yard/shelf'
import {front} from '../../web/yard/pages/stalls'
import {peek as yardNow} from '../../web/yard/pages/yard'
import {peekClip} from '../../web/yard/pages/clip'
import {peekLoose} from '../../web/yard/pages/loose'
import {peekSnow} from '../../web/yard/pages/snow'
import {peekField} from '../../web/yard/pages/field'
import {peekHand} from '../../web/yard/pages/hand'
import {peekNight} from '../../web/yard/pages/night'
import {peekHall} from '../../web/yard/pages/hall'
import {peekEvening} from '../../web/yard/pages/evening'
import {peekRound} from '../../web/yard/pages/last-round'
import {peekHomecoming} from '../../web/yard/pages/homecoming'
import {peekLane} from '../../web/yard/pages/lane'
import {peekYears} from '../../web/yard/pages/years'
import {patience,riding} from '../../web/yard/pages/riding-out'

const page=window as unknown as {tick:(ms:number)=>void}
// A button that the page does not show at the moment is hung up for one press.
export function act(name:string){
 let b=document.querySelector<HTMLElement>(`[data-act="${name}"]`)
 if(!b){b=document.createElement('button');b.dataset.act=name;document.querySelector('#ui')!.firstElementChild!.append(b)}
 b.click()
}
type Place=readonly [x:number,y:number,down:boolean]
// open: how one gets there. up: when the first picture stands. first: how long the clock runs before
// the hand comes. hand: where it is then, in shares of the page. runs: how long it does something.
// people: a scene that has no horse in it. alone: the page needs nothing of the scene before it.
type Scene={open:()=>void,up:()=>boolean,first?:number,hand?:()=>Place,to?:()=>Place,runs?:number,people?:true}
let base=''
export const founded=()=>{const c=app.disk.career!;delete (c.state as {visit?:unknown}).visit;base=JSON.stringify(c)}
const anew=(week=20)=>{
 app.view.software=true;const c=JSON.parse(base) as NonNullable<typeof app.disk.career>;app.disk.career=c;const y=c.state!,h=y.horses[0];y.week=week;front.horse=h
 const at=moment(c.season,week),l=lifeOf(y,h,at);return {c,y,h,at,l,store:()=>{keep(y,h,l,at)}}
}
// A week that has this one thing in it.
function week(kind:Kind){
 const {c,y,h}=anew(),life=(h as {record?:{life?:{met?:unknown,clip?:unknown}}}).record?.life;if(life){delete life.met;delete life.clip}
 for(y.week=2;y.week<9;y.week++)for(let k=1;k<300;k++){
  (y as {seed:number}).seed=k;const t=thisWeek(c);if(t?.kind!==kind||t.id!==h.id||t.done)continue
  const at=moment(c.season,y.week),l=lifeOf(y,h,at);l.fears=[l.fears.find(f=>f!=='clippers')??'bag','umbrella'] as never;keep(y,h,l,at);return
 }
 throw Error('No week with '+kind)
}
// She is covered, and either still carries or has foaled this week.
function mare(weeks:number){
 const {c,y,h}=anew(12);(h as {sex:number}).sex=0;const r=(h as {record?:{life?:{sex:number}}}).record;if(r?.life)r.life.sex=0;c.cash=90000
 const no=S.coverMare(c,h.id,S.suitors(c)[1].key);if(no)throw Error('She is not covered: '+no)
 const d=S.shelfOf(y).due[0] as unknown as {c:{at:number},seen:number,end:[string,number,string]}
 if(weeks<48){d.c.at=S.now(c)-weeks;d.seen=1;d.end=['foal',d.c.at+48,''];return undefined}
 d.end=['foal',S.now(c),''];d.seen=1;d.c.at-=48;S.passShelf(y,c.season);y.week++;return S.shelfOf(y).young[0]
}
function paris(){
 const {c,y,h}=anew(),show=calendar(1).find(q=>q.week>3&&!q.level&&q.place==='paris')!;void places
 y.week=show.week;c.cash=9000;(h as {grade:number}).grade=130;const at=moment(c.season,y.week);keep(y,h,lifeOf(y,h,at),at)
 const no=K.arrive(c,show.id,[h.id]);if(no)throw Error(String(no))
 for(let n=0;n<9&&!(evenings(y).length&&eveOfParis(c,evenings(y)[0]));n++){if(K.enter(c,h.id)){K.skip(c);continue}while(y.visit!.live)K.ridden(c,{status:1,score:4,time:64.2} as never)}
 if(!evenings(y).length)throw Error('No evening in Paris');K.wanted(c);void classes
}
type Work={screen:(p:T.Vector3)=>[number,number],lens:{to:T.Vector3},state:{tool?:string},lips?:()=>T.Vector3,nose?:()=>T.Vector3,spots?:Record<string,T.Vector3>}
const work=()=>yardNow().made?.work?.scene as unknown as Work|undefined
const part=([x,y]:readonly [number,number]|number[],down=true):Place=>[Math.max(.02,Math.min(.98,(x+1)/2)),Math.max(.02,Math.min(.72,(1-y)/2)),down]
// A place of the standing horse, in metres of its own frame. It stays above the row of words, or
// the pointer would be on a button.
const on=(x:number,y:number,z=-.22)=>()=>{const w=work()!,v=w.lens.to.clone().set(x,y,z);return part(w.screen(v))}
const lit=()=>!!yardNow().showing,still=():Place=>[.5,.55,true]
// What is done with the hands begins at the box, once he stands there in the light.
const deed=(k:string)=>({open(){anew();act('yard')},up(){const y=yardNow();if(y.mode==='box'&&lit()&&!y.made?.work)act('yard-do-'+k);return y.mode==='work'&&lit()&&!!y.made?.work}})
const tool=(i:number,x:number,y:number,x2:number,y2:number):Scene=>({open:()=>act('yard-tool'+i),up:lit,first:i===3?1.6:.2,hand:on(x,y),to:on(x2,y2),runs:.6})
// Whoever asks twice to ride out ends the way out.
let asked=false
export const scenes:Record<string,Scene>={
 door:{open(){anew();act('yard')},up:lit,first:3.2,hand:()=>[.42,.5,false],runs:1.2},
 groom:{...deed('groom'),first:.4,hand:on(.95,1.75),to:on(.60,1.45),runs:.8},
 'groom-body':tool(1,.45,1.50,.05,1.42),
 'groom-hand':tool(2,.62,1.62,.45,1.52),
 'groom-belly':{open(){},up:lit,first:.1,hand:on(.10,1.04),to:on(-.25,1.02),runs:1.2},
 'groom-pick':tool(3,.70,.30,.68,.10),
 'groom-other':{open(){act('yard-tool0');act('yard-side')},up:lit,first:2.6,hand:on(.90,1.72,.22),to:on(.55,1.46,.22),runs:.8},
 'groom-other-hand':{open:()=>act('yard-tool2'),up:lit,first:.2,hand:on(.10,1.04,.22),to:on(-.25,1.02,.22),runs:1.2},
 feed:{...deed('feed'),first:.5,hand:()=>part(work()!.screen(work()!.spots!.hay)),to:()=>part(work()!.screen(work()!.spots!.manger)),runs:.9},
 treat:{open:()=>act('yard-treat0'),up:lit,first:.3,hand:()=>part(work()!.screen(work()!.nose!())),runs:1.4},
 lead:{...deed('lead'),first:.6,hand:still,runs:2.2},
 clip:{open(){week('clip');act('yard');act('yard-clip')},up:()=>peekClip().showing,first:1.2,hand:()=>[.70,.45,true],to:()=>[.35,.48,true],runs:.9},
 loose:{open(){week('loose');act('yard');act('yard-loose')},up:()=>peekLoose().showing,first:1.2,hand:still,runs:.8},
 snow:{open(){week('snow');act('yard');act('yard-snow')},up:()=>peekSnow().showing,first:1.2,hand:still,runs:2.6},
 night:{open(){mare(48);act('yard-night')},up:()=>peekNight().showing,first:2},
 field:{open(){const f=mare(48);if(f)f.name='Little Harbour';act('yard-field-page')},up:()=>peekField().showing,first:2,hand:()=>[.55,.5,false],runs:.6},
 years:{open(){const f=mare(48)!;f.name='Little Harbour';f.life.born-=110;act('yard-field-page');act('yard-years'+f.id)},up:()=>peekYears().showing,first:1},
 wait:{open(){mare(34);act('yard-wait')},up:()=>peekHand().showing,first:.6,hand:()=>[.55,.5,true],runs:.8},
 lane:{open(){anew();act('yard');act('yard-lane')},up:()=>peekLane().showing,first:.8},
 round:{open(){const q=anew();q.l.trust=84;q.l.sour=5;q.l.body.legs=90 as never;q.store();act('yard');act('yard-round')},up:()=>peekRound().showing,first:2,hand:()=>[.55,.76,true],runs:1.4},
 evening:{open(){paris();act('yard-evening')},up:()=>peekEvening().showing,first:1,hand:()=>[.5,.6,true],runs:.8},
 // The hall is open to whoever has felt the four legs.
 hall:{open(){paris();act('yard-evening');peekEvening().felt.fill(true);act('eve-hall')},up:()=>peekHall().showing,first:.6,hand:still,runs:2},
 home:{open(){const q=anew();gate.open!(()=>act('yard'),{horse:q.h as never,at:q.at,key:'scenes'})},up:()=>peekHomecoming().showing,first:1.2,hand:still,runs:3.4},
 // The way out waits three seconds and a half for its picture and no longer. A slow machine needs more.
 ride:{open(){patience.ms=120000;asked=false;anew();act('yard')},up:()=>{if(lit()&&!asked&&app.screen==='yard'){asked=true;act('yard-ride')}return !!(riding() as {shown?:boolean}|undefined)?.shown},first:.5},
 // Only where a graphics card draws the barn of the first page is alive. The check says that there is one,
 // until the barn stands. After that a picture costs so much that no clock runs here.
 first:{open(){app.view.software=false;act('career');act('back')},up:()=>barnNow().alive&&(app.view.software=true),first:.05}
}
// --- What is drawn -------------------------------------------------------------------------
// Each scene that goes through the renderer is written down, so that the horses in it are found
// wherever a page keeps them.
const drawn=new Map<T.Object3D,T.Camera>();let count=0
export function listen(){
 const r=app.view.r,render=r.render.bind(r);r.render=(s:T.Scene,c:T.Camera)=>{count++;if(s.children.length>1){drawn.delete(s);drawn.set(s,c)}render(s,c)}
}
export const goes=(sec:number)=>{for(let i=0,n=Math.max(1,Math.round(sec*30));i<n;i++){app.lastView=1e15;page.tick(1000/30)}app.lastView=0}
export let pictures=0
const small=document.createElement('canvas'),wide=320,high=180;small.width=wide;small.height=high
const read=small.getContext('2d',{willReadFrequently:true})!
// One picture now, and what is on the canvas after it, before the browser takes it away.
async function picture(ms=1){
 const began=Date.now();for(;;){
  const was=count;app.lastView=0;page.tick(ms);if(count>was)break
  if(Date.now()-began>60000)throw Error('Nothing is drawn');await new Promise(q=>setTimeout(q,10))
 }
 pictures++;read.drawImage(canvas,0,0,wide,high);return read.getImageData(0,0,wide,high).data
}
const seen=(o:T.Object3D|null):boolean=>!o||o.visible&&seen(o.parent)
export type Found={who:string,box:number,filled:number}
// The body of each horse is drawn once and once left out, colour and depth, and the pixels that
// change belong to it. Its shade stays, so a horse of which only the shade is left does not count.
export async function horses():Promise<Found[]>{
 drawn.clear();const with_=await picture(),list:{m:T.SkinnedMesh,c:T.Camera}[]=[]
 for(const [s,c] of drawn)s.traverse(o=>{if(o.name==='Thalia'&&(o as T.SkinnedMesh).isSkinnedMesh&&seen(o)&&!list.some(q=>q.m===o))list.push({m:o as T.SkinnedMesh,c})})
 const paint=[...new Set(list.flatMap(q=>q.m.material as T.Material|T.Material[]))].map(m=>({m,c:m.colorWrite,d:m.depthWrite}))
 for(const q of paint)q.m.colorWrite=q.m.depthWrite=false
 const without=await picture();for(const q of paint){q.m.colorWrite=q.c;q.m.depthWrite=q.d}
 await picture()
 const changed=(i:number)=>Math.abs(with_[i]-without[i])+Math.abs(with_[i+1]-without[i+1])+Math.abs(with_[i+2]-without[i+2])>18
 return list.map(({m,c})=>{
  // The frame round his body as it is bent now: three hundred points of it, those before the lens.
  let x0=9,x1=-9,y0=9,y1=-9;const v=m.position.clone(),many=m.geometry.attributes.position.count
  for(let i=0;i<many;i+=Math.max(1,Math.floor(many/300))){m.getVertexPosition(i,v);v.applyMatrix4(m.matrixWorld).project(c);if(v.z>1||v.z<-1)continue;x0=Math.min(x0,v.x);x1=Math.max(x1,v.x);y0=Math.min(y0,v.y);y1=Math.max(y1,v.y)}
  const a=Math.max(0,Math.floor((x0+1)/2*wide)),b=Math.min(wide,Math.ceil((x1+1)/2*wide)),d=Math.max(0,Math.floor((1-y1)/2*high)),e=Math.min(high,Math.ceil((1-y0)/2*high));let n=0
  for(let y=d;y<e;y++)for(let x=a;x<b;x++)if(changed((y*wide+x)*4))n++
  const area=Math.max(0,b-a)*Math.max(0,e-d);return {who:(m.parent?.parent?.name||'horse'),box:+(area/wide/high).toFixed(3),filled:+(n/Math.max(1,area)).toFixed(3)}
 }).sort((a,b)=>b.box-a.box)
}
// A program that could not be linked draws nothing, whether or not somebody has said so.
// Each broken one is told once, in the scene that brought it.
const told=new WeakSet<object>()
export function broken(){
 const r=app.view.r,gl=r.getContext() as WebGL2RenderingContext,out:string[]=[]
 for(const p of (r.info.programs??[]) as unknown as {name:string,program:WebGLProgram}[])if(!told.has(p)&&!gl.getProgramParameter(p.program,gl.LINK_STATUS)){told.add(p);out.push(p.name+': '+(gl.getProgramInfoLog(p.program)??'').slice(0,300))}
 return out
}
// A scene that is left throws its shaders away, and the next one makes most of them again. That was two
// thirds of the time. For the check they stay.
const kept=new WeakSet<object>()
export function keepShaders(){for(const p of (app.view.r.info.programs??[]) as unknown as {usedTimes:number}[])if(!kept.has(p)){kept.add(p);p.usedTimes++}}
export const light=()=>{let sum=0,far=0;const d=read.getImageData(0,0,wide,high).data;for(let i=0;i<d.length;i+=4){const v=d[i]*.3+d[i+1]*.6+d[i+2]*.1;sum+=v;far=Math.max(far,v)}return [Math.round(sum/wide/high),Math.round(far)]}
