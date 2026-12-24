// The big days, from the evening before to the way home. The first of a life
// and the fifth are different scenes, and what was said comes back later.
import type {Fact,Memory,Round} from '../../web/career/facts'
import type {Moment,Scene,Side} from '../../web/career/story'
import {clear,done,firstStart,horse,results,resultOf,rounds,said,seasonOf,spots} from '../../web/career/memory'
import {big,bigClass,bigs,ground,opener,stamp,today} from './found'

const last=<X>(l:readonly X[])=>l[l.length-1]
// The three others by name, and the one of them with the most faults.
const names=(q:Side)=>call(q.mates.map(m=>m.n))
// The second time somebody is named, the first name is enough.
const call=(l:string[],worst?:string)=>Object.fromEntries([...l.map((n,i)=>['abc'[i],n]),...(worst?[['worst',worst]]:[])].flatMap(([k,n])=>[[k,n],[k+'1',n.split(' ')[0]]]))
const team=(o:Moment)=>o.side&&o.side.mates.length===3?o.side:undefined
const teamDay=(o:Moment)=>o.cls?.cls==='nations'
// The hard one: a treble, the water, or a combination late on.
export function hard(o:Moment){const c=ground(o);if(!c)return;const l=spots(c),q=l.find(s=>s.part===3)??l.find(s=>s.kind==='water')??l.filter(s=>s.part).at(-1);return q&&q.n>1?{n:q.n,count:Math.max(...l.map(s=>s.n))}:undefined}
export const bigday:Scene[]=[
 {id:'sevenoclock',who:'hanneke',where:['eve'],often:'once',weight:91,
  find:(m,o)=>{const a=firstStart(m),n=rounds(m,{to:o.at}).length;return a&&big(m,o)&&!bigs(m,o.at).length&&n>9?{facts:[a],h:o.h,then:a,tall:a.tall,num:{count:n-1}}:undefined}},
 {id:'thedrawer',who:'hanneke',where:['eve'],often:'once',weight:84,after:'sevenoclock',
  find:(m,o)=>{const l=bigs(m,o.at-1),a=l[0];return big(m,o)&&l.length>3?{facts:[a],h:a.h,then:a,num:{count:l.length}}:undefined}},
 {id:'thefour',who:'hanneke',where:['eve'],often:'season',weight:88,
  find:(m,o)=>{
   const t=team(o),a=firstStart(m),old=results(m,{to:o.at-1}).filter(r=>r.cls==='nations'&&r.team).at(-1);if(!t||!a||!teamDay(o))return
   return {facts:[old??a],h:o.h,name:names(t),...(old?{then:old,num:{pos:old.team!}}:{}),only:old?[1,2]:[0,1]}
  }},
 {id:'numbern',who:'hanneke',where:['walk'],often:'season',weight:67,
  find:(m,o)=>{
   if(!big(m,o)||o.cls!.stage)return
   const q=hard(o),n=bigs(m,o.at-1).length,a=firstStart(m);return q&&a?{facts:[a],h:o.h,num:{n:q.n,prev:q.n-1,count:q.count},only:n>3?[1,2]:n?[1]:[0]}:undefined
  }},
 {id:'rug',who:'tomek',where:['gate'],often:'once',weight:95,
  find:(m,o)=>{const a=firstStart(m,o.h);return a&&o.h!==undefined&&big(m,o)&&!o.cls!.stage&&!bigs(m,o.at-1).length?{facts:[a],h:o.h}:undefined}},
 {id:'loudspeaker',who:'tomek',where:['gate'],often:'once',weight:80,after:'rug',
  find:(m,o)=>{const s=said(m,'rug')[0],r=s&&rounds(m,{h:s.h,from:s.at,to:s.at})[0];return s&&r&&s.h===o.h&&big(m,o)&&!o.cls!.stage&&o.at-s.at>2?{facts:[s,r],h:s.h,then:r,only:s.take?[1]:undefined}:undefined}},
 {id:'girth',who:'hanneke',where:['gate'],often:'season',weight:67,
  find:(m,o)=>{
   if(!big(m,o)||o.cls!.stage)return
   const l=bigs(m,o.at-1),q=last(l);if(!q)return
   // The first of all these days is the one she counts from.
   return {facts:[q,l[0]],h:o.h,then:l.length>3&&seasonOf(l[0].at)<seasonOf(o.at)?l[0]:q,only:l.length>3&&seasonOf(l[0].at)<seasonOf(o.at)?[1,2]:[0,1]}
  }},
 // The number of the team, for whoever wants to know it.
 {id:'lastone',who:'hanneke',where:['gate'],often:'season',weight:93,
  find:(m,o)=>{
   const t=team(o),a=firstStart(m,o.h);if(!t||!a||!teamDay(o)||t.before!==3)return
   const s=o.cls!.stage,l=t.mates.map(q=>({n:q.n,f:q.f[s],out:q.out[s]}));if(l.some(q=>q.f===undefined))return
   const out=l.filter(q=>q.out),fit=[...l].sort((x,y)=>y.f-x.f),worst=out[0]??fit[0],one=!out.length&&fit[0].f>fit[1].f
   if(out.length>1)return
   // {a} is somebody who can hold a horse, so not the one who has come off it.
   const order=out.length?[...l.filter(q=>!q.out),worst]:l
   return {facts:[a],h:o.h,name:call(order.map(q=>q.n),worst.n),num:{fa:order[0].f,fb:order[1].f,fc:order[2].f,most:worst.f},only:out.length?[3]:!fit[0].f?[1]:one?[0]:[2]}
  },
  effects:(m,o)=>[[{k:'fresh',h:o.h!,n:-2}],[]]},
 {id:'firstone',who:'hanneke',where:['gate'],often:'season',weight:78,
  find:(m,o)=>{const t=team(o),a=firstStart(m,o.h);return t&&a&&teamDay(o)&&!o.cls!.stage&&!t.before?{facts:[a],h:o.h,name:names(t)}:undefined}},
 {id:'thefourth',who:'hanneke',where:['after'],often:'season',weight:94,
  find:(m,o)=>{
   const t=team(o),r=today(m,o),q=r&&resultOf(m,r);if(!t||!r||!q||!teamDay(o))return
   const l=t.mates.map(q=>({n:q.n,f:q.f[r.stage],out:q.out[r.stage]}));if(l.some(q=>q.f===undefined))return
   const mine=done(r)?r.faults:1e3,f=l.map(q=>q.out?1e3:q.f).sort((a,b)=>b-a),worst=l.find(q=>(q.out?1e3:q.f)===f[0])!,only:number[]=[],asked=said(m,'lastone',1).find(s=>s.at===o.at)
   if(q.team===1||q.team&&q.team<4&&mine<=f[1])only.push(3)
   else{if(f[0]>mine&&f[0]>f[1]&&!worst.out)only.push(0);if(mine>f[0])only.push(1)}
   if(asked&&f[0]<1e3)only.splice(0,9,2)
   return only.length?{facts:[...(asked?[asked]:[]),r,q],h:o.h,name:call(t.mates.map(q=>q.n),worst.n),num:{most:worst.f,sum:f[0]===1e3?f[1]+f[2]:l.reduce((n,q)=>n+q.f,0),...(q.team?{pos:q.team}:{})},only}:undefined
  }},
 // Weeks later, what became of the question at the gate.
 {id:'nextnumber',who:'hanneke',where:['morning','evening'],often:'season',weight:71,
  find:(m,o)=>{
   const s=said(m,'lastone').filter(s=>s.answer!==undefined&&s.answer>=0).at(-1);if(!s||o.at-s.at<2||o.at-s.at>30||said(m,'nextnumber').some(q=>q.at>s.at))return
   const r=rounds(m,{h:s.h,from:s.at,to:s.at}).filter(r=>r.cls==='nations'&&(r.day??0)===(s.day??0)).at(-1);if(!r||!done(r)||r.faults%1)return
   return {facts:[s,r],h:s.h,then:r,num:{faults:r.faults},only:[(s.answer?2:0)+(clear(r)?0:1)]}
  }},
 {id:'coldjacket',who:'hanneke',where:['after'],often:'season',weight:68,
  find:(m,o)=>{
   const r=today(m,o),q=r&&resultOf(m,r),c=ground(o);if(!r||!q||!big(m,o)||q.pos===1)return
   const a=opener(m,o),only=!done(r)?2:a&&clear(a)&&c?1:r.rails?.length&&r.rails.length<3&&!r.stops?0:undefined;if(only===undefined)return
   return {facts:[r,q],h:r.h,then:r,num:{...(r.rails?.[0]?{n:r.rails[0].n}:{}),...(c?{count:Math.max(...spots(c).map(s=>s.n))}:{})},only:[only]}
  }},
 {id:'theword',who:'hanneke',where:['after'],often:'once',weight:100,
  find:(m,o)=>{
   const s=said(m,'dream')[0],r=today(m,o);if(m.dream!=='aachen'||!s||!r||o.show?.place!=='aachen'||r.level!==5||r.cls!=='grandprix'||rounds(m,{place:'aachen',to:o.at-1}).some(p=>p.level===5&&p.cls==='grandprix'))return
   return {facts:[s,r],h:r.h,then:s,only:done(r)?undefined:[0]}
  }},
 {id:'bigdrive',who:'tomek',where:['drive','evening'],often:'season',weight:63,
  find:(m,o)=>{
   const q=results(m,{from:o.at,to:o.at}).filter(r=>bigClass(m,r)).at(-1),l=q?rounds(m,{h:q.h,from:o.at,to:o.at}).filter(r=>r.cls===q.cls):[],r=last(l);if(!q||!r||!horse(m,q.h))return
   const poor=!done(r)||r.faults>8,fed=!poor&&l.every(clear);if(o.where==='evening'&&!fed)return
   return {facts:[r,q],h:q.h,then:r,only:o.where==='evening'?[2]:poor?[3]:[0,1]}
  }}
]
export type {Fact,Memory,Round}
export {stamp}
