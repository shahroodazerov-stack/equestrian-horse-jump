// What it costs and what it brings to say goodbye to a horse in time: six careers of six years
// at each level, with a first horse that is twelve when they begin.
//   npx tsx tools/career/farewells.ts plain|stops [years older]
// plain keeps every horse as long as it goes, stops leads each one out at seventeen.
import {play} from './play'
import * as K from '../../web/career'
const [mode='plain',older='4']=process.argv.slice(2)
for(const level of ['weak','fair','strong'] as const){
 const out:number[][]=[],rows:string[]=[];let led=0,paid=0,old=0,starts=0
 for(let seed=1;seed<=6;seed++){
  const r=play({seed,level,seasons:6,...(mode==='stops'?{stops:17}:{}),on:{season(at,s){if(s===1)for(const h of at.career.state!.horses.slice(0,1))h.age+=+older},farewell(_,h,sum){led++;paid+=sum;rows.push(seed+' '+h.name+' '+h.age+' €'+sum)},round(f,at){starts++;if(at.career.state!.horses.find(h=>h.id===f.h)!.age>14)old++}}} as never)
  const y=r.career.state!,b=y.books;out.push([r.career.cash,b.at(-1)!.rank||400,b.reduce((n,q)=>n+q.wins,0),b.reduce((n,q)=>n+q.starts,0),b.reduce((n,q)=>n+q.clear,0),y.gone.filter(g=>g.why==='Retired to the field').length])
 }
 const mid=(i:number)=>{const l=out.map(q=>q[i]).sort((a,b)=>a-b);return (l[2]+l[3])/2},sum=(i:number)=>out.reduce((n,q)=>n+q[i],0)
 console.log(mode,level,'cash',mid(0),'rank',mid(1),'wins',sum(2),'starts',sum(3),'clear',sum(4),'field',sum(5),'rounds over 14 years',old,'of',starts,'led out',led,'paid',paid,rows.join('; '),'| cash each',out.map(q=>q[0]).join(' '),'rank each',out.map(q=>q[1]).join(' '))
}
