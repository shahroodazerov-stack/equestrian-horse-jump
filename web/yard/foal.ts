// From the covering to the first steps. Colour goes by Mendel, ability and
// character by what both parents carry in the blood, which is not the same as
// what they are, and by luck.
import {bell,dice,pickOf,type Dice} from '../../content/people'
import {books,heredity,newcomer,stallions,type Stallion} from '../../content/yard/stallions'
import {colts,fillies} from '../../content/yard/names'
import {monthOf} from '../../content/season-plan'
import {clamp,moment,seasonOf,weekOf,type Five,type Life,type Moment,type Six} from './life'
import {anyGenes,carries,coatOf,copies,crossed,markingsOf,read,write} from './genes'
import {costOf,inbreeding,mareKey,parentsOf,stallion,traitIndex,type Register} from './pedigree'

// --- Ability in the blood ----------------------------------------------------------
// What a horse shows is half blood and half luck. The blood is stored behind
// the genes of colour. A horse that has none written down gets the most likely
// one for what it shows, a little better or worse, and always the same.
export const shown=(l:Pick<Life,'cap'|'nature'|'stride'|'size'>):number[]=>[...l.cap,...l.nature,l.stride,l.size-100]
export function bloodFrom(shows:readonly number[],r:Dice,gives:Partial<Record<string,number>>={}):number[]{
 return heredity.map((q,i)=>Math.round(clamp(q.mean+q.herits*(shows[i]-q.mean)+bell(r)*Math.sqrt(q.herits*(1-q.herits))*q.spread*.8+(gives[q.key]??0),1,99)))
}
export function withBlood(l:Life):string{
 const g=read(l.genes);if(!g)return l.genes
 return write({...g,blood:g.blood??bloodFrom(shown(l),dice(l.seed,'blood'))})
}
// Strength, suppleness and technique go together in the blood: a jumper is a
// jumper. The rest is dealt one by one, courage and care above all.
const jumps=new Set(['strength','supple','technique'])
function dealt(r:Dice){const all=bell(r);return heredity.map(q=>jumps.has(q.key)?.7*all+.714*bell(r):bell(r))}
// Beyond 82 every further point is twice as hard to come by.
const steep=(n:number)=>n<=82?n:82+(n-82)*.5

// --- Parents --------------------------------------------------------------------------
export type Parent={key:string,genes:string,frame:number,fertile?:number,fears?:readonly string[],age?:number}
export const parentOf=(l:Life,key:string,at?:Moment):Parent=>({key,genes:withBlood(l),frame:l.frame,fears:l.fears,...(at!==undefined?{age:seasonOf(at)-seasonOf(l.born)}:{})})
const studs=new Map<string,Parent>()
export function sireOf(s:Stallion):Parent{
 let p=studs.get(s.key);if(p)return p
 const g=read(s.genes+' '+s.shades)!,shows=[...s.can,...s.nature,s.stride,s.size-100]
 p={key:s.key,frame:s.frame,fertile:s.fertile,genes:write({...g,blood:heredity.map((q,i)=>Math.round(clamp(q.mean+q.herits*1.15*(shows[i]-q.mean)+(s.gives[q.key]??0),1,99)))})}
 studs.set(s.key,p);return p
}

// --- Before the covering ----------------------------------------------------------------
// What a player who asks is told. If both have been tested the last line says
// everything there is to know, and nothing can happen that it did not say.
export type Risk={f:number,cost:ReturnType<typeof costOf>,wffs:number,frame:number}
export function riskOf(sire:Parent,dam:Parent,own:Register={}):Risk{
 const f=inbreeding(sire.key,dam.key,own),both=(k:'wffs'|'frame')=>carries(sire.genes,k)&&carries(dam.genes,k)?.25:0
 return {f,cost:costOf(f),wffs:both('wffs'),frame:both('frame')}
}
export const lives=(genes:string)=>copies(genes,'P','P')<2&&copies(genes,'O','O')<2

// Mares come into season as the days grow longer. Covering goes on from the
// middle of February to the end of July, once every three weeks.
export const covering:[from:number,to:number]=[7,31],again=3
export const inSeason=(at:Moment)=>{const w=weekOf(at);return w>=covering[0]&&w<=covering[1]}
// The chance of a living foal from one covering, as measured on 4,481 cycles of
// Black Forest mares (40.9 per cent of all). The paper gives odds against
// a mare over twelve, a covering in July, and frozen semen. The steps beyond
// sixteen years are ours. https://pmc.ncbi.nlm.nih.gov/articles/PMC5648486/
const byAge:[number,number][]=[[5,1.98],[8,1.85],[12,1.5],[16,1],[19,.65],[99,.35]],byMonth:Record<string,number>={Feb:.83,Mar:.83,Apr:1.21,May:1.14,Jun:1.15,Jul:1,Aug:1}
export type Way='natural'|'chilled'|'frozen'
export const ways:Record<Way,number>={natural:1,chilled:.81,frozen:.25}
export function chanceOf(sire:Parent,dam:Parent,at:Moment,way:Way='natural',own:Register={}):number{
 if(!inSeason(at))return 0
 const month=monthOf(clamp(weekOf(at),3,49)).slice(0,3),odds=.41*(byAge.find(q=>(dam.age??8)<=q[0])![1])*(byMonth[month]??1)*ways[way]
 return odds/(1+odds)*(sire.fertile??1)*costOf(inbreeding(sire.key,dam.key,own)).fertile
}
// Of the mares that are in foal after two weeks a fifth never foal: 54.7 per
// cent in foal and 43.1 foaling for each cycle, Australian Thoroughbreds.
const slips=.21

// --- In foal --------------------------------------------------------------------------------
// Everything about the foal follows from these few words, so the save needs no
// more than them. `genes` are those of the sire, who may be sold by then.
export type Carrying={sire:string,at:Moment,seed:number,genes:string,frame:number}
export type News='empty'|'lost'|'foal'
export type Outcome={news:News,at:Moment,why?:'nature'|'wffs'|'frame',days:number}
export const cover=(sire:Parent,at:Moment,seed:number):Carrying=>({sire:sire.key,at,seed,genes:sire.genes,frame:sire.frame})
// How it will end. The game asks when the time has come and keeps it to itself
// until then. The scan is two weeks after the covering.
export function outcome(c:Carrying,dam:Parent,own:Register={},way:Way='natural',fertile=1):Outcome{
 const r=dice(c.seed,'take'),p=chanceOf({key:c.sire,genes:c.genes,frame:c.frame,fertile},dam,c.at,way,own),n=r(),days=daysOf(c,dam)
 if(n>=Math.min(.95,p/(1-slips)))return {news:'empty',at:c.at+2,days:0}
 if(n>=p)return {news:'lost',why:'nature',at:c.at+6+Math.floor(r()*8),days:0}
 const g=write(crossedOf(c,dam,own));return lives(g)?{news:'foal',at:c.at+Math.round(days/7),days}:{news:'lost',why:copies(g,'P','P')===2?'wffs':'frame',at:c.at+38+Math.floor(r()*6),days:0}
}
// 338.5 days, give or take 8.9, from 313 to 370 in 786 warmblood foalings.
// Colts take 2.6 days longer than fillies, and late coverings hurry.
// https://pmc.ncbi.nlm.nih.gov/articles/PMC4593555/
export function daysOf(c:Pick<Carrying,'seed'|'at'>,dam:Pick<Parent,'key'>):number{
 const r=dice(c.seed,'days'),w=weekOf(c.at),month=w<14?1.7:w<18?.7:w<23?-1.2:-5.1
 return Math.round(clamp(338.5+(sexOf(c.seed)===2?1.3:-1.3)+month+bell(dice(dam.key,'carries'))*3.5+bell(r)*7.7,320,370))
}
const sexOf=(seed:number)=>dice(seed,'sex')()<.5?2:0
const crossedOf=(c:Pick<Carrying,'sire'|'genes'|'seed'>,dam:Parent,own:Register)=>crossed(c.genes,dam.genes,dice(c.seed,'genes'),close(c.sire,dam.key,own))
// Inbred parents have less left to deal out.
const close=(a:string,b:string,own:Register)=>[a,b].reduce((n,k)=>n+inbreeding(...parentsOf(k,own),own)/2,0)

// --- The foal --------------------------------------------------------------------------------
export const things={likes:['peppermint','apple','scratch','rain','company','roll'],fears:['bag','water','farrier','clippers','umbrella','lorry']}
export const three=(r:Dice,from:readonly string[],first?:string)=>{const rest=from.filter(q=>q!==first),out=first?[first]:[];while(out.length<3)out.push(rest.splice(Math.floor(r()*rest.length),1)[0]);return out as [string,string,string]}
// The night of the birth: hour and minute, minutes until it stood, and until
// it drank. Two in the morning is the usual hour, with a small second peak
// after lunch. Of 390 Thoroughbred foals the mean stood after 49 minutes and
// drank after 94, and those who took less than 143 were fine. Fillies are
// quicker by about 13. https://revistas.usp.br/bjvras/article/view/50246
export type Night={hour:number,minute:number,stood:number,drank:number}
export function nightOf(seed:number):Night{
 const r=dice(seed,'night'),late=r()<.84,h=((late?2+bell(r)*3.1:13+bell(r)*2.6)+48)%24,slow=(mean:number,wide:number)=>mean*Math.exp(bell(r)*wide-wide*wide/2)
 const stood=Math.round(clamp(slow(sexOf(seed)===2?55.5:42.5,.38),12,143))
 return {hour:Math.floor(h),minute:Math.floor(h%1*60),stood,drank:Math.round(stood+slow(45,.45))}
}
export type Born={life:Life,night:Night,f:number}
export function birth(c:Carrying,dam:Parent,own:Register={}):Born{
 const g=crossedOf(c,dam,own),a=read(c.genes)!.blood??means,b=read(dam.genes)!.blood??means,r=dice(c.seed,'foal'),f=inbreeding(c.sire,dam.key,own),cost=costOf(f),deal=Math.sqrt(.5*(1-close(c.sire,dam.key,own)))
 const luck=dealt(dice(c.seed,'deal')),care=dealt(dice(c.seed,'chance'))
 const blood=heredity.map((q,i)=>Math.round(clamp((a[i]+b[i])/2+luck[i]*deal*Math.sqrt(q.herits)*q.spread,1,99)))
 const less:Partial<Record<string,number>>={strength:cost.strength,stamina:cost.stamina,courage:cost.courage,size:cost.size}
 const shows=heredity.map((q,i)=>blood[i]-(less[q.key]??0)+care[i]*Math.sqrt(1-q.herits)*q.spread)
 // Nature gives nobody everything. If a foal looks perfect on paper, one thing
 // is missing, and somebody will find out which.
 const all=['strength','stamina','supple','rideable','technique','courage'].map(k=>traitIndex[k]);if(all.every(i=>shows[i]>78))shows[pickOf(r,all)]=62+r()*12
 const whole=(k:string,to=99)=>Math.round(clamp(k==='stride'||k==='size'?shows[traitIndex[k]]:steep(shows[traitIndex[k]]),4,to)),genes=write({...g,blood})
 const cap=['strength','stamina','supple','rideable','technique','courage'].map(k=>whole(k)) as Six,nature=['calm','bold','careful','friendly','quick'].map(k=>whole(k,97)) as Five
 const born=c.at+Math.round(daysOf(c,dam)/7),sex=sexOf(c.seed) as 0|2,stride=whole('stride'),size=100+whole('size'),night=nightOf(c.seed)
 // Broad or narrow comes from the parents, long or short goes with the stride.
 const broad=r()<.15+.35*(Number(c.frame>2)+Number(dam.frame>2)),build=stride>66?1:stride<34?2:0
 const m=markingsOf(genes,dice(c.seed,'white')),fear=dam.fears&&r()<.5?pickOf(r,dam.fears):undefined
 return {f,night,life:{v:1,seed:c.seed,sex,born,sire:c.sire,dam:dam.key,genes,...m,frame:build+(broad?3:0),stride,size,nature,drift:[0,0,0,0,0],
  likes:three(r,things.likes),fears:three(r,things.fears,fear),known:0,trust:Math.round(36+nature[3]*.12),sour:0,skill:cap.map((v,i)=>Math.round(v*[.12,.10,.16,.08,.10,.30][i])) as Six,cap,
  plan:[0,0,0,0,0,0,0],feed:[0,0,0],field:1,body:{weight:50,shine:62,dirt:6,legs:100,shod:born,teeth:born,jab:born},bonds:{},memory:[],
  diary:[[born,'born',night.hour,night.minute],[born,'stood',night.stood]]}}
}
const means=heredity.map(q=>q.mean)

// --- New stallions ---------------------------------------------------------------------------
// Every season one young stallion is licensed, the best of twenty colts by the
// sires of the day out of good mares. So the book moves on with the years, and
// a name that everybody used becomes a name on both sides of the page.
export type Book={list:(Stallion&{born:number})[],own:Register}
const shelves=new Map<string,Book>()
const oldest=22
export function bookAt(seed:number,season:number):Book{
 const key=seed+'/'+season,had=shelves.get(key);if(had)return had
 const before=season>1?bookAt(seed,season-1):{list:stallions.map(s=>({...s,born:1-s.age})),own:{}},list=[...before.list],own={...before.own}
 if(season>1){
  const r=dice(seed,'licensed',season),day=moment(season-3,16),warm=list.filter(s=>books[s.book].kind==='warmblood'&&season-s.born>6&&season-s.born<=oldest),dearest=[...warm].sort((a,b)=>b.fee-a.fee),s=dearest[Math.min(dearest.length-1,Math.floor(Math.abs(bell(r))*4))]
  let best:Born|undefined,mark=-1
  const by=[pickOf(r,warm),pickOf(r,warm)].map(q=>q.key),mare:Parent={key:mareKey(pickOf(r,fillies),[by[0],by[1]].filter(k=>stallion(k))),genes:'',frame:Math.floor(r()*6)}
  for(let i=0;i<20;i++){
   const blood=heredity.map(q=>Math.round(clamp(q.mean+(q.key==='size'?1:q.key==='stride'||q.key==='calm'?0:6)+bell(r)*Math.sqrt(q.herits)*q.spread*.9))),dam={...mare,genes:write({...read(anyGenes(r))!,blood})},b=birth(cover(sireOfAny(s),day,Math.floor(r()*1e9)),dam,own)
   const v=b.life.cap.reduce((n,x)=>n+x,0)/6+b.life.nature[2]*.25+b.life.nature[1]*.15;if(b.life.sex===2&&lives(b.life.genes)&&v>mark){best=b;mark=v}
  }
  if(best){
   const l=best.life,k='y'+season,g=l.genes.split(' '),taken=new Set(list.map(q=>q.name)),unused=(k:string)=>(colts[k]??[]).filter(n=>!taken.has(n)),pool=unused(s.name[0]),name=pickOf(r,pool.length?pool:[...unused('other'),s.name.replace(/ I+$/,'')+' II'])
   own[k]=[name,l.sire,l.dam]
   const blood=read(l.genes)!.blood!,top=['strength','stamina','supple','rideable','technique','courage','calm','bold','careful','friendly','quick'],rank=top.map((q,i)=>[q,(blood[i]-heredity[i].mean)/heredity[i].spread] as [string,number]).sort((x,y)=>y[1]-x[1])
   list.push({key:k,name,book:s.book,by:l.sire,dam:mare.key.slice(1).split(':')[0],out:['','',''],age:3,born:season-3,genes:g.slice(0,-2).join(' '),shades:g.at(-2)!,size:l.size,frame:l.frame,stride:l.stride,can:l.cap,nature:l.nature,gives:{},
    fee:Math.round(clamp(900+(mark-70)*160,600,5200)/50)*50,fertile:Math.round((.9+r()*.1)*100)/100,known:newcomer.known[rank[0][0]],fault:newcomer.fault[rank.at(-1)![0]]})
   studs.set(k+'/'+seed,{key:k,genes:l.genes,frame:l.frame,fertile:.96})
  }
 }
 const out={list:list.filter(s=>season-s.born<=oldest+8),own};shelves.set(key,out)
 return out
 function sireOfAny(s:Stallion):Parent{return studs.get(s.key+'/'+seed)??sireOf(s)}
}
export const sireIn=(seed:number,s:Stallion):Parent=>studs.get(s.key+'/'+seed)??sireOf(s)
// After his last season a stallion covers from the tank only.
export const waysOf=(s:Stallion&{born:number},season:number):Way[]=>season-s.born>oldest?['frozen']:['natural','chilled','frozen']
export {coatOf,seasonOf}
