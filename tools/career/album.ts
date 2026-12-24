// The album of a year that was played: a career is ridden by the rules, the days that have a
// page are chosen as in the game, and the photographer takes the picture of each in the ring
// and over the course of that day, on that horse. What comes out is what a player with a
// graphics card has in his drawer in the winter.
//   BASE=http://127.0.0.1:5411/ npx tsx tools/career/album.ts OUT [level=fair] [seed=7] [season=3] [only=key] [horse=ID]
// A dev server has to run at BASE. Prints that are in OUT already are not taken again.
import {existsSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import * as K from '../../web/career'
import {places} from '../../content/season-plan'
import type {Course} from '../../content/courses'
import type {Print} from '../../web/career/photos/store'
import {clear,done,rounds,seasonOf} from '../../web/career/memory'
import {farewell,yearLeaves} from '../../web/career/album/choose'
import type {Memory,Round} from '../../web/career/facts'
import {play,type Level} from './play'
// @ts-expect-error scripts without types
import {start,page} from '../shoot/host.mjs'
// @ts-expect-error scripts without types
import {heldByCaller,take} from '../shoot/lock.mjs'

const [out,...rest]=process.argv.slice(2),o=Object.fromEntries(rest.map(a=>a.split('=') as [string,string])),season=+(o.season??3);mkdirSync(out,{recursive:true})
type Job={key:string,course:Course,look:number,want:{kind?:string,num?:string,clear?:boolean},print:Omit<Print,'shot'>}
const rode=new Map<string,{course:Course,name:string}>(),id=(r:{at:number,cls:string,tall:number,stage:number,h:number})=>[r.at,r.cls,r.tall,r.stage,r.h].join('.')
let saved='';const jobs:Job[]=[]
play({level:(o.level??'fair') as Level,seed:+(o.seed??7),seasons:season,on:{
 gate(at,t){rode.set(id({at:at.career.season*52+t.show.week,cls:t.cls.kind,tall:t.cls.tall,stage:t.stage,h:t.horse.id}),{course:K.rideOf(at.career,t),name:t.cls.name})},
 season(at,s){
  if(s!==season)return
  const c=at.career,m=at.memory,y=c.state!;y.memory=m;saved=JSON.stringify(c)
  const nth=(f:{at:number,h:number,cls:string,tall:number})=>m.facts.find(q=>q.k==='result'&&q.at===f.at&&q.h===f.h&&q.cls===f.cls&&q.tall===f.tall) as {pos:number,of:number}|undefined
  const add=(key:string,r:Round|undefined,kind?:string)=>{
   const g=r&&rode.get(id(r));if(!r||!g||r.fell||places[r.place].land||jobs.some(j=>j.print.id===id(r)))return
   const q=nth(r),rail=r.rails?.length===1&&(kind==='rail'||r.rails[0].last)?r.rails[0]:undefined
   jobs.push({key,course:g.course,look:m.horses[r.h].look,want:{...(rail?{kind:'rail',num:rail.n+(rail.part?' ABC'[rail.part]:'')}:kind?{kind}:{}),...(clear(r)?{clear:true}:{})},
    print:{id:id(r),of:y.seed,h:r.h,horse:m.horses[r.h].name,at:r.at,season:seasonOf(r.at),week:r.at%52,place:r.place,level:r.level,cls:r.cls,name:g.name,tall:r.tall,day:r.day??3,stage:r.stage,nr:places[r.place].city.replace(/[^A-Za-z]/g,'').slice(0,3).toUpperCase()+' '+(1000+(r.at*7919+r.tall*31)%8900),made:r.at,held:1,...(q?.pos?{pos:q.pos,among:q.of}:{})}})
  }
  const leaves=yearLeaves(m,s,[]),mine=rounds(m,{from:s*52,to:s*52+51}).filter(r=>r.h>0&&m.horses[r.h]&&done(r)),free=(r:Round)=>!leaves.some(d=>d.at===r.at)
  for(const d of leaves)if(d.round)add(d.key,d.round,d.key==='cost'?'rail':d.key==='last'?'last':undefined)
  for(const d of leaves)if(d.trade)add(d.key,mine.filter(r=>r.h===d.h&&(free(r)||true)&&clear(r)).at(-1)??mine.filter(r=>r.h===d.h).at(-1))
  add('cover',mine.filter(r=>free(r)&&clear(r)).sort((a,b)=>b.level*10+b.tall-a.level*10-a.tall)[0])
  // The pages of a horse as if it were sold in this winter: its two days, and two clear rounds
  // of other years for the first page and the last.
  if(o.horse){
   const h=+o.horse,sold:Memory={...m,facts:[...m.facts,{k:'trade',at:s*52+51,what:'sold',h}]},days=farewell(sold,h,[]).filter(d=>d.round),other=rounds(m,{h}).filter(r=>clear(r)&&!days.some(d=>d.at===r.at)).sort((a,b)=>b.level*10+b.tall-a.level*10-a.tall)
   for(const d of days)add('horse-'+d.key,d.round)
   for(const r of [other[0],other.find(r=>r.place!==other[0].place)])add('horse-more',r)
  }
 }}})
writeFileSync(out+'/career.json',saved);writeFileSync(out+'/jobs.json',JSON.stringify(jobs.map(({course,...j})=>j),null,1))
for(const j of jobs)console.log(j.key,j.print.place,j.print.name,j.print.tall,j.print.horse,JSON.stringify(j.want))
if(o.list)process.exit()
const free=heldByCaller()?()=>{}:await take(()=>console.log('waiting for the render lock')),browser=await start()
try{
 const p=await browser.newPage({viewport:{width:1440,height:960}});p.setDefaultTimeout(1200000);p.on('pageerror',(e:Error)=>console.log('PAGE',e.message))
 await p.routeWebSocket(/./,()=>{});await p.route('**/ride.html*',(r:any)=>r.fulfill({contentType:'text/html',body:page('<canvas></canvas>')}))
 await p.goto((process.env.BASE??'http://127.0.0.1:5411/')+'ride.html?graphics=gl')
 await p.evaluate(`(async()=>{await (await import('/tools/career/photo-page.ts')).open(document.querySelector('canvas'))})()`)
 // Where he stood for the picture before, so that the pages are not one angle nine times.
 let past:string[]=[]
 for(const [i,j] of [...jobs].sort((a,b)=>a.print.at-b.print.at).entries()){
  const file=`${out}/${j.print.id}`;if(existsSync(file+'.jpg')){past=[JSON.parse(readFileSync(file+'.json','utf8')).shot.style];continue}
  if(o.only&&o.only!==j.key)continue
  const t0=Date.now()
  try{
   const got=await p.evaluate((a:any)=>(window as any).photos(a),{site:places[j.print.place].site!,mount:j.look,course:j.course,want:j.want,past,turn:i+(+(o.turn??0)),frames:+(process.env.FRAMES??3)}),q=got.list.find((q:any)=>q.data)
   console.log(j.key,j.print.place,JSON.stringify(got.score),((Date.now()-t0)/1000).toFixed(0)+' s',q?q.text+' '+q.style+' '+q.bytes:'no free view')
   if(q){writeFileSync(file+'.jpg',Buffer.from(q.data,'base64'));writeFileSync(file+'.json',JSON.stringify({...j.print,shot:{...q.shot,style:q.style}}));past=[q.style]}
  }catch(e){console.log('FAILED',j.key,String(e).slice(0,500))}
 }
}finally{await browser.close();await free()}
