// What you ride for: the next thing, this season, and one day. Three sentences
// from facts, each with a horse, a place or a person in it. The first that is
// true counts. A number to reach is never one of them.
import {Ends} from '../../content/ride-events'
import {calendar} from '../../content/season-plan'
import {classes} from '../contest'
import {aimsEn} from '../../content/story/en/aims'
import type {Lang} from '../../content/story/text'
import {clears,done,earnest,has,closest,fears,firstClear,firstHere,horse,meetings,open,railed,results,rounds,score,seasonOf,settled,vows,weekOf} from './memory'
import type {Fact,FenceKind,Memory,Result,Rider,Spot} from './facts'
import type {Coming,InClass,Moment,Stabled} from './story'

// One aim as data. The words are in content/story/en.
export type Aim=
 |{k:'over',h:number,kind:FenceKind,place:string,at:number}        // clear over what it stopped at
 |{k:'finish',h:number,place:string,at:number}                     // the last fence, which has cost you a jump-off
 |{k:'back',h:number,place:string,at:number}                       // through the finish where you did not get there last time
 |{k:'ahead',who:Rider,h:number,place:string,at:number,s?:number}  // in front of somebody
 |{k:'height',h:number,tall:number,place:string,at:number}         // the first clear round at a height
 |{k:'leave',h:number,kind:FenceKind,place:string,at:number}       // what has been coming down
 |{k:'new',h:number,place:string,at:number}                        // a place you have not ridden at
 |{k:'home',h:number}                                              // a week in the field
 |{k:'start',h:number,place:string,at:number,row?:number,was?:{spot:Spot,place:string,at:number}}  // what fell last time, here or anywhere, or how often nothing did
 |{k:'dublin',h:number,at:number,tall?:number}|{k:'even',h?:number,at:number}   // a promise
 |{k:'licence',h:number}|{k:'level',h:number,level:number,place:string,at:number}
 |{k:'summer',h:number,tall:number}
 |{k:'duel',who:Rider,you:number,they:number}
 |{k:'aachen',h:number,level:number,left:number}|{k:'aachendone',h:number}
 |{k:'own',h:number,tall:number,years:number}|{k:'best',you:number,they:number}
 |{k:'owndone',h:number}|{k:'bestdone',you:number,they:number}
 |{k:'win',h:number,best?:number,done?:1}|{k:'medal',h:number,place:string,best?:number,done?:1}
 |{k:'rank',h:number,to:10|1,rank?:number,done?:1}
 |{k:'opens',h:number,place:string,at:number}                      // the year is over, and this is the first show of the next
 |{k:'none',h?:number}
export type Aims={near:Aim,season:Aim,dream:Aim,facts:{near:Fact[],season:Fact[],dream:Fact[]}}
export type Now={at:number,horses:Stabled[],soon?:Coming[],classes?:InClass[],here?:Rider[],licensed?:boolean,level?:number,doors?:Coming[],rank?:number,opens?:Coming}

// Where the next championship is. It moves every year.
const championship=(at:number)=>{const s=seasonOf(at),of=(n:number)=>calendar(n).find(q=>q.legs.includes('championship'))!,q=of(s);return q.week>=weekOf(at)?q.place:of(s+1).place}
const ready=(l:Stabled[])=>[...l].sort((a,b)=>b.ready-a.ready||b.fresh-a.fresh)[0]
export function aims(m:Memory,o:Now):Aims{
 const list=ready(o.horses),h=list?.h??Number(Object.keys(m.horses)[0]??1),next=o.soon?.[0],facts:Aims['facts']={near:[],season:[],dream:[]}
 return {near:near(),season:season(),dream:dream(),facts}
 function near():Aim{
  const tired=[...o.horses].sort((a,b)=>a.fresh-b.fresh)[0]
  if(tired&&tired.fresh<62&&o.horses.every(q=>q.fresh<70)){facts.near=rounds(m,{h:tired.h}).slice(-2);return {k:'home',h:tired.h}}
  if(!next&&o.opens&&list&&(!tired||tired.fresh>=70))return {k:'opens',h,place:o.opens.place,at:o.opens.at}
  if(!next)return tired&&tired.fresh<70?{k:'home',h:tired.h}:{k:'none',...(m.horses[h]?{h}:{})}
  const at={place:next.place,at:next.at},here=o.classes??[]
  for(const q of o.horses){
   const f=fears(m,q.h).find(f=>f.stops.length>1&&!f.healed&&o.at-f.stops.at(-1)!.at<20&&(f.kind!=='water'||!here.length||here.some(c=>has({at:next.at,place:next.place,cls:c.cls,tall:c.tall,stage:0},'water').length)))
   if(f){facts.near=f.stops.slice(-2);return {k:'over',h:q.h,kind:f.kind,...at}}
  }
  const cup=railed(m,{last:true,from:o.at-10}).at(-1);if(cup&&!rounds(m,{from:cup.round.at+1}).some(r=>r.stage&&done(r))&&o.horses.some(q=>q.h===cup.round.h)){facts.near=[cup.round,cup.result];return {k:'finish',h:cup.round.h,...at}}
  const was=rounds(m,{place:next.place,to:o.at-20}).filter(r=>r.end!==Ends.Complete).at(-1);if(was&&o.horses.some(q=>q.h===was.h)){facts.near=[was];return {k:'back',h:was.h,...at}}
  // Only what is still fresh. Nobody chases a tenth of a second for a year.
  const c=closest(meetings(m,undefined,o.at-5).filter(q=>q.ahead<0&&q.s!==undefined&&!q.f&&(q.who!=='halvard'||q.fact.level>1)&&(!o.here||o.here.includes(q.who))));if(c&&Math.abs(c.s!)<1.5){facts.near=[c.fact];return {k:'ahead',who:c.who,h,s:c.s,...at}}
  // Only a height that is ridden there. A horse for 1.20 looks forward to nothing at a show that begins at 1.40.
  const show=calendar(seasonOf(next.at)).find(s=>s.week===weekOf(next.at)&&s.place===next.place),rides=show?classes(show).map(k=>k.tall):[]
  for(const q of [...o.horses].sort((a,b)=>b.fresh-a.fresh)){const step=[120,130,140,150,160].find(t=>!firstClear(m,t,q.h));if(step&&step<=q.ready&&(!show||rides.some(t=>t>=step&&t<step+10))){facts.near=rounds(m,{h:q.h}).slice(-1);return {k:'height',h:q.h,tall:step,...at}}}
  for(const q of o.horses){
   const few=rounds(m,{h:q.h,from:o.at-12}).slice(-5),down=few.flatMap(r=>r.rails??[]),kind=(['combination','oxer','upright'] as const).find(k=>few.filter(r=>r.rails?.some(s=>s.kind===k)).length>2)
   if(kind&&down.length>2){facts.near=few.filter(r=>r.rails?.some(s=>s.kind===kind));return {k:'leave',h:q.h,kind,...at}}
  }
  if(!rounds(m,{place:next.place}).length){facts.near=rounds(m,{h}).slice(-1);return {k:'new',h,...at}}
  // Nothing presses. Then it is the fence that fell here a year ago, or the one that fell last time.
  const past=rounds(m,{h,stage:0}),old=past.filter(r=>r.place===next.place&&seasonOf(r.at)<seasonOf(next.at)&&r.rails?.length).at(-1),last=past.at(-1),fell=old??(last?.rails?.length?last:undefined),row=clears(m,h)
  if(fell){facts.near=[fell];return {k:'start',h,...at,was:{spot:fell.rails![0],place:fell.place,at:fell.at}}}
  facts.near=past.slice(-Math.max(1,row));return {k:'start',h,...at,...(row>1?{row}:{})}
 }
 function season():Aim{
  const v=open(m,'philippa').find(v=>(v.what==='clear'||v.what==='dublin')&&seasonOf(v.until)===seasonOf(o.at)&&v.h!==undefined);if(v){facts.season=[v];return {k:'dublin',h:v.h!,at:v.until,...(v.n?{tall:v.n}:{})}}
  const e=open(m,'philippa','even')[0];if(e){facts.season=[e];return {k:'even',h:o.horses.find(q=>m.horses[q.h]?.owner==='philippa')?.h,at:e.until}}
  if(o.licensed===false)return {k:'licence',h}
  // The next door that is nearly open, if somebody has looked it up.
  const door=o.doors?.find(d=>d.at>o.at);if(door)return {k:'level',h,level:door.level,place:door.place,at:door.at}
  const s=seasonOf(o.at),duel=(['luana','valentin','halvard'] as const).map(who=>({who,list:who==='halvard'?earnest(m,s*52):meetings(m,who,s*52)})).filter(q=>q.list.length>4).map(q=>({...q,...score(q.list)})).sort((a,b)=>Math.abs(a.you-a.they)-Math.abs(b.you-b.they))[0]
  if(duel&&Math.abs(duel.you-duel.they)<4&&weekOf(o.at)>20){facts.season=duel.list.slice(-3).map(q=>q.fact);return {k:'duel',who:duel.who,you:duel.you,they:duel.they}}
  const top=list?.ready??120;return {k:'summer',h,tall:Math.min(160,top+10)}
 }
 function dream():Aim{
  const v=vows(m,'hanneke',m.dream).at(-1),end=v&&settled(m,v),best=(l:Result[])=>{const q=l.filter(q=>q.pos>0).sort((a,b)=>a.pos-b.pos)[0];if(q)facts.dream=[...facts.dream,q];return q?{best:q.pos}:{}};if(m.dream&&v)facts.dream=[end??v]
  switch(m.dream){
   case 'aachen':{if(v&&settled(m,v)){facts.dream=[firstHere(m,'aachen')];return {k:'aachendone',h}}return {k:'aachen',h,level:5,left:v?Math.max(0,seasonOf(v.until)-seasonOf(o.at)+(weekOf(o.at)<=27?1:0)):0}}
   case 'own':{const mine=o.horses.filter(q=>!m.horses[q.h]?.owner).sort((a,b)=>(rounds(m,{h:a.h})[0]?.at??1e9)-(rounds(m,{h:b.h})[0]?.at??1e9))[0]?.h??h,born=horse(m,mine)?.born;if(end){facts.dream=[end];const r=rounds(m,{from:end.at,to:end.at}).find(r=>r.tall>=150&&!r.stage&&done(r)&&!r.faults&&rounds(m,{h:r.h})[0].tall<=130);return {k:'owndone',h:r?.h??mine}}return {k:'own',h:mine,tall:150,years:born===undefined?0:seasonOf(o.at)-born}}
   case 'best':{const s=score(earnest(m,seasonOf(o.at)*52));if(s.you+s.they)facts.dream=earnest(m).slice(-2).map(q=>q.fact);return {k:v&&settled(m,v)?'bestdone':'best',you:s.you,they:s.they}}
   case 'win':return {k:'win',h,...(end?{done:1}:best(results(m,{place:'aachen'}).filter(q=>q.level===5&&q.cls==='grandprix')))}
   case 'medal':return {k:'medal',h,place:championship(o.at),...(end?{done:1}:best(results(m).filter(q=>q.cls==='championship')))}
   case 'ten':case 'first':return {k:'rank',h,to:m.dream==='ten'?10:1,...(o.rank?{rank:o.rank}:{}),...(end?{done:1}:{})}
   default:return {k:'none'}
  }
 }
}
export const said=(m:Memory,a:Aim,o:Now,_:Lang='en'):string=>aimsEn(m,a,o.at)
export type {Moment}
export {results}
