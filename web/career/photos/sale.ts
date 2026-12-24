// What the photographer offers on Monday, what one costs, and what becomes of the others.
import type * as K from '../../career'
import {weekend} from '../monday'
import {results} from '../memory'
import type {Memory} from '../facts'
import {first,firsts} from './firsts'
import {value} from './moments'
import {all,drop,keep,urlOf,type Print} from './store'

// What one costs, by the stars of the show. The photographers of the big ones ask more.
export const price=(level:number)=>[25,30,35,40,50,60][level]??60
// How the class ended for him, once it is over.
const placed=(m:Memory,p:Print)=>results(m,{h:p.h,from:p.at,to:p.at}).filter(r=>r.cls===p.cls&&r.tall===p.tall).at(-1)
// One of each horse and show is laid aside for the album of the year as soon as its Monday
// has come: the best one, and the one in which something was new before the others. Of two
// that are worth nearly the same it is the one from another place than at the show before,
// or the album would be the same picture in nine arenas.
function layAside(c:K.Career,m:Memory){
 const best=new Map<string,{p:Print,n:number}>(),of=(p:Print)=>p.at+'/'+p.h,mine=all(c).filter(p=>p.kept||p.held),there=new Set(mine.map(of)),before=(p:Print)=>mine.filter(q=>q.at<p.at).sort((a,b)=>b.at-a.at)[0]?.shot.style
 for(const p of all(c)){
  if(there.has(of(p))||!urlOf(p))continue
  const r=placed(m,p),n=value(p.shot,r?.pos,r?.of)+(first(m,p)?1.5:0)-(p.shot.style&&p.shot.style===before(p)?.9:0);if(n>(best.get(of(p))?.n??-1))best.set(of(p),{p,n})
 }
 for(const {p} of best.values()){const r=placed(m,p);keep(p.id,{held:1,...(r?.pos?{pos:r.pos,among:r.of}:{})})}
}
// Up to three from the show of the weekend, and no fence or kind twice if there is
// something else. One of a round in which something was new lies first and says so, the
// others lie in the order in which they were taken.
export function offered(c:K.Career,m:Memory):Print[]{
 const at=weekend(c),mine=()=>all(c).filter(p=>!p.kept&&(!p.held||p.at===at))
 if(!c.state?.visit){layAside(c,m);drop(mine().filter(p=>p.at!==at).map(p=>p.id))}
 if(at===undefined||all(c).some(p=>p.kept&&p.at===at))return []
 const rest=mine().filter(p=>p.at===at&&urlOf(p)).map(p=>{const r=placed(m,p);return {p,n:value(p.shot,r?.pos,r?.of)}}).sort((a,b)=>b.n-a.n||a.p.made-b.p.made),out:Print[]=[],news=firsts(m,rest)
 if(news){out.push({...news.p,first:news.first});rest.splice(rest.findIndex(q=>q.p===news.p),1)}
 while(out.length<3&&rest.length){
  const like=(p:Print)=>out.filter(q=>q.shot.kind===p.shot.kind||q.cls===p.cls&&q.tall===p.tall&&q.stage===p.stage&&q.shot.gate===p.shot.gate).length
  rest.sort((a,b)=>like(a.p)-like(b.p)||b.n-a.n);out.push(rest.shift()!.p)
 }
 return out.sort((a,b)=>+!!b.first-+!!a.first||a.day-b.day||a.stage-b.stage||a.shot.tick-b.shot.tick)
}
// One is kept and paid, the others go. False where there is no money for it.
export function buy(c:K.Career,m:Memory,id:string):boolean{
 const p=offered(c,m).find(p=>p.id===id),n=p&&price(p.level);if(!p||!n||c.cash<n)return false
 const r=placed(m,p);c.cash-=n
 keep(p.id,{kept:n,...(r?.pos?{pos:r.pos,among:r.of}:{}),...(p.first?{first:p.first}:{})});drop(all(c).filter(q=>!q.kept&&(!q.held||q.at===p.at)).map(q=>q.id));return true
}
// The winter is over. What was laid aside for the album goes, but for the prints that lie in
// it and the best one of each horse: that is for its own pages on the day it leaves.
export function yearOver(c:K.Career,used:readonly string[]){
 const old=all(c).filter(p=>p.held&&!p.kept&&p.season<c.season),best=new Map<string,Print>(),worth=(p:Print)=>value(p.shot,p.pos)
 for(const p of old){const k=p.h+'/'+p.season,b=best.get(k);if(!b||worth(p)>worth(b))best.set(k,p)}
 const stays=new Set([...used,...[...best.values()].map(p=>p.id)]);drop(old.filter(p=>!stays.has(p.id)).map(p=>p.id))
}
