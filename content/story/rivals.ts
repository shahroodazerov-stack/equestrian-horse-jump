// The three and the score between you. They greet you at the gate of a class
// they have chosen because of you, and afterwards they say it or they don't.
import type {Memory} from '../../web/career/facts'
import type {Moment,Scene} from '../../web/career/story'
import {all,done,earnest,meetings,said,score,seasonOf,trades,type Meeting} from '../../web/career/memory'
import {here,today} from './found'

const riding=(o:Moment,who:'luana'|'halvard'|'valentin')=>!!o.with?.includes(who)
// The meeting of the class that is just over, on the horse that was ridden.
const just=(m:Memory,o:Moment,who:'luana'|'halvard'|'valentin'):Meeting|undefined=>{const r=today(m,o);return r?meetings(m,who,o.at,o.at).filter(q=>q.fact.h===r.h&&q.fact.cls===r.cls&&q.fact.tall===r.tall&&q.ahead).at(-1):undefined}
const marks=[25,50,100,150,200,250]
export const rivals:Scene[]=[
 {id:'inthisone',who:'luana',where:['gate'],often:'season',weight:62,after:'onenil',
  find:(m,o)=>{
   if(!riding(o,'luana')||o.cls?.stage)return
   const list=meetings(m,'luana',seasonOf(o.at)*52,o.at).filter(q=>q.ahead),s=score(list),d=s.you-s.they;if(list.length<3)return
   return {facts:list.slice(-3).map(q=>q.fact),h:o.h,score:[s.you,s.they],much:Math.abs(d)<2?6:0,only:d>2?[0]:d<-2?[2]:d?[1]:[3]}
  }},
 {id:'handshake',who:'luana',where:['after','evening'],often:'season',weight:63,after:'onenil',
  find:(m,o)=>{const q=just(m,o,'luana');return q&&(q.you===1||q.they===1||q.you&&q.they&&Math.abs(q.you-q.they)===1)&&(q.they||q.you===1)?{facts:[q.fact],h:q.fact.h,then:q.fact,num:{mine:q.you,theirs:q.they},much:q.you===1&&q.fact.cls==='grandprix'?8:0,only:q.ahead>0?q.you===1?[0]:[1]:q.they===1?[3]:[2]}:undefined}},
 {id:'inarow',who:'luana',where:['arrive','gate'],often:'season',weight:61,after:'onenil',
  find:(m,o)=>{
   if(!here(o,'luana'))return
   // One for each show, the last class of it.
   const by=new Map<number,Meeting>();for(const q of meetings(m,'luana',o.at-30,o.at-1))if(q.ahead)by.set(q.fact.at,q)
   const l=[...by.values()].slice(-3),[a,b,c]=l;if(l.length<3||new Set(l.map(q=>q.fact.place)).size<3||a.ahead!==b.ahead||b.ahead!==c.ahead)return
   return {facts:l.map(q=>q.fact),h:o.h??o.horses[0]?.h,places:{first:a.fact.place,second:b.fact.place,third:c.fact.place},only:c.ahead>0?[0]:[1]}
  }},
 {id:'fiftieth',who:'luana',where:['evening','after'],often:'season',weight:70,after:'onenil',
  find:(m,o)=>{
   const l=meetings(m,'luana').filter(q=>q.ahead),n=marks.find(k=>l.length>=k&&l.length<k+4),s=score(l.slice(0,n));if(!n||l.at(-1)!.fact.at!==o.at||said(m,'fiftieth').some(q=>q.at>=l[n-1].fact.at))return
   return {facts:[l[n-1].fact],h:l[n-1].fact.h,times:n,num:{count:n,front:s.you,behind:s.they}}
  }},
 {id:'thehat',who:'halvard',where:['after','evening'],often:'season',weight:66,after:'buckets apple',
  find:(m,o)=>{
   const q=just(m,o,'halvard');if(!q||q.ahead<0||!q.they||q.fact.level<2)return
   const n=earnest(m).filter(p=>p.ahead>0).length;return {facts:[q.fact],h:q.fact.h,then:q.fact,num:{nth:n},much:n===1?16:q.you===1?6:0,only:n===1?[0]:[1]}
  }},
 {id:'egg',who:'halvard',where:['gate'],often:'season',weight:61,after:'buckets apple',
  find:(m,o)=>{const l=earnest(m,o.at-60,o.at-1);return riding(o,'halvard')&&!o.cls!.stage&&(o.show?.level??0)>1&&l.length>2?{facts:[l.at(-1)!.fact],h:o.h}:undefined}},
 {id:'carried',who:'halvard',where:['after','evening'],often:'once',weight:96,
  find:(m,o)=>{const s=said(m,'egg').find(s=>s.take===1&&s.at===o.at&&s.h===o.h),q=just(m,o,'halvard');return s&&q&&q.ahead>0?{facts:[s,q.fact],h:q.fact.h}:undefined}},
 {id:'yourname',who:'valentin',where:['gate'],often:'season',weight:58,
  find:(m,o)=>{const l=meetings(m,'valentin',o.at-60,o.at-1);return riding(o,'valentin')&&!o.cls!.stage&&l.length>2&&all(m,'said').some(s=>s.who==='valentin')?{facts:[l.at(-1)!.fact],h:o.h}:undefined}},
 {id:'bothtrue',who:'valentin',where:['after','evening'],often:'season',weight:63,
  find:(m,o)=>{
   const q=just(m,o,'valentin'),r=today(m,o);if(!q||!r||!done(r)||!q.you||!q.they||q.you>8&&q.they>8)return
   const no=trades(m,q.fact.h).filter(t=>t.what==='refused'&&t.to==='valentin'&&t.at<o.at-8).at(-1);return {facts:[q.fact,...(q.ahead>0&&no?[no]:[])],h:q.fact.h,then:q.fact,...(no?{money:no.price}:{}),much:no&&q.ahead>0?6:0,only:q.ahead>0?no?[1]:[0]:q.they===1?[3]:[2]}
  }}
]
