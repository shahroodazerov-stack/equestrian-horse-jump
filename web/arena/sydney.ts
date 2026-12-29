// Sydney: the main arena of the equestrian centre at Horsley Park, forty kilometres west of the harbour, dug into a hill beside the
// motorway for the summer of 2000 and still ridden on every October. Sand in a hollow of grass, one long stand, gum trees behind a
// road full of lorries. Every measure comes from photographs and an aerial picture (arenas/real/sydney/venue.md).
import {height,placeOf} from '../estate'
import {group} from '../mesh'
import type {Setting} from './places'
import {atWork} from './real/crew'
import {strolls,traffic,type Fleet,type Road} from './real/passing'
import type {Built,Stage} from './real/stage'
import {grounds,roadAt,wallHead} from './sydney-bank'
import {Signs} from './sydney-signs'
import {stand} from './sydney-stand'
import {yard} from './sydney-yard'

// Cloths on the wall on the left and at the far end: from, to, height of their upper edge.
const hung=[[-50.09,-2.6,-49.87,-8,'blue'],[-48.96,-30.4,-48.55,-36.6,'park'],[-49.85,19.8,-50.03,14.6,'navy'],[13,-70.41,19,-70.05,'park'],[-31,-69.36,-25.4,-70.13,'navy']] as const
// The sand road on top of the bank, driven slowly all day, and the road of the centre behind the paddock, from the map. On the left here.
const top=(p:readonly [number,number])=>roadAt(p[0])+.05
const round_=[[-74.2,95],[-74.2,74],[-74.6,45],[-75,10],[-74.3,-18],[-72.6,-52],[-70.5,-70],[-66.5,-81],[-58.7,-89],[-48,-93.4],[-30,-95.3],[0,-95.8],[22,-95.1],[41,-93.2],[53,-90],[61.5,-83],[66.9,-76],[71,-63],[72.6,-51],[73.2,-41],[73.4,0],[73,50],[70,95]] as const
const fleet:Fleet=[['Pickup',34,[0xeeeeec,0xe2e3e1,0x8d9496,0x2b2f33,0x7a2420]],['SUV',26,[0xeeeeec,0x9aa0a2,0x24282c,0x6b1f1d]],['Offroad',12,[0xcfc8b2,0xe6e6e2,0x566052]],['Wagon',12,[0xb5babc,0x2f4a3c]],['Hatchback',8,[0xe9eaea,0x2d4a78]],['Lorry',8,[0xe9e8e2]]]
const streets:readonly Road[]=[
 {way:round_,y:(x,z)=>top([x,z]),lanes:[{off:-1.2,n:2,speed:4.6},{off:1.2,back:true,n:2,speed:5.2}],dust:.35},
 {way:[[118,-53],[118,-66],[115,-86],[101,-97],[95,-107],[86,-106],[62,-117],[46,-123],[29,-127],[3,-130],[-23,-128],[-39,-125],[-53,-121],[-69,-112],[-82,-105],[-92,-127],[-118,-150]],lanes:[{off:-1.4,n:4,speed:8.5},{off:1.4,back:true,n:4,speed:8}],dust:.18},
 {way:[[172,31],[145,32],[140,14],[118,-40],[118,-53]],lanes:[{off:-1.3,n:2,speed:7},{off:1.3,back:true,n:2,speed:7}]}]
// Without its landscape (in a test of the stands alone) the ground is flat.
const level_=(x:number,z:number)=>{const p=placeOf('sydney');return p?height(p,x,z):0}
function* whole(s:Stage):Generator<undefined,Built,undefined>{
 const q=new Signs();grounds(s,q);yield
 for(const [x0,z0,x1,z1,k] of hung){const l=Math.hypot(x1-x0,z1-z0),n=[-(z1-z0)/l,(x1-x0)/l];q.hang((t,y)=>[x0+(x1-x0)*t+n[0]*.09,wallHead-.05+y,z0+(z1-z0)*t+n[1]*.09],1.02,k,s.low)}
 stand(s,q);yield
 const {screen,things}=yard(s,q);q.print.into(group(s.sc),'Cloths');yield
 // On show days the whole village walks round on that road, along its inner edge.
 const y=(x:number,z:number)=>top([x,z]);strolls(s.sc,[{way:round_.slice(2,9).map(([x,z])=>[x+2.6,z+.9] as const),y,n:8,wide:.7},{way:round_.slice(8,16).map(([x,z])=>[x,z+2.7] as const),y,n:9,wide:.7},{way:[[70.4,-34],[70.4,40]],y,n:4,wide:.8}],{low:s.low,seed:26})
 const go=traffic(s.sc,streets,{low:s.low,ground:(x,z)=>level_(x,z)+.10,lit:s.night?'night':s.evening?'dusk':undefined,sun:s.sun,fleet,seed:27,earth:0xc2a883})
 return {screens:[screen],things:[...things,...atWork(s)],step:q=>go(q[0]/120)}
}
// Brick houses under tiles and long sheds of sheet along the road to the south, as Western Sydney builds them.
const render=2,brick=0,sheet=6,clay=7
// The gums behind the road at the far end and on the left. Photographs from the stand show two things: single tall ones between the road
// and the paddock, in twos and threes with sky between them, on the left and on the right, none in the middle; and a long way behind
// them the closed wood on the next rise, half as high to the eye and even along its top.
const lot=(i:number,k:number)=>{const v=Math.sin(i*127.1+k*311.7)*43758.5453;return v-Math.floor(v)}
// How wide each of the three grows for its height.
const wide={gum2:.72,gum3:.56,gum4:.84}
type Gum=keyof typeof wide
// No two crowns there have one green. Out of ten, three have gone brown at the tips, three are olive, two grey and two so dark that they
// stand black before the others. Measured on 0865.
const greens=[[1.75,1.03,.70],[1.64,1.04,.72],[1.62,1.08,.82],[1.22,.92,.66]] as const
const leafOf=(i:number):[number,number,number]=>{const g=greens[[0,0,0,1,1,1,2,2,3,3][Math.floor(10*lot(i,8))]],q=.80+.40*lot(i,9);return [g[0]*q,g[1]*q,g[2]*q]}
// A round one that has grown up between others is drawn out to three quarters of that.
const gum=(name:Gum,x:number,z:number,h:number,i:number)=>({kind:'olive' as const,name,x,z,h,w:h*wide[name]*(name==='gum4'&&h>8.5?.80:1)*(.92+.2*lot(i,5)),yaw:6.3*lot(i,6),tint:.78+.34*lot(i,7),dye:leafOf(i)})
// Behind the fence at the gate stand none of the gums but dense dark crowns, planted there when the place was built (photograph 0053).
const shady=([[20,84,12.5],[12.5,79,10.8],[5,86,14],[-3.5,80.5,11.6],[-11.5,88,14.4],[-19,82,12.2],[28,93,13],[16,98,15],[-1,99,15.4],[-17,99,14]] as const).map(([x,z,h],i)=>({kind:'olive' as const,name:'oak'+(1+i%2)+'+',x,z,h,w:h*(.86+.22*lot(i,41)),yaw:6.3*lot(i,42),tint:.95+.3*lot(i,43),dye:[1.18+.2*lot(i,44),1.30+.2*lot(i,45),1.02] as [number,number,number]}))
// x, z and height of those that stand alone, from the photographs of 2024 and the aerial picture.
const lone:readonly (readonly [Gum,number,number,number])[]=[
 ['gum4',-96,-126,17.5],['gum3',-88.5,-122,13.5],['gum2',-101,-133,14],['gum4',-91,-119.5,6.5],['gum4',-79,-124,13.2],['gum2',-74.5,-128,12.4],['gum4',-66,-121.5,13.8],['gum4',-62,-124,7.2],
 ['gum4',-56,-127,12.6],['gum3',-50.5,-123,11.8],['gum4',-47,-120.5,6],['gum2',-42,-131,12.8],['gum4',-33.5,-125,12.2],['gum4',-24,-129,8.4],['gum3',-13,-137,10.6],['gum4',12,-142,8],
 ['gum4',44,-133,10.8],['gum2',57,-128,13.6],['gum4',61.5,-123.5,15.6],['gum2',66,-129,16.2],['gum3',70.5,-124,14.8],['gum4',64,-120.5,7.4],['gum4',77,-126,12.4],['gum3',84.5,-122.5,14.4],['gum4',89,-128,12],
 ['gum2',98,-124,13.8],['gum4',103,-120.5,7],['gum4',109,-127,13],['gum2',117,-123,14.6],['gum4',126,-126,12.8]
]
const belt=[...lone.map(([name,x,z,h],i)=>gum(name,x,z,h,i+400)),
 // The wood on the rise.
 ...Array.from({length:118},(_,i)=>{const u=lot(i,1),deep=lot(i,2),young=i%5===4;return gum(young||i%5<2?'gum4':i%5===2?'gum3':'gum2',-205+410*u,-196-46*deep-14*Math.sin(u*5+1),young?6.5+3*lot(i,3):10.5+3.6*lot(i,3)+1.5*deep,i)}),
 // Up the road on the left they stand closer.
 ...Array.from({length:62},(_,i)=>{const deep=lot(i,22),young=i%4===3;return gum(young||i%4===1?'gum4':i%4===2?'gum2':'gum3',-99-40*deep,-108+146*lot(i,21),young?4.5+4.5*lot(i,23):(10.5+7*lot(i,23)**1.5)*(.86+.2*deep),i+200)})]
const brush=Array.from({length:90},(_,i)=>{const u=lot(i,11),h=1.0+1.7*lot(i,12)**2;return {kind:'scrub' as const,x:-130+258*u,z:-121-34*lot(i,13)-9*Math.sin(u*7),h,w:h*1.2,yaw:6.3*lot(i,14),tint:.6+.35*lot(i,15)}})
export const sydney:Setting={fair:null,whole,land:{pit:[56,74],plants:[...belt,...shady,...brush],
 house:{kind:1,walls:[[brick,0xa06a50],[brick,0x8c5a44],[render,0xddd3bf],[brick,0xb18666]],roofs:[[clay,0x8a5140],[sheet,0x7f8b8e],[clay,0x5d4a43]],trim:[0xefece2],storey:2.8,pitch:.42},
 office:{kind:0,walls:[[render,0xe2d8c2],[sheet,0xc9cbc4]],roofs:[[sheet,0xb8bfbf]],trim:[0xe9e8e1],storey:3.6,pitch:.12}
}}
