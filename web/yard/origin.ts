// A life for every horse that was there before there was a yard. The same
// horse asked twice has the same parents, the same character and the same
// fears, because everything is drawn from the seed of the career and its number.
import {bell,dice,pickOf,type Dice} from '../../content/people'
import {type CoatId} from '../../content/coats'
import {type Kind} from '../../content/yard/coat-genes'
import {books,elders,heredity,six,stallions,type Known} from '../../content/yard/stallions'
import {fillies} from '../../content/yard/names'
import {clamp,moment,seasonOf,traitsOf,type Five,type Life,type Memory,type Moment,type Six} from './life'
import {genesFor,read,write} from './genes'
import {inbreeding,mareKey,markOf,stallion,traitIndex} from './pedigree'
import {bloodFrom,bookAt,nightOf,shown,things,three,type Book} from './foal'
import {jumpOf,levelOf} from './growth'

// What the career and the stable know about a horse. The last three help to
// guess how well you know each other, and may be left out.
export type Before={id:number,look:number,age:number,scope:number,grade:number,sex:number,coat:string,face:string,legs:readonly string[],name?:string,rides?:number,clear?:number,fit?:number}

// The first horse of a career is one of the six, whatever the player calls it.
// So is a horse of the single rides, which has the number 0.
export const sixth=(h:Pick<Before,'id'|'look'|'name'>):Known|undefined=>h.id===0||h.id===1||h.name===six[h.look]?.name?six[h.look]:undefined

const fromMean=(k:string)=>heredity[traitIndex[k]]
// Three qualities make the jump. They lean this way and that, and together
// they come to exactly the height the career has written down.
function jumping(cm:number,lean:readonly [number,number,number]):[number,number,number]{
 const goal=levelOf(cm),out=[goal+lean[0],goal+lean[1],goal+lean[2]].map(n=>clamp(n,2,99)),now=()=>jumpOf([out[0],0,out[1],0,out[2],0])
 for(let i=0;i<40&&Math.abs(goal-now())>.05;i++){const by=goal-now();for(let k=0;k<3;k++)out[k]=clamp(out[k]+by,2,99)}
 const v=out.map(Math.round) as [number,number,number]
 // Rounding may cost half a point. The step between two heights is over five.
 return v
}
const kindOf=(coat:string,r:Dice):Kind=>coat==='dun'||coat==='blue'?(r()<.55?'american':'pony'):coat==='cremello'||coat==='palomino'||coat==='buckskin'?(['warmblood','iberian','pony','american'] as const)[Math.floor(r()*4)]:/roan/.test(coat)?'american':r()<.8?'warmblood':r()<.5?'thoroughbred':'pony'

// Sires that were old enough when this horse was born, those of its own kind
// first. In a long career these are more and more the young stallions of the
// book. The elders count for as long as anybody has frozen semen of them.
function sires(kind:Kind,born:number,r:Dice,list:Book['list']):string[]{
 const alive=list.filter(s=>born-s.born>=3&&born-s.born<=22),fit=alive.filter(s=>books[s.book].kind===kind),gone=['tall','trom','hart','korn','silb','bris','verj','wolk','lark','wild','noon','quill'].filter(k=>(born<6||!fit.length)&&(books[elders[k][1]].kind===kind||kind!=='thoroughbred'))
 const bag=[...fit.map(s=>s.key),...fit.map(s=>s.key),...gone,...(kind==='warmblood'?[]:alive.filter(s=>books[s.book].kind==='warmblood').map(s=>s.key))]
 for(let i=bag.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[bag[i],bag[j]]=[bag[j],bag[i]]}
 return [...new Set(bag)]
}
// Can this sire be the father? One letter of every pair must be his. If so the
// pairs are turned so that his letter stands first.
function fathered(genes:string,s?:{genes:string}):string|undefined{
 if(!s)return genes
 const g=read(genes)!,his=s.genes.split(' '),pairs=g.pairs.map((p,i)=>his[i].includes(p[0])?p:his[i].includes(p[1])?p[1]+p[0]:'')
 return pairs.includes('')?undefined:write({...g,pairs})
}

export function lifeFor(h:Before,seed:number,at:Moment):Life{
 const own=dice(seed,'life',h.id),number=Math.floor(own()*1e9),r=dice(number,'origin'),look=clamp(Math.round(h.look),0,5),known=sixth({...h,look}),coat=h.coat as CoatId
 const born=moment(seasonOf(at)-h.age,6+Math.floor(r()*18)),year=seasonOf(born),kind=known?'warmblood':kindOf(coat,r)
 // The stud book of the season in which it was born, with the papers of its young stallions.
 const book=bookAt(seed,Math.max(1,year)),papers=book.own,sireOf=(k:string)=>book.list.find(s=>s.key===k)??stallion(k)
 // --- Parents, and genes that those parents could have given
 const draw=dice(number,'genes'),all=sires(kind,year,r,book.list),list=known&&1-stallion(known.by)!.age+3<=year?[known.by,...all]:all,paint=()=>genesFor(coat,draw,{kind,age:h.age,face:h.face,legs:h.legs})
 let genes=paint(),sire=''
 search:for(const k of [...list,'hart','wolk'])for(let i=0;i<8;i++){const g=paint(),f=fathered(g,sireOf(k));if(f){genes=f;sire=k;break search}}
 const lost=!known&&h.scope<=140&&r()<.18
 let dam=''
 if(known&&sire===known.by)dam=mareKey(known.dam,known.out)
 else{
  const lines=year<8?Object.keys(elders).filter(k=>elders[k][1]!=='slieve'&&elders[k][1]!=='mesa'||kind!=='warmblood'):book.list.filter(s=>year-s.born>8&&(books[s.book].kind==='warmblood'||books[s.book].kind===kind)).map(s=>s.key)
  for(let i=0;i<12;i++){dam=mareKey(pickOf(r,fillies),[pickOf(r,lines),pickOf(r,lines),pickOf(r,lines)],markOf(r));if(inbreeding(sire,dam,papers)<=.04)break}
 }
 if(lost){sire='';dam=''}
 // --- Character. A horse by a bold sire is more often bold.
 const from=sireOf(sire),pull=(k:string,i:number,of?:readonly number[])=>of?(of[i]-fromMean(k).mean)*fromMean(k).herits*.5:0
 const nature=(known?known.nature:(['calm','bold','careful','friendly','quick'] as const).map((k,i)=>Math.round(clamp(fromMean(k).mean+pull(k,i,from?.nature)+bell(r)*fromMean(k).spread,4,96)))) as Five
 // --- Ceilings that meet the scope, and what has been learned of them
 const lean=known?known.lean:[bell(r)*7,0,bell(r)*7,0,bell(r)*7,0],level=levelOf(h.scope),kin=(k:string,i:number)=>fromMean(k).mean+pull(k,i,from?.can)+(level-60)*.22+bell(r)*fromMean(k).spread*.9
 const jump=jumping(h.scope,[lean[0],lean[2],lean[4]]),has=(k:string,i:number)=>Math.round(clamp(known?fromMean(k).mean+lean[i]+(level-60)*.3:kin(k,i),20,94))
 const cap:Six=[jump[0],has('stamina',1),jump[1],has('rideable',3),jump[2],has('courage',5)]
 // A finished horse of the largest class still lacks something.
 if(cap.every(v=>v>84))cap[[1,3,5][Math.floor(r()*3)]]=60+Math.floor(r()*14)
 const less=levelOf(h.scope)-levelOf(Math.min(h.grade,h.scope)),grown=clamp((h.age-3)/6,.3,1),fit=h.fit===undefined?.8:.55+.45*h.fit/100
 const skill=cap.map((v,i)=>Math.round(clamp(i===0||i===2||i===4?v-less:v*(i===1?Math.min(1,grown+.15)*fit:i===3?.55+.42*grown:.68+.3*grown),1,v))) as Six
 const stride=known&&look%3===strideOf(known.stride)?known.stride:look%3===1?68+Math.floor(r()*24):look%3===2?9+Math.floor(r()*23):37+Math.floor(r()*27)
 const size=known?.size??Math.round(clamp((kind==='pony'?161:kind==='american'?163:168)+bell(r)*3.2,152,180))
 const rides=h.rides??0,likes=known?[...known.likes] as Life['likes']:three(r,things.likes),fears=known?[...known.fears] as Life['fears']:three(r,things.fears)
 const memory:Memory[]=h.age>6&&r()<.45?[[pickOf(r,things.fears),-15-Math.floor(r()*30),at-4-Math.floor(r()*40)]]:[],night=nightOf(number)
 const l:Life={v:1,seed:number,sex:clamp(Math.round(h.sex),0,2) as 0|1|2,born,sire,dam,genes,face:h.face,legs:[0,1,2,3].map(i=>h.legs[i]??'none') as Life['legs'],frame:look,stride,size,
  nature:[...nature],drift:[0,0,0,0,0],likes,fears,
  // Whoever has ridden a horse thirty times knows what it likes best.
  known:(rides>8?1:0)|(rides>20?8:0)|(rides>30?1<<6:0),
  trust:Math.round(clamp(48+Math.min(14,rides*.25)+Math.min(8,(h.clear??0)*.3)+(nature[3]-50)*.06,35,75)),sour:0,skill,cap,
  plan:[0,2,2,0,3,2,0],feed:[3,2,1],field:1,
  body:{weight:Math.round(48+r()*5),shine:55,dirt:22,legs:Math.round(96-Math.max(0,h.age-10)*1.5-r()*4),shod:at-Math.floor(r()*5),teeth:at-6-Math.floor(r()*36),jab:at-2-Math.floor(r()*24)},
  bonds:{},memory,diary:[[born,'born',night.hour,night.minute]]}
 return withGifts(l,at)
}
const strideOf=(n:number)=>n>66?1:n<34?2:0
// Its blood goes behind the genes of colour, and no horse is allowed to have
// eighty-five of everything that the ride reads.
function withGifts(l:Life,at:Moment):Life{
 const full={...l,skill:l.cap,trust:85},t=traitsOf(full,at)
 if([t.power,t.scope,t.care,t.courage,100-t.temper,t.stamina].every(v=>v>=85))l.cap[1]=Math.min(l.cap[1],72)
 l.skill=l.skill.map((v,i)=>Math.min(v,l.cap[i])) as Six
 const g=read(l.genes)!;return {...l,genes:write({...g,blood:bloodFrom(shown(l),dice(l.seed,'blood'))})}
}
