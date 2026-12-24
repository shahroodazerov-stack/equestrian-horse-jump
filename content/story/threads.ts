// What people say about the long thread of a season. The page of the week says
// where it stands. Here somebody asks about it, and what you answer is one of
// its turns: a height, a number of shows, the name of the last one. They only
// speak of the thread that is told, so that two stories never talk at once.
import type {Memory,Vow} from '../../web/career/facts'
import type {Moment,Scene} from '../../web/career/story'
import {limitOf,standing,type SpineKind} from '../../web/career/spine'
import {horse,rounds,said,seasonOf,settled,vows,weekOf} from '../../web/career/memory'
import {in_,stamp} from './found'

const told=(m:Memory,kind:SpineKind)=>{const t=standing(m);return t?.run.kind===kind?t:undefined}
const age=(m:Memory,o:Moment,h:number)=>seasonOf(o.at)-m.horses[h].born
// What it can do today, rounded up to the next pole. Less than that is no promise, only a bad year.
const enough=(m:Memory,o:Moment,h:number)=>Math.min(135,Math.ceil(Math.max(110,in_(o,h)!.ready-5,...rounds(m,{h}).map(r=>r.tall))/5)*5)
// The last promise of this kind, with what became of it.
const word=(m:Memory,who:'hanneke'|'tomek',...what:string[])=>{const v=vows(m,who).filter(v=>what.includes(v.what)&&v.h!==undefined&&horse(m,v.h)).at(-1);return v&&{v,k:settled(m,v)}}
const limit=(v:Vow)=>({...limitOf(v)})
// The show that can be named: the farthest of the plan that is not next year.
const nameable=(o:Moment)=>o.soon?.filter(s=>s.at>o.at&&s.at<=o.at+16&&seasonOf(s.at)===seasonOf(o.at)).at(-1)
export const threads:Scene[]=[
 // --- A horse with a fear -------------------------------------------------------------
 // --- The young one ------------------------------------------------------------------------
 {id:'howhigh',who:'hanneke',where:['morning','plan'],often:'horse',weight:88,
  find:(m,o)=>{
   const t=told(m,'young'),w=weekOf(o.at);if(!t||t.run.end||!in_(o,t.run.h)||age(m,o,t.run.h)>7||w<4||w>36||o.at-t.run.from<1)return
   const h=t.run.h,until=Math.min(stamp(seasonOf(o.at),47),o.at+28);return {facts:[t.run.steps[0].facts[0]],h,until,heights:{limit:enough(m,o,h)},num:{age:age(m,o,h),count:Math.max(2,Math.round((until-o.at)/4))}}
  },effects:(m,o,f)=>[[{k:'vow',to:'hanneke',what:'under',until:f.until!,h:f.h,n:f.heights!.limit}],[{k:'vow',to:'hanneke',what:'few',until:f.until!,h:f.h,n:f.num!.count}],[]]},
 {id:'thenumber',who:'hanneke',where:['morning','plan','evening','winter'],often:'season',weight:84,
  find:(m,o)=>{
   const q=word(m,'hanneke','under','few');if(!q?.k||o.at-q.k.at>8||!in_(o,q.v.h!)||!said(m,'howhigh').some(s=>s.at===q.v.at))return
   return {facts:[q.v,q.k],h:q.v.h,...limit(q.v),only:q.k.k==='kept'?[0,1]:[2,3]}
  }},
 // --- The old one -----------------------------------------------------------------------------
 {id:'saywhich',who:'tomek',where:['morning','plan'],often:'season',weight:92,
  find:(m,o)=>{
   const t=told(m,'old'),s=nameable(o),w=weekOf(o.at);if(!t||t.run.end||!s||!in_(o,t.run.h)||w<6||w>44||o.at-t.run.from<2||vows(m,'tomek','last').some(v=>v.h===t.run.h&&!settled(m,v)))return
   return {facts:[t.run.steps[0].facts.at(-1)!],h:t.run.h,then:{at:s.at,place:s.place},until:s.at,num:{age:age(m,o,t.run.h)}}
  },effects:(m,o,f)=>[[{k:'vow',to:'tomek',what:'last',until:f.until!,h:f.h,place:f.then!.place}],[{k:'vow',to:'tomek',what:'last',until:stamp(seasonOf(o.at),48),h:f.h}],[]]},
 {id:'rubberbands',who:'tomek',where:['evening','morning','drive'],often:'season',weight:91,
  find:(m,o)=>{const q=word(m,'tomek','last'),k=q?.k,r=k&&rounds(m,{h:q!.v.h,from:k.at,to:k.at}).at(-1);return q&&r&&k!.k==='broke'&&o.at-k!.at<4&&in_(o,r.h)?{facts:[q.v,k!],h:r.h,then:r,...(q.v.place?{places:{second:q.v.place}}:{}),num:{age:age(m,o,r.h)},only:!q.v.place?[2]:rounds(m,{h:r.h,from:q.v.until,to:q.v.until}).length?[0,1]:[1]}:undefined}}
]
