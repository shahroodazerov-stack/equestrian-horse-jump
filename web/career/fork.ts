// The one question of a Sunday evening. Until it has an answer there is no way on to the next show, and both answers cost
// something: money, a week of work, a risk, or a rival who gets better. Each does what stands under it, in this file and
// nowhere else, and somebody comes back to it at the next show.
//
//   fork(c)          who asks what tonight, or nothing. The same every time the page is opened
//   answered(c,i)    0 is the first answer. Says what happens now
//   echo(c)          at the first round of the next show that has room for it: who says what about it
//
// What is asked follows from what is true: a leg only if she has jumped, a lift only if there is a road, a height only if
// she is not at the end of what she can do. The daily ones may come back after four months, the others once a year, two only once in a life.
import {dice} from '../../content/people'
import {places,showOf} from '../../content/season-plan'
import {cityName} from '../../content/season-wishes'
import {forks,paidAgain,words,type Asker,type Fork} from '../../content/season-fork'
import type {Line} from '../../content/season-ledger'
import * as K from '../career'
import {injured,stamp} from '../rivals'
import type {Memory,Result} from './facts'
import {results} from './memory'
import {homecoming} from './evening'

// `h` the horse, `who` the rival, `n` the money. `bad` if it went wrong, `told` the class before which it was spoken of.
export type Forked={id:Fork,s:number,w:number,did:0|1,h:number,who?:number,n?:number,bad?:1,told?:number,paid?:number}
type Asked={id:Fork,h:K.Horse,foe?:number,n:number,to:string}
const once:readonly Fork[]=['wedding','girl'],often:readonly Fork[]=['bet','higher','leg','night','lift','lesson'],pays:readonly Fork[]=['leg','wedding','girl','bet','lorry','night'],ten=(n:number)=>Math.round(n/10)*10,most=80
const euros=(n:number)=>'€'+Math.round(n).toLocaleString('en-GB').replace(/,/g,'\u00a0')
const nextHeight=(h:K.Horse)=>h.grade+5
const grows=(h:K.Horse)=>nextHeight(h)<=Math.min(h.scope,K.ripe(h.age))
const rider=(y:K.State,id?:number)=>y.world.riders.find(q=>q.id===id)

function asked(c:K.Career,m:Memory):Asked|undefined{
 const y=c.state!,v=y.visit,s=K.visiting(c);if(!v||!s||v.live||v.called||places[s.place].land)return
 // Something nobody saw coming has already asked this weekend.
 if(m.facts.some(f=>f.k==='odd'&&f.at===K.now(c)))return
 const ran=v.done.filter(d=>d&&d.horse),next=homecoming(c,m).next,to=next&&showOf(c.season,next.show);if(!ran.length||!to||y.forks?.some(q=>q.s===c.season&&q.w===y.week))return
 const h=y.horses.find(h=>h.id===ran.at(-1)!.horse);if(!h||h.hurt||h.guest||h.lent||y.last?.some(q=>q.h===h.id))return
 const p=rider(y,y.foe?.id),foe=p&&!injured(p,K.now(c))&&p.h.length?p.id:undefined,r=dice(y.seed,'fork',c.season,s.id),way=K.trip(c,to,1),best=Math.min(...ran.map(d=>d!.place||99)),all=y.forks??[]
 const can:Record<Fork,number|undefined>={
  lesson:foe&&grows(h)?0:undefined,
  lift:foe&&!way.air&&way.road>=120&&to.week>y.week?ten(way.road/2):undefined,
  paper:foe?0:undefined,
  leg:ten(140+90*r()),
  higher:grows(h)&&!h.shaken&&h.clear>0?0:undefined,
  guests:!h.owner&&K.licensed(y)?ten(280+9*Math.min(70,y.rep)):undefined,
  wedding:to.week>y.week+1?ten(110+50*r()):undefined,
  girl:best<=5?ten(40+40*r()):undefined,
  bet:foe?[50,100,150][Math.floor(r()*3)]:undefined,
  lorry:!way.air?ten(150+90*r()):undefined,
  night:K.trip(c,s,1).road>=180?ten(70+40*r()):undefined,
  film:y.rep>=12?0:undefined,
  // Her groom has left already this spring, and who stood in for him was Tomek.
  groom:foe&&!(y.odd?.s===c.season&&y.odd.seen.includes('groom'))?ten(90+60*r()):undefined}
 const free=forks.filter(k=>can[k]!==undefined&&!all.some(q=>q.id===k&&(once.includes(k)||K.now(c)-stamp(q.s,q.w)<17||!often.includes(k)&&q.s===c.season))).map(k=>({k,z:r()})).sort((a,b)=>a.z-b.z)
 // Nobody asks for what is not on the account.
 const id=free.find(({k})=>!pays.includes(k)||c.cash-can[k]!>K.limitOf(c))?.k
 return id&&{id,h,n:can[id]!,to:to.id,...(foe?{foe}:{})}
}
// `told`: it has been asked and stands on the list already.
function said(c:K.Career,q:{id:Fork,h?:K.Horse,foe?:number,n?:number,to?:string,told?:boolean}){
 const y=c.state!,p=rider(y,q.foe),h=q.h,s=q.to?showOf(c.season,q.to):undefined,he=h?.sex!==0
 return words(q.id,{own:h?.name??'',she:he?'he':'she',her:he?'his':'her',foe:p?p.n.split(' ')[0]:'',theirs:p?.h[0]?.[0]??'',city:s?cityName(places[s.place].city,'en'):'',n:euros(q.n??0),low:h?K.metres(h.grade):'',high:h?K.metres(nextHeight(h)):''},(y.forks??[]).filter(f=>f.id===q.id).length-(q.told?1:0))
}
export type Question={id:Fork,who:Asker,foe?:number,text:string,answers:{say:string,note:string}[]}
export function fork(c:K.Career,m:Memory):Question|undefined{
 const q=asked(c,m);if(!q)return
 const w=said(c,q);return {id:q.id,who:w.who,...(q.foe?{foe:q.foe}:{}),text:w.text,answers:[w.yes,w.no].map(({say,note})=>({say,note}))}
}
// One good round nearer to the next height, as after a clean one in the ring.
function nearer(h:K.Horse){h.good++;if(h.good>=K.roundsFor(h.grade)){h.good=0;h.grade+=5}}
const faster=(y:K.State,id?:number,by=2)=>{const p=rider(y,id);if(p?.h[0])p.h[0][2]=Math.max(1,Math.min(99,p.h[0][2]+by))}
export function answered(c:K.Career,m:Memory,i:number):string|undefined{
 const q=asked(c,m);if(!q||i!==0&&i!==1)return
 const y=c.state!,w=said(c,q),{h,n,foe}=q,out:Forked={id:q.id,s:c.season,w:y.week,did:i,h:h.id,...(foe?{who:foe}:{}),...(n?{n}:{})},luck=dice(y.seed,'fork went',c.season,y.week)()
 const pay=(line:Line,sum:number)=>{c.cash+=sum;y.sums[line]=(y.sums[line]??0)+sum}
 if(!i)switch(q.id){
  case 'lesson':nearer(h);faster(y,foe);break
  case 'lift':pay('travel',n);faster(y,foe);break
  case 'paper':y.rep=Math.min(100,Math.round((y.rep+2)*10)/10);faster(y,foe);break
  case 'leg':pay('vet',-n);break
  case 'higher':if(luck<1/3){h.shaken=1;out.bad=1}else nearer(h);break
  case 'guests':pay('sponsors',n);h.fit=Math.max(25,h.fit-5);break
  case 'wedding':pay('wages',-n);break
  case 'girl':pay('travel',-n);break
  case 'lorry':pay('travel',-n);break
  case 'night':pay('stable',-n);h.fresh=Math.min(100,h.fresh+6);break
  case 'film':y.rep=Math.min(100,Math.round((y.rep+3)*10)/10);h.fit=Math.max(25,h.fit-4);break
  case 'groom':pay('rides',n);faster(y,foe)
 }else if(q.id==='leg'&&luck<.25){h.hurt={k:'strain',until:K.now(c)+4};out.bad=1}
 else if(q.id==='lorry'&&luck<.25){pay('travel',-3*n);out.bad=1}
 else if(q.id==='night')h.fresh=Math.max(20,h.fresh-8)
 else if(q.id==='groom')faster(y,foe,-2)
 else if(q.id==='guests'||q.id==='film')h.fit=Math.min(h.age>15?80:100,h.fit+2)
 y.forks=[...y.forks??[],out].slice(-most);return (i?w.no:w.yes).after
}
// A bet is settled by the first class that both of you rode, from the week after on.
export function settle(c:K.Career,table:readonly {row:{id:number},place:number}[]):void{
 const y=c.state!,q=y.forks?.at(-1);if(q?.id!=='bet'||q.did||q.paid!==undefined||q.s!==c.season||q.w===y.week)return
 const of=(id?:number)=>table.find(p=>p.row.id===id)?.place,they=of(q.who),place=of(0);if(!they||they===place)return
 const won=!!place&&place<they,n=won?q.n!:-q.n!;c.cash+=n;if(won)y.sums.prize=(y.sums.prize??0)+n
 q.paid=K.now(c);if(!won)q.bad=1
}
// What the rival says about it, on the page of that class and on the evening: `n` is what it brought, below nothing if it is lost.
export function settled(c:K.Career):{foe:number,text:string,n:number}|undefined{
 const y=c.state!,l=(y.forks??[]).filter(q=>q.id==='bet'),q=y.forks?.at(-1);if(q?.id!=='bet'||q.paid!==K.now(c)||!q.who)return
 const often=l.length-1,all=[said(c,{id:'bet',foe:q.who,n:q.n,told:true}).paid!,...paidAgain]
 return {foe:q.who,text:all[often%all.length][q.bad?1:0],n:q.bad?-q.n!:q.n!}
}
// At the next show, once: before the first class that has nothing more important to say.
export function echo(c:K.Career):{who:Asker,foe?:number,text:string}|undefined{
 const y=c.state!,l=y.visit?.live,q=y.forks?.at(-1);if(!l||!q||l.me.length||q.s!==c.season||q.w===y.week||y.week-q.w>14)return
 if(q.told!==undefined&&q.told!==y.week*100+l.i)return
 // Whoever is lame says it himself, and a rival who isn't here says nothing.
 const h=y.horses.find(h=>h.id===q.h),w=said(c,{id:q.id,h,foe:q.who,n:q.n,told:true}),a=q.did?w.no:w.yes;if(!h||q.id==='leg'&&q.bad)return
 if(a.by==='foe'&&!(q.who&&y.visit!.line.riders.includes(q.who)))return
 q.told=y.week*100+l.i;return {who:a.by,...(q.who?{foe:q.who}:{}),text:q.bad&&w.went?w.went:a.later}
}
const int=(n:unknown,a=0,b=1e7)=>Number.isInteger(n)&&(n as number)>=a&&(n as number)<=b
export const checkedForks=(x:unknown):Forked[]|undefined=>{
 if(!Array.isArray(x))return
 const l=(x as Forked[]).filter(q=>q&&forks.includes(q.id)&&int(q.s)&&int(q.w,0,60)&&int(q.did,0,1)&&int(q.h,-9)&&[q.who,q.n,q.told,q.paid].every(v=>v===undefined||int(v))&&(q.bad===undefined||q.bad===1)).slice(-most);return l.length?l:undefined
}
// Whether this was the best day so far: more money than any class before it, and clearly so, or a place among the
// first five over fences so high that there has never been one. Then somebody has to say something.
export function bestYet(m:Memory,r:Result|undefined):boolean{
 if(!r||!r.pos||r.pos>5)return false
 const before=results(m).filter(q=>q!==r&&(q.at<r.at||q.at===r.at&&(q.day??0)<(r.day??0)));if(!before.length)return false
 return r.prize>=300&&before.every(q=>r.prize>=1.25*q.prize)||r.tall>=130&&before.every(q=>!q.pos||q.pos>5||q.tall<r.tall)
}
