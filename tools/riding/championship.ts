// A whole championship ridden by the scripted riders: how often it is won, how
// often there is a medal, and how many of the field are clear in each round.
// npx tsx tools/riding/championship.ts [n=12] [id=jump,short] [who=beginner,good,near]
import {advance,create,order,placeOf,programs} from '../../web/competition'
import {round,topHorse} from './round'
import {skills} from './players'
const o=Object.fromEntries(process.argv.slice(2).map(a=>a.split('=') as [string,string])),n=+(o.n??12)
console.log('| championship | rider | finished | won | medal | middle place | clear a round: the rider, the field |\n| --- | --- | --- | --- | --- | --- | --- |')
for(const id of (o.id??'jump,short').split(','))for(const who of (o.who??'beginner,good,near').split(',')){
 const p=programs.find(q=>q.id===id)!,places:number[]=[];let done=0,clean=0,rounds=0,theirs=0,ridden=0
 for(let seed=1;seed<=n;seed++){
  const s=create(id,seed%3,1000+seed*77)
  while(!s.ended){
   const c=p.stages[s.stage],r=round(c,skills[who],{traits:topHorse,fatigue:s.fatigue,seed:seed*31+s.stage})
   rounds++;if(!r.faults&&r.status===1)clean++
   advance(s,{status:r.status,score:r.faults,time:r.time},.5)
   for(const q of s.field)if(!q.player&&q.results.length===s.stage){ridden++;if(!q.results.at(-1)!.score)theirs++}
  }
  const me=s.field.find(q=>q.player)!;if(!me.out)done++
  places.push(me.out?99:placeOf(s,order(s).filter(q=>!q.out),me))
 }
 places.sort((a,b)=>a-b);const share=(k:number)=>Math.round(100*k/n)+' %'
 console.log(`| ${id} | ${who} | ${share(done)} | ${share(places.filter(q=>q===1).length)} | ${share(places.filter(q=>q<4).length)} | ${places[n>>1]} | ${Math.round(100*clean/rounds)} %, ${Math.round(100*theirs/ridden)} % |`)
}
