// Philippa, and the horses that are not yours. She has a second note, with a
// height, a month and another man's name on it. What becomes of the horse is
// decided by what the player does: ride there and keep it, ride there and pay
// with a leg, say no in time, or say nothing. A horse that has left is heard of
// again, through the people who feed it now.
import {dice} from '../people'
import {calendar} from '../season-plan'
import {classes} from '../../web/contest'
import type {Body,Memory,Trade,Vow} from '../../web/career/facts'
import type {Effect,Moment,Scene} from '../../web/career/story'
import {all,clear,open,rounds,said,seasonOf,settled,theirs,trades,vows,weekOf} from '../../web/career/memory'
import {in_,rivers,stamp} from './found'

// The mare is the first of them, the gelding of the second note the next one.
export const river=(seed:number,n=0)=>rivers[(Math.floor(dice(seed,'george')()*rivers.length)+n)%rivers.length]
const hers=(m:Memory,o:Moment,to=o.at):Vow|undefined=>[...open(m,'philippa','dublin'),...open(m,'philippa','clear')].find(v=>v.h!==undefined&&in_(o,v.h)&&v.until>=to&&(v.what==='clear'||o.at>=v.until-summer))
// The second note speaks of a summer. Dublin in May does not count for it.
const summer=11
// A warm leg is a wound without a number of weeks. With one it is lame.
const warm=(m:Memory,h:number,from:number):Body|undefined=>all(m,'body').filter(b=>b.h===h&&b.what==='hurt'&&!b.weeks&&b.at>=from).at(-1)
export const lame=(m:Memory,h:number,at:number):Body|undefined=>{const l=all(m,'body').filter(b=>b.h===h&&b.what!=='shoe'&&b.what!=='sour'&&(b.weeks||b.what==='sound')).at(-1);return l?.what==='hurt'&&l.at+l.weeks!+10>at?l:undefined}
// The horses of hers that have gone to somebody else, and yours that were sold to nobody she knows.
const away=(m:Memory,o:Moment,from:number,to:number,ok:(t:Trade)=>unknown):Trade[]=>trades(m).filter(t=>t.what==='sold'&&t.h>0&&m.horses[t.h]&&o.at-t.at>=from&&o.at-t.at<=to&&ok(t))
const kept=(m:Memory,h:number,at:number)=>all(m,'kept','broke').find(k=>k.k==='kept'&&k.at===at&&vows(m,'philippa').some(v=>v.id===k.vow&&v.h===h))
const hay:Effect={k:'cash',n:-2400}
export const owner:Scene[]=[
 {id:'condition',who:'philippa',where:['letter','arrive','evening'],often:'once',weight:90,
  find:(m,o)=>{
   const w=weekOf(o.at);if(w<3||w>17||vows(m,'philippa','dublin').length)return
   const v=vows(m,'philippa','clear')[0],k=v&&settled(m,v),best=Math.max(0,...rounds(m,{stage:0}).filter(clear).map(r=>r.tall)),tall=best>=150?145:best>=140?140:130,name={second:river(o.seed,1)}
   if(v&&k?.k==='broke'&&o.at-k.at>18&&v.h!==undefined&&in_(o,v.h)&&!lame(m,v.h,o.at))return {facts:[v,k],h:v.h,tall,num:{age:seasonOf(o.at)-m.horses[v.h].born},only:[1]}
   const back=said(m,'sentback',0)[0];if(!o.room||!(k?.k==='kept'&&o.at-k.at>18||back&&o.at-back.at>30))return
   return {facts:k?.k==='kept'?[v!,k]:[back],tall,name,only:[0,2]}
  },
  effects:(m,o,f)=>{
   const vow:Effect={k:'vow',to:'philippa',what:'dublin',until:stamp(seasonOf(o.at),34),place:'dublin',n:f.tall!,...(f.h!==undefined?{h:f.h}:{})}
   return f.h!==undefined?[[vow],[{k:'leave',h:f.h}]]:[[{k:'horse',from:'philippa',name:f.name!.second,sex:1,age:8,ready:f.tall!-10,scope:160},vow],[]]
  }},
 // She said that she would be there, and at what time.
 {id:'halfpasteight',who:'philippa',where:['walk'],often:'season',weight:84,
  find:(m,o)=>{
   const v=hers(m,o);if(!v||v.h!==o.h||o.show?.place!==v.place||o.cls!.stage)return
   if(v.what==='dublin')return {facts:[v],h:v.h,then:v,only:[2,3]}
   const s=said(m,'note',0)[0];return s&&{facts:[s,v],h:v.h,then:v,only:[0,1]}
  }},
 // Before you decide, and he says it only once.
 {id:'legs',who:'tomek',where:['evening','morning'],often:'season',weight:93,
  find:(m,o)=>{
   const v=hers(m,o,o.at+1),s=seasonOf(o.at);if(!v||lame(m,v.h!,o.at)||warm(m,v.h!,o.at-20))return
   const d=calendar(s).find(q=>q.place===v.place&&q.week>27&&stamp(s,q.week)>o.at&&stamp(s,q.week)<=v.until&&classes(q).some(k=>k.tall>=(v.n??0)&&k.need<=(in_(o,v.h!)!.ready)));if(!d||d.week-weekOf(o.at)>4)return
   const list=rounds(m,{h:v.h,from:Math.max(v.at,s*52)}),n=new Set(list.map(r=>r.at)).size;if(n<3)return
   return {facts:[v,list[0],list.at(-1)!],h:v.h,then:{at:list[0].at},until:v.until,num:{outs:n,togo:d.week-weekOf(o.at)}}
  },
  effects:(m,o,f)=>{const v=f.facts[0] as Vow,rest:Effect={k:'rest',h:v.h!,until:v.until};return [[{k:'hurt',h:v.h!}],[rest,{k:'vow',to:'philippa',what:v.what,until:stamp(seasonOf(o.at)+1,34),h:v.h,place:v.place,...(v.n?{n:v.n}:{})}],[rest]]}},
 // What Dublin cost. Now and then it costs nothing.
 {id:'bill',who:'tomek',where:['evening','drive'],often:'season',weight:97,
  find:(m,o)=>{
   const r=rounds(m,{from:o.at,to:o.at}).filter(r=>r.place==='dublin'&&m.horses[r.h]?.owner==='philippa'&&warm(m,r.h,o.at-6)).at(-1);if(!r)return
   const b=warm(m,r.h,o.at-6)!,z=dice(o.seed,'leg',b.at),luck=z()<.34,k=kept(m,r.h,o.at);if(all(m,'body').some(q=>q.h===r.h&&q.at===o.at&&q.weeks))return
   return {facts:[b,r,...(k?[k]:[])],h:r.h,then:r,num:{off:luck?0:10+Math.floor(z()*8)},only:luck?[2]:k?[0]:[1]}
  },
  effects:(m,o,f)=>[f.num!.off?[{k:'hurt',h:f.h!,weeks:f.num!.off},{k:'rest',h:f.h!,until:o.at+f.num!.off}]:[{k:'sound',h:f.h!}]]},
 {id:'trot',who:'tomek',where:['morning'],often:'season',weight:90,
  find:(m,o)=>{const b=o.horses.map(q=>lame(m,q.h,o.at)).find(b=>b&&o.at>=b.at+b.weeks!);return b&&{facts:[b],h:b.h,then:b,num:{off:b.weeks!}}},
  effects:(m,o,f)=>[[{k:'sound',h:f.h!}]]},
 {id:'thecost',who:'philippa',where:['letter','arrive'],often:'season',weight:92,
  find:(m,o)=>{
   const b=all(m,'body').filter(b=>b.what==='hurt'&&b.weeks&&o.at>b.at&&o.at-b.at<9&&m.horses[b.h]?.owner==='philippa'&&in_(o,b.h)&&said(m,'bill').some(s=>s.at===b.at&&s.h===b.h)).at(-1);if(!b)return
   const k=kept(m,b.h,b.at);return {facts:[b,...(k?[k]:[])],h:b.h,then:b,num:{off:b.weeks!},only:vows(m,'philippa','dublin').some(v=>v.h===b.h)?k?[0]:[1]:[2]}
  }},
 // You rang in time, and with the reason.
 {id:'waits',who:'philippa',where:['letter','arrive'],often:'season',weight:91,
  find:(m,o)=>{
   const s=said(m,'legs',1).filter(s=>o.at>s.at&&o.at-s.at<9&&s.h!==undefined&&in_(o,s.h)).at(-1);if(!s)return
   const man=vows(m,'philippa','dublin').some(v=>v.h===s.h);return {facts:[s],h:s.h,then:s,only:man?[0,1]:[1]}
  }},
 {id:'thelorry',who:'philippa',where:['letter'],often:'season',weight:96,
  find:(m,o)=>{
   const v=vows(m,'philippa','dublin').find(v=>settled(m,v)?.k==='broke'&&v.h!==undefined&&in_(o,v.h)),k=v&&settled(m,v);if(!v||!k||o.at<=k.at||o.at-k.at>12||o.horses.length<2||lame(m,v.h!,o.at))return
   const hid=said(m,'legs',2).find(s=>s.h===v.h&&s.at>v.at);return {facts:[v,k,...(hid?[hid]:[])],h:v.h,then:v,only:hid?[1]:[0,2]}
  },
  effects:(m,o,f)=>[[{k:'leave',h:f.h!}],[{k:'leave',h:f.h!}]]},
 {id:'hishand',who:'philippa',where:['letter'],often:'horse',weight:86,
  find:(m,o)=>{
   const t=away(m,o,26,80,t=>t.to==='philippa'&&seasonOf(o.at)>seasonOf(t.at)&&weekOf(o.at)>32).at(-1);if(!t)return
   const s=said(m,'thelorry').find(s=>s.h===t.h&&s.at>=t.at-2);return {facts:[t,...(s?[s]:[])],h:t.h,then:t,only:[s?s.answer?1:0:2]}
  }},
 // The horse you know, and somebody else beside it.
 {id:'seen',who:'tomek',where:['arrive','evening'],often:'horse',weight:75,
  find:(m,o)=>{
   if(!o.show)return
   const t=away(m,o,18,230,t=>t.to!=='valentin'&&!said(m,'seen').some(s=>s.h===t.h)&&rounds(m,{h:t.h}).length>3).at(-1);return t&&{facts:[t],h:t.h,then:t,only:t.to==='philippa'?[0,2]:[1,2]}
  }},
 // Valentin rides it, and the result is in the list.
 {id:'inthelist',who:'tomek',where:['morning'],often:'season',weight:65,
  find:(m,o)=>{
   const f=theirs(m,'valentin',o.at-3).filter(f=>f.pos>0&&f.pos<11).flatMap(f=>{const t=away(m,o,3,400,t=>t.to==='valentin'&&m.horses[t.h].name===f.horse)[0];return t?[{f,t}]:[]}).at(-1);return f&&{facts:[f.f,f.t],h:f.t.h,then:f.f,num:{pos:f.f.pos}}
  }},
 {id:'inthepost',who:'tomek',where:['letter'],often:'horse',weight:73,
  find:(m,o)=>{const t=away(m,o,5,70,t=>!t.to&&!said(m,'inthepost').some(s=>s.h===t.h)&&rounds(m,{h:t.h}).length>4).at(-1);return t&&{facts:[t],h:t.h,then:t}}},
 // Who gave no date gets no month.
 {id:'sentback',who:'philippa',where:['letter','evening'],often:'once',weight:94,
  find:(m,o)=>{const s=said(m,'note',2)[0];return s&&o.room&&o.at-s.at>29?{facts:[s],then:s,name:{mare:river(o.seed)}}:undefined},
  effects:(m,o,f)=>[[{k:'horse',from:'philippa',name:f.name!.mare,sex:0,age:7+Math.max(1,seasonOf(o.at)-seasonOf(f.then!.at)),ready:120,scope:155},hay],[]]},
 {id:'nodate',who:'philippa',where:['letter','evening'],often:'once',weight:87,
  find:(m,o)=>{
   const v=vows(m,'philippa','dublin')[0],k=v&&settled(m,v),b=v&&all(m,'body').find(b=>b.h===v.h&&b.what==='sound'&&b.at>v.at);if(!v||!o.room||!(k?.k==='kept'&&o.at-k.at>11))return
   return {facts:[v,k,...(b?[b]:[])],then:k,name:{third:river(o.seed,2)}}
  },
  effects:(m,o,f)=>[[{k:'horse',from:'philippa',name:f.name!.third,sex:1,age:5,ready:110,scope:160},hay],[]]}
]
