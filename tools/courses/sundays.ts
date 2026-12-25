// Works out the course of the Small Grand Prix at every venue and its jump-off, from
// the big course or, where that gives none, from the derby of the venue, and
// rides both before they are accepted, on the riding of today and on the one
// before. Writes content/sundays.json and adds to content/jumpoffs.json. What stands
// there already is ridden and kept: empty sundays.json to look for all of them again. A few
// minutes on three cores.
//   npx tsx tools/courses/sundays.ts [picture.svg]
import {spawn} from 'node:child_process'
import {readFileSync,writeFileSync} from 'node:fs'
import {coursesAt,stops} from '../../content/circuit'
import {raised} from '../../content/classes'
import {build,groups} from '../../content/jumpoff'
import {hasSunday,small} from '../../content/sunday'
import plans from '../../content/sundays.json'
import cuts from '../../content/jumpoffs.json'
import {neutral} from '../../content/horse'
import {len,type Course} from '../../content/courses'
import {ridden} from '../career/saddle'
import {choose,rides} from './jumpoffs'

const day={version:22,mount:{...neutral,power:62,scope:66,care:58,courage:60},fatigue:0}
// A good rider gets round it on a decent horse without a stop, and is clear most times.
// `raised` remembers a course by its id, so every try has a name of its own.
let name=0
const fair=(c:Course)=>{const d=raised({...c,id:c.id+'-'+name++},120),r=[1,2,3].map(seed=>ridden(d,day,'good',{seed}).result);return r.every(q=>q.status===1&&q.score<=8)&&r.filter(q=>!q.score).length>=2}
export function pick(c:Course):{keep:number[],off:number[]}|undefined{
 const all=groups(c),use=[...all.keys()].filter(i=>all[i].g.every(g=>g.k===1&&g.part<3)),list:{z:number,keep:number[],b:Course}[]=[]
 const look=(keep:number[],at:number,efforts:number)=>{
  if(keep.length>5&&efforts>8&&efforts<13){
   const b=small(c,keep);if(b&&b.g.length>10&&b.len>360&&b.len<540){
    const gates=b.g.slice(1,-1),doubles=gates.filter(g=>g.part===1).length,turns=keep.filter((k,i)=>i&&k>keep[i-1]+1).length,gap=Math.max(...gates.map((g,i)=>i?len(g.p,gates[i-1].p):0))
    list.push({keep:[...keep],b,z:-Math.abs(b.len-430)*.03-Math.abs(efforts-11)*.8+Math.min(turns,4)*.7+(doubles===1?2:doubles===2?1.4:-1)-Math.max(0,gap-55)*.1+(gates.at(-1)!.l?.6:0)})
   }
  }
  if(keep.length<10)for(let j=at;j<Math.min(use.length,at+4);j++)if(efforts+all[use[j]].g.length<13)look([...keep,use[j]],j+1,efforts+all[use[j]].g.length)
 }
 // It may begin with a later fence than the big class does.
 for(const [i,k] of use.slice(0,3).entries())look([k],i+1,all[k].g.length)
 list.sort((a,b)=>b.z-a.z)
 const began=Date.now();let tries=0
 for(const q of list.slice(0,200)){
  if(Date.now()-began>70000)return
  // The older riding is asked first. Where it finds nothing in half a minute, the one
  // that the class is ridden on has the word.
  if(Date.now()-began<30000&&rides(q.b).calm<3||!fair(q.b))continue
  if(++tries>14)return
  const off=choose(q.b),j=off&&build(q.b,off);if(j&&j.len<.82*q.b.len&&fair(j))return {keep:q.keep,off:off!}
 }
}
function stands(c:Course,q:{keep:number[],off:number[]}){const b=small(c,q.keep),j=b&&q.off&&build(b,q.off);return !!b&&!!j&&fair(b)&&fair(j)}
const self=process.argv[1]?.endsWith('sundays.ts'),part=process.env.PART
if(self&&part!==undefined){for(const site of stops.keys())if(site%3===+part){let done=false;const [big,,,derby]=coursesAt(site);for(const c of [big,derby]){if(c===derby&&(hasSunday(big)||done))continue;const had=hasSunday(c)?{keep:(plans as Record<string,number[]>)[c.id],off:(cuts as Record<string,number[]>)[c.id+'s']}:undefined,q=had&&stands(c,had)?had:pick(c);done=!!q;process.stderr.write(q?'.':'-');console.log(JSON.stringify([c.id,q??null]))}}}
else if(self){
 const parts=await Promise.all([0,1,2].map(PART=>new Promise<string>((done,no)=>{let text='';const p=spawn('npx',['tsx',process.argv[1]],{env:{...process.env,PART:String(PART)},stdio:['ignore','pipe','inherit']});p.stdout.on('data',d=>text+=d);p.on('exit',code=>code?no(Error('Part '+PART)):done(text))})))
 const found=Object.fromEntries(parts.flatMap(t=>t.trim().split('\n').map(l=>JSON.parse(l) as [string,{keep:number[],off:number[]}|null]))),keeps:Record<string,number[]>={},file=new URL('../../content/jumpoffs.json',import.meta.url),offs=Object.fromEntries(Object.entries(JSON.parse(readFileSync(file,'utf8')) as Record<string,number[]>).filter(([k])=>!/(masters|challenge)\d+s$/.test(k))),svg:string[]=[],d=(r:Course['route'])=>r.map(p=>p[0].toFixed(1)+' '+(-p[1]).toFixed(1)).join('L')
 for(const site of stops.keys()){
  const [big,,,derby]=coursesAt(site),c=found[big.id]?big:derby,q=found[c.id],b=q&&small(c,q.keep),j=q&&b&&build(b,q.off);if(!q||!b||!j){console.log(c.id+' has none');continue}
  keeps[c.id]=q.keep;offs[c.id+'s']=q.off
  console.log(c.id.padEnd(10),stops[site].city.padEnd(14),b.g.length-2,'efforts',Math.round(b.len)+' m, jump-off',j.g.length-2,Math.round(j.len)+' m')
  svg.push(`<g transform="translate(${svg.length%8*96+48},${Math.floor(svg.length/8)*126+63})"><path d="M${d(b.route)}" fill="none" stroke="#888" stroke-width=".8"/><path d="M${d(j.route)}" fill="none" stroke="#c22" stroke-width=".8"/>${b.g.filter(g=>g.k).map(g=>`<path d="M${g.p[0]-g.d[1]*g.w/2} ${-g.p[1]-g.d[0]*g.w/2}L${g.p[0]+g.d[1]*g.w/2} ${-g.p[1]+g.d[0]*g.w/2}" stroke="#000" stroke-width="1.6"/><text x="${g.p[0]+3}" y="${-g.p[1]}" font-size="6">${g.num}</text>`).join('')}</g>`)
 }
 const text=(o:Record<string,number[]>)=>'{\n'+Object.entries(o).map(([k,v])=>` "${k}":[${v}]`).join(',\n')+'\n}\n'
 writeFileSync(new URL('../../content/sundays.json',import.meta.url),text(keeps));writeFileSync(file,text(offs))
 if(process.argv[2])writeFileSync(process.argv[2],`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 768 ${126*Math.ceil(svg.length/8)}" width="1536"><rect width="100%" height="100%" fill="#fff"/>${svg.join('')}</svg>`)
}
