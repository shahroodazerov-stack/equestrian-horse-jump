// How many words stand on each page of the career, counted on the real pages
// without a browser. `ui.ts` and the drawing modules are replaced by stand-ins.
//
//   npx tsx tools/career/words.ts
import {build} from 'esbuild'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {play} from './play'
import * as K from '../../web/career'
import {classes} from '../../web/contest'

const ui=`
let html='';const none={insertAdjacentHTML:(_,t)=>{html+=' '+t},focus(){},getBoundingClientRect:()=>({top:0,height:0}),scrollTop:0,scrollHeight:0,clientHeight:0,dataset:{},getContext:()=>null,querySelector:()=>none,querySelectorAll:()=>[],closest:()=>null,classList:{add(){},remove(){},toggle(){}},addEventListener(){},contains:()=>false}
export const ui=none
export const btn=(id,txt)=>' <button>'+txt+'</button> '
export const tabs=(arr)=>' '+arr.join(' ')+' '
export const panel=(title,kicker,body,actions)=>{html=title+' '+kicker+' '+body+' '+(actions??'')}
export const page=()=>html`
export type Page={name:string,words:number}
export async function pages(level:'weak'|'fair'|'strong'='fair',seed=4):Promise<Page[]>{
 const dir=mkdtempSync(join(tmpdir(),'words-')),root=resolve(import.meta.dirname,'../../web')
 try{
  await build({stdin:{contents:"export {careerPages} from './career-pages';export {page} from './ui'",resolveDir:root,loader:'ts'},bundle:true,format:'esm',platform:'node',outfile:join(dir,'p.mjs'),logLevel:'error',plugins:[{name:'stand-ins',setup(b){
   b.onLoad({filter:/\/web\/ui\.ts$/},()=>({contents:ui,loader:'js'}));b.onLoad({filter:/\/web\/map\.ts$/},()=>({contents:'export const map=()=>{}',loader:'js'}))
   b.onLoad({filter:/\/web\/flags\.ts$/},()=>({contents:'export const drawn=()=>true,flag=()=>{}',loader:'js'}));b.onLoad({filter:/\.css$/},()=>({contents:'',loader:'js'}))}}]})
  ;(globalThis as {document?:unknown}).document={activeElement:null,getElementById:()=>null,querySelector:()=>null,createElement:()=>({getContext:()=>null})}
  const {careerPages,page}=await import(pathToFileURL(join(dir,'p.mjs')).href)
  const count=()=>(page() as string).replace(/<[^>]*>/g,' ').replace(/&\w+;/g,' ').split(/\s+/).filter(w=>/[\p{L}\d]/u.test(w)).length
  const out:Page[]=[],see=(name:string)=>out.push({name,words:count()})
  // A career in the middle of its second season, taken at the first show there.
  let kept:K.Career|undefined;play({level,seed,seasons:2,on:{arrive(at,s){if(!kept&&at.career.season===2&&classes(s).length>2&&!s.legs.includes('ride')&&!s.legs.includes('combined'))kept=structuredClone(at.career)}}})
  const c=kept!,disk={career:c},p=careerPages({disk:()=>disk,store(){},page(){},home(){},toast(){},time:(t:number)=>t.toFixed(2),colours:()=>'',head:()=>'',coat:()=>'',help:()=>0,setHelp(){},aids:['','',''],ride(){},prime(){},preview(){}})
  const visit=c.state!.visit;p.act('career');see('show')
  const k=classes(K.visiting(c)!).findIndex(k=>!K.classOpen(c,K.visiting(c)!,k));while(c.state!.visit!.next<k)K.skip(c)
  const h=K.eligible(c.state!,classes(K.visiting(c)!)[k])[0];K.enter(c,h.id);p.starting();see('start list')
  K.ridden(c,{status:1,score:0,time:70,tired:.2} as never);p.act('c-sheet'+k);see('result')
  delete c.state!.visit;void visit
  for(const [i,n] of ['week','calendar','horses','rankings','record'].entries()){p.act('c-tab'+i);see(n)}
  return out
 }finally{rmSync(dir,{recursive:true,force:true})}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)for(const q of await pages())console.log(q.name.padEnd(12),String(q.words).padStart(5),'words',(q.words/238).toFixed(1).padStart(5),'min at 238 a minute')
