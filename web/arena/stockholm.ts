// Stockholm, the Olympic Stadium of 1912, in the week of the show in the middle of June.
//
// The ring is 79 by 65 m, a square end at the white tent across the lawn and a round one before the marathon gate, sand on a
// platform with green cloth all round it. The stands of brick and tarred wood close round it on three sides, their tiled roof just
// over the last bench. Plan, heights and light were taken from the outline in the map, a picture from the air and photograph 0056
// from the roof of the bow (arenas/real/stockholm/venue.md). Metres of the game.
import type {Setting} from './places'
import {lot} from './lived'
import {height,placeOf,type Building} from '../estate'
import {round as walk} from '../../content/small'
import {along,ribbon} from './real/ribbon'
import {gear,type Put} from './real/ringside'
import {vehicles} from './real/vehicles'
import {strolls,traffic,type Fleet,type Road} from './real/passing'
import {hallScreen} from './real/screen'
import type {Built,Stage} from './real/stage'
import {works} from './real/works'
import {aside,atHome,yard} from './real/yard'
import {Seating} from './london-tents'
import {carIn} from './stockholm-car'
import {battlements,forecourt,marathon,pictures,words} from './stockholm-gate'
import {at as seat,gang,inner,middle,outOf,sideAt,sky} from './stockholm-plan'
import {atWork,behind,bow,corners,floors,guests,interview,wallBoards} from './stockholm-show'
import {crest,panels} from './stockholm-signs'
import {cables,cover,inside,stand} from './stockholm-stands'
import {towers} from './stockholm-towers'
import {cream,town as fronts} from './stockholm-town'

function* whole(asked:Stage):Generator<undefined,Built,undefined>{
 const s=atHome(asked,15),L=inner.length,left=sideAt(60,-1),right=sideAt(60,1)
 // Close to the stands half of the sky is roof.
 const ground=yard(s,151,(x,_y,z)=>.40+.55*min(1,max(0,-outOf(x,z))/24));floors(s,ground.k);ground.end();yield
 // The horseshoe in five parts, so that what is behind the lens is not drawn: the sunny side, the bow left and right of the gate,
 // the side in the shade, and the two long ends behind the tent where nobody sits in this week.
 for(const [i,[from,to,full,far]] of ([[left-.01,middle-62,.90,false],[middle-62,middle-inside,.78,false],[middle+inside,middle+62,.72,false],[middle+62,right+.01,.86,false],[.2,left-.01,.34,true],[right+.01,L-.2,.38,true]] as const).entries()){
  const k=works(s,152+i,[1024,512]);k.k.shades.push(sky);stand(k.k,{from,to,seed:31+i*7,full,far});cover(k.k,i===1?from:i===2?middle:from,i===1?middle:to,far);k.end('Stand '+(i+1));yield}
 const over=yard(s,166);fronts(over.k.b,s.low);over.end();yield
 const door=works(s,160,[2048,256]);door.k.shades.push(sky);marathon(door.k);const vine=battlements(door.k);words(door.k);forecourt(door.k);cables(door.k,middle-64,middle+64);const wide=pictures(door.k);door.end('Marathon gate');aside(s).add(vine);yield
 const far=works(s,161,[512,256]),board=towers(far.k,s);far.end('Towers and arches');yield
 const tent=works(s,162,[1024,1024]),seats=new Seating(tent.k,s);guests(tent.k,s,seats);const own=corners(tent.k);interview(tent.k);tent.end('The guests');seats.end([0x23262b,0xdedcd4]);yield
 const show=works(s,163,[1024,512]);wallBoards(show.k);bow(show.k);behind(show.k);show.end('The week');yield
 const work=yard(s,164),G:Put[]=[],feet=atWork(work.k,s,G);work.end();gear(s,G);yield
 // 0060, 0061, 0067: the car of whoever gives the prize stands in the ring itself, where this class leaves room for it (stockholm-car.ts).
 const car=carIn(s.c);if(car){vehicles(aside(s),[{kind:'Hatchback',x:car.x,z:car.z,yaw:car.yaw+Math.PI/2,paint:0xe9eae8,dust:.10}],{low:s.low});feet.push([car.x,car.z,2.6])}yield
 // The way between the two banks of seats is never empty: people come up from the yard with a cup and look for their row.
 const gangway=(from:number,to:number)=>({way:Array.from({length:24},(_,i)=>{const [x,,z]=seat(from+(to-from)*i/23,7.42,0);return [x,z] as const}),y:gang+.012,n:11,wide:.45})
 strolls(s.sc,[gangway(left+4,middle-15),gangway(middle+15,right-4)],{low:s.low,seed:1912})
 const go=traffic(s.sc,streets,{low:s.low,ground:(x,z)=>{const p=placeOf('stockholm');return (p?height(p,x,z):0)+.10},lit:s.night?'night':s.evening?'dusk':undefined,sun:s.sun,fleet,seed:15})
 // The boards. Light panels all round: grey on the side in the sun, red in the bow, navy on the other side and before the tent.
 const f=s.floor,at=(x:number,z:number)=>along(f,x,z),b=yard(s,165),end=walk(f).length
 const runs=([[at(-39.4,58),at(-31,3),[1]],[at(-30.6,3),at(-3.6,-4.7),[2,3,2,5]],[at(7.3,-4.5),at(36,8),[2,3]],[at(36.3,8.4),at(39.4,58),[0,4,6,0,4]]] as const).map(([from,to,show])=>({from,to,show}))
 ribbon(s,b.k.b,f,{panels,h:.98,foot:.03,glow:.30,back:0x15201b,runs:[...runs,{from:at(33,60),to:min(end,at(-39.3,60)),show:[0,7,4,2,6,0,7,4,0,2]}].filter(r=>r.to>r.from)});b.end();yield
 return {step:q=>go(q[0]/120),screens:[...wide,...own,...board],board:hallScreen({aspect:2.05,side:0,bright:1.15,dark:'#12225a',colour:'#d3dbe8',title:'Grand Prix of Stockholm',crest}),things:feet.map(([x,z,r])=>({x,z,r,h:1.8}))}
}
const {min,max}=Math
// The two streets one sees from the roof and from the air, each lane as the map has it: Valhallavägen behind the marathon gate, with its
// trees between the lanes, and Lidingövägen along the sunny side. They meet at a light before the left end of the bow.
const fleet:Fleet=[['Wagon',30,[0x23262a,0xb9bdbf,0xe6e6e2,0x3b4652]],['SUV',22,[0x1e2124,0xe4e4e0,0x5a6066]],['Hatchback',18,[0xe6e6e2,0x8b9094,0x7a1f1c]],['Sedan',12,[0x1c1f23,0xc9b23a]],['minivan',6,[0xe8e8e4]],['Bus',6,[0xa8231f,0x2f5f9a]],['Lorry',6,[0xe8e6e0]]]
const streets:readonly Road[]=[
 {way:[[420,-172],[177,-146],[132,-140],[68,-130],[25,-124],[-37,-115],[-99,-106],[-240,-84]],lanes:[{off:0,n:5,speed:12.5},{off:3.2,n:4,speed:13.2}],stops:[{at:470,red:24,every:66}]},
 {way:[[-240,-40],[-161,-51],[-105,-59],[-70,-64],[-55,-66],[66,-83],[122,-91],[420,-128]],lanes:[{off:0,n:5,speed:12.8},{off:-3.2,n:4,speed:13.6}],stops:[{at:128,red:24,every:66,from:33}]},
 {way:[[-122,209],[-97,148],[-84,105],[-81,83],[-80,53],[-82,28],[-89,-17]],lanes:[{off:0,n:4,speed:12.2}],stops:[{at:205,red:30,every:66,from:12}]}]
// The houses one sees over the roofs: the concert hall in white concrete, the glass of the Royal College of Music, the long bow of the
// student houses in cream and peach and the tower with its chequered front, all on the left, and the red riding school between them. The survey makes the
// two of the college 34 metres high. Beside the tower, whose height is known, they are not quite twenty on 0056.
const brick=0,render=2,concrete=4,clay=7,gravel=9
const walls=(...c:number[])=>c.map(v=>[render,v] as const),flat=[[gravel,0xb3b1aa]] as const
const town=(b:Building):Building|undefined=>{
 if(b.n==='Flygeln')return {...b,h:19.9,r:0,own:{kind:-1,walls:[[render,0xe4e1d8]],trim:[0xdfdcd3],roofs:flat,deck:flat[0],storey:4.4}}
 if(b.n.startsWith('Kungliga Musik'))return {...b,h:20.2,r:0,own:{kind:4,walls:walls(0x6f8c7e),trim:[0xc9d2cc],roofs:flat,deck:flat[0],storey:4.2}}
 if(b.n==='Svea torn')return {...b,r:0,own:{kind:-1,walls:walls(0xb9b3a6),trim:[0x6f6a62],roofs:flat,deck:flat[0],storey:3}}
 const x=b.p[0],z=b.p[1];if(b.n==='O')return undefined
 if(x<-110&&z>70&&z<230&&b.k===1&&b.p.some((v,i)=>i%2===0&&v>-120))return {...b,h:cream-.4,r:0,own:{kind:2,walls:walls(0xcdbf9f),trim:[0xd8d3c6],roofs:flat,deck:flat[0],storey:3.2}}
 if(x<-140&&z>70&&z<230&&b.k===1)return {...b,r:0,own:{kind:2,walls:walls(0xc9a07c,0xb97a63,0xcdbf9f),trim:[0xd8d3c6],roofs:flat,deck:flat[0],storey:3}}
 // Their lifts, which the survey counts as houses.
 if(!b.n&&x>170&&x<232&&z>-20&&z<80&&b.h>20)return {...b,r:0,own:{kind:-1,walls:[[brick,0x5f463c]],trim:[0xb8ab98],roofs:flat,deck:flat[0],storey:3.7}}
 // The hospital and the school of sports to the right: dark red brick under red tiles.
 if(/^[A-Z]$/.test(b.n))return {...b,own:{kind:2,walls:[[brick,0x5f463c],[brick,0x694c40]],trim:[0xb8ab98],roofs:[[clay,0x7f4c3d]],deck:flat[0],storey:3.7,chimneys:0x5f463c}}
 if(b.n==='Ridhuset'||b.n==='Röda villan')return {...b,h:b.n==='Ridhuset'?13:9,r:1,own:{kind:2,walls:[[brick,0x8b5c47]],trim:[0xb9a792],roofs:[[clay,0x9a5440]],storey:4.2}}
 return b}
// The old trees round the bow, planted before the Games. On the right they look over the roof, on the left hardly (0106, 0070, 1061).
const planted=([[24,-53,24.5,'maple2+'],[33,-50.5,22.5,'oak2+'],[42.5,-46,25.5,'maple1+'],[52,-38,23,'oak1+'],[60.5,-29,24.5,'maple2+'],[36,-63,23,'oak0+'],[50,-56,25,'maple1+'],[66,-12,20.5,'oak2+'],[-19,-61,15.5,'oak1+'],[-45,-55,14,'maple2+'],[-66,-22,11.5,'oak2+'],[1.5,-76,18,'oak1+'],[-9,-72,16,'maple1+'],[11,-80,17,'maple2+'],
 // The wood on the rise between the stadium and the hospital hides all of it but the roofs (1043, 0237).
 [74,2,15,'maple1+'],[82,14,16.5,'oak1+'],[76,24,14,'birch1+'],[90,28,17.5,'maple2+'],[99,40,18,'oak2+'],[84,42,15.5,'oak0+'],[107,53,17,'maple1+'],[96,60,16.5,'birch2+'],[118,66,16,'oak1+'],[108,76,17.5,'maple2+'],[90,76,15,'oak2+'],[119,90,16.5,'oak0+'],[100,95,17,'maple1+'],[84,100,16,'oak1+'],[116,108,18,'maple2+'],[92,118,17,'birch1+'],[78,128,16,'oak2+'],[110,20,14.5,'oak1+'],[124,34,13.5,'maple1+'],[104,-14,16,'oak2+'],[90,-28,18,'maple2+'],[112,2,14,'birch2+'],[80,-14,17,'oak0+'],[122,48,15,'oak2+']] as const).map(([x,z,h,name],i)=>({kind:'olive' as const,name,x,z,h,w:h*(.66+.12*lot([i,1,33])),yaw:6.3*lot([i,2,33]),tint:.74+.2*lot([i,3,33])}))
export const stockholm:Setting={fair:null,whole,land:{town,plants:planted,keep:(x,z)=>!(Math.abs(x)<66&&z>-40&&z<190),carve:(x,z,y)=>Math.abs(x)<66&&z>-40&&z<190?-.9:y}}
