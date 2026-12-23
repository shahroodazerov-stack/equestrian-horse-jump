// When each scene is true. The words are in en and de. A scene that finds no
// fact returns nothing, and then nobody speaks. `weight` says how much it
// matters: 90 has to be told, 60 is important, below 40 it is only a quiet day.
import {dice} from '../people'
import {calendar,places} from '../season-plan'
import {Ends} from '../ride-events'
import type {Fact,Memory,Rider,Round,Trade} from '../../web/career/facts'
import type {Effect,Found,Moment,Scene} from '../../web/career/story'
import {all,clear,clears,done,earnest,fear,fears,firstClear,firstStart,firstWin,has,horse,meetings,notebook,open,railed,results,resultOf,rounds,said,score,seasonOf,settled,theirs,trades,vows,warmth,weekOf,courseFor} from '../../web/career/memory'
import {inCentimetres,lastNumber,question,suits,toFinish} from './ground'

const stamp=(season:number,week:number)=>season*52+week
const here=(o:Moment,who:Rider)=>!!o.here?.includes(who)
const in_=(o:Moment,h:number)=>o.horses.find(q=>q.h===h)
const yours=(m:Memory,h:number)=>!m.horses[h]?.owner
const build=(m:Memory,h?:number)=>(h===undefined?0:horse(m,h)?.look??0)%3
const ground=(o:Moment)=>o.cls&&o.show?courseFor({at:o.at,place:o.show.place,cls:o.cls.cls,tall:o.cls.tall,stage:o.cls.stage}):undefined
// The round that has just been ridden, and what came of the class.
const todays=(m:Memory,o:Moment)=>rounds(m,{h:o.h,from:o.at,to:o.at}).filter(r=>o.day===undefined||r.day===undefined||r.day===o.day)
const today=(m:Memory,o:Moment)=>todays(m,o).at(-1),opener=(m:Memory,o:Moment)=>todays(m,o).filter(r=>!r.stage).at(-1)
// At the show, on the list or only there to look.
const around=(o:Moment,who:Rider)=>here(o,who)||!!o.free?.includes(who)
const won=(m:Memory,o:Moment)=>{const r=today(m,o);return r&&resultOf(m,r)}
const bad=(r:Round)=>!done(r)||r.faults>=12
const good=(n:number)=>Math.round(n/(n>=2e5?1e4:n>=5e4?5e3:n>=1e4?1e3:500))*(n>=2e5?1e4:n>=5e4?5e3:n>=1e4?1e3:500)
// Nattergal is seventeen when a career begins. After two or three years he stays at home.
const going=(m:Memory,o:Moment)=>{const l=theirs(m,'halvard').filter(f=>f.horse==='Nattergal').at(-1);return l?o.at-l.at<26:seasonOf(o.at)<3}
const other=(m:Memory,o:Moment,h:number)=>o.horses.find(q=>q.h!==h&&m.horses[q.h])?.h
const first=(m:Memory,o:Moment)=>o.h??o.horses[0]?.h
// George Adeyemi named his horses after the rivers of Suffolk.
const rivers=['Waveney','Minsmere','Blythburgh']

export const scenes:Scene[]=[
 // --- Hanneke -------------------------------------------------------------------
 {id:'dream',who:'hanneke',where:['morning'],often:'once',weight:100,
  find:(m,o)=>m.dream||rounds(m).length?undefined:{facts:all(m,'trade').slice(0,1),h:first(m,o)},
  effects:(m,o)=>{const s=seasonOf(o.at),to='hanneke' as const;return [
   [{k:'dream',dream:'aachen'},{k:'vow',to,what:'aachen',until:stamp(s+2,27),place:'aachen'}],
   [{k:'dream',dream:'own'},{k:'vow',to,what:'own',until:stamp(s+5,49)}],
   [{k:'dream',dream:'best'},{k:'vow',to,what:'best',until:stamp(s+2,49)}]]}},
 {id:'water',who:'hanneke',where:['morning','plan'],often:'horse',weight:74,
  find:(m,o)=>{
   for(const q of o.horses){
    const f=fear(m,q.h,'water'),a=f.stops.at(-2),b=f.stops.at(-1)
    if(!a||!b||f.healed||o.at-b.at>3||a.place===b.place&&a.at===b.at)continue
    return {facts:[a,b],h:q.h,times:f.stops.length,then:b,until:o.at+8,places:{first:a.place,second:b.place},only:a.place===b.place?[1]:undefined}
   }},
  effects:(m,o,f)=>[
   [{k:'vow',to:'hanneke',what:'low',until:f.until!,h:f.h,n:120}],
   [{k:'fresh',h:f.h!,n:-8},{k:'cash',n:-150}],
   []]},
 {id:'double',who:'hanneke',where:['morning','plan'],often:'horse',weight:72,
  find:(m,o)=>{
   for(const q of o.horses){
    const f=fear(m,q.h,'combination'),a=f.stops.at(-2),b=f.stops.at(-1)
    if(!a||!b||f.healed||o.at-b.at>3||a.at===b.at)continue
    return {facts:[a,b],h:q.h,times:f.stops.length,then:b,places:{first:a.place,second:b.place},only:a.place===b.place?[0]:undefined}
   }},
  effects:(m,o,f)=>[[{k:'fresh',h:f.h!,n:-8},{k:'cash',n:-200}],[{k:'fresh',h:f.h!,n:-6}],[]]},
 {id:'healed',who:'hanneke',where:['after','evening'],often:'horse',weight:92,
  find:(m,o)=>{
   const list=todays(m,o),f=list.length?(['water','combination'] as const).map(k=>fear(m,list[0].h,k)).find(f=>f.healed&&list.includes(f.healed)):undefined;if(!f)return
   // A clean one a week later is a good day. Nobody calls that over.
   const r=f.healed!;if(o.at-f.stops.at(-1)!.at<3)return
   const last=f.stops.at(-1)!,a=f.stops.at(-2)!
   return {facts:[a,last,r],h:r.h,then:last,times:f.stops.length,places:{first:a.place,second:last.place},only:a.place===last.place?[0]:undefined}
  }},
 {id:'farside',who:'hanneke',where:['walk'],often:'season',weight:58,
  find:(m,o)=>{
   if(o.h===undefined||!o.cls||!o.show)return
   const f=fear(m,o.h,'water'),wet=has({at:o.at,place:o.show.place,cls:o.cls.cls,tall:o.cls.tall,stage:o.cls.stage},'water')[0]
   if(!wet||f.stops.length<2)return
   const a=f.stops.at(-2)!,b=f.stops.at(-1)!;if(b.at===o.at)return
   return {facts:[a,b,...(f.healed?[f.healed]:[])],h:o.h,num:{n:wet.n},times:f.stops.length,places:{first:a.place,second:b.place,...(f.healed?{clean:f.healed.place}:{})},only:f.healed?a.place===b.place?[0]:undefined:a.place===b.place?[2]:[1,2]}
  }},
 {id:'dontask',who:'hanneke',where:['eve'],often:'season',weight:86,
  find:(m,o)=>{
   if(o.h===undefined||!o.cls||!['grandprix','final','championship','nations','derby'].includes(o.cls.cls))return
   const q=in_(o,o.h);if(!q||q.fresh>=66)return
   const list=rounds(m,{h:o.h,from:o.at-5});if(list.length<4)return
   return {facts:list.slice(-6),h:o.h,num:{count:list.length,span:Math.max(2,o.at-list[0].at+1)}}
  },
  effects:(m,o,f)=>[[],[{k:'scratch',h:f.h!}],[]]},
 {id:'polite',who:'hanneke',where:['evening','drive'],often:'season',weight:66,
  find:(m,o)=>{
   const r=rounds(m,{from:o.at,to:o.at,stage:0}).filter(r=>r.fresh<60).at(-1);if(!r)return
   const asked=said(m,'dontask',0).find(s=>s.at===o.at)
   return {facts:[...(asked?[asked]:[]),r],h:r.h,much:asked?14:0,only:asked?[2]:[0,1]}
  }},
 {id:'tureluur',who:'hanneke',where:['morning','winter'],often:'once',weight:84,
  find:(m,o)=>{
   const s=said(m,'dontask').filter(s=>s.answer===0||s.answer===1).at(-1);if(!s||o.at-s.at<12||warmth(m,'hanneke',o.at).n<.5)return
   const r=rounds(m,{h:s.h,from:s.at,to:s.at}).at(-1);if(!r)return
   return {facts:[s,r],h:s.h,then:r,only:[s.answer!]}
  }},
 {id:'finish',who:'hanneke',where:['gate'],often:'season',weight:64,
  find:(m,o)=>{
   if(!o.cls||!['grandprix','jumpoff'].includes(o.cls.cls)||!o.cls.stage)return
   const q=railed(m,{last:true,to:o.at-1}).at(-1),c=ground(o);if(!q||!c||o.at-q.round.at>30||said(m,'finish').some(s=>s.at>=q.round.at))return
   return {facts:[q.round,q.result],h:o.h,then:q.round,num:{metres:toFinish(c)}}
  }},
 {id:'lastfence',who:'hanneke',where:['morning','evening'],often:'season',weight:62,
  find:(m,o)=>{
   const list=rounds(m,{from:o.at-20}).filter(r=>done(r)&&r.rails?.length),all_=list.reduce((n,r)=>n+r.rails!.length,0),at=list.filter(r=>r.rails!.some(s=>s.last));if(at.length<3||at.length/all_<.34||at.at(-1)!.at<o.at-1||all_>19)return
   return {facts:at.slice(-4),h:at.at(-1)!.h,then:at[0],num:{count:at.length,rails:all_},only:o.at-at[0].at<4?[0]:undefined}
  }},
 {id:'handup',who:'hanneke',where:['after'],often:'season',weight:70,
  find:(m,o)=>{const r=today(m,o);return r&&r.end===Ends.Retired&&(r.stops?.length||r.faults>3)?{facts:[r],h:r.h,then:r}:undefined}},
 {id:'onefinger',who:'hanneke',where:['after'],often:'season',weight:62,
  find:(m,o)=>{
   const r=opener(m,o);if(!r||!clear(r)||r.tall<120||rounds(m,{stage:0}).length<4)return
   const step=Math.floor(r.tall/10)*10;return firstClear(m,step)===r?{facts:[r],h:r.h,then:r,tall:r.tall,much:(step-120)/3}:undefined
  }},
 {id:'card',who:'hanneke',where:['morning','evening'],often:'once',weight:70,
  find:(m,o)=>{const d=all(m,'door').find(d=>d.what==='licence');return d&&o.at-d.at<2?{facts:[d],h:first(m,o)}:undefined}},
 // Halvard rides far above a first season. This is how you meet him.
 {id:'film',who:'hanneke',where:['morning'],often:'season',weight:50,
  find:(m,o)=>{
   const f=theirs(m,'halvard',o.at-1).filter(f=>f.pos===1&&f.horse==='Nattergal').at(-1);if(!f||rounds(m).length<3)return
   const quiet=!theirs(m,'halvard',f.at-1).some(q=>q.at===f.at-1)&&!meetings(m,'halvard',f.at-1,f.at-1).length
   return {facts:[f],h:first(m,o),then:f,num:{years:16+seasonOf(f.at)},much:m.dream==='best'?14:0,only:quiet?undefined:[0]}
  }},
 {id:'aachen',who:'hanneke',where:['arrive'],often:'once',weight:94,
  find:(m,o)=>{
   if(o.show?.place!=='aachen'||m.dream!=='aachen'||rounds(m,{place:'aachen'}).some(r=>r.level===o.show!.level))return
   const s=said(m,'dream')[0];if(!s)return
   return {facts:[s],h:first(m,o),then:{at:s.at},only:o.show.level===5?[0,1]:[2,3]}
  }},
 {id:'dreamyear',who:'hanneke',where:['winter'],often:'season',weight:82,
  find:(m,o)=>{
   const s=said(m,'dream')[0],v=vows(m,'hanneke').find(v=>v.what===m.dream),y=seasonOf(o.at),now=stamp(y,1);if(!m.dream||!s||!v||settled(m,v))return
   if(m.dream==='aachen'){const left=seasonOf(v.until)-y;return left<0?undefined:{facts:[s,v],h:first(m,o),only:[left>1?0:left===1?1:2]}}
   if(m.dream==='own'){
    const q=o.horses.map(q=>({h:q.h,ups:all(m,'raised').filter(f=>f.h===q.h)})).filter(q=>q.ups.length>1).sort((a,b)=>b.ups.length-a.ups.length)[0];if(!q)return
    const steps=q.ups.map((f,i)=>f.at-(q.ups[i-1]?.at??firstStart(m,q.h)?.at??f.at)),rest=Math.max(...steps)>9
    return {facts:[s,...q.ups],h:q.h,tall:q.ups.at(-1)!.tall,heights:{from:q.ups[0].tall-5,to:q.ups.at(-1)!.tall},only:rest?[3,4]:[3]}
   }
   const met=earnest(m,now),low=meetings(m,'halvard',now),easy=low.filter(q=>q.ahead>0),his=theirs(m,'halvard',now)
   if(met.length)return {facts:met.slice(-4).map(q=>q.fact),h:first(m,o),num:{met:met.length,ahead:met.filter(q=>q.ahead>0).length},only:[6]}
   // Beaten, but on a young horse at a small show.
   if(low.length)return easy.length?{facts:easy.slice(-4).map(q=>q.fact),h:first(m,o),num:{ahead:easy.length,met:low.length},only:[7]}:undefined
   return his.length?{facts:[s,...his.slice(-2)],h:first(m,o),only:[5]}:undefined
  }},
 // The place remembers. So does she.
 {id:'chairs',who:'hanneke',where:['arrive','walk'],often:'season',weight:66,
  find:(m,o)=>{
   if(!o.show)return
   const r=rounds(m,{place:o.show.place,from:stamp(seasonOf(o.at)-1,1),to:stamp(seasonOf(o.at),1)}).filter(r=>!done(r)&&r.end!==Ends.Retired&&(r.fell||r.stops?.length)).at(-1),s=r&&(r.fell??r.stops!.at(-1)!);return r&&s?{facts:[r],h:first(m,o),then:r,spot:s,num:{n:s.n}}:undefined
  }},
 {id:'anthem',who:'hanneke',where:['after'],often:'season',weight:80,
  find:(m,o)=>{const q=won(m,o);return q&&q.pos===1&&(q.cls==='grandprix'||q.cls==='final')&&!results(m,{to:o.at}).some(f=>f!==q&&f.pos===1&&f.cls===q.cls&&f.level>=q.level)?{facts:[q],h:q.h,then:q}:undefined}},
 {id:'congratulate',who:'hanneke',where:['morning','plan','arrive'],often:'season',weight:76,
  find:(m,o)=>{
   const t=trades(m).filter(f=>f.what==='sold'&&f.price&&o.at-f.at<5&&o.at-f.at>0).at(-1);if(!t)return
   const list=rounds(m,{h:t.h,stage:0});return list.filter(r=>done(r)&&r.faults<=4).length>3?{facts:[t],h:t.h,then:t,num:{rounds:Math.min(99,list.length*2+3)}}:undefined
  }},
 // Eleven Nations Trophies, and one of them she has told nobody about.
 {id:'jacket',who:'hanneke',where:['eve','arrive'],often:'once',weight:93,
  find:(m,o)=>{
   if(o.cls&&o.cls.cls!=='nations'&&o.cls.cls!=='championship'||!o.cls&&!o.called)return
   const r=rounds(m,{h:o.h??first(m,o)}).at(-1);return r&&{facts:[r],h:r.h}
  }},
 {id:'best',who:'hanneke',where:['winter'],often:'season',weight:90,
  find:(m,o)=>{
   const s=seasonOf(o.at),list=rounds(m,{from:stamp(s,1),stage:0});if(list.length<4)return
   const late=(r:Round)=>o.horses.some(q=>q.h===r.h)
   // The best round of her year is not the best result.
   const stopped=list.filter(r=>r.end===Ends.Retired&&late(r)).at(-1),fine=o.horses.flatMap(q=>(['water','combination'] as const).map(k=>fear(m,q.h,k))).filter(f=>f.healed&&f.healed.at>=stamp(s,1)).at(-1),healed=fine?.healed,plain=list.filter(r=>clear(r)&&late(r)&&(resultOf(m,r)?.pos??0)>3).sort((a,b)=>b.tall-a.tall||b.at-a.at)[0]
   const r=healed??stopped??plain;if(!r)return
   const q=resultOf(m,r)
   return {facts:[r,...(q?[q]:[])],h:r.h,then:r,tall:r.tall,num:{starts:list.length,...(q?.pos?{pos:q.pos}:{})},...(fine?{kind:fine.kind}:{}),only:r===stopped?[0]:r===healed?[1]:[2,3]}
  }},
 // --- Tomek ----------------------------------------------------------------------
 {id:'notebook',who:'tomek',where:['evening','morning'],often:'horse',weight:46,
  find:(m,o)=>{
   for(const q of o.horses){
    const r=firstStart(m,q.h),k=horse(m,q.h);if(!r||!k||o.at-r.at>90)continue
    if(said(m,'notebook').some(s=>s.h===q.h))continue
    return {facts:[r],h:q.h,num:{nth:notebook(m,q.h)}}
   }}},
 {id:'puddle',who:'tomek',where:['evening'],often:'horse',weight:60,
  find:(m,o)=>{
   const list=todays(m,o);if(!list.length)return
   const f=fear(m,list[0].h,'water'),r=f.stops.at(-1);if(!r||f.stops.length<2||!list.includes(r))return
   return {facts:f.stops.slice(-2),h:r.h,then:r,times:f.stops.length}
  }},
 {id:'twodoors',who:'tomek',where:['evening'],often:'horse',weight:54,
  find:(m,o)=>{
   const list=todays(m,o);if(!list.length)return
   const f=fear(m,list[0].h,'combination'),r=f.stops.at(-1);if(!r||f.stops.length<2||!list.includes(r))return
   return {facts:f.stops.slice(-2),h:r.h,then:r,times:f.stops.length}
  }},
 {id:'rail',who:'tomek',where:['drive'],often:'season',weight:68,
  find:(m,o)=>{
   const q=railed(m,{from:o.at,to:o.at}).at(-1);if(!q)return
   return {facts:[q.round,q.result],h:q.round.h,then:q.round,spot:q.spot,much:q.spot.last?8:0}
  }},
 {id:'alone',who:'tomek',where:['evening','drive'],often:'season',weight:88,
  find:(m,o)=>{const r=rounds(m,{from:o.at,to:o.at}).filter(r=>r.fell).at(-1);return r&&{facts:[r],h:r.h,then:r,spot:r.fell}}},
 {id:'monday',who:'tomek',where:['morning'],often:'horse',weight:92,
  find:(m,o)=>{
   const t=trades(m).filter(f=>f.what==='sold'&&f.at>=o.at-1).at(-1);if(!t||!rounds(m,{h:t.h}).length)return
   const b=other(m,o,t.h)
   return {facts:[t],h:t.h,...(b!==undefined?{other:b}:{}),then:t,num:{nth:notebook(m,t.h),pages:23+Math.floor(dice(o.seed,'pages',t.h)()*40)},only:b===undefined?[1,2]:undefined}
  }},
 {id:'field',who:'tomek',where:['morning'],often:'season',weight:42,
  find:(m,o)=>{
   const f=all(m,'home').filter(f=>f.at>=o.at-1&&f.rested?.length).at(-1),h=f?.rested?.find(h=>in_(o,h));if(!f||h===undefined)return
   return {facts:[f],h,...(f.open?{place:f.open}:{}),only:f.open?undefined:[1,2]}
  }},
 {id:'week',who:'tomek',where:['morning','plan'],often:'season',weight:62,
  find:(m,o)=>{
   for(const q of o.horses){
    const list=rounds(m,{h:q.h,from:o.at-6,to:o.at-1}),ats=[...new Set(list.map(r=>r.at))],next=o.soon?.[0]
    if(ats.length<4||!next||next.at>o.at+1||q.fresh>84)continue
    const p=ats.slice(-3).map(at=>list.find(r=>r.at===at)!)
    return {facts:p,h:q.h,then:p[0],places:{first:p[0].place,second:p[1].place,third:p[2].place,next:next.place},num:{count:ats.length,span:o.at-ats[0]},until:next.at+1}
   }},
  effects:(m,o,f)=>[[{k:'rest',h:f.h!,until:o.soon![0].at}],[{k:'vow',to:'tomek',what:'week',until:f.until!,h:f.h}]]},
 {id:'rosette',who:'tomek',where:['evening'],often:'horse',weight:62,
  find:(m,o)=>{
   const r=results(m,{from:o.at,to:o.at}).find(f=>f.pos===1&&firstWin(m,f.h)===f);return r&&{facts:[r],h:r.h,then:r}
  }},
 {id:'pad',who:'tomek',where:['evening'],often:'season',weight:54,
  find:(m,o)=>{
   const r=opener(m,o),n=r?clears(m,r.h):0;if(!r||n<3)return
   const list=rounds(m,{h:r.h,stage:0}).slice(-n);if(list[0].at===o.at)return
   return {facts:list.slice(-5),h:r.h,then:list[0],num:{run:n}}
  }},
 {id:'washed',who:'tomek',where:['evening'],often:'season',weight:56,
  find:(m,o)=>{
   const r=opener(m,o),s=said(m,'pad').at(-1);if(!r||clear(r)||!s||s.h!==r.h||o.at-s.at>14||s.at===o.at)return
   return {facts:[s,r],h:r.h,then:s,only:[s.take??0]}
  }},
 {id:'grass',who:'tomek',where:['arrive','evening'],often:'season',weight:50,
  find:(m,o)=>{
   if(!o.show||weekOf(o.at)<9||weekOf(o.at)>30)return
   const s=seasonOf(o.at),green=(p:string)=>{const q=places[p];return !!q&&!q.sand&&!q.indoor},h=o.h??first(m,o),list=rounds(m,{h,to:o.at-1});if(h===undefined||!green(o.show.place)||list.filter(r=>r.at>=stamp(s,1)).length<2||list.some(r=>r.at>o.at-14&&green(r.place)))return
   const last=list.filter(r=>green(r.place)).at(-1);return {facts:[last??list[0],list.at(-1)!],h,then:last??list[0],place:o.show.place,...(last?{since:last.at}:{}),only:last?undefined:[1]}
  }},
 {id:'oldbox',who:'tomek',where:['arrive','evening'],often:'season',weight:56,
  find:(m,o)=>{
   if(!o.show)return
   for(const q of o.horses){const r=rounds(m,{h:q.h,place:o.show.place,from:stamp(seasonOf(o.at)-1,1),to:stamp(seasonOf(o.at),1)}).at(-1);if(r)return {facts:[r],h:q.h,then:r}}
  }},
 {id:'phone',who:'tomek',where:['evening'],often:'season',weight:84,
  find:(m,o)=>{
   const r=rounds(m,{from:o.at,to:o.at}).filter(r=>m.horses[r.h]?.owner==='philippa'&&bad(r)).at(-1);return r&&{facts:[r],h:r.h,then:r,times:r.stops?.length??0,num:{faults:r.faults}}
  },
  effects:(m,o,f)=>[[{k:'rest',h:f.h!,until:o.at+3}],[],[]]},
 // --- Philippa --------------------------------------------------------------------
 {id:'note',who:'philippa',where:['evening','arrive'],often:'once',weight:88,
  find:(m,o)=>{
   const w=weekOf(o.at);if(!o.room||w<6||w>26)return
   const list=rounds(m,{stage:0}),shows=new Set(list.map(r=>r.at));if(shows.size<4)return
   const gave=list.filter(r=>r.end===Ends.Retired&&r.at>=o.at-3).at(-1),clean=list.filter(r=>clear(r)&&r.tall>=120&&r.at>=o.at-3).at(-1),r=gave??clean;if(!r)return
   const name=rivers[Math.floor(dice(o.seed,'george')()*rivers.length)]
   return {facts:[r],h:r.h,then:r,tall:r.tall,name:{mare:name},only:gave?[0]:[1,2]}
  },
  effects:(m,o,f)=>{const s=seasonOf(o.at),mare:Effect={k:'horse',from:'philippa',name:f.name!.mare,sex:0,age:7,ready:120,scope:155},vow=(until:number):Effect=>({k:'vow',to:'philippa',what:'clear',until,place:'dublin'});return [[mare,vow(stamp(s,34))],[mare,vow(stamp(s+1,34)),{k:'cash',n:-2400}],[]]}},
 {id:'heard',who:'philippa',where:['letter','arrive'],often:'season',weight:80,
  find:(m,o)=>{
   const r=rounds(m,{from:o.at-4,to:o.at-1}).filter(r=>m.horses[r.h]?.owner==='philippa'&&bad(r)).at(-1);if(!r)return
   // Only if you had the telephone in front of you and did not ring.
   const told=said(m,'phone').find(s=>s.h===r.h&&s.at===r.at);if(!told||told.answer===0)return
   return {facts:[r,told],h:r.h,then:r,num:{faults:Math.round(r.faults)},name:{letter:r.end===Ends.Retired?'R':'E'},only:done(r)?[2]:[0,1]}
  }},
 {id:'august',who:'philippa',where:['letter','arrive'],often:'season',weight:72,
  find:(m,o)=>{
   const v=open(m,'philippa','clear')[0];if(!v)return
   const left=v.until-o.at;if(left>11||left<3||rounds(m,{h:v.h,from:v.at}).length<2)return
   const s=seasonOf(o.at),n=calendar(s).filter(q=>q.place===v.place&&q.week>=weekOf(o.at)&&stamp(s,q.week)<=v.until).length
   return {facts:[v],h:v.h,then:v,place:v.place,num:{shows:n},only:n?undefined:[1]}
  }},
 {id:'slowly',who:'philippa',where:['after'],often:'once',weight:100,
  find:(m,o)=>{
   const r=opener(m,o);if(!r||r.place!=='dublin'||!clear(r)||m.horses[r.h]?.owner!=='philippa')return
   const v=vows(m,'philippa','clear')[0];if(!v)return
   return {facts:[v,r],h:r.h,then:v,only:o.at-v.at>14?undefined:[1]}
  }},
 {id:'figure',who:'philippa',where:['plan','evening'],often:'season',weight:78,
  find:(m,o)=>{
   const d=all(m,'money').filter(f=>f.what==='owing').at(-1),q=o.horses.find(q=>m.horses[q.h]?.owner==='philippa');if(!d||!q||o.at-d.at>5||(o.cash??0)>-800)return
   return {facts:[d],h:q.h,money:Math.round(-o.cash!/100)*100,until:o.at+14,only:o.where==='plan'?undefined:[0]}
  },
  effects:(m,o,f)=>[[{k:'cash',n:1800},{k:'vow',to:'philippa',what:'even',until:f.until!}],[]]},
 // The horse in the box is worth twenty times what is in the bank.
 {id:'bank',who:'philippa',where:['plan','evening'],often:'season',weight:58,after:'note',
  find:(m,o)=>{
   const q=[...o.horses].filter(q=>q.worth&&yours(m,q.h)).sort((a,b)=>b.worth!-a.worth!)[0],r=q&&results(m,{h:q.h}).at(-1);if(!q||!r||(o.cash??0)<500||q.worth!<30000||q.worth!<o.cash!*12)return
   return {facts:[r],h:q.h,num:{cash:Math.round(o.cash!/100)*100,worth:good(q.worth!)}}
  }},
 {id:'september',who:'philippa',where:['letter','arrive'],often:'season',weight:90,
  find:(m,o)=>{
   const v=vows(m,'philippa','clear').find(v=>v.until<o.at-1&&o.at-v.until<9&&settled(m,v)?.k!=='kept');return v&&{facts:[v],h:v.h,then:v,place:v.place}
  }},
 // --- Halvard ----------------------------------------------------------------------
 {id:'buckets',who:'halvard',where:['arrive','evening'],often:'once',weight:80,
  find:(m,o)=>{
   if(!around(o,'halvard')||meetings(m,'halvard').some(q=>q.fact.at<o.at-20))return
   const list=rounds(m,{to:o.at-1,stage:0}),gave=list.filter(r=>r.end===Ends.Retired&&o.at-r.at<30).at(-1),clean=list.filter(r=>clear(r)&&r.tall>=120&&o.at-r.at<20&&in_(o,r.h)).at(-1),r=gave??clean
   return r&&{facts:[r],h:r.h,then:r,tall:r.tall,only:gave?[0]:[1,2]}
  }},
 {id:'apple',who:'halvard',where:['after','evening'],often:'season',weight:60,
  find:(m,o)=>{
   if(!around(o,'halvard'))return
   const r=todays(m,o).filter(r=>done(r)&&r.saved?.length).at(-1),s=r?.saved!.find(s=>!r.rails?.length||s.kind!=='combination');return r&&s?{facts:[r],h:r.h,then:r,spot:s,only:said(m,'buckets').length||meetings(m,'halvard').length>2?[0,1]:[2]}:undefined
  }},
 // He has fallen off more often than anybody here, and he counts it without shame.
 {id:'clapped',who:'halvard',where:['gate'],often:'season',weight:61,after:'buckets apple',
  find:(m,o)=>{
   if(!o.free?.includes('halvard'))return
   const off=rounds(m,{to:o.at-1}).filter(r=>r.fell),r=off.at(-1);if(!r||o.at-r.at>9)return
   // His mother clapped once, in one place.
   const again=said(m,'clapped').length>0;if(again&&(off.length<2||off.length>9))return
   return {facts:off.slice(-4),h:r.h,then:r,num:{count:off.length},only:[again?1:0]}
  }},
 // He reads the small shows first, and asks about them.
 {id:'quiet',who:'halvard',where:['letter'],often:'season',weight:58,
  find:(m,o)=>{
   if(!said(m,'buckets').length&&!said(m,'apple').length)return
   const r=rounds(m,{from:o.at-2,to:o.at-1,stage:0}).filter(r=>clear(r)&&r.tall>=120&&!r.saved?.length&&!r.fright?.length).at(-1),q=r&&resultOf(m,r);if(!r||!q||q.cast?.some(c=>c.who==='halvard'))return
   const c=courseFor(r);return {facts:[r,q],h:r.h,then:r,tall:r.tall,only:c&&lastNumber(c)>9?undefined:[0]}
  }},
 {id:'line',who:'halvard',where:['walk'],often:'season',weight:52,after:'buckets apple',
  find:(m,o)=>{
   if(!here(o,'halvard')||o.h===undefined||!o.show)return
   const c=ground(o),q=c&&question(c),list=meetings(m,'halvard');if(!q||!list.length)return
   const mine=suits(q,build(m,o.h)),near=list.some(p=>p.ahead>0||p.s!==undefined&&Math.abs(p.s)<1.5)
   return {facts:[list.at(-1)!.fact],h:o.h,much:near?12:0,num:{a:q.a,b:q.b,metres:q.metres,less:q.less,yours:mine},only:mine===q.less?[2,3]:[0,1,4,5]}
  }},
 {id:'lookedup',who:'halvard',where:['after'],often:'season',weight:52,after:'buckets apple',
  find:(m,o)=>{
   const r=today(m,o),q=won(m,o),c=q?.cast?.find(c=>c.who==='halvard');if(!r||!q||!c||!c.pos||!q.pos||q.pos<=c.pos)return
   const course=courseFor(r),n=course?.g.filter(g=>g.k&&!g.alt).length??0
   if(r.rails?.length===1&&c.f===-4)return {facts:[r,q],h:r.h,spot:r.rails[0],num:{others:n-1},much:6,only:[2,3]}
   if(r.best)return {facts:[r,q],h:r.h,spot:r.best,only:going(m,o)?[0,1]:[1]}
  }},
 {id:'askme',who:'halvard',where:['evening'],often:'once',weight:76,after:'buckets apple',
  find:(m,o)=>{
   if(!going(m,o))return
   // He only asks somebody he has talked to more than once.
   if(said(m).filter(s=>s.who==='halvard'&&s.at<o.at-3).length<2)return
   const list=results(m,{from:o.at,to:o.at}).filter(f=>f.cast?.some(c=>c.who==='halvard')),f=list.filter(f=>{const c=f.cast!.find(c=>c.who==='halvard')!;return !c.pos||c.pos>f.of*.3}).at(-1);if(!f)return
   const pos=f.cast!.find(c=>c.who==='halvard')!.pos,was=theirs(m,'halvard').filter(t=>t.pos===1&&t.horse==='Nattergal'&&t.at<o.at).at(-1)
   // At small shows he rides a young one, and Nattergal only comes along.
   const small=f.level<2||!['grandprix','nations','final','championship'].includes(f.cls);return {facts:[f,...(was&&!small?[was]:[])],h:f.h,then:was&&!small?was:f,num:{years:16+seasonOf(o.at),...(pos?{pos}:{})},places:was?{was:was.place}:undefined,only:small?[2]:was&&pos?[0,1]:[0]}
  },
  effects:(m,o)=>[[{k:'vow',to:'halvard',what:'listen',until:o.at+52}],[]]},
 {id:'told',who:'halvard',where:['arrive','winter'],often:'once',weight:68,
  find:(m,o)=>{
   const s=said(m,'askme').find(s=>s.answer!==undefined&&o.at-s.at>7);if(!s||o.where==='arrive'&&!here(o,'halvard'))return
   const f=results(m,{from:s.at,to:s.at})[0];return f&&{facts:[s,f],then:f,h:s.h,only:s.answer===0?[0,1]:s.take===2?[3]:[2,3]}
  }},
 // --- Luana -------------------------------------------------------------------------
 {id:'onenil',who:'luana',where:['after','evening'],often:'once',weight:80,
  find:(m,o)=>{
   const list=meetings(m,'luana'),q=list[0];if(!q||list.at(-1)!.fact.at!==o.at)return
   const l=list.at(-1)!;if(!l.ahead)return
   const s=score(list);return {facts:[l.fact],h:l.fact.h,score:[s.you,s.they],only:list.length>1?s.you===s.they?[4]:s.you>s.they?[1]:[3]:l.ahead>0?[0,1]:[2,3]}
  }},
 {id:'score',who:'luana',where:['arrive','gate'],often:'season',weight:60,after:'onenil',
  find:(m,o)=>{
   if(!here(o,'luana'))return
   const list=meetings(m,'luana',stamp(seasonOf(o.at),1),o.at).filter(q=>q.ahead),s=score(list);if(list.length<4||s.you===s.they||Math.max(s.you,s.they)>19)return
   const lost=list.filter(q=>q.ahead>0&&q.fact.at<o.at).at(-1)
   // When she is behind, she leaves out as many as it takes.
   if(s.you>s.they)return s.they&&lost?{facts:list.slice(-3).map(q=>q.fact),h:first(m,o),score:[s.they,s.they],place:lost.fact.place,only:s.you-s.they===1?[0,1]:[1,2]}:undefined
   return {facts:list.slice(-3).map(q=>q.fact),h:first(m,o),score:[s.you,s.they],num:{more:s.they+2},only:[3,4]}
  }},
 {id:'hundredths',who:'luana',where:['after','evening'],often:'season',weight:64,after:'onenil',
  find:(m,o)=>{
   const r=today(m,o),q=meetings(m,'luana',o.at,o.at).filter(q=>q.s!==undefined&&!q.f&&Math.abs(q.s)<.6&&q.you&&q.they&&q.fact.h===r?.h).at(-1);if(!q||!q.ahead||!q.s)return
   return {facts:[q.fact],h:q.fact.h,gap:{s:q.s},much:Math.abs(q.s)<.2?10:0,only:q.ahead>0?[0,1]:[2,3]}
  }},
 {id:'suitcase',who:'luana',where:['after'],often:'season',weight:64,after:'onenil',
  find:(m,o)=>{
   const r=today(m,o);if(!r||done(r)||r.end===Ends.Retired||!here(o,'luana'))return
   const hers=meetings(m,'luana',o.at-40,o.at-1).filter(q=>!q.they).at(-1);return {facts:[r,...(hers?[hers.fact]:[])],h:r.h,then:hers?.fact??r,only:hers?undefined:[1]}
  }},
 {id:'postcard',who:'luana',where:['letter'],often:'season',weight:58,after:'onenil',
  find:(m,o)=>{
   const f=theirs(m,'luana',o.at-1).filter(f=>f.pos===1).at(-1);return f&&meetings(m,'luana').length&&!rounds(m,{from:f.at,to:f.at,place:f.place}).length?{facts:[f],h:first(m,o),then:f,name:{ride:f.horse}}:undefined
  }},
 {id:'timers',who:'luana',where:['arrive','gate'],often:'season',weight:70,after:'onenil',
  find:(m,o)=>{
   if(!here(o,'luana')||!o.show)return
   const q=meetings(m,'luana',stamp(seasonOf(o.at)-1,1),stamp(seasonOf(o.at),1)).filter(q=>q.fact.place===o.show!.place&&q.ahead>0&&q.s!==undefined&&q.s>0&&q.s<1.5&&!q.f).sort((a,b)=>a.s!-b.s!)[0];return q&&{facts:[q.fact],h:first(m,o),then:q.fact,gap:{s:q.s}}
  }},
 {id:'favour',who:'luana',where:['gate'],often:'season',weight:58,after:'onenil',
  find:(m,o)=>{
   if(!here(o,'luana')||o.cls?.stage||o.h===undefined||said(m,'rein').some(s=>o.at-s.at<20))return
   const list=meetings(m,'luana');return list.length>1?{facts:list.slice(-2).map(q=>q.fact),h:o.h}:undefined
  },effects:(m,o,f)=>[[{k:'fresh',h:f.h!,n:-4}],[]]},
 {id:'rein',who:'luana',where:['arrive','gate'],often:'once',weight:57,after:'onenil',
  find:(m,o)=>{
   if(!here(o,'luana')||said(m,'favour').some(s=>o.at-s.at<20))return
   const list=meetings(m,'luana');return list.length>2?{facts:list.slice(-2).map(q=>q.fact),h:first(m,o)}:undefined
  },effects:()=>[[{k:'cash',n:-140}],[]]},
 {id:'quits',who:'luana',where:['walk'],often:'season',weight:70,
  find:(m,o)=>{
   const s=[...said(m,'favour',0),...said(m,'rein',0)].filter(s=>o.at-s.at>2&&o.at-s.at<40&&(s.scene==='rein'||!said(m,'quits').some(q=>q.at>s.at))).sort((a,b)=>a.at-b.at).at(-1);if(!s||!here(o,'luana')||o.h===undefined)return
   const c=ground(o),q=c&&question(c),then=results(m,{from:s.at,to:s.at})[0]??rounds(m,{from:s.at,to:s.at})[0];if(!q||!then)return
   const mine=suits(q,build(m,o.h));return {facts:[s,then],h:o.h,then,num:{a:q.a,b:q.b,yours:mine,theirs:mine===q.less?q.more:q.less},only:s.scene==='rein'?[2,3]:[0,1]}
  }},
 // --- Valentin ------------------------------------------------------------------------
 {id:'price',who:'valentin',where:['evening','market'],often:'season',weight:82,
  find:(m,o)=>offer(m,o,false),
  effects:(m,o,f)=>[[{k:'sell',h:f.h!,to:'valentin',price:f.money!}],[{k:'refuse',h:f.h!,to:'valentin',price:f.money!}],[{k:'refuse',h:f.h!,to:'valentin',price:f.money!}]]},
 {id:'question',who:'valentin',where:['evening','market'],often:'season',weight:83,
  find:(m,o)=>offer(m,o,true),
  effects:(m,o,f)=>[[{k:'sell',h:f.h!,to:'valentin',price:f.less!}],[{k:'sell',h:f.h!,to:'valentin',price:f.money!}],[{k:'refuse',h:f.h!,to:'valentin',price:f.money!}]]},
 {id:'corrected',who:'valentin',where:['arrive','market','evening'],often:'horse',weight:74,
  find:(m,o)=>{
   const t=trades(m).filter((f,_,list)=>f.what==='refused'&&f.to==='valentin'&&!list.some(g=>g.what==='refused'&&g.h===f.h&&g.at>f.at)).find(f=>f.price&&o.at-f.at>=36&&o.horses.some(q=>q.h===f.h&&q.worth));if(!t)return
   const now=good(in_(o,t.h)!.worth!*1.25),since=results(m,{h:t.h,from:t.at+1}),wins=since.filter(f=>f.pos===1).length,up=now>t.price!*1.12;if(!up&&now>t.price!*.92||!since.length)return
   return {facts:[t,...since.filter(f=>f.pos===1).slice(-2)],h:t.h,then:t,money:t.price,less:now,num:{wins},only:up?wins?[0,1]:[1]:[2,3]}
  }},
 {id:'ditch',who:'valentin',where:['letter'],often:'horse',weight:78,
  find:(m,o)=>{
   const t=trades(m).filter(f=>f.what==='sold'&&f.to==='valentin'&&o.at-f.at>5&&o.at-f.at<60).at(-1);if(!t||fear(m,t.h,'water').stops.length<2||fear(m,t.h,'water').healed)return
   const s=said(m,'question').find(s=>s.h===t.h);if(!s||s.answer===undefined)return
   return {facts:[s,t],h:t.h,then:t,only:s.answer===0?[2,3]:[0,1]}
  }},
 {id:'sixoclock',who:'valentin',where:['arrive','evening','letter'],often:'horse',weight:80,
  find:(m,o)=>{
   const t=trades(m).filter(f=>f.what==='sold'&&f.to==='valentin'&&o.at-f.at>2&&o.at-f.at<40).at(-1);if(!t||said(m,'question').some(s=>s.h===t.h)||rounds(m,{h:t.h}).length<6||o.where!=='letter'&&!here(o,'valentin'))return
   return {facts:[rounds(m,{h:t.h})[0],t],h:t.h,then:t}
  }},
 {id:'list',who:'valentin',where:['arrive','evening','letter'],often:'season',weight:60,
  find:(m,o)=>{
   const d=all(m,'door').filter(d=>d.what==='rank'&&o.at-d.at<6&&d.n>9).at(-1);return d&&(o.where==='letter'||here(o,'valentin'))?{facts:[d],h:first(m,o),num:{rank:d.n}}:undefined
  }},
 {id:'looked',who:'valentin',where:['arrive','evening','letter'],often:'season',weight:58,
  find:(m,o)=>{
   const t=trades(m).filter(f=>f.what==='gone'&&f.to==='valentin'&&o.at-f.at<12).at(-1);return t&&(o.where==='letter'||here(o,'valentin'))?{facts:[t],h:t.h,then:t}:undefined
  }},
 {id:'centimetres',who:'valentin',where:['after','evening'],often:'season',weight:66,
  find:(m,o)=>{
   const r=today(m,o),q=meetings(m,'valentin',o.at,o.at).filter(q=>q.ahead>0&&q.s!==undefined&&!q.f&&q.s>0&&q.s<.8&&q.fact.h===r?.h).at(-1);if(!q||!r||!done(r))return
   const c=courseFor(r);if(!c||!r.time)return
   return {facts:[q.fact,r],h:r.h,gap:{s:q.s},num:{cm:inCentimetres(c,r.time,q.s!)},much:q.s!<.2?8:0}
  }},
 // --- After some years ---------------------------------------------------------
 // These need a career that is old enough to have something to look back on.
 {id:'screws',who:'halvard',where:['arrive','evening'],often:'once',weight:82,after:'buckets apple',
  find:(m,o)=>{
   const l=theirs(m,'halvard').filter(f=>f.horse==='Nattergal').at(-1);if(!l||o.at-l.at<40||!around(o,'halvard'))return
   const s=said(m,'askme').at(-1);return {facts:[l,...(s?[s]:[])],h:first(m,o),then:l,only:s?.answer===0?undefined:[0]}
  }},
 {id:'rattle',who:'hanneke',where:['morning','plan'],often:'season',weight:58,
  find:(m,o)=>{
   const r=firstStart(m),years=r?seasonOf(o.at)-seasonOf(r.at):0;if(!r||years<3)return
   return {facts:[r],h:r.h,then:r,tall:r.tall,num:{years,faults:r.faults},only:done(r)&&r.faults>3&&Number.isInteger(r.faults)?undefined:[0]}
  }},
 {id:'oldhorse',who:'tomek',where:['morning','evening'],often:'horse',weight:64,
  find:(m,o)=>{
   for(const q of o.horses){
    const k=horse(m,q.h),a=firstStart(m,q.h),age=k?seasonOf(o.at)-k.born:0;if(!k||!a||age<15||seasonOf(o.at)-seasonOf(a.at)<3||!yours(m,q.h))continue
    const r=rounds(m,{h:q.h,from:o.at-2}).filter(clear).at(-1);return {facts:[a,...(r?[r]:[])],h:q.h,then:r??a,num:{age},only:r?undefined:[0]}
   }}},
 {id:'shelf',who:'tomek',where:['winter'],often:'season',weight:77,
  find:(m,o)=>{const t=trades(m).filter(f=>(f.what==='sold'||f.what==='retired')&&o.at-f.at>60&&m.horses[f.h]).at(-1);return t&&{facts:[t],h:first(m,o),other:t.h}}},
 {id:'gloves',who:'luana',where:['arrive','gate'],often:'season',weight:59,after:'onenil',
  find:(m,o)=>{
   const s=said(m,'onenil')[0],q=meetings(m,'luana').at(-1),years=s?seasonOf(o.at)-seasonOf(s.at):0;if(!s||!q||years<3||!here(o,'luana'))return
   return {facts:[s,q.fact],h:first(m,o),num:{nth:years+1}}
  }},
 {id:'habit',who:'philippa',where:['letter'],often:'season',weight:66,
  find:(m,o)=>{
   const v=vows(m,'philippa','clear').find(v=>settled(m,v)?.k==='kept'),k=v&&settled(m,v),w=weekOf(o.at),y=seasonOf(o.at);if(!v||!k||seasonOf(k.at)>=y||w<36||w>41)return
   if(rounds(m,{place:'dublin',from:stamp(y,1)}).length||!calendar(y).some(s=>s.place==='dublin'&&s.week>31&&s.week<35))return
   return {facts:[v,k],h:first(m,o)}
  }},
 {id:'notforsale',who:'valentin',where:['arrive','letter'],often:'horse',weight:71,
  find:(m,o)=>{
   if(o.where!=='letter'&&!here(o,'valentin'))return
   const t=trades(m).filter(f=>f.what==='sold'&&f.to==='valentin'&&o.at-f.at>90&&o.at-f.at<330&&m.horses[f.h]).at(-1);if(!t)return
   const s=said(m,'sixoclock').find(s=>s.h===t.h&&s.take===0);return {facts:[t,...(s?[s]:[])],h:t.h,then:t,num:{age:seasonOf(o.at)-m.horses[t.h].born},only:s?undefined:[0]}
  }}
]
// He asks for a horse that has done well lately, and only for one of yours.
function offer(m:Memory,o:Moment,stops:boolean):Found|undefined{
 if(o.horses.filter(q=>m.horses[q.h]).length<2)return
 for(const q of [...o.horses].sort((a,b)=>(b.worth??0)-(a.worth??0))){
  if(!q.worth||q.worth<14000||!yours(m,q.h)||trades(m,q.h).some(f=>f.what==='refused'&&o.at-f.at<30)||said(m,'corrected').some(s=>s.h===q.h&&o.at-s.at<30))continue
  const list=results(m,{h:q.h,from:o.at-12}).filter(f=>f.pos&&f.pos<=3),f=fear(m,q.h,'water'),minds=f.stops.length>1&&!f.healed
  // Two good days are luck. A win, or three of them, and at a height that asks something.
  if(minds!==stops||rounds(m,{h:q.h}).length<8||list.filter(f=>f.tall>=120).length<(list.some(f=>f.pos===1&&f.tall>=120)?1:3))continue
  const money=good(q.worth*1.25),all_=results(m,{h:q.h,from:stamp(seasonOf(o.at),1)})
  return {facts:[...list.slice(-3),...(minds?f.stops.slice(-2):[])],h:q.h,then:list.at(-1),money,less:good(money*.75),times:f.stops.length,num:{count:all_.length,top:list.length},only:stops||all_.length>5?undefined:[1]}
 }
}
export type {Trade,Fact}
