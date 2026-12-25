// The prints of the photographer: which hang there on Monday, what is bought and kept, and what
// had never been before. The moments and places of a ride are in photos.test.ts.
// Run: npx tsx tests/career/photos-kept.test.ts
import assert from 'node:assert/strict'
import type {Kind,Shot} from '../../web/career/photos/moments'

// Monday. Two rounds of a show have been photographed: three prints at most, one is bought,
// its price is gone from the account, and the others are gone from the drawer.
{
 const {all,goes,prints,put}=await import('../../web/career/photos/store'),{buy,offered,price}=await import('../../web/career/photos/sale'),{weekend}=await import('../../web/career/monday')
 const {play}=await import('../../tools/career/play'),{rounds}=await import('../../web/career/memory')
 type Print=Parameters<typeof put>[0];type Shot_=Print['shot']
 const pic=new Blob([new Uint8Array(1000)],{type:'image/jpeg'}),wait:string[]=[];let mondays=0
 play({level:'fair',seed:4,seasons:1,on:{week(_,at){
  const c=at.career,m=at.memory,w=weekend(c),seed=c.state!.seed;if(w===undefined)return
  const rode=rounds(m,{from:w,to:w});mondays++
  const make=(r:typeof rode[number],i:number,kind:Kind,at=r.at):Print=>({id:[seed,at,r.day,r.stage,i].join('.'),of:seed,h:r.h,horse:'Paperboat',at,season:c.season,week:at%52,place:r.place,level:r.level,cls:r.cls,name:'Class',tall:r.tall,day:r.day??3,stage:r.stage,nr:'PAR 1000',made:mondays*100+i,shot:{tick:100+i,kind,gate:i,num:String(i),fence:'oxer',tall:r.tall/100,wide:1} as Shot_})
  put(make(rode[0],9,'effort',w-1),pic)
  rode.forEach((r,k)=>(['effort','rail','last'] as const).forEach((kind,i)=>put(make(r,i,kind),pic)))
  const list=offered(c,m),cash=c.cash
  assert.equal(list.length,3);assert.ok(list.every(p=>p.at===w),'Nothing from the show before');assert.equal(new Set(list.map(p=>p.shot.kind)).size,3)
  if(rode.length>2&&wait.length<4){
   // With an empty account there is nothing to buy, and the prints still hang there.
   c.cash=0;assert.equal(buy(c,m,list[0].id),false);assert.equal(offered(c,m).length,3);c.cash=cash
   assert.equal(buy(c,m,list[1].id),true);assert.equal(cash-c.cash,price(list[1].level));wait.push(list[1].id);c.cash=cash
   assert.deepEqual(offered(c,m),[]);assert.ok(all(c).every(p=>p.kept||p.held&&p.at!==w),'Nothing else of this show, and of the others what waits for the album');assert.equal(buy(c,m,list[0].id),false)
  }
  assert.deepEqual(prints(c).map(p=>p.id),wait,'What was kept stays, in the order of time')
 }}})
 assert.ok(mondays>5&&wait.length===4)
 // A full drawer: the oldest without a rosette goes, and there is still room for the new ones.
 const p=(id:number,more:Partial<Print>={})=>({id:String(id),at:id,made:id,...more}) as Print,forty=Array.from({length:42},(_,i)=>p(i+1,{kept:30,pos:i<2?1:9}))
 assert.deepEqual(goes(forty).map(q=>q.id),['3','4']);assert.deepEqual(goes([...forty.slice(2),...Array.from({length:9},(_,i)=>p(90+i))]),[])
 assert.deepEqual(goes(Array.from({length:14},(_,i)=>p(i+1))).map(q=>q.id),['1','2']);assert.deepEqual([0,3,5].map(price),[25,40,60])
 console.log(`Mondays: ${mondays}, kept ${wait.length}.`)
}
// What had never been before. One fact on the page at most, always true, and it lies first.
{
 const {first,firstText,firsts}=await import('../../web/career/photos/firsts'),{blank}=await import('../../web/career/facts'),{clear,rounds}=await import('../../web/career/memory'),{weekend}=await import('../../web/career/monday'),{play}=await import('../../tools/career/play')
 type P=Parameters<typeof first>[1];type R=ReturnType<typeof rounds>[number]
 const m=blank();m.horses[1]={name:'Paperboat',sex:0,look:0,born:0}
 const ride=(at:number,tall:number,more:Partial<R>={})=>{const f={k:'round',at,day:3,place:'paris',level:2,cls:'grandprix',tall,stage:0,h:1,fresh:90,end:1,faults:0,time:70,limit:75,...more} as R;m.facts.push(f);return f}
 const pic=(r:R,s:Partial<Shot>):P=>({id:'a',of:1,h:r.h,horse:'Paperboat',at:r.at,season:1,week:r.at%52,place:r.place,level:r.level,cls:r.cls,name:'Class',tall:r.tall,day:3,stage:r.stage,nr:'',made:1,shot:{tick:1,kind:'effort',gate:3,num:'3',fence:'oxer',tall:1.3,wide:1,...s}}) as P
 const says=(r:R,s:Partial<Shot>={})=>{const f=first(m,pic(r,s));return f&&firstText(f)}
 assert.equal(says(ride(60,120)),undefined,'Nobody counts first times on the first day');ride(62,120);ride(64,125)
 assert.equal(says(ride(66,140)),'First clear round at 1.40\u00a0m');assert.equal(says(ride(67,140)),undefined);assert.equal(says(ride(68,145,{faults:4,rails:[{n:3,kind:'oxer'}]})),undefined)
 ride(69,130);assert.equal(says(ride(70,130,{end:3,stops:[{n:5,kind:'water'}],faults:8}),{kind:'stop',num:'5',fence:'water'}),'First refusal')
 assert.equal(says(ride(71,130,{faults:4,rails:[{n:3,kind:'oxer'}]}),{kind:'rail'}),undefined);for(let i=0;i<6;i++)ride(72+i,130)
 assert.equal(says(ride(80,130,{faults:4,rails:[{n:3,kind:'oxer'}]}),{kind:'rail'}),'First rail in 7 rounds')
 // In careers that were ridden.
 const heard=new Map<string,number>();let weeks=0
 for(const [seed,level] of [[4,'fair'],[7,'strong']] as const)play({seed,level,seasons:2,on:{week(_,at){
  const w=weekend(at.career),m=at.memory;if(w===undefined)return
  const mine=rounds(m,{from:w,to:w});if(!mine.length)return;weeks++
  const list=mine.flatMap(r=>{const at=(kind:Kind,s?:{n:number,part?:number,kind:string}):P=>({...pic(r,{kind,num:s?s.n+(s.part?' ABC'[s.part]:''):'2',fence:s?.kind==='water'?'water':'oxer'}),day:r.day??3})
   return [at('effort'),...(r.rails?.length?[at('rail',r.rails[0])]:[]),...(r.stops?.length?[at('stop',r.stops[0])]:[]),...(clear(r)?[at('last')]:[]),at('effort',{n:5,kind:'water'}),at('close',{n:7,part:2,kind:'combination'})]}).map(p=>({p,n:1}))
  const f=firsts(m,list);if(!f)return
  const t=firstText(f.first),old=rounds(m,{h:f.p.h}).filter(r=>r.at<w);heard.set(f.first.k,(heard.get(f.first.k)??0)+1);assert.ok(t.length<60&&!/undefined|NaN/.test(t),t)
  if(f.first.k==='height')assert.ok(!old.some(r=>clear(r)&&!r.stage&&r.tall>=f.p.tall),t)
  if(f.first.k==='over'&&f.first.place)assert.ok(old.some(r=>r.place===(f.first as {place?:string}).place&&r.stops?.length),t)
  if(process.argv.includes('-v'))console.log(t)
 }}})
 assert.ok(heard.size>3&&[...heard.values()].reduce((a,b)=>a+b,0)<weeks*.6,'Not on all Mondays: '+JSON.stringify([...heard]))
 console.log(`Firsts: ${JSON.stringify([...heard])} on ${weeks} Mondays.`)
}
