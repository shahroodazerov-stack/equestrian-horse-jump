// Three breeders over ten generations: one who reads papers, one who pays the
// highest fee, and one who takes what comes. With --print it writes the table.
import assert from 'node:assert/strict'
import {dice,pickOf} from '../../content/people'
import {books} from '../../content/yard/stallions'
import {copies,exactCoat} from '../../web/yard/genes'
import {inbreeding,keyOf,type Register} from '../../web/yard/pedigree'
import {birth,bookAt,cover,indexOf,lives,papersOf,parentOf,sireIn,sireOf,waysOf,type Born} from '../../web/yard/foal'
import {heightOf,jumpOf} from '../../web/yard/growth'
import {lifeFor} from '../../web/yard/origin'
import {moment,traitsOf,type Life} from '../../web/yard/life'

const print=process.argv.includes('--print'),say=(...s:string[])=>{if(print)console.log(s.join('\n'))}
const mean=(v:number[])=>v.reduce((n,q)=>n+q,0)/v.length,pct=(n:number,d=1)=>(n*100).toFixed(d)+' %'

const from=(i:number,scope=145,look=i%6,coat='darkbay'):Life=>lifeFor({id:100+i,look,age:7,scope,grade:115,sex:0,coat,face:'none',legs:['none','none','none','none']},11,moment(1,10))

// --- Ten generations -------------------------------------------------------------------------------------
type Mare={life:Life,key:string}
const weights:[string,number][]=[['strength',.26],['supple',.08],['technique',.17],['courage',.12],['rideable',.08],['stamina',.08],['careful',.17],['bold',.10]],capOf:Record<string,number>={strength:0,stamina:1,supple:2,rideable:3,technique:4,courage:5}
const seedOf=(a:number,b:number,c:number)=>a*1e6+b*1e3+c
const worthOf=(l:Pick<Life,'cap'|'nature'>)=>jumpOf(l.cap)*.45+l.cap[5]*.12+l.cap[3]*.08+l.cap[1]*.08+l.nature[2]*.17+l.nature[1]*.10
function decade(way:'careful'|'greedy'|'random',run:number){
 // Every yard lives in a career of its own, so no young stallion decides the table.
 const career=3+run,reg:Register={},r=dice('breeder',way,run),rows:{jump:number,best:number,whole:number,care:number,heart:number,f:number,sires:number,coats:number,top:number}[]=[]
 let herd:Mare[]=[0,1,2,3].map(i=>{const l=from(run*7+i*11,[140,145,145,150][i],(run+i)%6,['darkbay','chestnut','black','bright'][i]),key='m'+i;reg[key]=['Mare',l.sire,l.dam];return {life:l,key}})
 for(let g=1;g<=10;g++){
  const season=1+(g-1)*4,book=bookAt(career,season),papers=papersOf(career,season,reg),at=moment(season,16),warm=book.list.filter(s=>books[s.book].kind==='warmblood'&&waysOf(s,season).includes('natural')&&season-s.born>=4),foals:(Born&{key:string})[]=[],used=new Set<string>(),worths=new Map(way==='careful'?warm.map(s=>[s.key,indexOf(sireIn(career,s),season-s.born).value]):[])
  herd.forEach((m,i)=>{
   const dam=parentOf(m.life,m.key,at)
   for(let k=0;k<3;k++){
    // The careful one reads what the book shows, looks for what the mare lacks
    // and leaves near relatives alone. The greedy one looks at the fee.
    let s=pickOf(r,warm)
    if(way==='greedy')s=[...warm].sort((a,b)=>b.fee-a.fee)[0]
    if(way==='careful'){
     const own=(q:typeof s)=>{const v=worths.get(q.key)!;let n=0;for(const [k,w] of weights)n+=w*(v[k]-100)*(m.life.cap[capOf[k]]??50)**-1*50;return n},mark=(q:typeof s)=>own(q)-Math.max(0,inbreeding(q.key,m.key,papers)-.04)*300-(used.has(q.key)?2:0)-(copies(q.genes+' '+q.shades,'P','P')&&copies(m.life.genes,'P','P')?90:0)
     s=warm.map(q=>[q,mark(q)] as const).sort((a,b)=>b[1]-a[1])[0][0]
    }
    used.add(s.key)
    let b=birth(cover(sireIn(career,s),at,seedOf(run+1,g,i*8+k)),dam,papers);if(!lives(b.life.genes))continue
    const key='g'+g+'n'+i+k;reg[key]=['Foal',b.life.sire,b.life.dam];foals.push({...b,key})
   }
  })
  // Half of the foals are fillies in life. Here each may be kept, so that ten
  // generations fit into one test.
  const kept=way==='random'?[...foals].sort(()=>r()-.5):[...foals].sort((a,b)=>worthOf(b.life)-worthOf(a.life))
  rows.push({jump:mean(foals.map(b=>heightOf(b.life.cap))),best:Math.max(...foals.map(b=>heightOf(b.life.cap))),whole:mean(foals.map(b=>worthOf(b.life))),care:mean(foals.map(b=>b.life.nature[2])),heart:mean(foals.map(b=>b.life.cap[5])),f:mean(foals.map(b=>b.f)),sires:used.size,coats:new Set(foals.map(b=>exactCoat(b.life.genes,8))).size,top:Math.max(...foals.map(b=>{const t=traitsOf({...b.life,skill:b.life.cap,trust:90},moment(season+9,1));return Math.min(t.power,t.scope,t.care,t.courage,t.stamina)}))})
  herd=kept.slice(0,4).map(b=>({life:b.life,key:b.key}))
 }
 return rows
}
{
 const runs=16,ways=['careful','greedy','random'] as const,all=Object.fromEntries(ways.map(w=>[w,Array.from({length:runs},(_,i)=>decade(w,i))])) as Record<(typeof ways)[number],ReturnType<typeof decade>[]>,at=(w:(typeof ways)[number],g:number,k:keyof ReturnType<typeof decade>[number])=>mean(all[w].map(q=>q[g][k]))
 say('## Ten generations, twelve foals each','','Means of '+runs+' yards that start with four mares for 1.40 m to 1.50 m. A generation is four seasons, and each season one young stallion comes into the book.','','| Breeder | Generation | Foals can, m | Best foal, m | All round | Careful | Courage | Inbreeding | Sires | Coats |','| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |')
 for(const w of ways)for(const g of [0,2,4,6,9])say('| '+[w,g+1,(at(w,g,'jump')/100).toFixed(2),(at(w,g,'best')/100).toFixed(2),at(w,g,'whole').toFixed(1),at(w,g,'care').toFixed(0),at(w,g,'heart').toFixed(0),pct(at(w,g,'f')),at(w,g,'sires').toFixed(1),at(w,g,'coats').toFixed(1)].join(' | ')+' |')
 say('')
 // The yards differ a good deal, so the lead is judged by its own spread: four
 // standard errors, which chance gives once in some ten thousand tests.
 const lead=(w:'greedy'|'random')=>{const d=all.careful.map((q,i)=>q[9].whole-all[w][i][9].whole),m=mean(d);return [m,Math.sqrt(mean(d.map(v=>(v-m)**2))/(runs-1))]},[overGreedy,greedyError]=lead('greedy'),[overRandom,randomError]=lead('random')
 say('After ten generations the careful breeder leads the greedy one by '+overGreedy.toFixed(1)+' ± '+greedyError.toFixed(1)+' points all round and the random one by '+overRandom.toFixed(1)+' ± '+randomError.toFixed(1)+' (standard error).','')
 assert.ok(at('careful',9,'whole')>at('careful',0,'whole')+4,'Careful breeding is seen');assert.ok(at('careful',4,'whole')-at('careful',0,'whole')<12,'and takes time')
 assert.ok(overGreedy>4*greedyError&&overRandom>4*randomError,'Careful beats greedy and random '+[overGreedy,greedyError,overRandom,randomError]);assert.ok(at('greedy',9,'f')>at('careful',9,'f')*2);assert.ok(at('careful',9,'f')<.07)
 assert.ok(Math.max(...ways.flatMap(w=>all[w].flatMap(q=>q.map(v=>v.top))))<92,'Nobody breeds perfect horses')
}

// --- One good mare --------------------------------------------------------------------------------------
// A mare for 1.60 m is no dead end and no promise: with a stallion who suits
// her about three foals in ten can jump 1.55 m, and one in twelve 1.60 m.
{
 const tall:number[]=[],book=bookAt(3,1).list.filter(s=>books[s.book].kind==='warmblood')
 for(let m=0;m<40;m++){
  const dam=parentOf(from(m,160),keyOf(100+m),moment(1,16)),worth=(s:typeof book[number])=>{const v=indexOf(sireOf(s),s.age).value;return .575*v.strength+.175*v.supple+.25*v.technique},best=[...book].sort((a,b)=>worth(b)-worth(a)).slice(0,3)
  for(const s of best)for(let i=0;i<40;i++)tall.push(heightOf(birth(cover(sireOf(s),moment(1,16),m*1000+i*31+s.key.length),dam).life.cap))
 }
 const share=(h:number)=>tall.filter(q=>q>=h).length/tall.length
 assert.ok(share(155)>.24&&share(155)<.38,'For 1.55 m: '+share(155));assert.ok(share(160)>.06&&share(160)<.12,'For 1.60 m: '+share(160));assert.ok(mean(tall)<151)
 say('## One mare for 1.60 m','','By the three stallions that suit a jumper best, '+tall.length+' foals: mean '+(mean(tall)/100).toFixed(2)+' m, '+pct(share(150))+' for 1.50 m, '+pct(share(155))+' for 1.55 m, '+pct(share(160))+' for 1.60 m.','')
}
console.log('Three breeders over ten generations, and forty mares for 1.60 m')
