// Who plays a rider whom nobody has drawn. A name always gets the same body, face, skin, hair and
// jacket, so whoever is seen in close-up before the jump-off is known again at the
// prize-giving. Halvard, Luana and Valentin come as themselves.
import {dice,nations,pickOf} from '../../content/people'
import {stock,type Rider} from '../../content/wardrobe'
import {riderOf} from '../people/ride-rivals'
import {pronounOf} from '../show/pronouns'
import {likeOf} from './kin'

// Skin and hair that people of a country often have, from fair to deep. Riders come from
// everywhere, so one in eight has what the dice say.
type Tones={skin:readonly [number,number],hair:readonly string[]}
const north:Tones={skin:[0,1.2],hair:['blonde','ash','brown','chestnut','dark']},middle:Tones={skin:[.3,1.8],hair:['brown','dark','chestnut','ash']}
const south:Tones={skin:[1.2,2.6],hair:['dark','black','brown']},deep:Tones={skin:[2.2,3.8],hair:['black','dark']},isles:Tones={skin:[0,.9],hair:['auburn','auburn','chestnut','brown','dark']}
const tones:Record<string,Tones>={IRL:isles,GBR:isles,DEN:north,NOR:north,SWE:north,FIN:north,NED:north,GER:middle,POL:middle,BEL:middle,AUT:middle,SUI:middle,FRA:middle,CAN:middle,USA:middle,AUS:middle,NZL:middle,
 ESP:south,ITA:south,POR:south,GRE:south,MEX:deep,BRA:deep,QAT:deep,UAE:deep,JPN:{skin:[.7,1.5],hair:['black']}}
// Cloth that is really seen in a ring.
const cloth=['#1d3f86','#6e1019','#8b9097','#10382f','#a01c22','#1c4f5c','#101f3d','#4c1f3a']
const landOf=(name:string)=>{const last=name.slice(name.indexOf(' ')+1);return Object.keys(nations).find(k=>nations[k].last.split(' ').includes(last))}

export type Cast={who:number,kit:Rider}
// player: the number of the rider whom the player rides. Nobody meets a twin if a second body will do.
// not: the faces that stand beside this one already, as whoOf() writes them.
export function castFor(name:string,player=-1,team?:string,not:readonly string[]=[]):Cast{
 const own=riderOf(name);if(own)return own
 const r=dice('face',name),sex=pronounOf(name),land=team??landOf(name)??'',tone=tones[land]??middle
 // Two of the three figures are women and one is a man.
 const women=[0,2].filter(n=>n!==player),bodies=sex==='he'?[1]:sex==='she'?women:[...women,...(player===1?[]:[1])],first=pickOf(r,sex==='he'?[1]:sex==='she'?[0,2]:[0,1,2]),who=bodies.includes(first)?first:bodies[0]
 const t=r(),stray=r()<.125,skin=stray?t*5:tone.skin[0]+t*(tone.skin[1]-tone.skin[0]),hair=stray?skin>2.6?'black':pickOf(r,middle.hair):pickOf(r,tone.hair),jacket=pickOf(r,cloth),number=100+Math.floor(r()*250)
 return {who,kit:{...stock.riders[who],name,team:land,number,skin:skin.toFixed(2),hair,jacket,collar:'#151313',vest:'#151313',silk:jacket,like:likeOf(name,who,land,skin,not.filter(q=>q.startsWith(who+' ')).map(q=>+q.slice(2)))}}
}
export const whoOf=(c:Cast)=>c.who+' '+(c.kit.like??0)
