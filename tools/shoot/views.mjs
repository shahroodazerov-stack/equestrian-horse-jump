// What a view means. Shared by shoot.mjs and quick.mjs. The words are
// explained at the top of shoot.mjs.
import {readFileSync} from 'node:fs'
const list=q=>q.slice(q.indexOf('=')+1).split(',')
const box=text=>{
 const n=text.split(',').map(Number)
 return n.some(Number.isNaN)?text:n
}
export function parse(v){
 const [name,...opts]=v.includes('@')?v.split('@'):[v.replaceAll(':','-').replaceAll('=','').replaceAll(',','_'),v]
 const parts=opts.join('@').split(':')
 const o={site:Number(parts[0]),tick:Number(parts[1]),cam:Number(parts[2]||0),night:false,evening:false,mount:0}
 for(const q of parts.slice(3)){
  if(q==='night')o.night=true
  else if(q==='evening')o.evening=true
  else if(q==='title')o.title=true
  else if(q==='before')o.before=true
  else if(q.startsWith('feel='))o.feel=list(q).map(Number)
  else if(q.startsWith('face='))o.prize=list(q).map(Number)
  else if(q.startsWith('who='))o.who=+q.slice(4)
  else if(q.startsWith('rival='))o.rival=q.slice(6).replaceAll('_',' ').split(',')
  else if(q==='round')o.round=true
  // A course by its id, where the game itself puts it: a lesson, an exercise, the free ride.
  else if(q.startsWith('course='))o.course=q.slice(7)
  // The hour at home: time of the day, 0 dry to 1 wet, week of the year.
  else if(q.startsWith('hour='))o.hour=list(q).map(Number)
  else if(q==='calm')o.calm=true
  else if(q.startsWith('without='))o.without=q.slice(8).split(',')
  else if(q.startsWith('scene='))o.scene=q.slice(6).split(',')
  else if(q.startsWith('weather='))o.weather=list(q).map(Number)
  else if(q.startsWith('turn='))o.turn=list(q).map(Number)
  else if(q.startsWith('rider='))o.rider=list(q)
  else if(q.startsWith('ride='))o.saved=JSON.parse(readFileSync(q.slice(5),'utf8'))
  else if(q.startsWith('m'))o.mount=Number(q.slice(1))
  else if(q.startsWith('eye='))o.eye={v:list(q).map(Number)}
  else if(q.startsWith('near='))o.near=list(q).map(Number)
  else if(q.startsWith('at='))o.at=list(q).map(Number)
  else if(q.startsWith('flock='))o.flock=list(q).map(Number)
  else if(q.startsWith('herd='))o.herd=list(q).map(Number)
  else if(q.startsWith('home='))o.home=list(q).map(Number)
  else if(q.startsWith('falls='))o.falls=Number(q.slice(6))
  else if(q.startsWith('done='))o.done=Number(q.slice(5))
  else if(q.startsWith('ring='))o.ring=Number(q.slice(5))
  else if(q.startsWith('gate='))o.eye={gate:true,v:list(q).map(Number)}
  else if(q.startsWith('world='))o.eye={world:true,v:list(q).map(Number)}
  else if(q.startsWith('crop='))o.crop=box(q.slice(5))
 }
 if(!Number.isInteger(o.site)||!Number.isFinite(o.tick)||!Number.isInteger(o.cam))throw Error('This is not a view: '+v+'\nA view is [name@]site:tick:camera[:more]. See the top of tools/shoot/shoot.mjs.')
 return {name,o}
}
// The switches of the command line, as the page wants them.
export function switches(env=process.env){
 const draft=env.DRAFT==='1'
 return {
  fresh:env.FRESH==='1',
  W:Number(env.W||(draft?640:1280)),H:Number(env.H||(draft?360:720)),
  // RICH=0 draws the Balanced picture and LOW=1 the Performance one.
  rich:env.RICH!=='0',preset:env.PRESET||undefined,low:env.LOW==='1',draft,
  // Pictures gather over successive frames. FRAMES=1 takes a single one.
  frames:Number(env.FRAMES||(draft?1:12)),pace:Number(env.PACE||2),
  look:env.LOOK?.split(',').map(Number),
  // YARD holds the wardrobe of a save as JSON, so that :m0 to :m5 show six looks.
  yard:env.YARD?JSON.parse(env.YARD):undefined,
  crop:env.CROP?box(env.CROP):undefined,
  times:Number(env.TIME||0)
 }
}
