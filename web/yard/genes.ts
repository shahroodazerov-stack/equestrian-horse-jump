// The colour of a horse, from the genes it carries to the coat it wears at any
// age. A genotype is one short line in the save: ten pairs of letters, then
// five numbers for what no laboratory can test, then what the horse passes on
// of its ability. In each pair the first letter came from the sire, so that
// genes on one chromosome can travel together, as they do in life.
//
//  Ee Aa nn dd nn nW nn nf nn nP 5043615247 58605549526150476153575467
import {coats,type Coat,type CoatId} from '../../content/coats'
import {bell,type Dice} from '../../content/people'
import type {Genes} from '../../content/horse'
import {plainer,apart,common,fleck,grey,loci,moreCoats,shades,shed,type Kind,type NewCoatId} from '../../content/yard/coat-genes'
import {heredity} from '../../content/yard/stallions'

export type Genotype={pairs:string[],shades:number[],blood?:number[]}
export type AnyCoat=CoatId|NewCoatId
const clamp=(n:number,a=0,b=99)=>Math.min(b,Math.max(a,n)),two=(n:number)=>String(Math.round(clamp(n))).padStart(2,'0')
const at=Object.fromEntries(loci.map((l,i)=>[l.id,i])) as Record<string,number>
const shadeAt=Object.fromEntries(shades.map((s,i)=>[s.id,i])) as Record<string,number>
const twos=(s:string)=>s.match(/../g)!.map(Number)

// Reads the line, or nothing if it is damaged.
export function read(s:string):Genotype|undefined{
 const w=typeof s==='string'?s.split(' '):[],n=loci.length
 if(w.length!==n+1&&w.length!==n+2)return
 const pairs=w.slice(0,n)
 if(!pairs.every((p,i)=>p.length===2&&loci[i].alleles.includes(p[0])&&loci[i].alleles.includes(p[1])))return
 if(!/^\d+$/.test(w[n])||w[n].length!==shades.length*2)return
 if(w[n+1]!==undefined&&(!/^\d+$/.test(w[n+1])||w[n+1].length!==heredity.length*2))return
 return {pairs,shades:twos(w[n]),...(w[n+1]?{blood:twos(w[n+1])}:{})}
}
export const write=(g:Genotype)=>[...g.pairs,g.shades.map(two).join(''),...(g.blood?[g.blood.map(two).join('')]:[])].join(' ')
const must=(s:string|Genotype):Genotype=>{const g=typeof s==='string'?read(s):s;if(!g)throw Error('Not a genotype: '+s);return g}
// How many copies of a form, or whether there is one.
export const copies=(s:string|Genotype,locus:string,form:string)=>{const p=must(s).pairs[at[locus]];return Number(p[0]===form)+Number(p[1]===form)}
const shade=(g:Genotype,k:string)=>g.shades[shadeAt[k]]

// --- What it looks like ------------------------------------------------------
// The three colours that all others are made of.
export type Base='bay'|'black'|'chestnut'
export function baseOf(s:string|Genotype):Base{
 const g=must(s);return !copies(g,'E','E')?'chestnut':copies(g,'A','A')?'bay':'black'
}
// How light a grey is at an age, from 0 for black to 100. Undefined without grey.
export function lightness(s:string|Genotype,age:number):number|undefined{
 const g=must(s),fast=copies(g,'G','G'),slow=copies(g,'G','S');if(!fast&&!slow)return
 const own=(shade(g,'pace')-50)/shades[shadeAt.pace].spread*grey.spread
 if(fast)return grey.at7+grey.year*(age-7)+(fast===2?0:slow?grey.single/2:grey.single)+own
 return Math.min(grey.slow.most,grey.slow.at15+grey.slow.year*(age-15)+(slow===2?grey.slow.double:0)+own*.5)
}
// All flecks on the scale of the paper, 0 to 5.
const flecks=(g:Genotype,age:number)=>fleck.double+(copies(g,'G','G')===2?0:fleck.single)+fleck.spread*(shade(g,'flecks')-50)/shades[shadeAt.flecks].spread+.02*Math.max(0,age-7)
// Bays with two E are darker than those with one, and darkest with one A.
const depth=(g:Genotype)=>shade(g,'dark')+(baseOf(g)==='bay'?(copies(g,'E','E')===2?5:-5)+(copies(g,'A','A')===1?2:-2):0)

// The coat without grey, as it is when the first coat has gone.
export function grownCoat(s:string|Genotype,age=5):AnyCoat{
 const g=must(s),base=baseOf(g),cream=copies(g,'C','C'),dun=copies(g,'D','D'),silver=copies(g,'Z','Z')&&base!=='chestnut',deep=depth(g)
 if(cream===2)return base==='chestnut'?'cremello':base==='bay'?'perlino':'smokycream'
 if(copies(g,'K','T'))return base==='bay'?'skewbald':base==='black'?'piebald':'painted'
 if(copies(g,'K','R'))return base==='bay'?'bayroan':base==='black'?'blueroan':'redroan'
 if(dun)return base==='black'?'blue':cream?(base==='bay'?'dunbuckskin':'palomino'):base==='bay'?'dun':'reddun'
 if(cream)return base==='chestnut'?'palomino':base==='bay'?'buckskin':'smoky'
 if(silver)return base==='bay'?'silverbay':'silver'
 if(base==='black')return 'black'
 if(base==='chestnut')return deep>=limits.liver?'liver':copies(g,'F','f')===2?'flaxen':'chestnut'
 if(deep>=limits.seal)return 'seal'
 return age>=2&&deep>=limits.bright-6&&shade(g,'dapples')>=limits.dapples?'dappledbay':deep<limits.bright?'bright':'darkbay'
}
// Where one shade ends and the next begins. Ours: a third of bays bright, one
// in nine seal brown, one chestnut in eight liver.
const limits={bright:44,seal:70,liver:68,dapples:72}

// The coat at an age, with every colour that has a name. The first coat of a
// foal is paler, with pale legs. A foal that will be grey is born dark.
export function exactCoat(s:string|Genotype,age:number):AnyCoat{
 const g=must(s),light=lightness(g,age),grown=grownCoat(g,age)
 if(light!==undefined&&age>=.5&&copies(g,'C','C')<2){
  if(light>=grey.white)return flecks(g,age)>=fleck.shown?'fleabitten':'white'
  if(light>=grey.dapple)return 'dapple'
  if(light>=grey.steel)return 'steel'
 }
 if(age*52<shed&&light===undefined){
  if(['bright','darkbay','dappledbay','seal'].includes(grown))return 'foalbay'
  if(grown==='black'||grown==='smoky')return 'foalblack'
  if(['chestnut','flaxen','liver'].includes(grown))return 'foalchestnut'
 }
 return grown
}
export const known=(id:AnyCoat):CoatId=>id in moreCoats?moreCoats[id as NewCoatId].like:id as CoatId
// One of the 23 coats of the game, for any genotype and any age in years.
export const coatOf=(genes:string|Genotype,ageInYears:number):CoatId=>known(exactCoat(genes,ageInYears))
export const coatName=(id:AnyCoat)=>(id in moreCoats?moreCoats[id as NewCoatId]:coats[id as CoatId]).label

// The same as a full recipe for the shader, so that a grey gets lighter every
// month and patterns lie on any colour. Same shape as a row of `coats`.
type Tone=[number,number,number]
const mix=(a:readonly number[],b:readonly number[],t:number)=>a.map((v,i)=>Math.round((v+(b[i]-v)*t)*1e4)/1e4) as Tone
const blend=(a:number,b:number,t:number)=>a+(b-a)*t,hex=(a:number,b:number,t:number)=>[16,8,0].reduce((n,s)=>n|Math.round(blend(a>>s&255,b>>s&255,t))<<s,0)
export function paintOf(s:string|Genotype,age:number):Coat{
 const g=must(s),id=exactCoat({...g,pairs:g.pairs.map((p,i)=>i===at.G?'nn':i===at.K?p.replace(/[TR]/g,'n'):p)},age),row:Coat={...(id in moreCoats?moreCoats[id as NewCoatId]:coats[id as CoatId])}
 delete (row as Partial<Coat&{like:string}>).like
 const base=baseOf(g)
 if(copies(g,'K','T'))row.pied=base==='black'?1:base==='bay'?2:3
 else if(copies(g,'K','R'))row.roan=base==='black'?.35:.42
 const light=lightness(g,age);if(light===undefined||age<.5||light<=grey.steel-10||copies(g,'C','C')===2)return row
 // Between two stages the coat is a mixture of both.
 const stops:[number,Coat][]=[[grey.steel-10,row],[(grey.steel+grey.dapple)/2,coats.steel],[(grey.dapple+grey.white)/2,coats.dapple],[grey.white+6,flecks(g,age)>=fleck.shown?coats.fleabitten:coats.white]]
 let k=0;while(k<2&&light>stops[k+1][0])k++
 const [l0,a]=stops[k],[l1,b]=stops[k+1],t=clamp((light-l0)/(l1-l0),0,1),n=(v?:number)=>v??0
 return {label:t<.5?a.label:b.label,group:b.group,coat:mix(a.coat,b.coat,t),pale:mix(a.pale,b.pale,t),dark:mix(a.dark,b.dark,t),
  points:blend(a.points,b.points,t),mealy:blend(a.mealy,b.mealy,t),gloss:blend(a.gloss,b.gloss,t),sheen:blend(a.sheen,b.sheen,t),
  ...(a.dapple||b.dapple?{dapple:[0,1,2].map(i=>blend((a.dapple??[b.dapple![0],0,0])[i],(b.dapple??[a.dapple?.[0]??1,0,0])[i],t)) as Tone}:{}),
  ...(n(a.fleck)+n(b.fleck)?{fleck:blend(n(a.fleck),n(b.fleck),t)}:{}),...(row.pied?{pied:row.pied}:{}),...(row.roan?{roan:row.roan}:{}),...(row.line&&k<2?{line:row.line*(k?1-t:1)}:{}),
  hair:{mane:hex(a.hair.mane,b.hair.mane,t),streak:hex(a.hair.streak,b.hair.streak,t),tip:hex(a.hair.tip,b.hair.tip,t),tail:a.hair.tail.map((c,i)=>hex(c,b.hair.tail[i],t)),...(b.hair.silver&&(t>.5||a.hair.silver)?{silver:true}:{})}}
}

// --- White on face and legs -----------------------------------------------------
const faces:[number,string[]][]=[[46,['none']],[58,['star','star','star','snip']],[68,['stripe','both','stripe']],[86,['blaze']],[1e9,['bald']]]
const legs:[number,string][]=[[54,'none'],[58,'coronet'],[64,'pastern'],[80,'sock'],[1e9,'stocking']]
// What the genes ask for, before chance. Chestnuts wear more white than bays.
const whiteness=(g:Genotype)=>shade(g,'white')-6+10*copies(g,'K','W')+(baseOf(g)==='chestnut'?7:0)+28*copies(g,'O','O')
// Order of the legs: near hind, near fore, off hind, off fore. White comes
// more often behind than in front, and a little more often on the near side.
export function markingsOf(s:string|Genotype,r:Dice):{face:string,legs:[string,string,string,string]}{
 const g=must(s),w=whiteness(g),own=(n:number)=>w+n+bell(r)*9,f=own(0),list=faces.find(q=>f<q[0])![1],face=list[Math.floor(r()*list.length)]
 const hind=bell(r)*5,fore=bell(r)*5,leg=(n:number)=>{const v=own(n);return copies(g,'K','T')?'stocking':legs.find(q=>v<q[0])![1]}
 return {face,legs:[leg(4+hind),leg(-9+fore),leg(1.5+hind),leg(-10+fore)]}
}

// --- Drawing a horse out of the population ---------------------------------------
// For each coat of the game, what the genes must be. `-` stands for any partner.
const plain={C:['nn'],D:['--'],G:['nn'],K:['--'],Z:['nn']}
const bay={...plain,E:['E-'],A:['A-']},black={...plain,E:['E-'],A:['aa']},red={...plain,E:['ee'],Z:['nn','Z-']}
const greyed={...plain,C:['nn','Cn'],G:['G-','S-']}
const needs:Record<CoatId,Record<string,string[]>>={
 bright:bay,darkbay:bay,dappledbay:bay,seal:bay,chestnut:{...red,F:['nn','nf']},liver:red,flaxen:{...red,F:['ff']},black,
 steel:greyed,dapple:greyed,fleabitten:greyed,white:greyed,
 palomino:{...red,C:['Cn']},buckskin:{...bay,C:['Cn']},dun:{...bay,D:['D-']},blue:{...black,D:['D-']},cremello:{...red,C:['CC']},
 bayroan:{...bay,K:['R-']},redroan:{...red,K:['R-']},blueroan:{...black,K:['R-']},piebald:{...black,K:['T-']},skewbald:{...bay,K:['T-']},painted:{...red,K:['T-']}
}
const strong=/[DGSTR]/
function allowed(locus:string,p:string,rules?:string[]){
 // No living horse carries two of either.
 if(p==='OO'||p==='PP')return false
 if(!rules)return true
 return rules.some(q=>q==='--'?!strong.test(p):q[1]==='-'?p.includes(q[0])&&(locus!=='K'||q[0]==='T'||!p.includes('T')):p===q||p[1]+p[0]===q)
}
// The share of each form of a gene in a population. What is left is the plain one.
function shares(kind:Kind,id:string):[string,number][]{
 const f=common[kind],l=loci[at[id]],rest=id==='E'?'E':id==='A'?'A':id==='D'?'d':'n',out=[...l.alleles].filter(a=>a!==rest).map(a=>[a,f[a]??0] as [string,number])
 return [...out,[rest,1-out.reduce((n,q)=>n+q[1],0)]]
}
function pair(kind:Kind,id:string,r:Dice,rules?:string[]){
 const s=shares(kind,id),list:[string,number][]=[]
 // A form that the breed does not have is let in when the coat asks for it.
 for(const [a,x] of s)for(const [b,y] of s)if(allowed(id,a+b,rules))list.push([a+b,Math.max(rules?1e-7:0,x*y)])
 let n=r()*list.reduce((t,q)=>t+q[1],0)
 for(const q of list)if((n-=q[1])<0)return q[0]
 return list.at(-1)![0]
}
// The breeds differ in one of these: Spanish horses wear little white.
const free=(i:number,r:Dice,kind:Kind='warmblood')=>clamp(Math.round(50+(i===shadeAt.white?plainer[kind]??0:0)+bell(r)*shades[i].spread))
// A horse as it would be met, with nothing known about it.
export const anyGenes=(r:Dice,kind:Kind='warmblood')=>write({pairs:loci.map(l=>pair(kind,l.id,r)),shades:shades.map((_,i)=>free(i,r,kind))})
export type Seen={kind?:Kind,age?:number,face?:string,legs?:readonly string[],blood?:number[]}
// A believable genotype for a horse that already looks like this.
export function genesFor(coat:CoatId,r:Dice,seen:Seen={}):string{
 const kind=seen.kind??'warmblood',age=seen.age??8,rules=needs[coat]??needs.darkbay,fits=(g:Genotype)=>exactCoat(g,age)===coat
 const draw=():Genotype=>({pairs:loci.map(l=>pair(kind,l.id,r,rules[l.id])),shades:shades.map((_,i)=>free(i,r,kind))})
 let g=draw();for(let i=0;i<600&&!fits(g);i++)g=draw()
 // Rare for its age, as a snow-white five-year-old is. Take the nearest blood.
 if(!fits(g))search:for(const G of rules===greyed?['GG','Gn','Sn']:['nn'])for(let pace=0;pace<100;pace+=3)for(const f of [20,95]){
  const t={...g,pairs:g.pairs.map((p,i)=>i===at.G?G:p),shades:g.shades.map((v,i)=>i===shadeAt.pace?pace:i===shadeAt.flecks?f:v)};if(fits(t)){g=t;break search}
 }
 if(seen.face!==undefined||seen.legs)g.shades[shadeAt.white]=Math.round(clamp(whiteIn(seen.face??'none',seen.legs??[])-(whiteness(g)-shade(g,'white'))+bell(r)*4))
 return write({...g,...(seen.blood?{blood:seen.blood}:{})})
}
// How much white somebody who saw the horse would put into the papers.
const inFace:Record<string,number>={none:38,star:52,snip:52,both:63,stripe:63,blaze:76,bald:92},inLeg:Record<string,number>={none:42,coronet:56,pastern:61,sock:71,stocking:86}
function whiteIn(face:string,legs:readonly string[]){
 const l=[0,1,2,3].map(i=>(inLeg[legs[i]??'none']??42)-(i%2?-6:3));return (inFace[face]??38)*.5+l.reduce((a,b)=>a+b,0)/4*.5
}

// --- Handing on -----------------------------------------------------------------
// What one parent gives: a single letter of each pair. Extension and KIT lie
// on one chromosome and part only now and then.
export function gamete(s:string|Genotype,r:Dice):string[]{
 const g=must(s),strand=Number(r()<.5),other=r()<apart?1-strand:strand
 return g.pairs.map((p,i)=>i===at.E?p[strand]:i===at.K?p[other]:p[Number(r()<.5)])
}
// The genes of a foal. `close` is the mean inbreeding of the parents, which
// leaves them less to deal out.
export function crossed(sire:string|Genotype,dam:string|Genotype,r:Dice,close=0):Genotype{
 const a=must(sire),b=must(dam),x=gamete(a,r),y=gamete(b,r)
 return {pairs:x.map((p,i)=>p+y[i]),shades:shades.map((q,i)=>{
  // A foal lies between its parents and the ordinary horse, and the spread of
  // the whole breed comes back with it.
  const mean=(a.shades[i]+b.shades[i])/2,own=Math.sqrt(1-q.herits*q.herits/2-q.herits*close/2)*q.spread
  return Math.round(clamp(50+q.herits*(mean-50)+bell(r)*own))
 })}
}
// The exact chances of each colour of a grown horse, before shade, by going
// through every pair of gametes. For the page where a player chooses a stallion.
export type Colour=Base|'smoky black'|'palomino'|'buckskin'|'cream'|'dun'|'roan'|'coloured'|'silver'|'grey'
export function colourOf(s:string|Genotype):Colour{
 const g=must(s),b=baseOf(g)
 if(copies(g,'C','C')===2)return 'cream'
 if(copies(g,'G','G')+copies(g,'G','S'))return 'grey'
 if(copies(g,'K','T'))return 'coloured'
 if(copies(g,'K','R'))return 'roan'
 if(copies(g,'D','D'))return 'dun'
 if(copies(g,'C','C'))return b==='chestnut'?'palomino':b==='bay'?'buckskin':'smoky black'
 return copies(g,'Z','Z')&&b!=='chestnut'?'silver':b
}
function gametes(g:Genotype):[string[],number][]{
 let out:[string[],number][]=[[[],1]]
 g.pairs.forEach((p,i)=>{
  if(i===at.K||i===at.F||i===at.P||i===at.O){out=out.map(([a,n])=>[[...a,p[0]],n]);return}
  out=out.flatMap(([a,n])=>i===at.E?([[[...a,p[0]+'0'],n/2],[[...a,p[1]+'1'],n/2]] as [string[],number][]):p[0]===p[1]?[[[...a,p[0]],n] as [string[],number]]:([[[...a,p[0]],n/2],[[...a,p[1]],n/2]] as [string[],number][]))
 })
 // KIT follows the strand that Extension took.
 return out.flatMap(([a,n])=>{
  const side=Number(a[at.E][1]),k=g.pairs[at.K],b=a.map((v,i)=>i===at.E?v[0]:v),put=(c:string,m:number):[string[],number]=>[b.map((v,i)=>i===at.K?c:v),m]
  return k[0]===k[1]?[put(k[0],n)]:[put(k[side],n*(1-apart)),put(k[1-side],n*apart)]
 })
}
export function oddsOf(sire:string|Genotype,dam:string|Genotype):Partial<Record<Colour,number>>{
 const a=gametes(must(sire)),b=gametes(must(dam)),sum:Partial<Record<Colour,number>>={},blank=shades.map(()=>50)
 for(const [x,p] of a)for(const [y,q] of b){const c=colourOf({pairs:x.map((v,i)=>v+y[i]),shades:blank});sum[c]=(sum[c]??0)+p*q}
 return sum
}
// The sheet from the laboratory: what was found, in the letters of the trade.
export const carries=(s:string|Genotype,what:'wffs'|'frame')=>copies(s,what==='wffs'?'P':'O',what==='wffs'?'P':'O')>0
export function sheetOf(s:string|Genotype):{name:string,result:string,says:string}[]{
 const g=must(s),letter=(id:string,a:string)=>a==='n'?'N':id==='C'?'Cr':id==='D'?({D:'D',u:'nd1',d:'nd2'} as Record<string,string>)[a]:id==='G'?({G:'G3',S:'G2'} as Record<string,string>)[a]:id==='K'?({T:'TO',R:'Rn',W:'W20'} as Record<string,string>)[a]:id==='P'?'WFFS':a
 return loci.filter(l=>l.id!=='F').map(l=>{
  const p=[...g.pairs[at[l.id]]].sort((a,b)=>l.alleles.indexOf(a)-l.alleles.indexOf(b));if(p[1]==='n'||l.id==='P')p.sort((a,b)=>Number(b==='n')-Number(a==='n'))
  return {name:l.name,result:p.map(a=>letter(l.id,a)).join('/'),says:l.says}
 })
}
// The same genes in the plain form of content/horse.ts, which other departments
// read. What we do not follow there, champagne for one, stays plain.
export function lociOf(s:string|Genotype):Genes{
 const g=must(s),of=(id:string,to:Record<string,string>,rest:string)=>[...g.pairs[at[id]]].map(a=>to[a]??rest) as [string,string]
 return {extension:of('E',{E:'E'},'e'),agouti:of('A',{A:'A'},'a'),cream:of('C',{C:'Cr'},'N'),dun:of('D',{D:'D'},'d'),silver:of('Z',{Z:'Z'},'N'),champagne:['N','N'],grey:of('G',{G:'G',S:'G'},'N'),
  roan:of('K',{R:'Rn'},'N'),tobiano:of('K',{T:'TO'},'N'),sabino:['N','N'],splash:['N','N'],leopard:['N','N']}
}
