// Every cross-country fence is a landmark. A rider at a gallop has to see from a
// hundred metres what is coming, so each one has wings of its own idea, tall
// banners, red on the right and white on the left, a mown approach and people
// who have come to watch it. What the horse has to jump stays as it is: nothing
// solid stands between the flags, in the run-up or where a horse lands.
import * as T from 'three'
import {rand} from '../mesh'
import {aside,waterAt} from '../../content/country'
import type {Course,Gate} from '../../content/courses'
import {sow,type Kind} from '../flora'
import {cast,roster,type Person} from '../crowd'
import {plainShape,shapeFrom,type Shape} from '../engine/kept'
import {fencesOf} from './drafts'
import {joinCorners} from '../view/corners'
import {Kit,L,type C} from '../wild-houses'
import {crafted,solidOf,withSolid} from './crafted'
import {relief,type Relief} from '../wild-relief'
import * as W from './wings'
import {hang,type Banner} from './banners'
import {breadth} from './ground-steps'
import * as Q from './low-wings'
import * as N from './true-wings'
import {greats} from './great-fences'
import {ashore,bank,dry} from './ashore'
import {breadthOf,placeProp,tellProps,type Told} from './props'
import {inStream,streamy} from './streams'
import {ringKeep} from './gneiss'

// The flags stand .30 outside the judged width. Wings begin there.
export const gap=.30
const slateC:C=[.10,.105,.115]
// An idea: its name, its wings, whether it spans the fence, how much larger than drawn, and what stands behind it.
type Idea=readonly [name:string,wing:W.Wing,over?:boolean,size?:number,behind?:W.Wing]
// At sixty metres a thing of three metres is a dot between the ears. Wings are half as large again as life.
const grown=1.5
// A wing tells the same story as the body between the flags and never says it twice: a still beside the casks, the
// limestone that makes the water beside the bourbon, the wagon in the paint of the one that is jumped.
const own:Record<string,readonly Idea[]>={
 // Burghley has 22 fences and as many ideas. They follow the names in content/country.ts.
 autumn:[['Cider press',W.vats([.225,.165,.108]),false,1.55,W.firScreen()],['Picnic',W.parasols(),false,1.5,W.yewScreen()],['Harvest wagons',W.haywagon([.10,.17,.10],[.52,.055,.025]),false,1.45,W.firScreen()],['Apple store',W.barnOver(undefined,[.255,.190,.125]),true],['Apple baskets',W.baskets(),false,1.6,W.yewScreen(undefined,undefined,1.62)],['Yew gate',W.yewArch(),true],['Trout',W.trout([.085,.120,.075],[.80,.58,.34]),false,2.1,W.yewScreen(undefined,undefined,1.62)],['Woodshed',W.woodshed(),false,1.45,W.firScreen()],['Owls',W.owls(),false,1.6,W.firScreen()],['Lychgate',W.gableOver([.52,.44,.30],[.40,.27,.14]),true,1.18,W.yewScreen(undefined,undefined,1.45)],['Bee skeps',W.skeps(),false,1.7,W.yewScreen()],['Red squirrels',W.squirrels(),false,1.7,W.firScreen([.022,.042,.018],1.75)],['Stag gate',W.stagPiers(),false,1.85,W.yewScreen(undefined,undefined,.62)],['Battlements',W.turrets([.56,.46,.31]),false,1.7,W.yewScreen([.020,.044,.013],undefined,1.62)],['Urns',W.urns(),false,1.6,W.yewScreen()],['Wheelwright',W.wheels([.40,.335,.235],[.36,.050,.025]),false,1.08,W.yewScreen(undefined,undefined,1.62)],['Shepherd',W.hut([.50,.60,.52]),false,1.4,W.yewScreen()],['Swans',W.swans(),false,1.6],['Giant pumpkins',W.pumpkins(),false,.82,W.paleScreen()],['Dovecotes',W.dovecotes(),false,1.6,W.yewScreen()],['Yew garden',W.topiary(),false,1.6,W.wallScreen()],['Garland arch',W.archOver(),true,1,W.yewScreen()]],
 alps:[['Ranch gate',W.ranchOver(),true],['Pine trunks',W.trunks([.19,.115,.070],[.70,.50,.29]),false,1.08],['Trout',W.trout([.16,.20,.17],[.66,.44,.33])],['Sheep wagon',W.sheepwagon()],['Hay wagon',W.haywagon([.36,.075,.035],[.62,.50,.16],[.40,.335,.150]),false,1.15],['Owls',W.owls(false,[.30,.20,.105],[.46,.37,.245])],['Woodshed',W.woodshed([.16,.10,.065],[.66,.47,.27])],['Elk',W.stags([.50,.36,.20])],['Wagon wheels',W.wheels([.46,.34,.17],[.42,.10,.04]),false,1.05]],
 jungle:[['Fruit boat',W.fruitBoat()],['Fruit by the road',N.roadside(),false,1.12],['Thatched stall',W.huts()],['Heliconias',N.heliconias(),false,1.12],['Gate of palm thatch',W.gableOver([.42,.31,.15],[.40,.27,.14],L.thatch),true],['Parasols',W.parasols([.70,.50,.06],[.04,.22,.24])],['Fallen giant',N.buttressed(),false,1.15],['White urns',W.urns([.68,.66,.60])],['Orchid trunks',W.orchids()],['Mango boat',W.fruitBoat([.46,.070,.025],[.68,.50,.10],[[[.62,.10,.02],[.70,.34,.03]],[[.20,.34,.03],[.52,.45,.05]],[[.72,.42,.03],[.66,.16,.02]]])]],
 // The bright things of the seaside twice over, each time in other paint, and never the same two in a row.
 shore:[['Lighthouse',W.lighthouse(),false,1.7],['Tan sails',W.sails(),false,1.6],['Beach huts',W.beachhuts(),false,1.6],['Net loft',W.barnOver([.36,.13,.06],[.06,.056,.052],[[.70,.20,.02],[.66,.64,.58]]),true],['Blue sails',W.sails([.06,.16,.30],[.50,.08,.03]),false,1.7],['Parasols',W.parasols([.68,.66,.60],[.05,.17,.33]),false,1.5],['Swans',W.swans(),false,1.7],['Brancaster casks',W.casks([.30,.25,.19]),false,1.6],['Striped tower',W.lighthouse(),false,1.8],['White sails',W.sails([.66,.64,.58],[.05,.14,.11]),false,1.7],['Blue huts',W.beachhuts([[.05,.19,.33],[.62,.12,.05],[.66,.42,.05],[.06,.24,.17]]),false,1.6],['Boathouse',W.gableOver([.26,.21,.13],[.30,.235,.165],L.thatch),true],['Tan luggers',W.sails([.46,.11,.035],[.028,.026,.025]),false,1.6],['Red parasols',W.parasols([.68,.66,.60],[.46,.035,.025]),false,1.5],['Anchors',W.anchors(),false,1.5],['Brick piers',W.piers([.43,.175,.095]),false,1.7]],
 blossom:[['Stone lanterns',W.lanterns(),false,1.12],['Sake barrels',W.casks([.60,.52,.38],[.64,.56,.42]),false,1.02],['Red parasols',W.parasols([.56,.05,.025],[.60,.075,.03])],['Farm gate',W.gableOver([.24,.20,.145],[.115,.080,.052],L.thatch),true],['Clipped pines',W.topiary([.045,.085,.028])],['Cranes',W.swans([.72,.71,.68])],['Blossom arch',W.archOver([.080,.130,.035],[[.72,.42,.50],[.74,.62,.64]],[.50,.045,.02]),true],['Tea jars',W.jars([.10,.17,.17]),false,1.0]],
 lavender:[['Aqueduct',W.archesOver([.50,.37,.235]),true],['Amphoras',W.jars()],['Wine vats',W.vats([.38,.21,.10],true)],['Cypress and stone',W.cones()],['Lemon baskets',W.baskets([[.74,.56,.05],[.72,.50,.03],[.40,.44,.06]])],['Garden urns',W.urns([.58,.45,.30])],['Wine cart',W.haywagon([.42,.10,.035],[.60,.42,.12],[.26,.20,.36])],['Gate piers',W.piers([.55,.42,.28],'urn')],['Parasols',W.parasols([.68,.62,.47],[.50,.30,.10])]],
 heather:[['Copper still',W.still()],['Castle gate',W.turrets([.34,.335,.32],[.05,.12,.34])],['Whisky casks',W.casks([.36,.205,.10])],['Stags',W.stags([.52,.40,.25])],['Lych roof',W.gableOver(slateC,[.38,.27,.16]),true],['Cairns',W.cairns()],['Salmon',W.trout([.12,.15,.17],[.60,.46,.40])],['Larch trunks',W.trunks([.20,.125,.080],[.68,.44,.25]),false,1.08],['Owls',W.owls(false,[.255,.175,.105],[.42,.33,.215])]],
 bluegrass:[['Burley tobacco',N.burley(),false,1.15],['Limestone piers',W.piers([.50,.46,.38])],['White dovecotes',W.dovecotes()],['Hay wagon',W.haywagon([.42,.05,.03],[.68,.66,.60],[.40,.335,.150]),false,1.15],['Rose arch',W.archOver([.055,.115,.024],[[.56,.022,.03],[.60,.05,.07]]),true],['Horse barn',W.barnOver([.055,.085,.070],[.68,.66,.60],[[.50,.03,.02]],L.shingle),true],['Box garden',W.topiary([.040,.090,.024])],['Bourbon barrels',W.casks([.42,.235,.11])],['Wagon wheels',W.wheels([.68,.66,.60],[.05,.16,.10]),false,1.05]]
}
// What stands left and right of each fence, as a course builder writes it on his list. One pair a fence.
// I the idea in its full size, O the idea spans the fence, G the great one with its small answer g on the other side (where it can be seen past the rider), T a tree in the
// place of a wing, R what runs away from the flag (a hedge, a wall, split rails), 1 to 4 something low, a point nothing.
const list:Record<string,string>={
 autumn:'I2 TI I. O. 3R O. Gg T. 4I R2 I. .I I3 RI 1. .I TI I. I. .R T. O.',
 alps:'O. I1 T2 .I I. R3 T. Gg I. 1R I2 T. 3I I4 .T IR I. 4. T1 .I I. R2 3I I1',
 jungle:'I1 .I R2 I3 O. TI gG T. I. 2I I. .R I1 3T R. I2 I. .3 I. TI I1 T. 1I R2 O.',
 shore:'I1 .I R2 O. I. 3I Gg I. I1 I. R3 .R I2 .I I. I1',
 blossom:'I1 .T I2 O. R. 3I gG I. TI I. R1 T. I2 .I 3R I. T1 I. 2I R. .I I3 O. T. I1',
 lavender:'O. I1 TI .2 I. R3 Gg I. 1I T2 I. .I I. 3R I1 TI R. 2. .T I3 T. I. RI I2',
 heather:'I1 .I T2 I3 O. I. Gg T. I2 R. I. 1I 3. TR .I I1 2I .T I3 R. I. TI O.',
 bluegrass:'I1 .I T2 I. O. 3R Gg I. 1I T. I3 R. .I 2. O. I1 TI I. R2 3I .T I. O.'
}
export const pairOf=(c:Course,g:Gate)=>(list[c.land??'']??'').split(' ')[g.num-1]??'I.'
const red_:C=[.50,.035,.02]
// The low things of a land, 1 to 4, and what runs away from a fence there.
const quiet:Record<string,{low:readonly W.Wing[],run:W.Wing,trees:readonly (readonly [string,number])[]}>={
 autumn:{low:[Q.felled(),Q.barrow(),Q.trough(),Q.straws()],run:Q.hedgeRun([.33,.155,.058],{ball:[.030,.062,.018]}),trees:[['oak0',14.5],['maple1!',13],['beech0',15.5],['maple0',13.5]]},
 alps:{low:[Q.cordwood(),Q.boulders(),Q.felled([.20,.17,.135]),Q.trough([.24,.16,.10],L.boards)],run:Q.snake(),trees:[['spruce0',15],['birch1+',11.5],['spruce3',12.5],['pine1',16]]},
 jungle:{low:[Q.reeds([.075,.17,.035],[.52,.10,.05],[.045,.13,.028],2.0),Q.barrow([[.72,.30,.02],[.66,.20,.015],[.30,.36,.05]],[.50,.09,.03]),Q.upturned([.60,.34,.04])],run:Q.bamboo([.36,.27,.12],1.6),trees:[['palm3',12],['treefern0',5.5]]},
 shore:{low:[Q.upturned(),Q.felled([.36,.335,.295],[.30,.28,.24],4.6),Q.reeds([.40,.36,.20],[.52,.46,.32],[.20,.25,.12],1.25)],run:Q.groyne(),trees:[['pine2',9.5]]},
 blossom:{low:[Q.boulders([.24,.245,.23]),Q.clouds([.075,.11,.030]),Q.reeds([.10,.19,.06],[.20,.13,.42],[.075,.16,.045],1.1)],run:Q.bamboo(),trees:[['cherry0',9.2],['cherry1',9.6]]},
 lavender:{low:[Q.furrows(),Q.barrow([[.74,.56,.05],[.72,.50,.03],[.40,.44,.06]],[.30,.20,.11]),Q.trough([.44,.36,.26])],run:Q.dyke([.40,.31,.21],L.rubble,7.6),trees:[['olive2',7.4],['cypress2',12.5],['stone2',13]]},
 heather:{low:[Q.boulders([.25,.245,.235]),Q.cordwood([.18,.11,.07],[.58,.36,.20]),Q.reeds([.30,.24,.12],[.34,.24,.15],[.12,.14,.05],1.05)],run:Q.dyke(),trees:[['pine3',14],['pine4',12],['birch1',11]]},
 bluegrass:{low:[Q.churns(),Q.straws(undefined,red_),Q.trough([.22,.15,.095],L.boards)],run:Q.paddock(),trees:[['oak0+',14.5],['maple1+',14],['maple3+',16]]}
}
export const greatOf=(c:Course,g:Gate)=>{const l=greats[c.land??''];return l&&l.num===g.num&&!g.alt&&g.part<2?l:undefined}
export const ideaOf=(c:Course,g:Gate):Idea|undefined=>{const l=own[c.land??''],o=greats[c.land??''];return !(l&&g.k&&g.num>0)?undefined:o?.num===g.num?[o.name,()=>{}]:l[(g.num-1)%l.length]}
// The four fences that fly banners: the first, the first water, the great one and the last. More would be a fairground.
export const flies=(c:Course,g:Gate)=>g.num===1||g.num===c.fords?.[0]||g.num===greats[c.land??'']?.num||g.num===c.g.at(-1)!.num-1
// The trees that stand where a wing would: as near to the ride as a crown may come. web/nature/park.ts plants them.
export function wingTrees(r:Relief){
 const {c}=r,out:{name:string,x:number,v:number,h:number}[]=[],kinds=quiet[c.land??'']?.trees;if(!kinds)return out
 for(const g of c.g){
  if(!g.k||g.num<1||g.alt||g.part>1||g===c.g.at(-1))continue
  const pair=pairOf(c,g),q=rand(g.num*4127+9);for(const [k,side] of [[0,-1],[1,1]] as const){if(pair[k]!=='T')continue
   const [name,h]=kinds[(g.num*3+Math.floor(q()*2))%kinds.length],z0=-1.5-2.6*q(),at=(x:number,z:number)=>[g.p[0]+side*x*g.d[1]-z*g.d[0],g.p[1]-side*x*g.d[0]-z*g.d[1]] as const
   const spot=ashore(1,8.8+1.2*q(),z0,(x,z)=>{const [X,V]=at(x,z);return z<1.5&&r.near(X,V)>8.7&&dry(r,X,V,2)});if(!spot)continue
   const [x,v]=at(...spot);out.push({name,x,v,h:h*(.92+.2*q())})}
 }
 return out
}
// Metres of flower colour that belong to each place: two for a fence, no more.
type Dye=Parameters<typeof sow>[5]
const beds:Record<string,readonly Dye[]>={alps:[['yellow','white'],['violet','white'],['white','yellow'],['violet','lilac']],jungle:[['orange','yellow'],['pink','white'],['rose','pink'],['red','yellow']],shore:[['white','white'],['pink','white'],['violet','white'],['white','yellow']],autumn:[['white','white'],['red','red'],['yellow','yellow'],['white','rose'],['orange','yellow']],blossom:[['pink','white'],['rose','pink'],['white','pink'],['pink','lilac']],lavender:[['violet','lilac'],['white','violet'],['violet','violet'],['red','pink']],heather:[['violet','lilac'],['white','lilac'],['violet','rose'],['yellow','white']],bluegrass:[['red','red'],['white','white'],['red','white'],['rose','red']]}

// Where the judges sit, with chair, umbrella and table: read by tests/nature/dry.test.ts.
export const desks:{x:number,v:number}[]=[]
// All that stands beside the fences, written down before any of it is put up: it takes two seconds to shape, and
// another core does it (drafts.ts).
type Body={name:string,shape:Shape,far:number,lit:boolean,instead?:number}
type Bed=readonly [kind:Kind,x:number,y:number,z:number,yaw:number,size:number|readonly [number,number,number],colours:Dye,light?:number]
type Prop=[name:string,x:number,y:number,z:number,turn:number,more?:Parameters<typeof placeProp>[6]]
export type FenceDraft={bodies:Body[],props:Prop[],beds:Bed[],people:Person[],desks:{x:number,v:number}[],banners:Banner[]}
export function landmarks(root:T.Group,r:Relief,low:boolean){
 const d=fencesOf(r.c,low)??drafted(r,low),skin=crafted(.25),up:T.Mesh[]=[]
 for(const b of d.bodies){
  const g=shapeFrom(b.shape),m=new T.Mesh(g,skin);g.computeBoundingSphere();m.name=b.name;m.castShadow=m.receiveShadow=b.lit;m.userData.far=b.far;up.push(m);root.add(m)
 }
 for(const [i,b] of d.bodies.entries())if(b.instead!==undefined)up[i].userData.instead=up[b.instead]
 for(const p of d.props)placeProp(root,...p)
 for(const [kind,x,y,z,yaw,size,dye,light] of d.beds)sow(root,kind,new T.Vector3(x,y,z),yaw,typeof size==='number'?size:new T.Vector3(...size),dye,light)
 roster.push(...d.people);desks.splice(0,desks.length,...d.desks)
 hang(root,r.c.land!,d.banners,low)
}
export const fencesThere=({c,low,props}:{c:Course,low:boolean,props?:Told})=>{tellProps(props);return drafted(relief(c)!,low)}
function drafted(r:Relief,low:boolean):FenceDraft{
 const {c}=r,colours=beds[c.land!]??beds.autumn,banners:Banner[]=[],out:FenceDraft={bodies:[],props:[],beds:[],people:[],desks:[],banners},{bodies,props,beds:sown,people:here}=out
 const body=(name:string,k:Kit,far:number,lit=true):Body=>{const g=withSolid(k);joinCorners(g);return {name,shape:plainShape(g),far,lit}}
 for(const g of c.g){
  // One landmark for a question. Its other elements and the longer way get a frame each, in the same mesh.
  const idea=ideaOf(c,g);if(!idea||g===c.g.at(-1)||g.alt||g.part>1)continue
  const [name,wing,over_,size=over_?1:grown,behind]=idea,pair=pairOf(c,g),great=greatOf(c,g),over=over_&&pair[0]==='O',S=size,own_=rand(g.num*6151+77),turn=Math.atan2(-g.d[0],g.d[1]),cs=Math.cos(turn),sn=Math.sin(turn),edge=g.w/2+gap,all=new Kit(),k0=c.fords?.includes(g.num),rest=c.g.filter(o=>o!==g&&o.k&&o.num===g.num),slim=g.w<4,ledge=breadth(c,g),near=(o:Gate)=>!!o.alt&&Math.abs((o.p[0]-g.p[0])*g.d[1]-(o.p[1]-g.p[1])*g.d[0]-aside)<3,beside=!slim&&rest.some(o=>near(o)&&o.part===g.part)
  // Beside a narrow fence the ground stays open, or it would look like a gap in a wall: the horse sees the way past, and so does the rider.
  // Where the longer way runs beside it and does not leave in a loop, the wing on that side stands beyond it and both ways lie between the wings.
  const lane=slim&&rest.some(near),from=(side:number,screen=false)=>!slim?side>0&&beside?aside+4.1:Math.max(edge,ledge&&ledge+.5):side>0&&lane&&(!over||screen)?aside+4.1:over?2.8:3.1
  const world=(x:number,z:number)=>[g.p[0]+x*cs+z*sn,-g.p[1]-x*sn+z*cs] as const
  // Things in the water stand on the water, not on its bed.
  const floor=(X:number,Z:number)=>Math.max(r.height(X,-Z),(waterAt(c,X,-Z)??-99)-.05)
  const into_=all;let into=all
  // Whatever has a plain form of itself is built twice from the same throws of the dice: in full for the last eighty metres, plain for farther away.
  const plain=new Kit();let said:number[]|undefined,again:number[]|undefined;const q=()=>{if(again?.length)return again.shift()!;const v=own_();said?.push(v);return v}
  const add=(side:number,x:number,z:number,spin:number,build:(k:Kit)=>void,{up=0,tip=0,size=1}={},edge_=edge)=>{
   const o=new Kit(),all=into;let asked=false;Object.defineProperty(o,'far',{get:()=>{asked=true;return low},set:()=>{}});said=[];build(o);const thrown=said;said=undefined;const a=Math.cos(spin),b=Math.sin(spin),e=Math.cos(tip),f=Math.sin(tip)
   // Whatever leans in over the flag is moved out until it stands clear. Only what spans the fence starts between the flags.
   if(x>0){let near=9;for(let i=0;i<o.p.length;i+=3)near=Math.min(near,(o.p[i]*a+(o.p[i+1]*f+o.p[i+2]*e)*b)*size);x+=Math.max(0,.05-near-x)}
   const [X0,Z0]=world(side*(edge_+x),z),y=floor(X0,Z0)+up
   const set=(o:Kit,all:Kit)=>{
   const own=solidOf(all)
   for(let i=0;i<o.p.length;i+=3){own.push(o.p[i]*size,o.p[i+1]*size,o.p[i+2]*size)
    const turned=(px:number,py:number,pz:number):[number,number,number]=>{const Y=py*e-pz*f,Z=py*f+pz*e;return [side*(px*a+Z*b),Y,-px*b+Z*a]}
    const [u,v,w]=turned(o.p[i]*size,o.p[i+1]*size,o.p[i+2]*size),[nu,nv,nw]=turned(o.n[i],o.n[i+1],o.n[i+2])
    // A mirrored side turns its triangles round, so its normals point the other way as well.
    all.p.push(X0+u*cs+w*sn,y+v,Z0-u*sn+w*cs);all.n.push(side*(nu*cs+nw*sn),side*nv,side*(-nu*sn+nw*cs))
   }
   for(const v of o.m)all.m.push(v);for(const v of o.c)all.c.push(v)}
   set(o,all);if(low||all!==into_)return
   let l=o;if(asked){l=new Kit();l.far=true;again=thrown;build(l);again=undefined}
   set(l,plain)
  }
  const parts:Body[]=[]
  for(const side of [-1,1] as const){
   const dye=colours[g.num%colours.length],what=over?'O':pair[side<0?0:1],set=quiet[c.land!],full=what==='I'||what==='O'
   // A thing by itself is a little larger, stands a step before or behind the fence and has its own turn. What spans the fence stands square.
   const lean=over||great?0:(q()-.35)*.34,shift=over||great?0:-1.1+1.9*q(),big=over||great?1:.98+.16*q()
   // Flowers where somebody had time to plant them: none at one fence in three, a few clumps or a long run at the others.
   let plants=over?3:great?0:full?[0,2,5][Math.floor(q()*3)]:0
   const site=(S:number,out=from(side)):W.Site=>{const cl=Math.cos(lean),sl=Math.sin(lean),spot=(x:number,z:number)=>[x*cl+z*sl,z*cl-x*sl+shift] as const;return {side,low,q,put:(x,z,spin,build,more={})=>{const [a,b]=spot(x,z);add(side,a*S,b*S-g.l*.5,spin+lean,build,{...more,up:(more.up??0)*S,size:(more.size??1)*S},out)},
     prop:(name,x,z,spin=0,more={})=>{const [a,b]=spot(x,z),[X,Z]=world(side*(out+Math.max(a*S,.08+breadthOf(name)*(typeof more.size==='number'?more.size:1))),b*S-g.l*.5);props.push([name,X,floor(X,Z),Z,turn+side*(spin+lean),more])},
     lay:(x,z,spin,build)=>{const [a,b]=spot(x,z),px=out+a*S,pz=b*S-g.l*.5,c=Math.cos(spin+lean),s_=Math.sin(spin+lean),[X0,Z0]=world(side*px,pz),base=floor(X0,Z0)
      // What stands in the grass finds its own ground, what stands on something keeps the height of that.
      build((name,dx,dz,own_=0,more={})=>{const [X,Z]=world(side*(px+dx*c+dz*s_),pz-dx*s_+dz*c);props.push([name,X,more.up?base:floor(X,Z),Z,turn+side*(spin+lean+own_),more])})},
     bed:(x,z,size,up=0,tall=1)=>{if(up<.1&&plants--<=0)return;const [a,b]=spot(x+(up<.1?.35*(q()-.5):0),z+(up<.1?.5*(q()-.5):0));x=a*S;z=b*S;up*=S;size*=.4+.6*S;const [X,Z]=world(side*(out+x),z-g.l*.5);if(up<.1&&!dry(r,X,-Z,.6))return;const e=size*(up<.1?.72+.5*q():.92+.16*q());sown.push([`bed${Math.floor(q()*3)}` as Kind,X,floor(X,Z)+up,Z,q()*6.28,[e,e*1.15*tall,e],dye])},
     grow:(kind,x,z,size)=>{const [a,b]=spot(x,z),[X,Z]=world(side*(out+a*S),b*S-g.l*.5);if(dry(r,X,-Z,.4))sown.push([kind,X,floor(X,Z),Z,q()*6.28,size,['white','white'],.98])}}}
   if(great){const main=what==='G'
    // Three sizes of detail. Farther than 150 metres only the outline is drawn, from 60 on the middle one.
    for(const d of low?[0,1]:[0,1,2]){const k=new Kit();into=k;const own=rand(g.num*977+side),o={...site(1),q:own,low:d<1};(main?great.big:great.small)(o,d);parts.push(body(`Great ${g.num} · ${great.name}${main?'':', beside it'}${['',' · middle',' · near'][d]}`.replace(/^(Great [^·]*· [^·]*)$/,'$1 · afar'),k,low?[260,70][d]:[main?430:220,main?150:90,main?58:36][d],d>0))}
    into=all}
   else if(full)wing(site(S*big));else if(what==='R')set.run(site(1.18));else if(what>='1'&&what<='4')set.low[(+what-1)%set.low.length](site(1.28))
   // What stands behind an idea closes the picture on that side only, and only where the other side is open.
   if(behind&&full&&!over&&'.1234'.includes(pair[side<0?1:0])&&g.num%2){const far=from(side,true),o=site(1,far);o.put=(x,z,spin,build,more)=>{const free=!k0||[[0,0],[1.3,0],[-1.3,0],[0,1],[0,-1]].every(([a,b])=>{const [X,Z]=world(side*(far+x+a),z-g.l*.5+b);return dry(r,X,-Z,.5)});if(free)add(side,x,z-g.l*.5,spin,build,more,far)};behind(o)}
   if(!flies(c,g))continue
   // The mast: a peeled pole with a painted band, ten metres tall, and its long banner.
   const mx=slim?over?4.6:2.3:over?name==='Yew gate'?6.6:5.4:3.1+1.75*S,mz=over?2.4:3.1,tall=10.4,ink:C=side>0?[.27,.012,.016]:[.56,.55,.52],post=slim?edge:from(side),[X,Z]=world(side*(post+mx),mz),y=floor(X,Z)
   add(side,mx,mz,0,k=>{const n=low?6:9,w=(i:number,s:number,h:number):[number,number,number]=>[s*Math.sin(i/n*6.2832),h,s*Math.cos(i/n*6.2832)];for(const [h0,h1,s0,s1,t] of [[-.4,1.2,.058,.055,[.60,.59,.56]],[1.2,1.75,.056,.054,ink],[1.75,tall,.054,.034,[.60,.59,.56]]] as [number,number,number,number,C][])for(let i=0;i<n;i++)k.face(w(i,s0,h0),w(i+1,s0,h0),w(i+1,s1,h1),w(i,s1,h1),L.plain,t);W.round_(k,0,tall+.05,0,.075,.085,.075,L.plain,[.55,.40,.12],8,6);k.beam([0,tall-.10,0],[1.93,tall-.10,0],.042,L.plain,[.40,.33,.22]);W.round_(k,1.95,tall-.10,0,.05,.05,.05,L.plain,[.55,.40,.12],6,4);if(!low)for(let i=0;i<5;i++)k.beam([.08+i*.44,tall-.07,0],[.08+i*.44,tall-.21,0],.030,L.plain,[.55,.40,.12])},{},post)
   // Rings between the yard and the cloth.
   banners.push({x:X+side*.05*cs,y:y+tall-.17,z:Z-side*.05*sn,turn:turn+(side<0?Math.PI:0),side,num:g.num,seed:q()})
  }
  for(const o of rest){frame(all,r,o,low);if(!low)frame(plain,r,o,low)}
  people(r,g,low,q,world,add,here,out.desks)
  const title='Landmark '+g.num+' · '+name,twice=plain.p.length&&all.p.length-plain.p.length>27000;bodies.push(body(title,all,twice?80:low?200:300))
  if(twice)bodies.push({...body(title+' · afar',plain,300),instead:bodies.length-1})
  // Each gives way to the next, which is finer. The near one of the left side is the last of its row.
  for(const [i,m] of parts.entries()){bodies.push(m);if(parts[i+1]?.lit)m.instead=bodies.length}
 }
 return out
}
// Beside elements B and C and at the end of the longer way: low enough to look
// over, and nothing at all but a kerb of sawn oak beside a narrow one.
function frame(all:Kit,r:Relief,g:Gate,low:boolean){
 const turn=Math.atan2(-g.d[0],g.d[1]),cs=Math.cos(turn),sn=Math.sin(turn),pale:C=[.50,.48,.43],ink:C=[.030,.030,.032],oak:C=[.30,.20,.11]
 for(const side of [-1,1]){
  const k=new Kit();k.far=low
  // On a bank nothing stands beside the edge but the flags.
  if(g.k===7)continue
  if(g.alt){for(const [x,h] of [[.10,1.28],[1.75,1.02]] as const){k.box(x,h/2-.15,0,.13,h+.3,.13,L.boards,pale);k.box(x,h+.03,0,.17,.07,.17,L.plain,ink)}for(const y of [.42,.80])k.box(.92,y,0,1.66,.13,.055,L.boards,pale,0,y<.5?.9:1)}
  else if(g.w<4)k.box(.50,.05,.05,.80,.26,.22,L.boards,oak)
  else{W.hedge(k,1.05,-.12,0,1.7,1.0,.62,[.042,.080,.022],low);for(const x of [.12,1.98]){k.box(x,.52,0,.19,1.34,.19,L.boards,oak);k.box(x,1.22,0,.25,.08,.25,L.boards,oak,0,1.15)}}
  const x0=side*(g.w/2+gap),X=g.p[0]+x0*cs,Z=-g.p[1]-x0*sn,y=r.height(X,-Z)
  for(let i=0;i<k.p.length;i+=3){const u=side*k.p[i],w=k.p[i+2]*side-g.l*.5,nu=side*k.n[i],nw=side*k.n[i+2];all.p.push(X+u*cs+w*sn,y+k.p[i+1],Z-u*sn+w*cs);all.n.push(nu*cs+nw*sn,k.n[i+1],-nu*sn+nw*cs)}
  for(const v of k.m)all.m.push(v);for(const v of k.c)all.c.push(v)
 }
}
// Who is there: a judge on a chair under an umbrella with a table for the
// clipboard, a photographer beyond the landing, a couple with a rug on the grass.
function people(r:Relief,g:Gate,low:boolean,q:()=>number,world:(x:number,z:number)=>readonly [number,number],add:(side:number,x:number,z:number,spin:number,build:(k:Kit)=>void,more?:{up?:number,tip?:number,size?:number})=>void,roster:Person[],desks:FenceDraft['desks']){
 const {c}=r,brook=streamy(r),hallowed=ringKeep(r),side=g.num%2?1:-1,edge=g.w/2+gap,from=roster.length,pair=pairOf(c,g)
 // Room to stand: dry to the soles and a step and a half further, off the ride, and not among what has been built there.
 const clear=(x:number,z:number,room=bank)=>{const [X,Z]=world(x,z);return r.near(X,-Z)>5.2&&(Math.abs(z)>4.4||Math.abs(x)>edge+(pair[x<0?0:1]==='G'?13:9))&&dry(r,X,-Z,room)&&!(brook&&inStream(r,X,-Z,room+.6))&&hallowed.every(o=>Math.hypot(o.x-X,o.v+Z)>o.r)}
 const alone=(x:number,z:number,d:number)=>{const [X,Z]=world(x,z);return roster.slice(from).every(p=>Math.hypot(p.x-X,p.z-Z)>d)}
 const face=(X:number,Z:number)=>Math.atan2(g.p[0]-X,-g.p[1]-Z)
 const stand=(x:number,z:number,who:number,more={})=>{const [X,Z]=world(x,z);roster.push({x:X,y:r.height(X,-Z),z:Z,yaw:face(X,Z)+(q()-.5)*.3,size:1,phase:q()*6.28,shade:1,stand:true,who,dyed:true,...more})}
 // The judge looks for the driest place in reach. Umbrella, chair and table need three metres of it, and the steward stands beside.
 const desk=ashore(side,9.6,g.num%3?6.6+3*q():-7.5,(x,z)=>clear(x,z)&&clear(x+side*1.4,z,1)&&clear(x+side*.9,z-.75)&&[0,.55,1.45].every(a=>clear(x+side*a,z-.1,.6)));
 if(desk){
  const [px,z]=desk,out=px-edge
  const paint:readonly [C,C]=([[[.70,.68,.62],[.055,.20,.12]],[[.70,.68,.62],[.52,.045,.03]],[[.70,.68,.62],[.045,.11,.30]],[[.72,.52,.07],[.70,.68,.62]]] as const)[g.num%4]
  add(side,out,z,0,k=>{
   // The umbrella leans against the sun, its panels in two colours.
   const n=low?8:12,p=(i:number,s:number,h:number):[number,number,number]=>[s*Math.cos(i/n*6.2832),h,s*Math.sin(i/n*6.2832)];k.beam([.55,0,-.2],[.55,2.55,-.2],.05,L.plain,[.55,.54,.50])
   for(let i=0;i<n;i++){const t=paint[i%2],o=(v:[number,number,number]):[number,number,number]=>[v[0]+.55,v[1]+v[0]*.10,v[2]-.2];k.face(o(p(i+1,1.45,2.18)),o(p(i,1.45,2.18)),o(p(i,.80,2.52)),o(p(i+1,.80,2.52)),L.plain,t);k.tri(o(p(i+1,.80,2.52)),o(p(i,.80,2.52)),o([0,2.66,0]),L.plain,t)}
   const dark:C=[.05,.075,.055];for(const a of [-1,1]){k.beam([a*.27,0,.24],[a*.27,.95,-.30],.035,L.plain,[.30,.30,.30]);k.beam([a*.27,0,-.28],[a*.27,.62,.22],.035,L.plain,[.30,.30,.30]);k.box(a*.30,.66,0,.05,.03,.46,L.boards,[.40,.28,.15])}k.box(0,.44,0,.52,.04,.46,L.plain,dark);k.face([-.26,.50,-.22],[.26,.50,-.22],[.26,.98,-.32],[-.26,.98,-.32],L.plain,dark)
   k.box(1.05,.68,.15,.75,.04,.5,L.boards,[.45,.32,.18]);for(const a of [-1,1])for(const b of [-1,1])k.box(1.05+a*.32,.34,.15+b*.2,.03,.68,.03,L.plain,[.3,.3,.3]);k.box(1.0,.71,.15,.23,.02,.32,L.plain,[.72,.71,.68]);W.round_(k,1.28,.78,.05,.05,.08,.05,L.plain,[.05,.14,.10],8,6)
  })
  const [X,Z]=world(side*px,z);for(const a of [0,.55,1.45]){const [x,w]=world(side*(px+a),z-.1);desks.push({x,v:-w})}roster.push({x:X,y:r.height(X,-Z)+.02,z:Z,yaw:face(X,Z),size:1,phase:q()*6.28,shade:.92,stand:false,who:(g.num*7+3)%cast.seated,dyed:true});stand(side*(px+.9),z-.75,cast.steward[g.num%3])
 }
 // The photographer wants the landing. Where that is water, he goes along the bank until he has it before his lens.
 const lens=ashore(-side,7.4+1.5*q(),-9.5-2*q(),(x,z)=>clear(x,z)&&Math.abs(x)>7.3&&alone(x,z,2.4));if(lens)stand(-side*lens[0],lens[1],cast.lens[g.num%3],{dyed:false,size:.96})
 // People come in twos and threes, a family with a child, friends who talk to each other while they wait.
 // Each group has a place of its own, well apart from the next, and nobody lines up along the rope.
 const spots=[[-side,11.5,10.2],[side,14.6,9.4],[-side,6.4,8.8],[side,-9.6,10.4],[-side,-14.5,9.6]] as const
 for(let i=0,n=low?2:4,k=g.num%2;n>0&&i<spots.length;i++){
  const [e,z0,x0]=spots[(i+k)%spots.length],spot=ashore(e,x0+1.4*q(),z0+1.8*(q()-.5),(x,z)=>clear(x,z,2.4)&&Math.abs(x)>8&&alone(x,z,3.2));if(!spot)continue;const x=e*spot[0],z=spot[1];n--
  const m=2+Math.floor(q()*(low?2:3.4)),[CX,CZ]=world(x,z),turn=q()*6.28,kid=q()<.45?m-1:-1
  for(let j=0;j<m;j++){const a=turn+j*2.399+.5*q(),d=m<3?.42:.36+.40*Math.sqrt(j+.3),u=x+d*Math.cos(a),w=z+d*Math.sin(a),[X,Z]=world(u,w),talk=q()<.34&&j!==kid;if(!clear(u,w))continue
   roster.push({x:X,y:r.height(X,-Z),z:Z,yaw:talk?Math.atan2(CX-X,CZ-Z):face(X,Z)+(q()-.5)*.5,size:j===kid?.66+.12*q():.94+.10*q(),phase:q()*6.28,shade:1,stand:true,who:cast.country[(g.num*5+i*7+j*5)%12],dyed:true})}
 }
}
