// What each place puts into its ring. A group is a list of pieces about its own
// middle: [piece, x, z, turn, size], +z faces the gate. The most telling group
// comes first, because it gets the best ground. `fill` takes what is left: tall
// and light. `flank` stands beside the fences, `edge` along the rail.
import {bougainvillea,bower as hut_,pittosporum} from './isles-c-bloom'
import {gilt,iron,M,painted} from './fences-craft'
import {pic} from './fences-paint'
import {manned} from './ring-life'
import {extra} from './clutter'
import {broms,cocos as cocos_,thicket as thicket_} from './forest'
import {wetWing} from './gate-things'
import {silkPole as pole} from './isles-d-shanghai'
import * as P from './ring-props'
import {is,kin,potted,type Prop} from './ring-props'
export type Item=[Prop,number,number,number?,number?]
export type Sets={groups:Item[][],fill:Item[][],flank:Prop[],edge:Prop[],more?:number,pace?:number,part?:number}
// `bed` are the trees and the low things a planted bed is made of (isle.ts), `outside` what is behind the boards.
export type Whole=Sets&{bed:{trees:Prop[],low:Prop[]},outside:Prop[]}
const {spruces,palms,cypresses,umbrella,crown,standard,topiary,hedge,hedgeArc,hedgeCorner,bank,drift,rocks,agaves,wagon,boat,basin,pond,arbour,stage,banner,parasol,planted,bales,casks,logs,barrow,hut,lampPost,gardenGate,blockWall,limeWall,dryWall,columns,balustrade,obelisk,oak,stone}=P
const silkPole=(...a:Parameters<typeof pole>)=>is('out',pole(...a)),bower=(...a:Parameters<typeof hut_>)=>is('out',hut_(...a)),cocos=(...a:Parameters<typeof cocos_>)=>is('tree',cocos_(...a)),thicket=(...a:Parameters<typeof thicket_>)=>is('low',thicket_(...a))
const marble=M('marble',0xf0ece2,{wear:.3}),travertine=M('travertine',0xe2d2b2,{wear:.5}),coral=M('coral',0xe9dcc0,{wear:.3}),brick=M('brick',0xa96a55,{wear:.5}),sandstone=M('sandstone',0xc4764a,{wear:.3}),pale=stone(0xe6dcc4)
// What the course builder needs for the jump-off, and who is at it: at one show two
// people load the trolley, at the next a wing dries in the sun and nobody is there.
let here=0
// Carts and ladders wait outside while somebody rides.
const gear='quiet wings quiet heap water phone paint quiet trolley heap wings quiet heap quiet phone water trolley paint quiet wings phone quiet quiet water quiet quiet wings quiet heap quiet paint trolley'.split(' ')
const own=(p:Prop):Prop=>g=>p(g)
const work=():Item[]=>({
 trolley:()=>[[P.spare(0),0,0,.5],[manned(P.trolley(),[-1.55,.25,1.3,27],[.45,.85,.1,28]),-.3,2.6,.1]],
 wings:()=>[[P.wingRow(0,3),0,0,.7],[manned(own(extra.pails),[-.55,.35,1.9,27],[.75,.45,-1.6,28]),1.5,1.7,.2]],
 quiet:()=>[[P.spare(1),0,0,.35]],
 heap:()=>[[manned(P.poleHeap(),[.35,.05,.25,27,-.06]),0,.9,.15],[own(extra.pail),2.1,1.6,.4]],
 water:()=>[[P.planted('bed'),0,.6,.2],[manned(own(extra.can),[-.50,.25,1.2,28]),.9,1.8,-.4],[P.spare(0),.6,-1.9,.1]],
 phone:()=>[[P.spare(0),0,0,.5],[manned(P.poleHeap(),[-1.2,1.15,.6,27]),.3,2.5,-.2]],
 paint:()=>[[manned(own(wetWing),[1.35,.35,-1.5,28]),0,1.4,.25],[P.wingRow(1,2),-2.2,.1,.6]]
} as Record<string,()=>Item[]>)[gear[here]??'quiet']()
const store=(back:Prop,at:[number,number]=[2.9,-1.6]):Item[][]=>[[...work(),[back,...at]],[[P.wingRow(here%2,2+here%3),0,0,.8-.2*(here%4)],...here%3?[[P.poleHeap(),2.3,.7,.2+.15*(here%5)]] as Item[]:[],[back,-1.7,-1.1]]]
const three=(p:Prop,step=1.3):Item[]=>[-1,0,1].map(i=>[p,i*step,i?0:-.35,i*.15] as Item)
const make:(()=>Sets)[]=[
 ()=>{
  // Athens: marble that has lain here longer than the grass, and an island boat.
  const olive=crown('olive',2.1,1.15,{size:.42}),young=crown('olive',1.8,.85,{size:.36}),cy=cypresses([-.75,0,3.2],[0,-.3,3.9],[.8,.1,2.9]),one=cypresses([0,0,3.4]),lav=drift('lavender',2.8,.6,.55,14,'lavenders',0xb9a4dc),rose=bank('vine','bracts',1.4,.9),bed=planted('bed')
  return {groups:[
   [[columns(marble,3.0),0,0,.15],[olive,-2.9,-1.0],[olive,2.8,-1.5,2],[bed,.2,2.2],[lav,-2.6,1.2,.4],[one,1.4,-2.2]],
   [[boat(0xf6f3ea,0x0f63a8,{sail:[0xf6f3ea,0x0f63a8]}),0,0,.4],[bed,-2.2,1.6,.3],[rose,2.2,1.3,-.2],[agaves(3,.7),-2.6,-1.2]],
   ...store(young),
   [[limeWall(3.2,1.25,0x0f63a8,0xc7693f),0,0],[arbour(painted(0xf6f3ea),'vine','bracts'),-2.9,-.3,.35],[planted('corner'),.6,1.9,0,.8]],
   [[basin(marble,1.05),0,0],[one,-2.1,-.6],[one,2.1,-.6,1],[lav,0,1.9],[rose,-2.4,1.0,.6]]
  ],fill:[[[olive,0,0],[lav,.4,1.4,.1],[agaves(3,.6),-1.4,.9]],[[cy,0,0],[rose,.3,1.0]],[[young,-1,0],[olive,1.2,-.5],[lav,0,1.2]]],flank:[one,young,cypresses([-.35,0,2.6],[.35,-.1,3.3])],edge:[lav,hedge(3.4,.7),bed,rose]}
 },
 ()=>{
  // Aachen: a lake in a lawn, young willows, yellow in thick banks, nothing cut into a shape.
  const gold=bank('feather','marigolds',2.2,.8,0),loose=bank('broad','roses',1.4,1.0),fern=drift('fern',2.6,.8,.7,12),willow=crown('olive',2.7,1.35,{tint:0xd6f0a0,size:.5}),young=crown('olive',1.9,.8,{tint:0xc4e08c,size:.4})
  return {groups:[
   [[pond(2.7,1.6,0x9a968c),0,.2],[willow,-2.6,-2.0],[hedgeArc(3.4,1.5,.8),0,-2.3],[gold,-3.3,.9,.9],[loose,3.2,.6,-.9]],
   [[willow,-.4,-.3],[gold,-1.3,.9,-.25],[gold,1.1,1.0,.3],[loose,1.9,-.5,1.3],[loose,-2.1,-.4,-1.2]],
   ...store(young),
   [[young,.9,-.5],[gold,-1.2,.3],[loose,1.0,.6,.2],[fern,-.1,-.6,.3],[gold,2.6,.1,.5]]
  ],fill:[[[young,-.8,-.2],[gold,-1.1,.6],[loose,1.0,.5,.3],[fern,.3,-.3,.2]],[[willow,0,0],[gold,.4,1.3],[loose,-1.1,.7,-.4]],[[gold,0,0],[loose,1.6,-.4,.7]]],flank:[loose,gold,young],edge:[gold,fern,loose],pace:16}
 },
 ()=>{
  // Calgary: a farm on a feast day. Red, and more red, and spruce behind it.
  const bed=planted('bed'),wing=planted('wing'),reds=bank('geranium','geraniums',1.4,.8),one=spruces([0,0,2.8]),two=spruces([-.4,0,2.3],[.45,-.2,1.6]),grove=spruces([-1.5,.2,2.5],[-.6,-.7,4.0],[.8,-.4,3.3],[1.8,.4,2.0],[.2,.6,1.4])
  return {part:.98,groups:[
   [[wagon(0x9a7a56,0x8f2c24,'flowers'),0,.2,.25],[grove,-.6,-2.8],[wing,-2.4,1.2,0,1.2],[wing,2.4,1.4,.4,1.2],[reds,3.4,-.9,-.5],[casks(),-3.6,-.6,.5]],
   ...store(one),
   [[wagon(0xa98a60,0x2f4a3b,'hay'),0,0,-.3],[two,-2.8,-1.1],[casks(),2.9,.4,-.4],[bales(4),-2.6,1.4,.4]],
   [[pond(2.3,1.4,0x7f7a70),0,.3],[grove,.2,-2.5],[reds,2.9,-.3,-.7],[reds,-2.9,.3,.7]],
   [[stage(oak(0x9a6b42)),0,0],[hedge(3.0,1.15,'balls'),-3.0,-.2,.35],[hedge(3.0,1.15,'balls'),3.0,-.2,-.35]],
   [[bales(7),0,0,.2],[barrow(0x8f2c24,'geranium','geraniums'),2.1,1.0,.6],[bed,-2.3,.9,.3],[banner(3.5),1.6,-1.0,.1]],
   [[logs(),0,0,.2],[two,-2.0,-1.0],[bed,.4,1.5]]
  ],fill:[[[grove,0,-.3],[reds,-.6,1.3,.1],[rocks(0x77726a,[-.4,0,.5,.45,.35],[.4,.2,.34,.26,.3]),1.5,1.2]],[[two,-1.4,0],[one,.4,-.5],[reds,-.2,1.0]],[[hedge(4.4,1.0,'balls'),0,-.2],[reds,-1,.75],[reds,1.7,.75]],[[one,0,0],[planted('wing'),-1.0,.9,0,1.3],[planted('wing'),.9,.9,1,1.3]]],flank:[one,two,spruces([0,0,3.5])],edge:[hedge(3.8,.8),reds,hedge(3.8,.8,'balls'),two]}
 },
 ()=>{
  // Dublin: blue hydrangeas by the armful, stone laid dry, green iron.
  const blue=bank('broad','hydrangeas',1.6,.95),blue2=bank('broad','hydrangeas',1.6,.95,1),ash=crown('broad',2.6,1.35,{tint:0xc8e0a0}),holly=standard('holly',2.2,.5,'clay'),fern=drift('fern',2.4,.7,.6,10),bed=planted('bed'),wall=dryWall(3.6,1.05)
  return {part:.84,groups:[
   [[gardenGate(stone(0xb3ab9a),iron(0x1b5a3f),true),0,0],[dryWall(2.8,1.15),-3.3,-.1,.12],[dryWall(2.8,1.15,0x8f8b80),3.3,-.1,-.12],[blue,-2.8,.95],[blue2,2.8,.95],[ash,-3.2,-1.9]],
   ...store(holly),
   [[wagon(0x1b5a3f,0xd9b35a,'flowers','broad','hydrangeas'),0,0,.2],[holly,-2.7,-1.0],[bed,2.7,1.2,-.4],[casks(),2.8,-.8,.4]],
   [[basin(stone(0xb3ab9a),1.05),0,0],[planted('corner'),0,-1.9],[lampPost(3.3,iron(0x1b5a3f),2),-2.4,.5],[lampPost(3.3,iron(0x1b5a3f),2),2.4,.5]],
   [[pond(2.2,1.3,0x8f8b80,'fern'),0,.2],[blue,-2.5,-1.0,.5],[blue2,2.5,-1.0,-.5],[ash,.3,-2.3]]
  ],fill:[[[wall,0,-.3],[blue,-.8,.6],[fern,1.0,.6]],[[ash,0,0],[blue2,.4,1.4],[fern,-1.6,.6]],[[blue,-1.4,0],[holly,0,-.7],[blue2,1.4,0]],[[hedge(4,1.1,'piers'),0,-.3],[blue,0,.7]]],flank:[holly,crown('broad',2.2,.9,{tint:0xc8e0a0}),lampPost(3.0,iron(0x1b5a3f))],edge:[dryWall(3.8,.72),blue,hedge(3.8,.75),blue2]}
 },
 ()=>{
  // Rome: a villa garden. Pines above, lemon in clay, stone that was a temple.
  const lemon=standard('citrus',1.95,.52,'clay',{fruit:0xe9c021}),ole=standard('oleander',2.0,.55,'clay',{flower:'oleanders'}),pine=umbrella(3.6,1.7),cy=cypresses([-.7,0,3.4],[.1,-.3,4.2],[.8,.1,3.2]),one=cypresses([0,0,3.6]),bloom=bank('oleander','oleanders',1.5,1.2),bed=planted('bed')
  return {groups:[
   [[columns(travertine,3.0),0,0,-.2],[pine,-2.8,-1.6],[bed,.3,2.3],[bloom,3.0,.2,-.6],[rocks(0xcdbb97,[0,0,.45,.3,.35],[.7,.2,.3,.22,.3]),-2.4,1.2]],
   [[basin(travertine,1.2),0,0],[lemon,-2.2,1.0],[lemon,2.2,1.0,1],[hedgeArc(3.0,1.7,.75),0,-1.9],[one,-3.4,-1.0],[one,3.4,-1.0]],
   ...store(lemon),
   [[balustrade(travertine,3.8),0,0],[bloom,-1.2,-1.1],[bloom,1.4,-1.1],[pine,.2,-2.6],[lemon,-2.6,.9],[lemon,2.6,.9]],
   [[wagon(0x8a6a4c,0x7b3a36,'casks','grape'),0,0,.3],[one,-2.7,-1.2],[ole,2.8,1.0],[casks(),2.7,-1.0,.3]]
  ],fill:[[[pine,0,0],[bloom,.6,1.3]],[[cy,0,0],[bed,.2,1.3]],three(lemon,1.5),[[hedge(4.2,.95,'plain','citrus'),0,-.3],[ole,-1.2,.8],[ole,1.4,.8]]],flank:[lemon,one,ole],edge:[hedge(4.0,.7),lemon,bloom,hedge(4.0,.7),one]}
 },
 ()=>{
  // Paris: young trees out of the city's own nursery with the frost still off, and white in heaps at their feet.
  const tree=crown('olive',2.6,.95,{tint:0xa9bd8c,size:.40,stems:2}),lilac=bank('broad','hydrangeas',1.45,.72)
  return {groups:[
   [[basin(pale,1.3),0,0],[tree,-2.2,-.6],[lilac,-2.5,.5,.5],[lilac,1.9,.7,-.3]],
   ...store(tree),
   [[tree,-.5,-.1],[lilac,.5,.5,.2],[lilac,-1.3,.45,-.4]]
  ],fill:[[[tree,0,-.1],[lilac,.75,.5,-.2],[lilac,-.7,.45,.3]],[[lilac,0,0]]],flank:[lilac,tree],edge:[lilac],pace:19,part:.55}
 },
 ()=>{
  // Monaco: varnish, white cubes, everything sharp-edged but the bougainvillea.
  const rose=bank('vine','bracts',1.5,.95),ball_=standard('vine',2.0,.55,'cube',{flower:'bracts'}),pm=palms([-1.0,0,2.6],[.1,-.5,3.5],[1.1,.1,2.2]),ag=agaves(4,.85),bed=planted('bed'),white=painted(0xfbfaf6,{rough:.25})
  return {groups:[
   [[boat(0x7a3314,0xfaf6ec,{flowers:['vine','bracts'],L:4.2}),0,0,.35],[pm,-.6,-2.6],[P.anchor(),2.9,.7,-.4],[bed,-2.6,1.5,.3]],
   [[parasol(0xb32a35,0xfaf8f0),0,0],[parasol(0xfaf8f0,0xb32a35),3.4,-.6,1],[ball_,-2.2,-.5],[bed,1.6,1.9]],
   ...store(palms([0,0,2.9])),
   [[arbour(white,'vine','bracts'),0,0],[ag,-2.5,.6,.2],[ag,2.5,.6,-.2],[palms([0,0,3.2]),-2.3,-1.2]],
   [[P.anchor(),0,.2,.3],[banner(3.6),-1.9,-.5],[banner(3.6,true),1.9,-.5],[ag,0,1.6]]
  ],fill:[[[pm,0,-.2],[rose,.2,1.1]],[[rocks(0xd8d0c0,[-.5,0,.5,.5,.4],[.4,.1,.6,.36,.4]),0,0],[ag,0,1.0],[palms([0,0,2.8]),-.9,-.8]],three(ball_,1.4)],flank:[palms([0,0,3.0]),ball_],edge:[ag,hedge(3.4,.7,'plain','oleander'),bed,rose]}
 },
 ()=>{
  // Doha: brass that holds light, palms in threes, stone the colour of cream.
  const lamp=P.brassLantern(1.9),lamp2=P.brassLantern(1.35),lamp3=P.brassLantern(.95),pm=palms([-1.1,0,2.8],[.1,-.6,3.8],[1.2,.1,2.4]),rose=bank('vine','bracts',1.4,.85),bed=planted('bed'),cream=M('sandstone',0xe9d9b4,{wear:.25}),sand=drift('dune',2.6,.6,.7,12)
  return {groups:[
   [[lamp,0,0],[lamp2,-.95,.7],[lamp3,.85,.9],[pm,-.4,-2.0],[bed,2.5,.9,-.4],[bed,-2.7,.8,.4]],
   [[basin(cream,1.35),0,0],[palms([0,0,3.2]),-2.3,-1.2],[palms([0,0,3.2]),2.3,-1.2],[lamp2,-2.1,1.2],[lamp2,2.1,1.2]],
   ...store(palms([0,0,3.0])),
   [[blockWall(cream,cream,3.4,.95,['vine','bracts',0]),0,0],[lamp,-2.7,.3],[lamp,2.7,.3],[pm,0,-1.7]],
   [[parasol(0x7a1838,0xf5e8c8),0,0],[P.fireBowl(1.2),-2.2,.6],[P.fireBowl(1.2),2.2,.6],[palms([0,0,2.8]),1.9,-1.5]]
  ],fill:[[[pm,0,0],[sand,.2,1.2],[lamp3,-1.4,1.1]],[[lamp,-.7,0],[lamp2,.4,.3],[rose,-.1,-1.0]],[[palms([-.5,0,3.0],[.6,-.2,2.3]),0,0],[rose,.2,1.1]]],flank:[palms([0,0,3.1]),P.brassLantern(1.6)],edge:[lamp3,rose,lamp3,sand,planted('wing')]}
 },
 ()=>{
  // Geneva: a Christmas market in Bern. Red boxes, firs, and what time it is.
  const fir=spruces([0,0,2.6]),two=spruces([-.4,0,2.1],[.45,-.2,1.5]),red=bank('geranium','geraniums',1.4,.7),bed=planted('bed'),pine=oak(0xd9b884)
  // The hall itself is the dearest building of the tour, so its ring takes less.
  return {part:.74,groups:[
   [[P.clock(3.1),0,.2],[stage(pine,3,2.4),-2.4,-.1,.25],[stage(pine,3,2.4),2.4,-.1,-.25],[spruces([-1.0,0,2.8],[.2,-.5,3.5],[1.1,0,2.5]),0,-1.7]],
   [[hut(0xd9b884,0xfbfaf6,0x6a5a4a,{m:pine,door:0xd5232b,shingle:true,w:1.8,h:1.8}),0,0],[fir,-2.0,-.3],[fir,2.0,-.3],[bed,-1.9,1.3,.3],[logs(),2.8,1.1,-.3]],
   ...store(fir),
   [[banner(3.4),-1.4,0],[banner(3.4),0,-.3],[banner(3.4),1.4,0],[hedge(4.0,.8),0,-1.0],[red,-.9,1.0],[red,1.2,1.0]]
  ],fill:[[[two,-1.2,0],[fir,.4,-.5],[red,0,.9]],[[planted('corner'),0,0]],[[P.clock(2.7),0,0],[red,-1.4,.2,.2],[red,1.4,.2,-.2]]],flank:[fir,two],edge:[bed,two,red],pace:9}
 },
 ()=>{
  // London: a rose garden that keeps its lines, lead and lavender, black iron.
  const rose=standard('rose',1.95,.44,'box',{flower:'roses'}),bush=bank('rose','roses',1.4,.85),lav=drift('lavender',3.0,.5,.5,15,'lavenders'),lamp=lampPost(3.4),bed=planted('bed'),H=hedge(3.6,.95,'balls')
  return {groups:[
   [[arbour(painted(0xf4f1e6),'rose','roses',0,2.6),0,0],[H,-3.2,-.1,.12],[H,3.2,-.1,-.12],[lav,-2.6,1.0],[lav,2.6,1.0],[bed,0,2.2]],
   [[hut(0x1a2a4f,0xf4efe0,0x5b646a,{w:1.15,h:2.05}),0,0],[lamp,-1.9,.3],[lamp,1.9,.3],[topiary('spiral',1.7,'box'),-3.0,.1],[bush,2.9,.3,-.2],[lav,0,1.7]],
   ...store(rose),
   [[basin(stone(0xd9d3c3),1.1),0,0],[planted('corner'),0,-1.9],[rose,-2.1,.6],[rose,2.1,.6],[lav,0,1.8]],
   [[parasol(0x1a2a4f,0xf4efe0),0,0],[hedgeCorner(3.0,1.1),-2.0,-1.5],[bush,2.3,.3,-.5]]
  ],fill:[[[rose,-1.3,0],[rose,1.3,0],[rose,0,-.4],[lav,0,.8]],[[topiary('balls',1.8,'box'),0,-.3],[bush,-1.4,.3,.2],[bush,1.4,.3,-.2]],[[hedge(4.2,1.1,'steps'),0,-.2],[lav,.2,.7]],[[lamp,0,0],[bush,-.2,.9]]],flank:[rose,topiary('spiral',1.6,'box'),bush],edge:[H,lav,hedge(3.8,.7),bush]}
 },
 ()=>{
  // Hickstead: hedgerows in June. Nobody planted it, somebody cut it.
  const H=hedge(4.4,1.35,'plain','ivy'),may=hedge(3.6,1.15,'plain','holly'),wild=drift('grass',2.8,.8,.75,14,'daisies'),lace=drift('grass',2.6,.7,.95,12,'parsley'),glove=drift('grass',2.4,.7,.9,11,'foxgloves',0x9a5fc0),tree=crown('broad',2.8,1.5,{tint:0xb8d890}),thorn=crown('ivy',2.0,1.0,{size:.3,flower:'parsley'}),bed=planted('bed')
  return {groups:[
   [[wagon(0xb7a98a,0x24456b,'hay'),0,.2,.25],[H,-.4,-1.7],[tree,-3.0,-1.6],[lace,-2.6,1.2,.3],[wild,2.7,1.2,-.3],[bales(4),3.3,-.5,.6]],
   ...store(thorn),
   [[dryWall(3.8,1.0,0xb8b4a6),0,0],[glove,-1.1,.8],[lace,1.2,.8],[tree,2.6,-1.3],[thorn,-2.6,-1.0]],
   [[pond(2.6,1.6,0xb8b4a6),0,.2],[thorn,-2.6,-1.5],[wild,2.9,.4,-1],[glove,-2.9,.9,.8]],
   [[bales(7),0,0,.2],[barrow(0x24456b,'grass','daisies'),2.1,1.0,.6],[may,-2.6,-.7,.3],[wild,-1.8,1.3]]
  ],fill:[[[H,0,-.2],[lace,-1,.7],[glove,1.2,.7]],[[tree,0,0],[wild,.3,1.4],[glove,-1.7,.6]],[[may,-1.2,0,.3],[thorn,1.3,-.2],[lace,.2,.9]],[[thorn,0,0],[wild,0,1.0]]],flank:[thorn,crown('broad',2.2,1.0,{tint:0xb8d890}),hedge(1.5,1.6,'plain','ivy')],edge:[hedge(4.6,.95,'plain','ivy'),lace,hedge(4.6,.95,'plain','holly'),wild,bed],pace:7.5}
 },
 ()=>{
  // Versailles: everything twice, on one axis, and gold where the sun falls.
  const orange=standard('citrus',2.1,.52,'box',{fruit:0xe8791b}),yew=topiary('cone',2.0,'ground'),coil=topiary('spiral',1.9,'box'),lily=bank('broad','roses',1.3,.7),low=hedge(3.4,.55),bed=planted('bed')
  return {groups:[
   [[gardenGate(pale,gilt(),false,2.6),0,0],[orange,-2.6,.6],[yew,-3.5,-.3],[yew,3.2,-.3],[bed,.6,2.2]],
   [[basin(pale,1.5),0,0],[yew,-2.5,-1.3],[yew,2.5,-1.3],[yew,-2.5,1.4],[yew,2.5,1.4],[hedgeArc(3.8,1.2,.55),0,-2.8]],
   ...store(yew),
   [[obelisk(pale,3.0),0,0],[hedgeCorner(2.8,.6),-1.9,-.4],[hedgeCorner(2.8,.6),1.9,-.4,-Math.PI/2],[orange,-1.6,1.4],[lily,1.7,1.2,-.3]],
   [[balustrade(pale,3.8),0,0],[orange,-2.8,.4],[lily,-1.0,.8],[lily,1.0,.8],[coil,1.4,-1.0]]
  ],fill:[[[yew,-1.4,0],[coil,.4,-.1],[low,0,.9]],[[planted('corner'),0,0]],[[orange,-1.6,0],[low,.4,0]]],flank:[yew,coil,orange],edge:[hedge(3.6,.55,'cones'),low,orange,low]}
 },
 ()=>{
  // Chantilly: old roses on old stone, a prince's stable at its best.
  const rose=bank('rose','roses',1.5,.9),blush=standard('rose',1.9,.52,'box',{flower:'roses'}),col=topiary('column',2.6,'plinth'),lime=crown('broad',2.7,1.3,{tint:0xc8e29a}),bed=planted('bed')
  return {groups:[
   [[wagon(0x6d2238,0xe9dfc6,'flowers','rose','roses'),0,.2,.25],[balustrade(pale,3.6),-.3,-1.6],[lime,-2.7,-2.6],[bed,2.9,1.2,-.4],[bed,-2.8,1.2,.4]],
   [[arbour(painted(0x2f5a46),'rose','roses',0,2.7),0,0],[hedge(3.2,1.0,'piers'),-3.0,-.2,.15],[hedge(3.2,1.0,'piers'),3.0,-.2,-.15],[rose,-2.2,1.0],[rose,2.2,1.0]],
   ...store(blush),
   [[gardenGate(pale,iron(0x2f5a46),true),0,0],[col,-2.6,.2],[col,2.6,.2],[planted('corner'),0,-2.1]],
   [[basin(pale,1.2),0,0],[blush,-2.0,.9],[blush,2.0,.9],[rose,0,-1.9]]
  ],fill:[[[col,0,-.2],[rose,-1.4,.3,.2],[rose,1.4,.3,-.2]],[[lime,0,0],[rose,.3,1.4]],three(blush,1.4),[[hedge(4.4,1.0,'balls'),0,-.2],[rose,0,.8]]],flank:[blush,col,crown('broad',2.2,.95,{tint:0xc8e29a})],edge:[hedge(4.0,.8),rose,hedge(4.0,.8,'balls'),blush]}
 },
 ()=>{
  // La Baule: the beach at ten in the morning, before the wind.
  const blue=bank('broad','hydrangeas',1.6,.95),pine=umbrella(3.4,1.6),tent=hut(0xfaf7ee,0x1f5fa8,0x1f5fa8,{stripes:0x1f5fa8,door:0xfaf7ee}),dune=drift('dune',2.8,.7,.75,13),bed=planted('bed'),hyd=standard('broad',1.8,.5,'cube',{flower:'hydrangeas'})
  return {groups:[
   [[tent,-1.1,0,.08],[tent,1.1,-.1,-.05],[pine,-3.0,-1.4],[blue,3.1,.3,-.5],[bed,0,1.9],[parasol(0x1f5fa8,0xfaf7ee,1),-3.4,1.3]],
   [[boat(0xfaf7ee,0x1f5fa8,{sail:[0xfaf7ee,0x1f5fa8]}),0,0,.35],[dune,-2.5,1.3,.3],[blue,2.6,1.3,-.3],[rocks(0x8d887c,[-.4,0,.5,.4,.4],[.4,.2,.4,.3,.3]),-2.9,-.8]],
   ...store(pine),
   [[parasol(0x1f5fa8,0xfaf7ee),0,0],[parasol(0xd0353a,0xfaf7ee),3.4,-.5,1.4],[blue,-2.4,-.4,.3],[bed,1.7,1.9]],
   [[planted('corner'),0,.5],[pine,-2.2,-1.5],[banner(3.4),2.4,-.6]]
  ],fill:[[[pine,0,0],[blue,.5,1.3],[dune,-1.7,.7]],[[blue,-1.4,0,.2],[hyd,0,-.6],[blue,1.4,0,-.2]],[[hedge(4.0,1.0,'balls'),0,-.2],[blue,0,.8]]],flank:[umbrella(2.8,1.1),hyd],edge:[blue,hedge(3.8,.75),dune,bed]}
 },
 ()=>{
  // Hamburg: a park of rhododendrons, and what came off the ships.
  const rh=bank('rhodo','rhodos',1.7,1.35),rh2=bank('rhodo','rhodos',1.7,1.15,1),oakT=crown('broad',2.9,1.55,{tint:0xa8c880}),fern=drift('fern',2.6,.8,.7,11),big=standard('rhodo',2.2,.60,'clay',{flower:'rhodos'}),bed=planted('bed')
  return {groups:[
   [[rh,-1.6,-.4,.2],[rh2,1.7,-.5,-.2],[oakT,0,-2.3],[logs(),-.2,1.4,.1],[fern,-3.0,1.2,.4],[fern,3.0,1.1,-.4]],
   [[blockWall(brick,sandstone,3.6,1.1,['fern','rhodos',0]),0,0],[rh,-3.2,-.3,.4],[rh2,3.2,-.3,-.4],[oakT,.4,-2.0],[bed,.2,1.4]],
   ...store(big),
   [[wagon(0x7d6a52,0x2f4f3a,'casks','ivy'),0,0,.3],[casks(0x7d6248),2.9,.9,.4],[bales(4),-2.8,1.0,-.3],[rh2,-2.4,-1.5]],
   [[pond(2.4,1.5,0x7f7a70,'fern'),0,.2],[rh,-2.7,-1.3,.5],[rh2,2.7,-1.3,-.5]]
  ],fill:[[[rh,-1.2,0,.2],[rh2,1.4,-.2,-.2],[fern,0,1.1]],[[oakT,0,0],[rh2,.4,1.5],[fern,-1.8,.6]],[[hedge(4.4,1.2,'plain','holly'),0,-.2],[fern,0,.7]]],flank:[big,crown('broad',2.3,1.05,{tint:0xa8c880})],edge:[rh2,hedge(4.2,.85,'plain','holly'),fern,rh]}
 },
 ()=>{
  // Stockholm: midsummer. Birches, red cottages, daisies with cornflowers.
  const birch=crown('vine',2.7,.95,{stems:3,flat:1.7,size:.26,tint:0xd8f0a8,m:M('plaster',0xbdb8ac,{wear:.95,rough:.9})}),slim=crown('vine',2.3,.7,{stems:1,flat:1.8,size:.24,tint:0xd8f0a8,m:M('plaster',0xbdb8ac,{wear:.95,rough:.9})}),day=drift('feather',2.6,.7,.55,13,'daisies'),corn=drift('grass',2.4,.6,.6,12,'cornflowers',0x4b62d8),bed=planted('bed'),rk=rocks(0x8a8782,[-.6,0,.75,.6,.6],[.5,.2,.55,.38,.45],[.1,-.5,.5,.8,.4])
  return {groups:[
   [[hut(0x8a2f22,0xf6f2e6,0x3a3a3c,{w:1.8,h:1.75}),0,0],[birch,-2.4,-.8],[slim,2.4,-1.0],[day,-1.9,1.5,.2],[corn,1.9,1.4,-.2]],
   [[rk,0,0],[birch,-1.5,-1.4],[slim,1.6,-1.2],[day,0,1.3],[corn,-2.2,.7,.4]],
   ...store(slim),
   [[banner(3.5),-1.5,0],[banner(3.5),0,-.3],[banner(3.5),1.5,0],[planted('corner'),0,-1.6],[day,0,1.2]],
   [[stage(painted(0x1f4f91),3,2.6),0,0],[lampPost(3.2),-2.2,.1],[lampPost(3.2),2.2,.1],[bed,0,1.9]]
  ],fill:[[[birch,0,0],[day,.4,1.2],[corn,-1.4,.8,.3]],[[slim,-1.2,0],[birch,.8,-.4],[day,-.2,1.1]],[[bed,0,.4],[hedge(3.8,1.0),0,-.6]]],flank:[slim,crown('vine',2.0,.6,{stems:1,flat:1.8,size:.22,tint:0xd8f0a8,m:M('plaster',0xbdb8ac,{wear:.95,rough:.9})})],edge:[bed,hedge(3.8,.7),day,corn]}
 },
 ()=>{
  // St. Gallen: an alp in July, moved down to the town with its bell.
  const fir=spruces([0,0,2.9]),grove=spruces([-1.3,0,2.7],[-.2,-.6,4.0],[1.0,-.2,3.1],[1.7,.5,1.8]),flora=drift('grass',2.6,.7,.45,14,'edelweiss'),blue=drift('grass',2.4,.6,.4,13,'gentians',0x3348d0),rk=rocks(0x8f8c84,[-.5,0,.6,.55,.5],[.5,.2,.45,.3,.4]),bed=planted('bed')
  return {groups:[
   [[P.bell(2.7),0,0],[grove,-.4,-2.2],[bed,-2.3,1.0,.3],[bed,2.3,1.0,-.3],[rk,3.0,-.6]],
   [[hut(0xb98c57,0x8a5f3c,0x8d7458,{m:oak(0xa8794a),shingle:true,door:0x9b3029,w:2.0,h:1.7}),0,0],[bales(6),2.6,.5,-.2],[logs(),-2.8,.6,.3],[fir,1.6,-1.6],[flora,0,1.9]],
   ...store(fir),
   [[wagon(0xa97a4a,0x9b3029,'hay'),0,0,.25],[fir,-2.8,-1.0],[flora,-2.2,1.3],[rk,2.8,.9]],
   [[planted('corner'),0,.6],[grove,0,-1.5],[blue,2.9,.6,-.5]]
  ],fill:[[[grove,0,-.2],[flora,-.4,1.2],[rk,1.7,1.0]],[[rk,0,0],[blue,0,.9],[fir,-1.2,-.7]],[[fir,-.8,0],[spruces([0,0,2.0]),.6,.2],[flora,0,1.0]]],flank:[fir,spruces([-.4,0,2.2],[.45,-.15,3.0])],edge:[bed,flora,hedge(3.8,.75,'plain','fir'),blue]}
 },
 ()=>{
  // Rotterdam: a mill at the water's edge, blue on white, orange for luck.
  const lily=drift('strap',2.6,.7,.85,12,'agapanthus',0x5670d6),reed=drift('reed',2.6,.6,1.25,12),beech=crown('vine',2.8,1.4,{size:.30,tint:0xc8dc90}),or=bank('feather','marigolds',1.5,.65,1),bed=planted('bed')
  return {groups:[
   [[P.mill(),-1.7,-1.2,.3],[pond(2.5,1.4,0x9a968c),1.1,.6],[lily,-2.4,1.2,.3],[reed,3.4,-1.0,-.4],[bed,1.0,2.8]],
   [[boat(0x1f4e9c,0xef7d22,{flowers:['feather','marigolds'],L:4.0}),0,0,.3],[reed,-1.0,-1.5],[lily,2.5,1.2,-.3],[bed,-2.5,1.4,.3]],
   ...store(beech),
   [[parasol(0xef7d22,0xfaf8f0),0,0],[parasol(0x1f4e9c,0xfaf8f0),3.4,-.4,1.2],[or,-2.4,.2,.4],[bed,1.7,1.9]],
   [[planted('corner'),0,.5],[beech,-2.2,-1.4],[banner(3.4),2.3,-.6],[or,2.4,1.0,-.4]]
  ],fill:[[[beech,0,0],[lily,.4,1.3],[or,-1.5,.8,.4]],[[reed,0,-.5],[lily,0,.3],[rocks(0x8d887c,[0,0,.4,.3,.35]),1.4,.5]],[[hedge(4.2,1.1,'plain','vine',0xc8dc90),0,-.3],[or,-.9,.7],[lily,1.3,.7]]],flank:[crown('vine',2.3,1.0,{size:.28,tint:0xc8dc90}),standard('box',1.8,.42,'cube')],edge:[hedge(3.8,.75,'plain','vine',0xc8dc90),bed,or,lily]}
 },
 ()=>{
  // Falsterbo: huts, nets and lyme grass, all of it combed one way by the wind.
  const lyme=drift('dune',3.0,.8,.95,15),thrift=drift('feather',2.2,.6,.4,12,'thrift'),sea=drift('holly',2.2,.6,.6,11),pine=umbrella(2.9,1.4),rk=rocks(0x9a958a,[-.5,0,.55,.4,.5],[.5,.15,.45,.3,.4],[.1,-.45,.35,.5,.3]),bed=planted('bed'),W=0xfaf8f0
  return {groups:[
   [[boat(0xf4f0e4,0x2d74a6,{flowers:'net',L:4.2}),0,0,.35],[lyme,-1.2,-1.6],[sea,2.6,1.2,-.4],[thrift,-2.6,1.3,.3],[rk,3.2,-.7],[casks(0x9a8f80),-3.4,-.4,.4]],
   [[hut(0xc8352e,W,0x4a4f55),-2.1,0,.10],[hut(0xe9c052,W,0x4a4f55),0,-.15],[hut(0x3f86b5,W,0x4a4f55),2.1,0,-.10],[lyme,-1.2,1.8],[thrift,1.4,1.7]],
   ...store(pine),
   [[pine,0,-.4],[rk,-1.7,.4],[lyme,1.4,.8],[sea,-.4,1.3]],
   [[planted('corner'),0,.4],[banner(3.3),-2.4,-.5],[lyme,2.6,-.2,-.5]]
  ],fill:[[[lyme,-.9,0,.2],[rk,1.2,.1],[thrift,.2,1.0]],[[pine,0,0],[lyme,.5,1.1],[sea,-1.5,.7]],[[lyme,-1.0,-.3],[lyme,1.2,.1,.3],[sea,0,.9]]],flank:[umbrella(2.6,1.05),hut(0x7fae9a,W,0x4a4f55,{w:1.1,h:1.5})],edge:[lyme,sea,bed,thrift]}
 },
 ()=>{
  // Wellington: royal palms and coral stone, a lawn party with fountains.
  const pm=palms([-1.2,0,3.2],[.1,-.6,4.2],[1.3,.1,2.8]),one=palms([0,0,3.6]),cro=bank('croton','hibiscus',1.5,.95),hib=standard('broad',1.9,.5,'cube',{flower:'hibiscus'}),bed=planted('bed'),H=hedge(3.8,.85,'balls')
  return {groups:[
   [[basin(coral,1.4),0,0],[one,-2.5,-1.3],[one,2.5,-1.3],[cro,-2.4,1.0,.5],[cro,2.4,1.0,-.5],[palms([0,0,4.0]),0,-2.6]],
   [[arbour(painted(0xf6f4ea),'vine','hibiscus',0,2.7),0,0],[H,-3.1,-.1,.1],[H,3.1,-.1,-.1],[bed,-1.9,1.3],[bed,1.9,1.3]],
   ...store(one),
   [[blockWall(coral,coral,3.6,1.0,['croton','hibiscus',0]),0,0],[pm,.2,-1.8],[hib,-2.8,.6],[hib,2.8,.6]],
   [[parasol(0x1f6a4d,0xf4f1e8),0,0],[pm,-1.0,-2.2],[bed,2.3,.8,-.4]]
  ],fill:[[[pm,0,0],[cro,.2,1.3]],three(hib,1.4),[[one,-.8,0],[cro,.6,.4]]],flank:[one,hib],edge:[hedge(3.8,.75),cro,H,bed]}
 },
 ()=>{
  // Miami Beach: ice-cream colours, boards in the sand, palms for no reason.
  const pm=palms([-1.1,0,3.0],[.2,-.6,3.9],[1.2,.1,2.5]),one=palms([0,0,3.3]),grape=bank('broad','hibiscus',1.4,.85),dune=drift('dune',2.8,.7,.85,13),bed=planted('bed'),deck=P.surfboards(0xf2a7a0,0x7fd0cb,0xf6d46a,0xfbf7ee)
  return {groups:[
   [[P.lifeguard(0xf2a7a0,0x7fd0cb),0,0],[deck,-2.6,.3,.35],[pm,.4,-2.3],[parasol(0xf2a7a0,0xfbf7ee,1),2.9,.4],[bed,.2,2.2]],
   [[hut(0x7fd0cb,0xfbf7ee,0xf2a7a0,{w:1.9,h:1.8,stripes:0xf7ded8,door:0xf6d46a}),0,0],[one,-2.1,-.8],[one,2.2,-.9],[bed,-2.0,1.4],[deck,2.6,1.0,-.4]],
   ...store(one),
   [[parasol(0x7fd0cb,0xfbf7ee),0,0],[parasol(0xf2a7a0,0xf6d46a),3.4,-.5,1.3],[dune,-2.4,-.3,.3],[bed,1.7,1.9]],
   [[planted('corner'),0,.5],[pm,0,-1.7],[grape,2.7,.7,-.5]]
  ],fill:[[[pm,0,0],[grape,.3,1.2]],[[one,-.9,0],[dune,.7,.4],[grape,-.6,1.2]],[[deck,0,0],[dune,0,-1.0]]],flank:[one,standard('broad',1.8,.45,'cube',{flower:'hibiscus'})],edge:[dune,grape,bed,hedge(3.4,.7,'plain','broad')]}
 },
 ()=>{
  // New York: a roof garden. Water on legs, brick, grasses that move.
  const plume=drift('feathergrass',2.6,.7,1.15,10),hyd=bank('broad','hydrangeas',1.4,.85),tree=crown('vine',2.8,1.3,{stems:2,size:.30,tint:0xc0d890}),loc=standard('vine',2.1,.55,'tank',{tint:0xc0d890}),bed=planted('bed'),brown=M('sandstone',0x7a4433,{wear:.45})
  return {groups:[
   [[P.waterTank(3.9),0,-.6],[loc,-2.0,.2],[plume,2.2,-.2,-.3],[hyd,-1.6,1.6,.2],[bed,1.4,1.6,-.2]],
   [[blockWall(brown,stone(0x9a6a52),3.4,1.0,['ivy','hydrangeas',0]),0,0],[lampPost(3.4),-2.6,.2],[lampPost(3.4),2.6,.2],[tree,.2,-1.9],[plume,0,1.0]],
   ...store(loc),
   [[parasol(0x1c2f4a,0xf6f2e8),0,0],[stage(iron(0x23272b),3,2.4),-2.9,-.3,.35],[plume,2.4,-.6,-.4],[bed,1.4,1.9]],
   [[planted('corner'),0,.4],[tree,-2.0,-1.5],[banner(3.4),2.3,-.5]]
  ],fill:[[[tree,0,0],[hyd,.4,1.3],[plume,-1.6,.5,.3]],[[plume,-1.0,-.2],[plume,1.2,0,.2],[hyd,.1,.9]],[[loc,-1.0,0],[loc,1.0,0],[hedge(3.6,.9),0,-.8]]],flank:[loc,crown('vine',2.3,.95,{stems:1,size:.28,tint:0xc0d890})],edge:[plume,bed,hedge(3.8,.75),hyd]}
 },
 ()=>{
  // Mexico City: market day. Fruit in heaps, paint in heaps, cactus for quiet.
  const org=P.cactus(2.8,6),org2=P.cactus(2.1,4),mari=bank('feather','marigolds',1.6,.8),dal=bank('broad','dahlias',1.5,.9,1),ag=agaves(3,.95),lime=standard('citrus',2.0,.5,'clay',{fruit:0xe8791b}),bed=planted('bed')
  return {groups:[
   [[wagon(0xe2582c,0x0f6a52,'fruit','feather','marigolds'),0,.2,.25],[org,-2.8,-.9],[mari,2.7,1.2,-.3],[bed,-2.3,1.6,.3],[lime,2.9,-1.2]],
   [[limeWall(3.6,1.5,0xe2582c,0xc7693f,0xe9b642),0,0],[org,-2.6,-.4],[ag,2.7,.2],[dal,-.9,1.0],[mari,1.2,1.0]],
   ...store(org2),
   [[arbour(painted(0x0f6a52),'vine','bracts',0,2.6),0,0],[mari,-2.5,.4,.2],[dal,2.5,.4,-.2],[lime,-2.2,-1.1],[lime,2.2,-1.1]],
   [[parasol(0xe2582c,0xe9b642),0,0],[barrow(0x0f6a52,'feather','marigolds'),2.5,.8,.4],[casks(),-2.7,.3,-.3],[org2,1.8,-1.5]]
  ],fill:[[[org,0,-.3],[rocks(0x8a6a52,[0,0,.45,.35,.4],[.7,.2,.3,.22,.3]),1.2,.5],[mari,-.8,.9]],[[ag,-.6,0],[dal,1.1,.5],[org2,.2,-.9]],[[mari,-1.5,0],[lime,0,-.5],[mari,1.5,0]]],flank:[org2,lime],edge:[mari,ag,dal,bed]}
 },
 ()=>{
  // Rio: the forest comes down to the sand. Leaves as long as a man.
  const pm=cocos([-1.2,0,3.2],[.2,-.6,4.3],[1.3,.2,2.7]),one=cocos([0,0,3.5]),jun=thicket(2.4,.9,1.35,5,1),low=thicket(2.2,.8,.80,4,4),bro=broms(4,.52,2),rk=rocks(0x5f625e,[-.5,0,.75,.75,.6],[.6,.2,.5,.4,.5]),bed=planted('bed')
  return {groups:[
   [[rk,0,0],[pm,-.3,-1.7],[jun,-1.9,-.2,.4],[jun,2.0,-.4,-.4],[bro,.2,1.2]],
   [[wagon(0x1b7a50,0xe9b642,'fruit','jungle'),0,0,.25],[one,-2.7,-1.0],[parasol(0x1b7a50,0xf6d23c,1),3.4,.3],[bed,-2.2,1.5,.3]],
   ...store(one),
   [[planted('corner'),0,.6],[jun,0,-1.3],[one,-2.6,-.7],[one,2.6,-.7]],
   [[P.surfboards(0xfaf8f0,0x14171a,0x1b7a50),0,0],[pm,-.2,-1.8],[bed,2.3,.7,-.4],[bro,-2.0,.8]],
   [[pond(2.4,1.5,0x5f625e,'jungle'),0,.2],[jun,-2.4,-1.1,.5],[pm,.4,-2.7]]
  ],fill:[[[pm,0,0],[jun,.2,1.0]],[[jun,-.9,-.2,.3],[low,1.1,.1],[bro,0,.9]],[[rk,0,0],[low,-.2,.9],[one,.5,-1.0]]],flank:[one,thicket(1.4,.9,1.5,3,7)],edge:[low,bro,bed,jun]}
 },
 ()=>{
  // Shanghai: a scholar's garden. A round door, bamboo, one good stone.
  const bam=P.bamboo(3.3,2.6,24),slim=P.bamboo(2.7,1.3,12),lan=silkPole(3.1),tai=rocks(0x8f928e,[-.2,0,.5,1.5,.36],[.45,.15,.42,.95,.34],[-.7,.2,.4,.6,.35]),bed=planted('bed'),low=hedge(3.4,.7,'plain','bamboo')
  return {groups:[
   [[P.moonGate(),0,0],[bam,-2.9,-.7],[bam,2.9,-.8,.3],[tai,-2.4,1.0],[bed,1.9,1.4,-.2]],
   [[lan,-1.8,0],[lan,0,-.4],[lan,1.8,0],[planted('corner'),0,1.6],[bam,0,-1.8]],
   ...store(slim),
   [[pond(2.5,1.6,0x7f827e),0,.3],[tai,-1.0,-1.7],[bam,1.4,-2.2],[P.stoneLantern(1.7),2.8,.6]],
   [[tai,0,0,0,1.2],[bam,-1.7,-1.0],[slim,1.6,-.8],[bed,0,1.5]]
  ],fill:[[[bam,0,-.2],[tai,1.2,.8,.4,.8]],[[lan,-.8,0],[silkPole(2.7,1),.7,.2],[slim,0,-1.0]],[[slim,-.9,0],[slim,.9,-.3],[bed,0,.9]]],flank:[silkPole(2.9),slim],edge:[low,bed,low,P.stoneLantern(1.2)]}
 },
 ()=>{
  // Tokyo: four things, each in its place, and room to look at them.
  const pine=P.cloudPine(2.6),small=P.cloudPine(1.7),lamp=P.stoneLantern(1.75),tea=P.bambooFence(3.2),bed=planted('bed'),round_=topiary('balls',1.1,'ground')
  return {groups:[
   [[P.raked(2.1,0x5f625e),0,.3],[pine,-2.6,-1.2],[lamp,2.6,-.5],[tea,.2,-2.4]],
   [[pine,0,0],[tea,-2.5,-.5,.25],[lamp,1.9,.5],[rocks(0x6a6c68,[-.4,0,.5,.6,.4],[.45,.2,.4,.26,.35]),.4,1.3]],
   ...store(small).map(g=>g.slice(0,2)),
   [[planted('corner'),0,0],[P.lanternPole(2.7,1),-2.6,-.4],[P.lanternPole(2.7,1),2.6,-.4]]
  ],fill:[[[P.raked(1.5,0x6a6c68),0,0],[small,-1.9,-.7]],[[small,-.6,0],[lamp,1.0,.3]],[[pine,0,0]]],flank:[small],edge:[hedge(4.2,.6),bed],more:4,pace:15}
 },
 ()=>{
  // Sydney: a station in the dry. Iron, gum trees, one wheel turning.
  const gum=crown('olive',3.1,1.35,{stems:2,size:.44,tint:0xc8d8a8,m:M('plaster',0xd9c9b4,{wear:.6})}),slim=crown('olive',2.5,.95,{stems:1,size:.38,tint:0xc8d8a8,m:M('plaster',0xd9c9b4,{wear:.6})}),paw=drift('strap',2.4,.7,.95,11,'paws'),dry=drift('dune',2.8,.7,.8,12),tank=standard('dune',1.4,.45,'tank'),red=rocks(0xa9542f,[-.5,0,.6,.5,.5],[.5,.2,.45,.3,.4]),bed=planted('bed')
  return {groups:[
   [[P.windPump(3.6),0,-.5],[P.waterTank(2.9),-2.4,-.6],[gum,2.6,-1.2],[bed,1.6,1.5,-.2],[paw,-1.6,1.5,.2],[red,3.2,.6]],
   [[wagon(0x9a8468,0x5f7f8d,'hay'),0,0,.25],[gum,-2.9,-1.2],[bales(4),2.7,1.0,.4],[dry,-2.2,1.3]],
   ...store(slim),
   [[planted('corner'),0,.4],[gum,-1.6,-1.6],[logs(),2.8,-.4,-.4],[paw,-2.6,.9,.4]],
   [[casks(0x9a8468),0,0],[barrow(0x5f7f8d,'strap','paws'),2.1,.7,.3],[slim,-1.5,-.8],[red,-1.6,1.1]]
  ],fill:[[[gum,0,0],[paw,.4,1.2],[red,-1.4,.7]],[[slim,-.9,0],[gum,1.0,-.4],[dry,0,1.1]],[[red,0,0],[dry,.2,.9],[paw,-1.4,-.2,.4]]],flank:[slim,tank],edge:[dry,paw,bed,hedge(3.6,.75,'plain','olive')]}
 },
 ()=>{
  // AlUla: rock, fire, and the palms that found the water.
  const big=rocks(0xcf8a5a,[-.6,-.2,1.0,1.5,.8],[.7,.1,.8,.9,.7],[.1,.8,.5,.45,.45]),mid=rocks(0xc4764a,[-.4,0,.6,.7,.5],[.5,.2,.5,.42,.45]),lowR=rocks(0xcf8a5a,[-.9,0,.5,.42,.4],[0,.1,.6,.5,.4],[.9,0,.45,.36,.4]),pm=palms([-1.2,0,3.0],[.2,-.6,4.1],[1.3,.1,2.5]),one=palms([0,0,3.3]),dune=drift('dune',2.8,.8,1.0,13),fire=P.fireBowl(1.35),bed=planted('bed')
  return {groups:[
   [[big,0,0],[pm,-.6,-2.1],[fire,-2.3,1.0],[fire,2.4,1.0],[dune,.2,1.7]],
   [[blockWall(sandstone,M('sandstone',0xcf8656),3.4,1.35),0,0],[big,-3.1,-.4,1],[one,2.6,-.8],[bed,.3,1.5]],
   ...store(one),
   [[planted('corner'),0,.3],[pm,-.2,-1.9],[mid,2.9,.6],[fire,-2.7,.9]],
   [[P.columns(sandstone,2.7),0,0,.2],[mid,-2.4,.6],[dune,2.3,.9,-.3],[one,-1.9,-1.4]]
  ],fill:[[[pm,0,0],[dune,.3,1.1],[mid,-1.6,.8]],[[mid,0,0],[dune,0,1.0],[one,.7,-1.0]],[[fire,-.9,0],[lowR,.7,.1],[dune,0,-.8]]],flank:[one,rocks(0xcf8a5a,[0,0,.5,1.4,.45],[.5,.2,.4,.7,.35])],edge:[lowR,dune,bed,mid]}
 },
 ()=>{
  // Saint-Tropez: lunch under the reeds. Lavender, oil jars, a pointed boat.
  const olive=crown('olive',2.2,1.2,{size:.42}),young=crown('olive',1.8,.85,{size:.36}),lav=drift('lavender',3.0,.7,.6,16,'lavenders',0xb09ae0),boug=bougainvillea(1.5,.95),jar=pittosporum,bed=planted('bed')
  return {groups:[
   [[boat(0xfaf6ec,0x1f74a8,{sail:[0xfaf6ec,0xe98a3a],L:3.8}),0,0,.4],[bed,-2.4,1.5,.3],[boug,2.5,1.3,-.3],[olive,-2.8,-1.4],[lav,2.9,-.8,.9]],
   [[bower(2.0),0,0],[parasol(0xf0e4c8,0xe98a3a,2),3.3,-.2],[lav,-2.6,.6,.15],[jar,-2.1,-1.0],[bed,1.0,1.9]],
   ...store(young),
   [[wagon(0xc9b592,0x1f74a8,'casks','grape'),0,0,.3],[olive,-2.8,-1.2],[lav,2.5,1.3,-.2],[casks(0xb99868),2.9,-.7,.3]],
   [[planted('corner'),0,.4],[olive,2.6,-1.0],[lav,-2.8,.4,.6]]
  ],fill:[[[olive,0,0],[lav,.4,1.3]],three(jar,1.4),[[lav,0,.5],[young,-1.0,-.4],[boug,1.1,-.4]],[[umbrella(3.3,1.5),0,0],[boug,.4,1.2]]],flank:[young,jar],edge:[lav,boug,bed,hedge(3.6,.7,'plain','fir',0xd8e6d0)]}
 },
 ()=>{
  // Cascais: a wall that tells a story in blue, pines leaning over it.
  const pine=umbrella(3.4,1.6),lily=drift('strap',2.6,.7,.9,12,'agapanthus',0x5670d6),aloe=agaves(3,.9,M('glaze',0x6f9a72,{rough:.5,wear:0})),tile=M('glaze',0xffffff,{art:pic(29,'tile'),rough:.12,wear:.08}),wall=P.tileWall(3.6,1.55,tile,stone(0xeee6d2)),box=standard('box',1.8,.44,'box'),bed=planted('bed')
  return {groups:[
   [[wall,0,0],[pine,-2.9,-1.0],[bed,-2.7,1.2,.3],[bed,2.7,1.2,-.3],[lily,2.9,-.5,.3]],
   [[boat(0xfaf8f1,0x2456a4,{flowers:'net',L:3.9}),0,0,.35],[aloe,-2.5,1.2],[lily,2.5,1.2,-.3],[pine,-1.6,-2.0]],
   ...store(box),
   [[basin(stone(0xeee6d2),1.15),0,0],[lily,-2.3,.6,.4],[lily,2.3,.6,-.4],[wall,0,-2.2]],
   [[planted('corner'),0,.4],[pine,2.2,-1.4],[aloe,-2.6,.4]]
  ],fill:[[[pine,0,0],[lily,.5,1.2],[aloe,-1.4,.8]],[[lily,-1.1,0],[box,.3,-.5],[lily,1.5,.1]],[[rocks(0xa8a294,[0,0,.5,.45,.4],[.7,.2,.4,.3,.3]),0,0],[aloe,0,.9],[box,-1.2,-.5]]],flank:[umbrella(2.7,1.1),box],edge:[bed,hedge(3.8,.75),lily,aloe]}
 },
 ()=>{
  // Vejer: white walls, a blue door, geraniums, and oranges for the asking.
  const wall=limeWall(3.6,1.5,0xd9a441),low=limeWall(3.8,.72,0x2a63a3),orange=standard('citrus',2.05,.52,'clay',{fruit:0xe8791b}),cork=crown('olive',2.4,1.35,{stems:2,size:.40,tint:0xb8cc98,m:M('bark',0x7a4a34)}),ger=bank('geranium','geraniums',1.4,.75),ag=agaves(3,.95),cy=cypresses([0,0,3.6]),bed=planted('bed')
  return {groups:[
   [[gardenGate(M('plaster',0xfaf7ee,{wear:.5,rough:.9}),iron(0x2a63a3),true,2.4),0,0],[limeWall(2.6,1.5,0xd9a441),-3.0,-.05,.12],[limeWall(2.6,1.5,0xd9a441),3.0,-.05,-.12],[bed,-2.8,1.1,.1],[ger,2.7,.9],[orange,-1.9,1.9]],
   [[wagon(0x8a7a66,0x2a63a3,'fruit'),0,0,.25],[cork,-2.8,-1.3],[orange,2.8,.9],[ger,-2.2,1.4]],
   ...store(orange),
   [[planted('corner'),0,.4],[cy,-2.7,-.8],[cy,2.7,-.8],[ag,2.4,1.1]],
   [[wall,0,0],[orange,-2.6,.4],[ger,0,.85],[cork,1.4,-1.7],[ag,2.7,.3]]
  ],fill:[[[cork,0,0],[ag,.4,1.3],[ger,-1.5,.8]],three(orange,1.5),[[cy,-.7,0],[cy,.6,-.3],[ger,0,1.0]],[[wall,0,-.2],[ger,-.8,.6],[orange,1.2,.9]]],flank:[orange,cy],edge:[low,ger,bed,ag]}
 },
 ()=>{
  // Barcelona: nothing is straight, and all of it shines.
  const pm=palms([-1.2,0,3.0],[.2,-.6,4.0],[1.3,.1,2.6]),one=palms([0,0,3.3]),lan=bank('rose','lantana',1.5,.8),lav=drift('lavender',2.8,.6,.55,14,'lavenders'),art=(n:string)=>M('glaze',0xffffff,{art:pic(31,n),rough:.13,wear:.05}),lamp=lampPost(3.5,black(),2),bed=planted('bed')
  return {groups:[
   [[planted('corner'),0,.6,0,1.2],[pm,-.3,-2.2],[lamp,-3.1,-.4],[lamp,3.1,-.4],[lan,2.9,1.2,-.4]],
   [[basin(art('sun'),1.25),0,0],[lan,-2.4,.5,.4],[lan,2.4,.5,-.4],[one,-1.9,-1.4],[one,1.9,-1.4],[lav,0,1.9]],
   ...store(one),
   [[banner(3.5),-1.5,0],[banner(3.5),0,-.3],[banner(3.5),1.5,0],[lan,-1.0,1.0],[lan,1.2,1.0],[lav,0,-1.0]],
   [[P.tileWall(3.6,1.3,art('shards'),art('white')),0,0],[pm,.2,-1.9],[lav,0,1.2],[lan,-2.8,.4,.4]]
  ],fill:[[[pm,0,0],[lan,.2,1.2]],[[lamp,0,0],[lav,-.2,.8]],[[bed,0,.4],[one,-.9,-.6],[lan,1.4,-.2]]],flank:[one,lampPost(3.1,black())],edge:[lav,bed,lan,hedge(3.6,.7)]}
 }
]
function black(){return iron(0x1d2124)}
const kept=new Map<number,Whole>()
// The rule of every steward: in the ring stands what is a fence, carries one or is planted. The rest
// of a group goes, and a tree of the place takes the middle that a cart or a tent had.
function sort(s:Sets):Whole{
 const all=[...new Set([...s.groups.flat(),...s.fill.flat()].map(i=>i[0]).concat(s.flank,s.edge))],of=(k:string)=>all.filter(p=>kin.get(p)===k),grown=of('tree'),trees=[...grown.filter(p=>!potted.has(p)),...grown.filter(p=>potted.has(p))],loose=trees.some(p=>!potted.has(p))&&![5,8,11,25].includes(here),low=of('low'),stays=(p:Prop)=>kin.get(p)!=='out'
 const inner=(list:Item[][])=>list.flatMap((g,n):Item[][]=>{
  const left=g.filter(i=>stays(i[0]));if(left.length===g.length)return [g]
  if(!left.length)return []
  const lead=g.some(([p,x,z])=>!stays(p)&&Math.hypot(x,z)<.7)&&!left.some(([,x,z])=>Math.hypot(x,z)<1)&&trees.length
  // Closer together, now that nothing keeps them apart, and larger.
  return [[...lead?[[trees[n%trees.length],0,-.1,n*1.3,1.3] as Item]:[],...left.map(([p,x,z,ry,q]):Item=>[p,x*.72,z*.72,ry,(q??1)*1.15])]]
 })
 return {...s,groups:inner(s.groups),fill:inner(s.fill),flank:s.flank.filter(p=>stays(p)&&!(loose&&potted.has(p))).concat(loose&&s.flank.every(p=>potted.has(p))?trees[0]:[]),edge:s.edge.filter(stays),bed:{trees:trees.length?trees:s.flank,low:low.length?low:[P.planted('bed')]},outside:of('out')}
}
// One place at a time: its pieces keep their identity from ring to ring.
export const ringSets=(site:number)=>{let s=kept.get(site);if(!s){here=site;s=sort(make[site]());kept.clear();kept.set(site,s)}return s}
