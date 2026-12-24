// Years four to ten. What can only be said to somebody with a past: each of
// these leans on something that is three years old or more, or on a person who
// has grown older beside you. Ida, who comes on a bicycle, is heard through Tomek.
import type {Memory,Result,Round} from '../../web/career/facts'
import type {Moment,Scene} from '../../web/career/story'
import {all,clear,earnest,fears,firstClear,firstStart,firstWin,horse,left,meetings,passage,results,rounds,said,score,seasonOf,theirs,trades,weekOf} from '../../web/career/memory'
import {hard} from './bigday'
import {first,good,here,in_,other,stamp,today,yours} from './found'

const years=(o:Moment,f:{at:number})=>seasonOf(o.at)-seasonOf(f.at),season=(o:Moment)=>seasonOf(o.at)
// Rounds at this place that are at least three years old.
const then=(m:Memory,o:Moment)=>o.show?rounds(m,{place:o.show.place,to:stamp(season(o)-2,0)-1}):[]
const age=(m:Memory,o:Moment,h:number)=>season(o)-m.horses[h].born
// The oldest of your own horses that has been with you for three years.
const old=(m:Memory,o:Moment,from:number)=>o.horses.filter(q=>horse(m,q.h)&&yours(m,q.h)&&age(m,o,q.h)>=from&&firstStart(m,q.h)&&years(o,firstStart(m,q.h)!)>2).sort((a,b)=>age(m,o,b.h)-age(m,o,a.h))[0]?.h
const gone=(m:Memory,o:Moment,h:number)=>{const t=left(m,h);return t&&t.at<o.at&&!in_(o,h)?t:undefined}
const met=(m:Memory,who:'luana'|'halvard'|'valentin')=>meetings(m,who)[0]
// Halvard was forty-eight when this began, Luana twenty-two, Nattergal seventeen.
const ages={halvard:47,luana:21,nattergal:16}
const nattergal=(m:Memory)=>theirs(m,'halvard').filter(f=>f.horse==='Nattergal').at(-1)
// They do not all arrive in the same year. Before this one nobody says it.
const from:Record<string,number>={notmentioned:5,caught:5,hurryup:5,askedafter:6,thewind:6,counthorses:6,thedrawers:6,therein:5,wrongend:7,stillthere:7,firstpage:7,herlorry:7,watch:8,newone:8,lasttime:8,underpaint:8,stillno:5,atsix:7,high:4,samering:4,thebicycle:4,glasses:4,forme:6,thread:4,idarides:7,
 bythetap:3,nolonger:3,behind:5,bluebucket:6,allafraid:6,firstname:6,nextyear:6,herboots:8,theprize:6,pronounced:8,onepage:8,mistake:8,
 tenyears:10,bycar:9,lastyear:9,herfather:9,wellridden:9,thefold:9,whichdrawer:9,undercup:9,themirror:9,stillseven:10,
 isfive:9,thedoors:9,thechair:10,stopcounting:10,thepencil:11,ofmine:11,thefirm:11,backmonday:12}
const list:Scene[]=[
 // --- Hanneke ---------------------------------------------------------------------
 {id:'seventy',who:'hanneke',where:['morning','plan'],often:'season',weight:84,
  find:(m,o)=>{const s=season(o),f=rounds(m)[0],w=weekOf(o.at);return f&&(s===4||s===9)&&w>7&&w<47?{facts:[f],h:first(m,o),only:s===4?[0,1]:[2,3]}:undefined}},
 {id:'glasses',who:'hanneke',where:['walk'],often:'season',weight:68,
  find:(m,o)=>{const f=rounds(m)[0];return f&&!o.cls!.stage?{facts:[f],h:o.h}:undefined}},
 {id:'samering',who:'hanneke',where:['walk','arrive'],often:'season',weight:77,
  find:(m,o)=>{const r=then(m,o).filter(r=>r.stops?.length&&horse(m,r.h)).at(-1);return r&&{facts:[r],h:r.h,then:r,spot:r.stops![0],times:r.stops!.length,num:{years:years(o,r),n:r.stops![0].n}}}},
 {id:'watch',who:'hanneke',where:['winter','morning'],often:'once',weight:88,
  find:(m,o)=>{const f=rounds(m)[0];return f?{facts:[f],h:first(m,o)}:undefined}},
 {id:'thedrawers',who:'hanneke',where:['winter'],often:'season',weight:80,
  find:(m,o)=>{
   const l=all(m,'year').filter(f=>f.rank>0),z=l.at(-1),a=l.find(f=>f.season>=(z?.season??0)-4);if(!a||!z||z.season-a.season<3||season(o)-z.season>1)return
   const d=a.rank-z.rank;return Math.abs(d)<4?undefined:{facts:[a,z],h:first(m,o),num:{years:z.season-a.season},name:{old:String(a.rank),new:String(z.rank),diff:String(Math.abs(d))},only:d>0?[0,1]:[2,3]}
  }},
 {id:'high',who:'hanneke',where:['after','evening'],often:'season',weight:76,
  find:(m,o)=>{
   const r=today(m,o);if(!r||r.stage||!clear(r)||r.tall<120)return
   const f=firstClear(m,r.tall);return f&&years(o,f)>2&&horse(m,f.h)?{facts:[f,r],h:f.h,then:f,tall:f.tall===r.tall?r.tall:f.tall,num:{years:years(o,f)}}:undefined
  }},
 {id:'notmentioned',who:'hanneke',where:['after','evening'],often:'season',weight:79,
  find:(m,o)=>{
   const r=today(m,o);if(!r||passage(r,'water')!=='clean')return
   const no=rounds(m).filter(q=>q.stops?.some(s=>s.kind==='water')&&horse(m,q.h)),last=no.at(-1);if(!last||years(o,last)<3)return
   return {facts:[last,r],h:last.h,then:last,num:{years:years(o,last)}}
  }},
 // --- Tomek -----------------------------------------------------------------------
 {id:'forme',who:'tomek',where:['arrive','evening'],often:'season',weight:74,
  find:(m,o)=>{const f=rounds(m)[0];return f&&!said(m).some(s=>s.at===o.at&&s.who==='hanneke'&&s.scene==='glasses')?{facts:[f],h:first(m,o)}:undefined}},
 {id:'fourteen',who:'tomek',where:['morning','evening'],often:'horse',weight:83,
  find:(m,o)=>{const h=old(m,o,14);return h!==undefined&&age(m,o,h)===14?{facts:[firstStart(m,h)!],h}:undefined}},
 {id:'firstpage',who:'tomek',where:['winter','morning'],often:'horse',weight:75,
  find:(m,o)=>{
   for(const q of o.horses){const f=horse(m,q.h)&&firstStart(m,q.h);if(f&&years(o,f)>3&&!said(m,'firstpage').some(s=>s.h===q.h))return {facts:[f],h:q.h,then:f,tall:f.tall,num:{years:years(o,f)}}}
  }},
 {id:'askedafter',who:'tomek',where:['evening','arrive'],often:'season',weight:76,
  find:(m,o)=>{const r=then(m,o).filter(r=>r.h>0&&horse(m,r.h)&&gone(m,o,r.h)).at(-1);return r&&{facts:[r,gone(m,o,r.h)!],h:r.h,then:r,num:{years:years(o,r)}}}},
 // Every start of the years that are booked, and of this one.
 {id:'thread',who:'tomek',where:['evening'],often:'season',weight:78,
  find:(m,o)=>{
   const n=all(m,'year').reduce((n,y)=>n+y.starts,0)+results(m,{from:season(o)*52}).length,now=results(m,{from:o.at,to:o.at}),r=now.at(-1);if(!r||Math.floor(n/100)===Math.floor((n-now.length)/100))return
   return {facts:[r],h:r.h,num:{count:Math.floor(n/100)*100}}
  }},
 {id:'caught',who:'tomek',where:['arrive','evening'],often:'season',weight:80,
  find:(m,o)=>{const r=then(m,o).filter(r=>r.fell&&horse(m,r.h)).at(-1);return r&&{facts:[r],h:r.h,then:r,spot:r.fell,num:{years:years(o,r)}}}},
 {id:'underpaint',who:'tomek',where:['morning'],often:'horse',weight:74,
  find:(m,o)=>{
   const t=trades(m).filter(t=>(t.what==='sold'||t.what==='retired')&&t.h>0&&horse(m,t.h)&&years(o,t)>2&&rounds(m,{h:t.h}).length>7&&!said(m,'underpaint').some(s=>s.h===t.h)).at(-1),b=t&&other(m,o,t.h);if(!t)return
   return {facts:[t],h:t.h,...(b!==undefined?{other:b}:{}),num:{years:years(o,t)},only:b===undefined?[0]:undefined}
  }},
 // --- Somebody younger ------------------------------------------------------------------
 {id:'thebicycle',who:'tomek',where:['morning'],often:'once',weight:87,
  find:(m,o)=>{
   for(const q of o.horses){const w=horse(m,q.h)&&(firstWin(m,q.h)??results(m,{h:q.h}).filter(r=>r.pos>0).sort((a,b)=>a.pos-b.pos)[0]);if(w)return {facts:[w],h:q.h,then:w}}
  }},
 {id:'herquestion',who:'tomek',where:['morning','plan'],often:'once',weight:86,
  find:(m,o)=>{const s=said(m,'thebicycle')[0],f=rounds(m)[0];return s&&f&&o.at-s.at>15&&o.horses.length?{facts:[s],h:first(m,o),num:{years:years(o,f)}}:undefined},
  effects:()=>[[],[],[]]},
 {id:'onherhand',who:'tomek',where:['morning'],often:'once',weight:85,
  find:(m,o)=>{const s=said(m,'herquestion').find(s=>(s.answer??-1)>=0);return s&&o.at-s.at>24?{facts:[s],h:first(m,o),only:[s.answer!]}:undefined}},
 {id:'idarides',who:'tomek',where:['arrive','evening'],often:'season',weight:84,
  find:(m,o)=>{
   const s=said(m,'thebicycle')[0],f=rounds(m)[0],h=old(m,o,13);if(!s||!f||(o.show?.level??9)>1)return
   return {facts:[s,f],h:h??first(m,o),then:f,num:{years:years(o,f),age:9+season(o)},only:o.where==='arrive'?[0]:h!==undefined?[1,2]:[1]}
  }},
 {id:'lasttime',who:'tomek',where:['morning','plan'],often:'once',weight:85,
  find:(m,o)=>{
   const s=said(m,'thebicycle')[0],t=trades(m).filter(t=>(t.what==='sold'||t.what==='retired')&&horse(m,t.h)&&rounds(m,{h:t.h}).length).at(-1),r=t&&rounds(m,{h:t.h}).at(-1);if(!s||!r||years(o,s)<4)return
   return {facts:[s,r],h:t!.h,then:r}
  },
  effects:()=>[[],[]]},
 // --- Halvard ----------------------------------------------------------------------------
 {id:'counthorses',who:'halvard',where:['evening','arrive'],often:'season',weight:73,after:'buckets apple',
  find:(m,o)=>{const q=met(m,'halvard');return q&&here(o,'halvard')&&years(o,q.fact)>2?{facts:[q.fact],h:first(m,o),num:{age:ages.halvard+season(o)}}:undefined}},
 {id:'hurryup',who:'halvard',where:['arrive','evening'],often:'season',weight:71,after:'buckets apple',
  find:(m,o)=>{const q=met(m,'halvard');return q&&here(o,'halvard')&&o.show!.level<2&&years(o,q.fact)>2?{facts:[q.fact],h:first(m,o),num:{years:years(o,q.fact)}}:undefined}},
 {id:'village',who:'halvard',where:['letter'],often:'season',weight:76,after:'buckets apple',
  find:(m,o)=>{const f=nattergal(m),s=season(o);return f&&s>4&&s<9&&o.at-f.at>70?{facts:[f],h:first(m,o),num:{age:ages.nattergal+s}}:undefined}},
 {id:'thebarn',who:'halvard',where:['letter'],often:'once',weight:97,after:'buckets apple',
  find:(m,o)=>{
   const f=nattergal(m),s=season(o),a=said(m,'askme',0)[0];if(!f||s<9||o.at-f.at<100)return
   return {facts:[f,...(a?[a]:[])],h:first(m,o),num:{age:ages.nattergal+s,...(a?{seen:ages.nattergal+seasonOf(a.at)}:{})},only:a?[0]:[1]}
  }},
 {id:'thewind',who:'halvard',where:['evening','arrive'],often:'once',weight:78,after:'buckets apple',
  find:(m,o)=>{const q=earnest(m).find(q=>q.ahead>0);return q&&here(o,'halvard')&&years(o,q.fact)>2?{facts:[q.fact],h:first(m,o),then:q.fact,num:{years:years(o,q.fact)}}:undefined}},
 {id:'thenyouknow',who:'halvard',where:['evening','arrive'],often:'horse',weight:80,after:'askme',
  find:(m,o)=>{
   const h=old(m,o,14),s=said(m,'askme')[0];return h!==undefined&&s&&here(o,'halvard')&&years(o,s)>1?{facts:[s,firstStart(m,h)!],h,num:{age:age(m,o,h)}}:undefined}},
 // --- Luana --------------------------------------------------------------------------------
 {id:'everybodyelse',who:'luana',where:['arrive','evening'],often:'season',weight:79,after:'onenil',
  find:(m,o)=>{
   const f=theirs(m,'luana',o.at-9).filter(f=>f.pos===1&&f.level>2&&f.at<o.at).at(-1),q=met(m,'luana');return f&&q&&here(o,'luana')&&years(o,q.fact)>2?{facts:[f,q.fact],h:first(m,o),then:f,num:{stars:f.level,years:years(o,q.fact)}}:undefined}},
 {id:'stuck',who:'luana',where:['arrive','evening'],often:'season',weight:77,after:'onenil',
  find:(m,o)=>{
   const l=theirs(m,'luana'),w=[...l,...meetings(m,'luana').map(q=>({...q.fact,pos:q.they}))].filter(f=>f.pos===1).sort((a,b)=>a.at-b.at).at(-1),q=met(m,'luana');if(!q||!here(o,'luana')||years(o,q.fact)<3||w&&o.at-w.at<40)return
   const f:Result|undefined=q.fact;return {facts:[l.at(-1)??f],h:first(m,o),...(w?{place:w.place}:{}),only:w?[0,1]:[0]}
  }},
 {id:'herlorry',who:'luana',where:['arrive'],often:'once',weight:80,after:'suitcase',
  find:(m,o)=>{const s=said(m,'suitcase')[0];return s&&here(o,'luana')?{facts:[s],h:first(m,o)}:undefined}},
 {id:'newone',who:'luana',where:['evening','after'],often:'once',weight:81,after:'onenil',
  find:(m,o)=>{const s=said(m,'onenil')[0];return s&&here(o,'luana')&&years(o,s)>4?{facts:[s],h:first(m,o),num:{age:ages.luana+season(o)}}:undefined}},
 {id:'therein',who:'luana',where:['arrive','gate'],often:'once',weight:82,
  find:(m,o)=>{const s=said(m,'rein').find(s=>(s.answer??-1)>=0);return s&&here(o,'luana')&&years(o,s)>2?{facts:[s],h:first(m,o),only:[s.answer!]}:undefined}},
 // --- Valentin ------------------------------------------------------------------------------
 {id:'stillno',who:'valentin',where:['arrive','evening','letter'],often:'horse',weight:80,
  find:(m,o)=>{
   if(o.where!=='letter'&&!here(o,'valentin'))return
   const t=trades(m).find(t=>t.what==='refused'&&t.to==='valentin'&&t.price&&years(o,t)>2&&in_(o,t.h)&&!said(m,'stillno').some(s=>s.h===t.h));return t&&{facts:[t],h:t.h,money:good(t.price!),num:{years:years(o,t)},only:age(m,o,t.h)>11?undefined:[0]}
  }},
 {id:'atsix',who:'valentin',where:['arrive','evening','letter'],often:'once',weight:77,
  find:(m,o)=>{const l=trades(m).filter(t=>t.what==='sold'&&t.to==='valentin'&&horse(m,t.h));return l.length>1&&years(o,l[0])>2&&(o.where==='letter'||here(o,'valentin'))?{facts:l.slice(0,3),h:l[0].h,num:{count:l.length}}:undefined}},
 {id:'stillthere',who:'valentin',where:['arrive','evening'],often:'season',weight:73,
  find:(m,o)=>{const q=met(m,'valentin');return q&&here(o,'valentin')&&years(o,q.fact)>3?{facts:[q.fact],h:first(m,o),then:q.fact,num:{years:years(o,q.fact),of:q.fact.of}}:undefined}},
 // --- Philippa --------------------------------------------------------------------------------
 {id:'wrongend',who:'philippa',where:['arrive','evening'],often:'season',weight:74,
  find:(m,o)=>{const s=said(m,'note')[0];return s&&years(o,s)>2?{facts:[s],h:first(m,o),num:{years:years(o,s)}}:undefined}},
 // --- Small things ----------------------------------------------------------------------------
 {id:'bythetap',who:'tomek',where:['arrive'],often:'season',weight:68,
  find:(m,o)=>{const l=o.show?rounds(m,{place:o.show.place,to:season(o)*52-1}):[];return new Set(l.map(r=>seasonOf(r.at))).size>1&&years(o,l[0])>1?{facts:[l[0]],h:first(m,o),then:l[0],num:{years:years(o,l[0])}}:undefined}},
 {id:'nolonger',who:'hanneke',where:['after','evening'],often:'season',weight:71,
  find:(m,o)=>{
   const r=today(m,o),f=rounds(m,{stage:0}).find(r=>(r.rails?.length??0)>1);return r?.rails&&r.end===1&&!r.stops?.length&&f&&years(o,f)>1?{facts:[f,r],h:o.h,then:f,num:{years:years(o,f)}}:undefined}},
 {id:'behind',who:'hanneke',where:['walk'],often:'season',weight:71,
  find:(m,o)=>{const f=rounds(m)[0];return f&&!o.cls!.stage?{facts:[f],h:o.h,then:f}:undefined}},
 {id:'bluebucket',who:'tomek',where:['morning'],often:'once',weight:80,
  find:(m,o)=>{const h=old(m,o,0);return h===undefined?undefined:{facts:[firstStart(m,h)!],h}}},
 {id:'allafraid',who:'tomek',where:['winter'],often:'season',weight:79,
  find:(m,o)=>{
   const l=Object.keys(m.horses).map(Number).filter(h=>h>0&&rounds(m,{h}).length).flatMap(h=>{const f=fears(m,h)[0];return f?[f]:[]}),a=l.find(f=>f.healed)??l[0],b=l.find(f=>f!==a);if(!a||!b)return
   return {facts:[a.stops[0],b.stops[0],...(a.healed?[a.healed]:[])],h:a.h,other:b.h,kind:a.kind,only:a.healed?undefined:[0]}
  }},
 {id:'firstname',who:'philippa',where:['arrive','evening','letter'],often:'once',weight:82,
  find:(m,o)=>{const s=said(m,'note')[0];return s&&years(o,s)>2?{facts:[s],h:first(m,o),num:{years:years(o,s)}}:undefined}},
 {id:'nextyear',who:'luana',where:['evening'],often:'once',weight:80,after:'onenil',
  find:(m,o)=>{const q=met(m,'luana');return q&&here(o,'luana')&&years(o,q.fact)>2?{facts:[q.fact],h:first(m,o),then:q.fact}:undefined}},
 {id:'herboots',who:'tomek',where:['morning','arrive'],often:'once',weight:85,
  find:(m,o)=>{const s=said(m,'thebicycle')[0],f=rounds(m)[0];return s&&f&&years(o,s)>1?{facts:[s,f],h:first(m,o),then:f}:undefined}},
 {id:'theprize',who:'halvard',where:['arrive','evening','letter'],often:'once',weight:80,after:'buckets apple',
  find:(m,o)=>{const q=met(m,'halvard');return q&&(o.where==='letter'||here(o,'halvard'))?{facts:[q.fact],h:first(m,o)}:undefined}},
 {id:'pronounced',who:'tomek',where:['arrive','evening'],often:'once',weight:81,
  find:(m,o)=>{const f=rounds(m)[0];return f&&{facts:[f],h:first(m,o),then:f,num:{years:years(o,f)}}}},
 {id:'onepage',who:'hanneke',where:['winter','morning'],often:'once',weight:87,
  find:(m,o)=>{const f=rounds(m)[0];return f&&{facts:[f],h:first(m,o)}}},
 {id:'mistake',who:'valentin',where:['arrive','evening','letter'],often:'once',weight:79,
  find:(m,o)=>{const q=met(m,'valentin');return q&&(o.where==='letter'||here(o,'valentin'))?{facts:[q.fact],h:first(m,o)}:undefined}},
 // --- Nine years and more: what they were afraid of, and what became of it ----------------------
 {id:'tenyears',who:'hanneke',where:['morning','plan'],often:'once',weight:89,
  find:(m,o)=>{const f=rounds(m)[0];return f&&weekOf(o.at)>=weekOf(f.at)?{facts:[f],h:first(m,o),then:f,tall:f.tall,num:{faults:f.faults,years:years(o,f)}}:undefined}},
 {id:'whichdrawer',who:'hanneke',where:['winter','morning'],often:'once',weight:90,
  find:(m,o)=>{const s=said(m,'tureluur')[0];return s&&years(o,s)>2?{facts:[s],h:first(m,o)}:undefined}},
 {id:'stillseven',who:'hanneke',where:['morning'],often:'season',weight:76,
  find:(m,o)=>{const f=rounds(m)[0];return f&&{facts:[f],h:first(m,o),num:{years:years(o,f)}}}},
 {id:'bycar',who:'tomek',where:['morning','plan'],often:'once',weight:84,
  find:(m,o)=>{const s=said(m,'thebicycle')[0];return s&&years(o,s)>3?{facts:[s],h:first(m,o),num:{years:years(o,s)}}:undefined}},
 {id:'undercup',who:'tomek',where:['winter','morning'],often:'once',weight:91,
  find:(m,o)=>{const h=old(m,o,15);return h!==undefined&&years(o,firstStart(m,h)!)>5?{facts:[firstStart(m,h)!],h,num:{age:age(m,o,h),years:years(o,firstStart(m,h)!)}}:undefined}},
 {id:'themirror',who:'tomek',where:['drive'],often:'once',weight:82,
  find:(m,o)=>{const f=rounds(m)[0];return f&&{facts:[f],h:first(m,o),num:{years:years(o,f)}}}},
 {id:'lastyear',who:'halvard',where:['arrive','evening','letter'],often:'once',weight:83,after:'buckets apple',
  find:(m,o)=>{const q=met(m,'halvard');return q&&(o.where==='letter'||here(o,'halvard'))?{facts:[q.fact],h:first(m,o),num:{age:ages.halvard+season(o)}}:undefined}},
 {id:'herfather',who:'luana',where:['arrive','evening'],often:'once',weight:83,after:'onenil',
  find:(m,o)=>{const q=met(m,'luana'),s=said(m,'hundredths').find(s=>s.take===2);return q&&here(o,'luana')?{facts:[s??q.fact],h:first(m,o),only:s?[0,1]:[0]}:undefined}},
 {id:'wellridden',who:'valentin',where:['arrive','evening','letter'],often:'once',weight:85,
  find:(m,o)=>{
   const f=[...theirs(m,'valentin',o.at-14).map(f=>({f,pos:f.pos})),...meetings(m,'valentin',o.at-14,o.at).map(q=>({f:q.fact,pos:q.they}))].filter(q=>q.pos===1&&q.f.at<o.at).sort((a,b)=>a.f.at-b.f.at).at(-1)?.f
   return f&&(o.where==='letter'||here(o,'valentin'))?{facts:[f],h:first(m,o),then:f}:undefined}},
 {id:'thefold',who:'philippa',where:['letter','arrive','evening'],often:'once',weight:88,
  find:(m,o)=>{const s=said(m,'note')[0];return s&&years(o,s)>4?{facts:[s],h:first(m,o),num:{years:years(o,s)}}:undefined}},
 // --- Winter, with a year behind it --------------------------------------------------------------
 // Poles for each round, this year and last. A few more or less are the same.
 {id:'poles',who:'hanneke',where:['winter'],often:'season',weight:78,
  find:(m,o)=>{
   const s=season(o),of=(s:number)=>rounds(m,{from:stamp(s,0),to:stamp(s,51)}).filter(r=>r.cls!=='ride'&&r.cls!=='combined'),a=of(s-1),b=of(s),down=(l:Round[])=>l.reduce((n,r)=>n+(r.rails?.length??0),0),x=down(a),y=down(b);if(a.length<8||b.length<8||x<2||y<2)return
   const d=y/b.length-x/a.length;return {facts:[a.at(-1)!,b.at(-1)!],h:first(m,o),num:{starts:b.length,down:y,starts0:a.length,down0:x},only:[d<-.12?0:d>.12?1:2]}
  }},
 {id:'midnight',who:'tomek',where:['winter'],often:'season',weight:77,
  find:(m,o)=>{const h=o.horses.map(q=>q.h).filter(h=>horse(m,h)&&firstStart(m,h)&&years(o,firstStart(m,h)!)>0).sort((a,b)=>firstStart(m,a)!.at-firstStart(m,b)!.at)[0];return h===undefined?undefined:{facts:[firstStart(m,h)!],h}}},
 {id:'twocolumns',who:'luana',where:['winter'],often:'season',weight:79,after:'onenil',
  find:(m,o)=>{
   const s=season(o),of=(s:number)=>meetings(m,'luana',stamp(s,0),stamp(s,51)),a=of(s-1),b=of(s),x=score(a),y=score(b);if(x.you+x.they<2||y.you+y.they<2)return
   return {facts:[a.at(-1)!.fact,b.at(-1)!.fact],h:first(m,o),num:{you:y.you,they:y.they,you0:x.you,they0:x.they},only:[y.you>y.they?0:y.you<y.they?1:2]}
  }},
 // --- Years nine to twelve -------------------------------------------------------------------------
 // Nattergal was seventeen when you came, so a horse of five needs twelve more.
 {id:'isfive',who:'halvard',where:['arrive','evening'],often:'once',weight:84,after:'buckets apple',
  find:(m,o)=>{const q=met(m,'halvard');return q&&here(o,'halvard')?{facts:[q.fact],h:first(m,o),num:{age:ages.halvard+season(o),sum:ages.halvard+season(o)+12}}:undefined}},
 {id:'thedoors',who:'philippa',where:['letter','arrive','evening'],often:'once',weight:84,
  find:(m,o)=>{const s=said(m,'note')[0];return s&&{facts:[s],h:first(m,o)}}},
 {id:'thechair',who:'hanneke',where:['walk'],often:'once',weight:88,
  find:(m,o)=>{const f=rounds(m)[0],q=hard(o);return f&&q&&!o.cls!.stage?{facts:[f],h:o.h,num:{n:q.n}}:undefined}},
 {id:'stopcounting',who:'luana',where:['evening','arrive'],often:'once',weight:86,after:'onenil',
  find:(m,o)=>{const l=meetings(m,'luana'),s=score(l);return l.length>9&&s.you&&s.they&&here(o,'luana')?{facts:[l[0].fact,l.at(-1)!.fact],h:first(m,o),then:l[0].fact,score:[s.you,s.they]}:undefined}},
 {id:'thepencil',who:'hanneke',where:['winter','morning'],often:'once',weight:92,
  find:(m,o)=>{const l=rounds(m);return l.length>99?{facts:[l[0],l.at(-1)!],h:first(m,o),num:{count:l.length}}:undefined}},
 // Those that are still here, and those that went to the field and not to somebody.
 {id:'ofmine',who:'tomek',where:['morning','plan'],often:'once',weight:89,
  find:(m,o)=>{
   const mine=Object.keys(m.horses).map(Number).filter(h=>h>0&&firstStart(m,h)),near=mine.filter(h=>{const t=left(m,h);return !t||t.what==='retired'});return mine.length>2&&near.length>1?{facts:[firstStart(m,near[0])!],h:near[0],num:{count:mine.length,old:near.length}}:undefined}},
 {id:'thefirm',who:'valentin',where:['letter','arrive','evening'],often:'once',weight:85,
  find:(m,o)=>{const q=met(m,'valentin');return q&&(o.where==='letter'||here(o,'valentin'))?{facts:[q.fact],h:first(m,o)}:undefined}},
 {id:'backmonday',who:'tomek',where:['morning'],often:'once',weight:88,
  find:(m,o)=>{const f=rounds(m)[0];return f&&o.horses.length?{facts:[f],h:first(m,o)}:undefined}}
]
export const later:Scene[]=list.map(s=>from[s.id]?{...s,find:(m,o)=>season(o)<from[s.id]?undefined:s.find(m,o)}:s)
export type {Round}
