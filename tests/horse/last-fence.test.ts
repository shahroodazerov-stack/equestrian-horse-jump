// The last fence does not look like the first. In a round in the ring he loses a third of his strength,
// and it shows: with every quarter of the round he carries his neck lower, and less so in front of a
// fence, where he takes himself together, than between two.
import {strict as ok} from 'node:assert'
import {coursesAt} from '../../content/circuit'
import {blank} from '../../web/horse/reactions'
import {ridden} from '../../web/horse/life'
import {St} from '../../content/ride-events'
const c=coursesAt(1)[0],none={look:0,jig:0},where={c,stood:0,rung:99}
// How low the neck is and how much he heaves, over half a minute, with so much of his strength gone.
function at(gone:number,near=0,land?:typeof c){
 const s=new Float32Array(200);s[4]=6;s[6]=3;s[11]=.8;s[12]=gone;s[St.Tank]=1-gone;s[36]=near
 let neck=0,heave=0;for(let i=0;i<300;i++){const m=blank();ridden(m,i/10,1,s,1,none,land?{...where,c:land}:where);neck+=m.neck/300;heave+=m.heave/300}
 return {neck,heave}
}
const quarters=[0,.09,.18,.27,.35].map(g=>at(g))
for(let i=2;i<quarters.length;i++){ok.ok(quarters[i].neck<quarters[i-1].neck-.01,'His neck comes down');ok.ok(quarters[i].heave>quarters[i-1].heave,'He heaves more')}
const drop=quarters[0].neck-quarters[4].neck;ok.ok(drop>.07&&drop<.14,'At the last fence '+drop.toFixed(3))
ok.ok(at(0,1).neck-at(.35,1).neck<drop*.75,'In front of a fence he takes himself together')
console.log('The neck at the last fence is',drop.toFixed(3),'rad lower than at the first, and nothing in the riding differs')
