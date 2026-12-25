// Who comes from whom. A pedigree is a rule that names the parents of a key.
// Stallions have short keys in the stud book. A mare that nobody wrote down
// carries her own line in her key: her name, then the sires of her line, as in
// `~Hagebutte:hart:kest:ninth`, by Hartholz out of a mare by Kestermond. Horses of
// the player's yard stand in a small register of their own.
import {tr} from '../../content/text'
import {dice,pickOf,type Dice} from '../../content/people'
import {elders,heredity,stallions,type Stallion} from '../../content/yard/stallions'
import {fillies,marePrefix} from '../../content/yard/names'

// Key, name, sire and dam of the horses bred in the yard. The record has to
// outlive the horse, because its foals still ask for it.
export type Register=Record<string,[name:string,sire:string,dam:string]>
export const ownPrefix='own'
export const keyOf=(id:number)=>ownPrefix+id
const sires=new Map(stallions.map(s=>[s.key,s]))
export const stallion=(key:string):Stallion|undefined=>sires.get(key)
// Two mares may share a name and a sire. A mark behind the name, which nobody
// sees, keeps them apart.
export function mareKey(name:string,by:readonly string[],mark=''):string{
 const b=[...by];while(b.length&&!b.at(-1))b.pop()
 return [marePrefix+name+(mark&&'#'+mark),...b].join(':')
}
export const markOf=(r:Dice)=>Math.floor(r()*46656).toString(36).padStart(3,'0')
// A mare without a name in the papers gets one that never changes.
function damOf(child:string,by:readonly string[]){
 if(!by.some(q=>q))return ''
 const r=dice('dam',child,by.join('/'));return mareKey(pickOf(r,fillies),by,markOf(r))
}

// The papers of the book never change, so they are worked out once.
const papers=new Map<string,[string,string]>()
export function parentsOf(key:string,own:Register={}):[sire:string,dam:string]{
 const mine=own[key];if(mine)return [mine[1],mine[2]]
 let p=papers.get(key);if(!p){if(papers.size>20000)papers.clear();papers.set(key,p=printed(key))}
 return p
}
function printed(key:string):[string,string]{
 const s=sires.get(key);if(s)return [s.by,mareKey(s.dam,s.out)]
 const e=elders[key];if(e)return [e[2],damOf(key,e.slice(3))]
 if(key.startsWith(marePrefix)){const [name,by='',...rest]=key.slice(1).split(':');return [by,damOf(name+':'+by,rest)]}
 return ['','']
}
export function nameOf(key:string,own:Register={}):string{
 return own[key]?.[0]??sires.get(key)?.name??elders[key]?.[0]??(key.startsWith(marePrefix)?key.slice(1).split(/[:#]/)[0]:'')
}
// Is there such a horse, so that a save with an unknown sire can be mended?
export const inBook=(key:string,own:Register={})=>key===''||!!nameOf(key,own)

export type Tree={key:string,name:string,sire?:Tree,dam?:Tree}
export function treeOf(key:string,own:Register={},deep=4):Tree{
 const [s,d]=parentsOf(key,own)
 return {key,name:nameOf(key,own),...(deep&&s?{sire:treeOf(s,own,deep-1)}:{}),...(deep&&d?{dam:treeOf(d,own,deep-1)}:{})}
}
// How a breeder says it: by Tallgeest out of Hagebutte, by Hartholz.
export function sayLine(sire:string,dam:string,own:Register={}):string{
 const by=nameOf(sire,own),out=nameOf(dam,own),grand=nameOf(parentsOf(dam,own)[0],own)
 const own_=!by&&!out?tr`papers lost`:by?out?tr`by ${by} out of ${out}`:tr`by ${by}`:out?tr`sire unknown out of ${out}`:tr`sire unknown`
 return grand?own_+', '+tr`by ${grand}`:own_
}

// --- Inbreeding --------------------------------------------------------------------
// Wright's coefficient: the chance that both copies of a gene are the same one
// from the same ancestor. Computed with the table of relationships over the
// horses of the pedigree, oldest first, so that an ancestor who is inbred
// himself counts as he should. Horses further back than `deep` generations
// count as strangers, as in the printed coefficient of a stud book.
export function kinship(a:string,b:string,own:Register={},deep=4):number{
 if(!a||!b)return 0
 // How near each horse stands to the foal. One that is named twice counts from
 // the nearer place.
 const near=new Map<string,number>(),visit=(k:string,g:number)=>{
  if(!k||g>deep||(near.get(k)??99)<=g)return
  near.set(k,g);const [s,d]=parentsOf(k,own);visit(s,g+1);visit(d,g+1)
 }
 visit(a,0);visit(b,0)
 const order:string[]=[],seen=new Set<string>(),put=(k:string)=>{
  if(!k||!near.has(k)||seen.has(k))return
  seen.add(k);const [s,d]=parentsOf(k,own);if(near.get(k)!<deep){put(s);put(d)}order.push(k)
 }
 put(a);put(b)
 const n=order.length,index=new Map(order.map((k,i)=>[k,i])),A=Array.from({length:n},()=>new Float64Array(n))
 order.forEach((k,i)=>{
  const [s,d]=near.get(k)!<deep?parentsOf(k,own).map(q=>index.get(q)??-1):[-1,-1]
  for(let j=0;j<i;j++)A[i][j]=A[j][i]=.5*((s<0?0:A[j][s])+(d<0?0:A[j][d]))
  A[i][i]=1+(s>=0&&d>=0?.5*A[s][d]:0)
 })
 return .5*A[index.get(a)!][index.get(b)!]
}
// The coefficient of a foal of these two, and that of a horse that exists.
// Sire and dam are the first generation, so five generations reach four more.
export const inbreeding=(sire:string,dam:string,own:Register={},generations=5)=>kinship(sire,dam,own,generations-1)
export const inbredOf=(key:string,own:Register={})=>{const [s,d]=parentsOf(key,own);return inbreeding(s,d,own)}

// What it costs. In 66,000 Finnish matings there was nothing at low values and
// fewer foals beyond: Finnhorses from 7.5 per cent on, trotters from 15. So the
// first six per cent are free, and after that it grows steadily. How much
// strength and courage go with it is ours. Sairanen and others, Animal 2009,
// https://resolve.cambridge.org/core/journals/animal/article/effects-of-inbreeding-and-other-genetic-components-on-equine-fertility/4F1F7BEF4D16ECA9C9D8644B62498134
export const freeOf=.0625
export type Cost={f:number,strength:number,stamina:number,courage:number,size:number,fertile:number,says:string}
export function costOf(f:number):Cost{
 const over=Math.max(0,f-freeOf),n=(k:number)=>Math.round(over*k)
 return {f,strength:n(45),stamina:n(65),courage:n(65),size:n(18),fertile:Math.max(.3,1-1.9*over),says:warnings.find(q=>f<=q[0]+1e-9)![1]}
}
const warnings:readonly (readonly [number,string])[]=[
 [.0312,tr`Not closely related.`],
 [freeOf,tr`Distantly related.`],
 [.1,tr`Related, foals with less stamina.`],
 [.1875,tr`Closely related, weaker foals and fewer pregnancies.`],
 [9,tr`Too closely related. Weak, small foals, few pregnancies.`]
]
// The horses that stand on both sides, nearest first, with their generations
// as a breeder writes them: 3 x 4 to Hartholz.
export function shared(sire:string,dam:string,own:Register={},deep=5):{key:string,name:string,sire:number[],dam:number[]}[]{
 const walk=(k:string,g:number,to:Map<string,number[]>)=>{if(!k||g>deep)return to;to.set(k,[...to.get(k)??[],g]);const [s,d]=parentsOf(k,own);walk(s,g+1,to);walk(d,g+1,to);return to}
 const a=walk(sire,1,new Map()),b=walk(dam,1,new Map()),both=[...a.keys()].filter(k=>b.has(k))
 // Parents of a shared horse are shared too and say nothing new.
 const under=new Set(both.flatMap(k=>parentsOf(k,own)))
 return both.filter(k=>!under.has(k)).map(k=>({key:k,name:nameOf(k,own),sire:a.get(k)!,dam:b.get(k)!})).sort((x,y)=>Math.min(...x.sire)+Math.min(...x.dam)-Math.min(...y.sire)-Math.min(...y.dam))
}
export const traitIndex=Object.fromEntries(heredity.map((q,i)=>[q.key,i])) as Record<string,number>
