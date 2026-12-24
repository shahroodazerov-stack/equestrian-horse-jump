// The script for the studio: every sentence that has to be recorded, with the name
// of its file, when it comes, how it is said and how long it may take.
//   npx --no-install tsx tools/voice/script.ts OUT.json [LINES.jsonl]
// LINES.jsonl comes from lines.ts and has the sentences with numbers as they come up
// in many rides. tools/voice/script.py makes the workbook of it.
import {readFileSync,writeFileSync} from 'node:fs'
import {fill,seconds,type Line,type Voice} from '../../web/show/commentary'
import {en} from '../../web/show/lines/en'
import {fileOf,moments} from './studio'
import {named} from './slots'

export type Row={file:string,voice:Voice,group:string,text:string,when:string,how:string,energy:number,room:number,after?:string,kind:'fixed'|'number',id:string,share?:number}
const [out,counted]=process.argv.slice(2),turn=(l:Line,i:number):Voice=>i%2?l.voice==='caller'?'expert':'caller':l.voice
const rows:Row[]=[],told=new Set<string>(),names=new Set<string>()
const words=(sex:string)=>({...en.rider.they,...en.horse(sex)})
const plain=(t:string,sex='gelding')=>fill(en.before!(t,words(sex)),{},words(sex),en)
const add=(voice:Voice,group:string,id:string,text:string,kind:Row['kind'],change:string[],after?:string,share?:number)=>{
 if(told.has(voice+text))return
 let file=fileOf(voice,id,...change),n=2;while(names.has(file))file=fileOf(voice,id,...change,String(n++))
 told.add(voice+text);names.add(file)
 const [when,how,energy]=moments[group];rows.push({file,voice,group,text,when,how,energy,room:Math.round(seconds(text,en.pace)*10)/10,kind,id,...(after?{after}:{}),...(share?{share}:{})})
}
for(const l of en.lines){
 const parts=l.text.split(' | ')
 for(const [i,t] of parts.entries()){
  const [he,she]=['gelding','mare'].map(sex=>plain(t,sex));if(!he||!she)continue
  const before=i?plain(parts[i-1]):undefined
  add(turn(l,i),l.group,l.id+(i?'/2':''),he,'fixed',he===she?[]:['gelding'],before);if(she!==he)add(turn(l,i),l.group,l.id+(i?'/2':''),she,'fixed',['mare'],before)
 }
}
const fixed=rows.length
if(counted){
 const all=readFileSync(counted,'utf8').trim().split('\n').map(x=>JSON.parse(x) as {voice:Voice,group:string,id:string,text:string,n:number}).filter(x=>x.n<1e6),sum=all.reduce((n,x)=>n+x.n,0),byId=new Map(en.lines.map(l=>[l.id,l]))
 for(const x of all.sort((a,b)=>b.n-a.n)){
  const l=byId.get(x.id.split('/')[0]);if(!l||named(l.text.split(' | ')[x.id.includes('/')?1:0]))continue
  // What changes in it names the file: the numbers, and the words if there are none.
  const nums=x.text.match(/\d[\d.,:]*[A-C]?/g)??[],vary=nums.length?nums.map(n=>n.replace(/[.,:]$/,'')):[x.text.split(' ').slice(0,3).join(' ')]
  add(x.voice,x.group,x.id,x.text,'number',vary,undefined,x.n/sum)
 }
}
writeFileSync(out,JSON.stringify(rows)+'\n');console.error(fixed,'sentences that never change,',rows.length-fixed,'with numbers')
