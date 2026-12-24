// What the photographer offers on Monday, what one costs, and what becomes of the others.
import type * as K from '../../career'
import {weekend} from '../monday'
import {results} from '../memory'
import type {Memory} from '../facts'
import {firsts} from './firsts'
import {value} from './moments'
import {all,drop,keep,urlOf,type Print} from './store'

// What one costs, by the stars of the show. The photographers of the big ones ask more.
export const price=(level:number)=>[25,30,35,40,50,60][level]??60
// How the class ended for him, once it is over.
const placed=(m:Memory,p:Print)=>results(m,{h:p.h,from:p.at,to:p.at}).filter(r=>r.cls===p.cls&&r.tall===p.tall).at(-1)
// Up to three from the show of the weekend, and no fence or kind twice if there is
// something else. One of a round in which something was new lies first and says so, the
// others lie in the order in which they were taken. Those of older shows that nobody
// bought are thrown away.
export function offered(c:K.Career,m:Memory):Print[]{
 const at=weekend(c),mine=all(c).filter(p=>!p.kept)
 if(!c.state?.visit)drop(mine.filter(p=>p.at!==at).map(p=>p.id))
 if(at===undefined||all(c).some(p=>p.kept&&p.at===at))return []
 const rest=mine.filter(p=>p.at===at&&urlOf(p)).map(p=>{const r=placed(m,p);return {p,n:value(p.shot,r?.pos,r?.of)}}).sort((a,b)=>b.n-a.n||a.p.made-b.p.made),out:Print[]=[],news=firsts(m,rest)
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
 keep(p.id,{kept:n,...(r?.pos?{pos:r.pos,among:r.of}:{}),...(p.first?{first:p.first}:{})});drop(all(c).filter(q=>!q.kept).map(q=>q.id));return true
}
