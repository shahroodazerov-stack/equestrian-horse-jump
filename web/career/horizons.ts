// Three goals that are always in sight: this round, this weekend, this season. Each is
// counted from the career as it stands, nothing is stored, so whatever was ridden
// before counts for the next one, and it is there in the same second in which the last
// one was reached.
//
//   horizons(c,m,where)   {round?,weekend?,season?}
//
// Out of several that are open the one is shown that is nearest to being reached.
// `line` is for lists with a cut: `at` is the last place that counts, `you` your place.
// Inside of it `behind` is the first who is out and `by` how much you have on them,
// outside of it `ahead` is the one on the last place and `by` how much you lack.
import {pace} from '../../content/classes'
import {places,series,showOf} from '../../content/season-plan'
import {cityName} from '../../content/season-wishes'
import {tongue,type Lang} from '../../content/season-weekend'
import {short,words as W} from '../../content/season-horizons'
import * as K from '../career'
import {standings,teams,toTheTime,type Row,type Standing} from '../contest'
import {stamp,worth} from '../rivals'
import {words as G} from '../../content/season-walls'
import {next,run} from './four'
import type {Memory,Round} from './facts'

export type Near={name:string,team:string,by:number}
// `about` names the thing that is counted, so that a page can leave out what says the same.
export type Goal={text:string,about?:string,have?:number,need?:number,unit?:string,line?:{at:number,you:number,behind?:Near,ahead?:Near}}
export type Where='week'|'show'|'start'|'after'
export type Horizons={round?:Goal,weekend?:Goal,season?:Goal}
export function horizons(c:K.Career,m:Memory,where:Where,l:Lang=tongue()):Horizons{
 const r=where==='start'?before(c,m,l):where==='after'?after(c,l):undefined,w=where==='week'?coming(c,l):weekend(c,l),s=season(c,l,where==='week'||where==='after')
 return {...(r?{round:r}:{}),...(w?{weekend:w}:{}),...(s?{season:s}:{})}
}
type Open=Goal&{z:number}
const plain=({z:_,...g}:Open):Goal=>g
const nearest=(list:(Open|undefined)[]):Goal|undefined=>{const q=list.filter(q=>!!q).sort((a,b)=>b!.z-a!.z)[0];return q&&plain(q)}
const near=(c:K.Career,id:number,by:number):Near=>({name:id?K.nameOf(c.state!,id):c.state!.name,team:K.teamOf(c.state!,id),by:Math.round(Math.abs(by)*100)/100})

// --- This round ------------------------------------------------------------------------
// How fast you ride against the clock, from your last rounds of that kind.
const speed=(m:Memory)=>{const list=m.facts.filter((f):f is Round=>f.k==='round'&&f.end===1&&f.time>0&&(f.stage>0||['speed','clock','phases'].includes(f.cls))).slice(-8).map(q=>q.limit*pace(q.tall)/60/q.time);return list.length?list.reduce((a,b)=>a+b,0)/list.length:6.1}
function before(c:K.Career,m:Memory,l:Lang):Goal|undefined{
 const y=c.state!,t=K.ticket(c),live=y.visit?.live;if(!t||!live)return
 const k=t.cls,stage=t.stage,line=K.order(y,k,live,stage),me=line.findIndex(q=>!q.id),gone=line.slice(0,me).filter(q=>q.r[stage]),of=line.length
 if(k.kind==='nations'){
  if(!stage)return {text:W.first({limit:Math.round(t.course.limit),of},l)}
  const list=teams(k,K.rowsOf(y,live),id=>K.teamOf(y,id),0),i=list.findIndex(q=>q.team===y.team),up=list[i-1];return up?{text:W.team({ahead:up.team,mine:y.team,by:list[i].total-up.total,place:up.place},l),have:list[i].total,need:up.total,unit:'faults'}:undefined
 }
 if(!gone.length)return {text:W.first({limit:Math.round(t.course.limit),of},l),need:Math.round(t.course.limit),unit:'s'}
 if((k.kind==='grandprix'||k.kind==='jumpoff'||k.kind==='bars')&&(!stage||k.kind==='bars')){const clear=gone.filter(q=>!q.r[stage][0]&&!q.r[stage][2]).length;return {text:W.clear({clear,gone:gone.length},l),have:clear,need:gone.length}}
 // Across the country nobody has a time to beat, only the one allowed.
 if(t.course.mode===2&&line.some(toTheTime))return {text:W.first({limit:Math.round(t.course.limit),of},l),need:Math.round(t.course.limit),unit:'s'}
 // Those before you as they stand now. Of the first eight the best that you can reach:
 // the rival if they are within a tenth of your pace, or whoever is within three
 // hundredths, or the eighth. Nobody rides for twelfth place.
 const board=standings(k,gone.map((q):Row=>({...q,r:q.r.slice(0,stage+1)})),stage).filter(b=>b.place&&b.place<9),time=(b:Standing)=>{const s=b.row.r[stage];return k.kind==='phases'?s?.[3]??s?.[1]:s?.[1]},mine=t.course.len*(k.kind==='phases'?.48:1)/speed(m),far=(b:Standing)=>mine/(time(b)||mine)-1,foe=board.find(b=>b.row.id===y.foe?.id)
 const who=foe&&far(foe)<.1?foe:board.find(b=>far(b)<.03)??board.at(-1);if(!who)return {text:W.first({limit:Math.round(t.course.limit),of},l)}
 return {text:W.beat({name:short(K.nameOf(y,who.row.id)),f:who.total,t:time(who)??0,place:who.place},l),need:time(who),unit:'s'}
}
// What was missing to the next place, or what the second lacks to you.
function after(c:K.Career,l:Lang):Goal|undefined{
 const y=c.state!,v=y.visit,s=K.visiting(c);if(!v||!s||v.live)return
 const i=v.done.reduce((n,d,j)=>d?j:n,-1),d=v.done[i],k=K.classes(s)[i];if(!d||!k||['nations','championship','bars'].includes(k.kind))return
 const board=standings(k,d.rows),at=board.findIndex(b=>!b.row.id),mine=board[at],next=mine.place===1?board[at+1]:board.slice(0,at).filter(b=>b.place&&b.place<mine.place).at(-1);if(!mine.place||!next?.place||next.place===mine.place||next.place>8)return
 // Whoever is in front with one round more was in the jump-off. In a final both had a first round that counts.
 if(next.row.r.length>mine.row.r.length)return ['jumpoff','grandprix'].includes(k.kind)&&mine.row.r[0][0]?{text:W.out({f:mine.row.r[0][0]},l),need:mine.row.r[0][0],unit:'faults'}:undefined
 const last=(b:Standing)=>{const q=b.row.r.at(-1)!;return k.kind==='phases'?q[3]??q[1]:q[1]},same=next.row.r.length===mine.row.r.length&&next.total===mine.total,gap=same?{s:Math.round(Math.abs(last(next)-last(mine))*100)/100}:next.row.r.length===mine.row.r.length?{f:Math.round(Math.abs(next.total-mine.total)*10)/10}:{f:Math.max(4,mine.row.r[0][0],next.row.r[0][0])}
 if(same&&toTheTime(mine.row))return
 // The seconds between the first two stand on the page after the round already.
 if(gap.s!==undefined&&(mine.place===1||next.place===1))return
 // Nor is a rail told twice: "With one rail less" is the sentence of that page.
 if(gap.s===undefined&&mine.place>1&&gap.f===mine.total)return
 const o={name:short(K.nameOf(y,next.row.id)),...gap};return {text:mine.place===1?W.won(o,l):W.behind({...o,place:next.place},l),need:gap.s??gap.f,unit:gap.s===undefined?'faults':'s'}
}

// --- This weekend -------------------------------------------------------------------------
function weekend(c:K.Career,l:Lang):Goal|undefined{
 const y=c.state!,v=y.visit,s=K.visiting(c);if(!v||!s)return
 const q=K.sunday(c,s),list=K.classes(s),ridden=v.done.some(d=>d)
 if(q&&(!q.over||!q.in)&&!v.done.some((d,i)=>d&&list[i].seats)){
  if(q.over)return v.done.some((d,i)=>d&&list[i].back)?undefined:{text:W.back(l)}
  if(!q.list.length)return {text:W.seats({seats:q.seats,of:v.line.riders.length+1},l),need:q.seats,unit:'place'}
  const last=q.list[q.seats-1],out=q.list[q.seats],own=q.list[q.you-1]
  if(!own)return {text:W.seats({seats:q.seats,of:v.line.riders.length+1},l),need:q.seats,unit:'place',line:{at:q.seats,you:0,...(last?{ahead:near(c,last.id,last.best)}:{})}}
  return {text:W.line({seats:q.seats,you:q.you,...(last&&last.id?{name:short(K.nameOf(y,last.id))}:{})},l),have:q.you,need:q.seats,unit:'place',line:{at:q.seats,you:q.you,...(q.in?out?{behind:near(c,out.id,out.best-own.best)}:{}:{ahead:near(c,last.id,own.best-last.best)})}}
 }
 if(!ridden)return
 // What the show has cost, once a good part of it is won, and how it stands between
 // you and the rival here.
 const won=v.done.reduce((n,d)=>n+(d?.prize??0),0),cost=v.paid??0,f=y.foe,duel=f?v.done.reduce((n,d,i)=>{if(!d)return n;const b=standings(list[i],d.rows),a=b.find(q=>!q.row.id)!.place||99,e=b.find(q=>q.row.id===f.id);return e?[n[0]+Number(a<(e.place||99)),n[1]+Number((e.place||99)<a)]:n},[0,0]):[0,0]
 return nearest([
  cost&&won<cost&&won>cost*.3?{text:W.paid({won,cost},l),have:won,need:cost,unit:'€',z:won/cost}:undefined,
  f&&duel[0]+duel[1]&&duel[0]<=duel[1]?{text:W.duel({name:short(K.nameOf(y,f.id)),you:duel[0],they:duel[1]},l),have:duel[0],need:duel[1]+1,z:duel[0]/(duel[1]+1)+.1}:undefined])
}
// At home: the next show that you have said you ride.
function coming(c:K.Career,l:Lang):Goal|undefined{
 const y=c.state!,p=y.plan?.season===c.season?y.plan.stops.find(q=>q.week>=y.week):undefined,s=p&&showOf(c.season,p.show);if(!s)return
 return {text:W.next({city:cityName(places[s.place].city,l),stars:s.level,weeks:s.week-y.week},l),need:s.week-y.week,unit:'weeks'}
}

// --- This season ----------------------------------------------------------------------------
// `alone`: on that page the rival has a line of their own, so the score isn't a goal too.
export function season(c:K.Career,l:Lang=tongue(),alone=false):Goal|undefined{return nearest([great(c,l),licence(c,l),rank(c,l),...(['bronze','silver','gold'] as const).map(t=>tour(c,t,l)),...heights(c,l),...asked(c,l),...(alone?[]:[duel(c,l)])])}
// The next of the four great ones. Whoever has won the last of them reads of nothing else,
// and for everybody who may ride there it is said in the two months before.
function great(c:K.Career,l:Lang):Open|undefined{
 const y=c.state!;if(!K.licensed(y))return
 const q=next(c),n=run(c),s=showOf(q.s,q.id);if(!s||!n&&(q.away>8||q.s!==c.season||!K.admission(c,s).open))return
 const o={city:cityName(places[s.place].city,l),weeks:q.away};return {text:n?G.next({...o,run:n},l):G.first(o,l),about:'four',have:n,need:4,z:n?2:.62}
}
// With no horse for 1.30 m the way there comes first: nothing on the lorry can bring a round
// for the licence.
function licence(c:K.Career,l:Lang):Open|undefined{const y=c.state!,n=y.licence;return n>2?undefined:{text:W.licence({have:n},l),about:'licence',have:n,need:3,unit:'rounds',z:y.horses.some(h=>h.grade>=130)?n/3+.05:-1}}
// The next door of the world ranking, in points: a place is worth what the one on it has.
function rank(c:K.Career,l:Lang):Open|undefined{
 const y=c.state!;if(!K.licensed(y))return
 const you=K.rankOf(c),stars=[2,3,4,5].find(n=>!you||you>K.gates[n]);if(!stars)return
 const at=K.gates[stars],last=K.ranks(c)[at-1],have=Math.round(worth(y.p,stamp(c.season,y.week))*10)/10,need=Math.round((last.points+.1)*10)/10
 return {text:W.rank({gate:at,stars,you},l),have,need,unit:'points',line:{at,you,ahead:near(c,last.id,need-have)},z:have/Math.max(1,need)}
}
function tour(c:K.Career,t:'bronze'|'silver'|'gold',l:Lang):Open|undefined{
 const y=c.state!,q=series[t];if(y.week>=q.final)return
 const list=K.tourToday(y,t),i=list.findIndex(p=>!p.id),own=list[i];if(!own)return
 const last=list[q.places-1],out=list[q.places],name=q.name.replace(/ Tour$/,''),you=i+1,text=W.tour({seats:q.places,you,tour:name,final:q.final},l),far=1-(q.final-y.week)/60
 if(you<=q.places)return out?{text,about:t,have:own.points,need:out.points+1,unit:'points',line:{at:q.places,you,behind:near(c,out.id,own.points-out.points)},
  // Reached for today, and somebody can take it away: shown while that is close.
  z:own.points-out.points<18?.55+far*.4:0}:undefined
 return {text,about:t,have:own.points,need:last.points+1,unit:'points',line:{at:q.places,you,ahead:near(c,last.id,last.points+1-own.points)},z:own.points/(last.points+1)}
}
const heights=(c:K.Career,l:Lang):Open[]=>c.state!.horses.filter(h=>!h.hurt&&h.grade<Math.min(h.scope,K.ripe(h.age))).map(h=>{const need=K.roundsFor(h.grade);return {text:W.height({horse:h.name,have:h.good,need,tall:h.grade+5},l),about:'height'+h.id,have:h.good,need,unit:'rounds',z:h.good/need}})
const asked=(c:K.Career,l:Lang):Open[]=>c.state!.goals.filter(g=>!g.done&&g.n>1&&(g.k==='clear'||g.k==='top')).map(g=>{const have=K.progress(c,g).at,o={have,need:g.n};return {text:g.k==='clear'?W.clears(o,l):W.top({...o,level:g.l??0},l),...o,z:have/g.n-.05}})
function duel(c:K.Career,l:Lang):Open|undefined{
 const y=c.state!,f=y.foe,d=f&&y.duels[f.id];if(!f||!d||d[0]>d[1])return
 return {text:W.duel({name:short(K.nameOf(y,f.id)),you:d[0],they:d[1]},l),have:d[0],need:d[1]+1,z:d[0]/(d[1]+1)-.1}
}
