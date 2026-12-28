// Every show has one look: one house round the whole ring, one colour, the firms of the town
// together in one place. The letters can be read, and a rider who travels on to the next show
// of the season does not find the same boards there. Run: npx tsx tests/arenas/show-boards.test.ts
import assert from 'node:assert/strict'
import * as T from 'three'
import {stops} from '../../content/circuit'
import {calendar,places} from '../../content/season-plan'
import {floorAt} from '../../content/small'
import {enclosure} from '../../web/perimeter'
import {bandOf} from '../../web/arena/show-boards'
import {boardsAt,houseOf} from '../../web/arena/sponsors'
import {hedged,stock} from '../../web/arena/ring-boards'
const lum=(c:string)=>{const q=new T.Color(c);return .2126*q.r+.7152*q.g+.0722*q.b},lab=(c:string)=>{const q=new T.Color(c),f=(v:number)=>Math.cbrt(v),[l,m,s]=[f(.4122*q.r+.5363*q.g+.0514*q.b),f(.2119*q.r+.6807*q.g+.1074*q.b),f(.0883*q.r+.2817*q.g+.6300*q.b)];return [.2105*l+.7936*m-.0041*s,1.9780*l-2.4286*m+.4506*s,.0259*l+.7828*m-.8087*s]}
const apart=(a:string,b:string)=>{const p=lab(a),q=lab(b);return Math.hypot(...p.map((v,i)=>v-q[i]))}
const names=new Set<string>(),seen:string[]=[]
let least=99
for(const site of stops.keys()){
 const h=houseOf(site),at=stops[site].name,all=boardsAt(site),a=lum(h.paper),b=lum(h.ink),contrast=(Math.max(a,b)+.05)/(Math.min(a,b)+.05)
 least=Math.min(least,contrast);assert(contrast>4.5,`${at}: ${h.name} cannot be read, ${contrast.toFixed(1)}`)
 assert(!names.has(h.name),at+': the house has a ring already');names.add(h.name)
 assert.equal(all.length,5,at);assert(all.every(s=>s.paper===h.paper&&s.ink===h.ink),at+': a board in a colour of its own')
 if(!seen.some(c=>apart(c,h.paper)<.05))seen.push(h.paper)
 // A hall or a ground built after the real one has the boards that stand there (web/arena/real).
 if(stops[site].real)continue
 // The town stands in one place. Everywhere else is the name of the house. A ring that is built after its photographs hangs its own boards
 // (web/arena/real/ribbon.ts), in the order in which they hang there.
 if(stops[site].real)continue
 const f=floorAt(site),town:string[]=[]
 for(let side=0;side<4;side++)for(const {count} of enclosure(side,f.gate,f))for(let j=0;j<count;j++)if(!hedged(stock(site),j,count)&&bandOf(site,side,j,count)>3)town.push(side+' '+j)
 assert(town.length>1&&town.length<5&&town.every(t=>t[0]==='0'),at+': the firms of the town stand at '+town)
}
assert(seen.length>=12,'only '+seen.length+' colours in all rings')
// Any show of one week, and any of the next.
const siteOf=(place:string)=>places[place as keyof typeof places].site??-1,pairs=new Set<string>()
for(const season of [1,4,7]){const list=calendar(season);for(const p of list)for(const q of list)if(q.week===p.week+1||q.week===p.week){const [i,j]=[siteOf(p.place),siteOf(q.place)];if(i>=0&&j>=0&&i<j)pairs.add(i+' '+j)}}
assert(pairs.size>60,'the calendar was not read')
const alike=[...pairs].map(t=>t.split(' ').map(Number)).map(([i,j])=>({at:stops[i].name+' and '+stops[j].name,d:apart(houseOf(i).paper,houseOf(j).paper)})).sort((p,q)=>p.d-q.d)
assert(alike[0].d>.03,alike.filter(p=>p.d<=.03).map(p=>p.at+' '+p.d.toFixed(3)).join('; ')+' have the same boards')
console.log(`${names.size} houses in ${seen.length} colours, the weakest contrast is ${least.toFixed(1)}, ${pairs.size} journeys, the nearest pair is ${alike[0].at}`)
