// When each scene is true. The words are in en. A scene that finds no
// fact returns nothing, and then nobody speaks. `weight` says how much it
// matters: 90 has to be told, 60 is important, below 40 it is only a quiet day.
import {dice} from '../people'
import {calendar,places} from '../season-plan'
import {Ends} from '../ride-events'
import type {Dream,Fact,Memory,Round,Trade} from '../../web/career/facts'
import type {Effect,Found,Moment,Scene} from '../../web/career/story'
import {all,clear,done,earnest,fear,firstStart,has,horse,meetings,notebook,open,railed,results,rounds,said,score,seasonOf,settled,theirs,trades,vows,weekOf} from '../../web/career/memory'
import {around,bad,build,first,going,good,ground,here,in_,opener,other,rivers,stamp,todays,yours} from './found'
import {bigday} from './bigday'
import {rivals} from './rivals'
import {owner} from './owner'
import {threads} from './threads'
import {question,suits,toFinish} from './ground'

export const scenes:Scene[]=[
 // --- Hanneke -------------------------------------------------------------------
 {id:'dream',who:'hanneke',where:['morning','arrive'],often:'once',weight:100,
  // After the first rounds and not before them: first you ride, then somebody asks
  // what for. Whoever has ridden for weeks without an answer isn't asked any more.
  // After the second show: by then one has seen the others ride and knows who Halvard is.
  find:(m,o)=>{const shows=new Set(rounds(m).map(r=>r.at)).size;return m.dream||shows<2||shows>6?undefined:{facts:all(m,'trade').slice(0,1),h:first(m,o)}},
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
 // What she sees in the way you ride, once the horse has it from you. Never what the horse does.
 {id:'hand',who:'hanneke',where:['morning','plan'],often:'season',weight:73,
  find:(m,o)=>{
   for(const q of o.horses){
    const f=all(m,'habit').filter(f=>f.h===q.h).at(-1);if(!f||o.at-f.at>3||said(m,'hand').some(s=>s.h===q.h&&s.at>=f.at))continue
    const i=f.did==='went'?5:f.what==='pace'?f.end:f.end?f.what==='hand'?6:-1:['leg','hand','turn'].indexOf(f.what)+2;if(i<0)continue
    return {facts:[f],h:q.h,only:[i]}
   }}},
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
 {id:'card',who:'hanneke',where:['morning','evening'],often:'once',weight:70,
  find:(m,o)=>{const d=all(m,'door').find(d=>d.what==='licence');return d&&o.at-d.at<2?{facts:[d],h:first(m,o)}:undefined}},
 {id:'dreamyear',who:'hanneke',where:['winter'],often:'season',weight:82,
  find:(m,o)=>{
   const s=said(m,'dream')[0],v=vows(m,'hanneke',m.dream).at(-1),y=seasonOf(o.at),now=stamp(y,1);if(!m.dream||!s||!v||settled(m,v)||!['aachen','own','best'].includes(m.dream))return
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
 // The class that can make it true. She has not forgotten what you said, and says it once.
 {id:'theday',who:'hanneke',where:['walk','gate'],often:'season',weight:97,
  find:(m,o)=>{
   const v=m.dream&&vows(m,'hanneke',m.dream).at(-1),s=[...said(m,'dream'),...said(m,'dreamnext')].filter(q=>q.at===v?.at)[0],h=o.h??first(m,o),c=o.cls;if(!v||!s||settled(m,v)||!o.show||!c||c.stage||h===undefined)return
   if(v.what==='aachen')return o.show.place==='aachen'&&o.show.level===5?{facts:[s,v],h,only:[0]}:undefined
   if(v.what==='own'){const r=rounds(m,{h})[0];return r&&r.tall<=130&&c.tall>=150&&!['ride','combined'].includes(c.cls)?{facts:[s,v,r],h,tall:r.tall,only:[1]}:undefined}
   if(v.what==='best'){const n=score(earnest(m,Math.max(v.at,seasonOf(o.at)*52)));return n.you===2&&n.they<3&&o.show.level>1&&(o.with??o.here)?.includes('halvard')?{facts:earnest(m).slice(-2).map(q=>q.fact),h,only:[2]}:undefined}
   if(v.what==='win')return o.show.place==='aachen'&&o.show.level===5&&c.cls==='grandprix'?{facts:[s,v],h,only:[3]}:undefined
   return v.what==='medal'&&c.cls==='championship'?{facts:[s,v],h,only:[4]}:undefined
  }},
 // And after it. The film of the way there comes on the evening, see web/career/way.
 {id:'cametrue',who:'hanneke',where:['after','evening'],often:'season',weight:99,
  find:(m,o)=>{
   const v=vows(m,'hanneke').filter(v=>{const e=settled(m,v);return e?.k==='kept'&&e.at===o.at&&['aachen','own','best','win','medal'].includes(v.what)}).at(-1);if(!v)return
   const e=settled(m,v)!;return {facts:[v,e],h:o.h??first(m,o),only:[['aachen','own','best','win','medal'].indexOf(v.what)]}
  }},
 // What you rode for is done, or its time is over. Then there is something bigger to want,
 // and she asks for it at home, where an answer can be given.
 {id:'dreamnext',who:'hanneke',where:['morning','plan'],often:'season',weight:96,
  find:(m,o)=>{
   const v=m.dream&&vows(m,'hanneke',m.dream).at(-1),end=v?settled(m,v):undefined,start=firstStart(m);if(!start||seasonOf(o.at)<2)return
   if(v&&(end?o.at-end.at<3:seasonOf(v.until)>=seasonOf(o.at)))return
   const top=!!o.rank&&o.rank<=10||all(m,'door').some(d=>d.what==='rank'&&d.n<=10)
   // Whoever never said what it is for can be asked in a quiet week.
   return {facts:[end??v??start],...(v?{}:{much:-36}),h:first(m,o),num:{top:top?1:0},only:top?[2]:[0,1]}
  },
  effects:(m,o,f)=>{const to='hanneke' as const,until=stamp(seasonOf(o.at)+2,49),want=(dream:Dream):Effect[]=>[{k:'dream',dream},{k:'vow',to,what:dream,until,...(dream==='win'?{place:'aachen'}:{})}];return [want('win'),want('medal'),want(f.num?.top?'first':'ten')]}},
 // The place remembers. So does she.
 {id:'chairs',who:'hanneke',where:['arrive','walk'],often:'season',weight:66,
  find:(m,o)=>{
   if(!o.show)return
   const r=rounds(m,{place:o.show.place,from:stamp(seasonOf(o.at)-1,1),to:stamp(seasonOf(o.at),1)}).filter(r=>!done(r)&&r.end!==Ends.Retired&&(r.fell||r.stops?.length)).at(-1),s=r&&(r.fell??r.stops!.at(-1)!);return r&&s?{facts:[r],h:first(m,o),then:r,spot:s,num:{n:s.n}}:undefined
  }},
 {id:'congratulate',who:'hanneke',where:['morning','plan','arrive'],often:'season',weight:76,
  find:(m,o)=>{
   const t=trades(m).filter(f=>f.what==='sold'&&f.price&&o.at-f.at<5&&o.at-f.at>0).at(-1);if(!t)return
   const list=rounds(m,{h:t.h,stage:0});return list.filter(r=>done(r)&&r.faults<=4).length>3?{facts:[t],h:t.h,then:t,num:{rounds:Math.min(99,list.length*2+3)}}:undefined
  }},
 // Rails for each round, this year and last. A few more or less are the same.
 {id:'poles',who:'hanneke',where:['winter'],often:'season',weight:78,
  find:(m,o)=>{
   const s=seasonOf(o.at),of=(s:number)=>rounds(m,{from:stamp(s,0),to:stamp(s,51)}).filter(r=>r.cls!=='ride'&&r.cls!=='combined'),a=of(s-1),b=of(s),down=(l:Round[])=>l.reduce((n,r)=>n+(r.rails?.length??0),0),x=down(a),y=down(b);if(a.length<8||b.length<8||x<2||y<2)return
   const d=y/b.length-x/a.length;return {facts:[a.at(-1)!,b.at(-1)!],h:first(m,o),num:{starts:b.length,down:y,starts0:a.length,down0:x},only:[d<-.12?0:d>.12?1:2]}
  }},
 // --- Tomek ----------------------------------------------------------------------
 {id:'notebook',who:'tomek',where:['evening','morning'],often:'horse',weight:46,
  find:(m,o)=>{
   for(const q of o.horses){
    const r=firstStart(m,q.h),k=horse(m,q.h);if(!r||!k||o.at-r.at>90)continue
    if(said(m,'notebook').some(s=>s.h===q.h))continue
    return {facts:[r],h:q.h,num:{nth:notebook(m,q.h)}}
   }}},
 {id:'monday',who:'tomek',where:['morning'],often:'horse',weight:92,
  find:(m,o)=>{
   const t=trades(m).filter(f=>f.what==='sold'&&f.at>=o.at-1).at(-1);if(!t||!rounds(m,{h:t.h}).length)return
   const b=other(m,o,t.h)
   return {facts:[t],h:t.h,...(b!==undefined?{other:b}:{}),then:t,num:{nth:notebook(m,t.h),pages:23+Math.floor(dice(o.seed,'pages',t.h)()*40)},only:b===undefined?[1]:undefined}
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
 {id:'phone',who:'tomek',where:['evening'],often:'season',weight:84,
  find:(m,o)=>{
   const r=rounds(m,{from:o.at,to:o.at}).filter(r=>m.horses[r.h]?.owner==='philippa'&&bad(r)).at(-1);return r&&{facts:[r],h:r.h,then:r,times:r.stops?.length??0,num:{faults:r.faults}}
  },
  effects:(m,o,f)=>[[{k:'rest',h:f.h!,until:o.at+3}],[],[]]},
 // The account is in the red, and he would like to know when he is paid.
 {id:'wages',who:'tomek',where:['morning','plan'],often:'season',weight:64,
  find:(m,o)=>{const d=all(m,'money').filter(f=>f.what==='owing').at(-1);return d&&o.at-d.at<4&&(o.cash??0)<0?{facts:[d],h:first(m,o)}:undefined}},
 // --- Philippa --------------------------------------------------------------------
 {id:'note',who:'philippa',where:['evening','arrive'],often:'once',weight:88,
  find:(m,o)=>{
   const w=weekOf(o.at);if(!o.room||w<6||w>26)return
   const list=rounds(m,{stage:0}),shows=new Set(list.map(r=>r.at));if(shows.size<4)return
   const gave=list.filter(r=>r.end===Ends.Retired&&r.at>=o.at-3).at(-1),clean=list.filter(r=>clear(r)&&r.tall>=120&&r.at>=o.at-3).at(-1),r=gave??clean;if(!r)return
   const name=rivers[Math.floor(dice(o.seed,'george')()*rivers.length)]
   return {facts:[r],h:r.h,then:r,tall:r.tall,name:{mare:name},only:gave?[0]:[1]}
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
 {id:'line',who:'halvard',where:['walk'],often:'season',weight:52,after:'buckets apple',
  find:(m,o)=>{
   if(!here(o,'halvard')||o.h===undefined||!o.show)return
   const c=ground(o),q=c&&question(c),list=meetings(m,'halvard');if(!q||!list.length)return
   const mine=suits(q,build(m,o.h)),near=list.some(p=>p.ahead>0||p.s!==undefined&&Math.abs(p.s)<1.5)
   return {facts:[list.at(-1)!.fact],h:o.h,much:near?12:0,num:{a:q.a,b:q.b,metres:q.metres,less:q.less,yours:mine},only:mine===q.less?[2,3]:[0,1]}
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
 {id:'postcard',who:'luana',where:['letter'],often:'season',weight:58,after:'onenil',
  find:(m,o)=>{
   const f=theirs(m,'luana',o.at-1).filter(f=>f.pos===1).at(-1);return f&&meetings(m,'luana').length&&!rounds(m,{from:f.at,to:f.at,place:f.place}).length?{facts:[f],h:first(m,o),then:f,name:{ride:f.horse}}:undefined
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
 {id:'ridden',who:'valentin',where:['letter'],often:'horse',weight:66,
  find:(m,o)=>{
   const t=trades(m).filter(f=>f.what==='sold'&&f.to==='valentin'&&f.hand&&o.at-f.at>2&&o.at-f.at<30).at(-1);return t&&{facts:[t],h:t.h,then:t,only:[t.hand!>0?0:1]}
  }},
 {id:'looked',who:'valentin',where:['arrive','evening','letter'],often:'season',weight:58,
  find:(m,o)=>{
   const t=trades(m).filter(f=>f.what==='gone'&&f.to==='valentin'&&o.at-f.at<12).at(-1);return t&&(o.where==='letter'||here(o,'valentin'))?{facts:[t],h:t.h,then:t}:undefined
  }},
 // He also wants the groom. What it costs to keep him is paid at once.
 {id:'poach',who:'valentin',where:['arrive','evening'],often:'season',weight:62,
  find:(m,o)=>{const q=meetings(m,'valentin').filter(q=>q.fact.at<=o.at).at(-1);return q&&here(o,'valentin')&&rounds(m,{stage:0}).length>12&&(o.cash??0)>600?{facts:[q.fact],h:first(m,o)}:undefined},
  effects:()=>[[{k:'cash',n:-600}],[]]},
 {id:'screws',who:'halvard',where:['arrive','evening'],often:'once',weight:82,after:'buckets apple',
  find:(m,o)=>{
   const l=theirs(m,'halvard').filter(f=>f.horse==='Nattergal').at(-1);if(!l||o.at-l.at<40||!around(o,'halvard'))return
   const s=said(m,'askme').at(-1);return {facts:[l,...(s?[s]:[])],h:first(m,o),then:l,only:s?.answer===0?undefined:[0]}
  }},
 ...bigday,...rivals,...owner,...threads
]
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
