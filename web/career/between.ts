// What stands between you and one of the three: the score, the last meeting,
// the closest one, and a sentence they would say about you if they were asked
// today. The sentence follows from what has happened and changes with it.
import {dice} from '../../content/people'
import {Ends} from '../../content/ride-events'
import {between as en} from '../../content/story/en/between'
import {between as de} from '../../content/story/de/between'
import {wordsOf} from '../../content/story/language'
import type {Lang} from '../../content/story/text'
import {all,closest,earnest,fears,latest,meetings,results,rounds,said,score,seasonOf,trades,type Meeting} from './memory'
import type {Fact,Memory,Rider} from './facts'
import type {Found} from './story'

export type Line={line:string,at:number,facts:Fact[]}
// `you` and `they` count every class you both rode. With Halvard only those
// from two stars up count, because below them he is not trying.
export type Between={who:Rider,you:number,they:number,score:string,last?:Line,closest?:Line,today:{key:string,line:string,facts:Fact[]}}
const names:Record<Rider,string>={luana:'Luana',halvard:'Halvard',valentin:'Valentin'}
type State={key:string,n:number,f:Found}
export function between(m:Memory,who:Rider,lang:Lang='en'):Between{
 const now=m.facts.at(-1)?.at??0,list=(who==='halvard'?earnest(m):meetings(m,who)).filter(q=>q.ahead),s=score(list),z=list.at(-1),near=closest(list.filter(q=>q.you&&q.they)),name={who:names[who]}
 const of=(q:Meeting):Omit<Found,'facts'>=>({h:q.fact.h,then:{at:q.fact.at,place:q.fact.place},num:{pos:q.you,their:q.they},...(q.s!==undefined?{gap:{s:q.s}}:{})})
 const say=(f:Found,key:string,i=0)=>{
  const o={where:'winter' as const,at:now,seed:0,horses:[]},slots:Record<string,string>={...wordsOf(lang)(m,{...f,name},o),...more(f)}
  return (lang==='de'?de:en)[key][i].replace(/\{(\w+)\}/g,(whole,k:string)=>{const small=k[0].toLowerCase()+k.slice(1),v=slots[k]??slots[small];return v===undefined?whole:slots[k]===undefined?v[0].toUpperCase()+v.slice(1):v})
 }
 const more=(f:Found):Record<string,string>=>{
  const out:Record<string,string>={},n=f.num?.years,t=f.num?.their;if(n)Object.assign(out,wordsYears(n,lang))
  if(t&&lang==='en')out.their=wordsOf('en')(m,{facts:[],num:{pos:t}},{where:'winter',at:now,seed:0,horses:[]}).pos
  return out
 }
 const line=(q:Meeting|undefined,key:string):Line|undefined=>q&&{line:say({facts:[q.fact],...of(q)},key),at:q.fact.at,facts:[q.fact]}
 // What is on their mind. The new and the particular comes before the score.
 const states:State[]=[],add=(key:string,n:number,facts:Fact[],f:Omit<Found,'facts'>={})=>states.push({key:who+'.'+key,n,f:{facts,score:[s.you,s.they],...f}})
 if(!z)add('none',1,m.facts.slice(0,1))
 else{
  const d=s.you-s.they,recent=now-z.fact.at,first=list[0],years=seasonOf(now)-seasonOf(first.fact.at)
  if(recent>=20)add('away',4,[z.fact],of(z))
  else{
   add(Math.abs(d)<2?'even':d>0?'you':'they',Math.abs(d)<2?2:3,list.slice(-8).map(q=>q.fact),{times:s.you})
   if(near&&now-near.fact.at<12&&Math.abs(near.s!)<.5)add(near.ahead>0?'gap.you':'gap.they',5,[near.fact],of(near))
   const won=latest(results(m,{from:now-3}),r=>r.pos===1&&(r.cls==='grandprix'||r.cls==='final'));if(won)add('won',5,[won],{h:won.h,then:won})
   if(years>2)add('long',2,[first.fact],{num:{years}})
  }
  const last=rounds(m,{from:now-4}).at(-1)
  if(who==='luana'){
   const rein=said(m,'rein').find(q=>(q.answer??-1)>=0);if(rein&&!said(m,'quits').some(q=>q.take===3))add(rein.answer?'bootlace':'rein',2,[rein])
   const fell=latest(rounds(m,{from:now-4}),r=>r.fell);if(fell)add('fell',4,[fell],{then:fell})
  }
  if(who==='halvard'){
   const a=said(m,'askme').find(q=>(q.answer??-1)>=0);if(a)add(a.answer?'kind':'true',3,[a]);const up=latest(rounds(m,{from:now-6}),r=>r.end===Ends.Retired);if(up&&last)add('retired',4,[up],{then:up})
   // What warms him is what somebody does for a horse.
   const fell=latest(rounds(m,{from:now-4}),r=>r.fell);if(fell)add('fell',4,[fell],{then:fell})
   const well=Object.keys(m.horses).map(Number).flatMap(h=>fears(m,h).flatMap(f=>f.healed&&now-f.healed.at<10?[f.healed]:[]))[0];if(well)add('healed',4,[well],{h:well.h})
   const left=latest(all(m,'home').filter(f=>f.at>now-5),f=>f.open&&f.rested?.length);if(left)add('rested',3,[left])
  }
  if(who==='valentin'){
   const t=trades(m).filter(t=>t.to==='valentin'&&m.horses[t.h]),no=latest(t,t=>t.what==='refused'),sold=latest(t,t=>t.what==='sold'),asked=sold&&latest(said(m,'question'),q=>q.h===sold.h&&(q.answer??-1)>=0)
   if(no&&now-no.at<80)add('refused',3,[no],{h:no.h});if(sold)add('sold',3,[sold],{h:sold.h});if(sold&&asked&&fears(m,sold.h).some(f=>f.kind==='water'))add(asked.answer?'hidden':'told',4,[sold,asked],{h:sold.h})
  }
 }
 const r=dice(who,Object.values(m.ids).join(),'today',now),total=states.reduce((n,q)=>n+q.n,0);let at=r()*total
 const pick=states.find(q=>(at-=q.n)<0)??states[0],takes=en[pick.key].map((_,i)=>({i,line:say(pick.f,pick.key,i),z:r()})).filter(q=>!/[{}]|undefined|NaN/.test(q.line)).sort((a,b)=>a.z-b.z)
 return {who,you:s.you,they:s.they,score:say({facts:[],score:[s.you,s.they]},!z?who==='halvard'&&meetings(m,who).length?'score.small':'score.none':s.you===s.they?'score.even':s.you>s.they?'score.you':'score.they'),
  ...(z?{last:line(z,z.you&&z.they?'last.both':z.you?'last.you':'last.they')}:{}),...(near&&near!==z||near&&Math.abs(near.s!)<1?{closest:line(near,near!.ahead>0?'close.you':'close.they')}:{}),
  today:{key:pick.key,line:takes[0]?.line??say(pick.f,pick.key),facts:pick.f.facts}}
}
const wordsYears=(n:number,l:Lang):Record<string,string>=>{const w=wordsOf(l)(blankish,{facts:[],num:{years:n}},{where:'winter',at:52,seed:0,horses:[]}).years;return l==='de'?{years:n===1?'ein Jahr':w+' Jahre',years_:n===1?'einem Jahr':w+' Jahren'}:{years:n===1?'one year':w+' years'}}
const blankish:Memory={v:1,ids:{},horses:{},facts:[],next:1}

