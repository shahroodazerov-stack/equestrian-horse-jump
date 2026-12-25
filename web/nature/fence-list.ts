// Which body stands where, course by course. Every course has a set that belongs to its place; no two neighbours
// are alike, the parts of a combination are of one family, and the first four are there to be told about at home.
import type {Course,Gate} from '../../content/courses'
import type {C} from '../wild-houses'
import type {sow} from '../flora'
import * as B from './fence-bodies'
import * as R from './fence-relief'

const white:C=[.62,.60,.54],black:C=[.030,.029,.027],red:C=[.46,.040,.025]
const birch=B.logs(true),plain=B.logs()
const bodies:Record<string,Record<string,B.Body>>={
 // Montana: cordwood, split cedar, blankets on a rail, a drift boat from the river.
 alps:{blankets:B.blankets(),wood:B.cordwood([1.0,.9,.8],[1.1,.92,.72]),stockade:B.piles(false,false,[1.05,.95,.85]),trout:R.river([.115,.125,.045],[.60,.44,.22],[.05,.020,.012],[.50,.24,.09]),trough:B.trough([1.05,.92,.78]),wagon:B.wagon([.36,.075,.035],[.62,.48,.16]),snake:B.splitRails([1.08,.96,.84]),hung:B.hung(.35),tubs:B.tubs(),poles:B.rollTop('poles',[1.1,.95,.8]),casks:B.casks([.24,.145,.075],[.36,.23,.125]),wedge:B.wedge(),bales:B.bales(),storm:B.fallen(.6),gate:B.gate(),hedge:B.hedge([.045,.085,.030]),bothy:B.roofed('shingle',[.20,.125,.070],[.17,.115,.075],'ldwc',[.36,.075,.035],[.50,.44,.32]),boat:B.boat([.06,.17,.12],[.50,.42,.24],[.60,.40,.18]),dory:B.dory([.06,.17,.12],[.50,.42,.24],[.60,.40,.18]),hurdle:B.hurdle(),picnic:B.picnic([.44,.045,.028],[.62,.56,.44],'stripe'),coop:B.roofed('shingle',[.40,.085,.045],[.15,.12,.10],'hoph.hh')},
 // Deodoro: fruit, coffee, bamboo, a dugout, and something that lives in the river.
 jungle:{canoe:B.canoe(),bamboo:B.bamboo([.42,.37,.12]),fruit:B.market('tropic',[.50,.36,.20]),palm:B.roofed('thatch',[.56,.34,.06],[.36,.27,.13],'csdw',[.035,.19,.20]),basket:B.basket([.50,.33,.14]),reed:B.rollTop('thatch'),boat:B.boat([.62,.38,.04],[.035,.19,.20],[.50,.055,.03],[.16,.13,.05]),caiman:R.crocodile([.085,.100,.045],[.42,.38,.22]),dory:B.dory([.035,.24,.24],[.64,.42,.05]),hurdle:B.hurdle([.36,.25,.12]),storm:B.fallen(1.3),sacks:B.sacks(),citrus:B.market('citrus',[.05,.22,.20]),tubs:B.tubs([.30,.17,.08]),hedge:B.hedge([.045,.105,.022]),wagon:B.wagon([.05,.20,.26],[.66,.40,.05]),stockade:B.piles(false,false,[1.0,.86,.72]),hung:B.hung(1),trough:B.trough([.92,.78,.62]),casks:B.casks([.30,.16,.07],[.42,.24,.11]),stones:B.stones([.95,.95,.92]),turf:B.rollTop('turf')},
 // Norfolk: what the sea leaves, what the boats bring, and who sleeps on the groynes.
 shore:{seal:R.beast('seal',[.35,.33,.28],[.46,.42,.33],[.56,.45,.31]),dory:B.dory([.045,.16,.27],white),fish:B.market('fish',[.10,.22,.30]),groyne:B.piles(true,true,[.86,.84,.80]),basket:B.basket([.34,.255,.155]),pots:B.pots(),boat:B.boat([.50,.075,.030],[.045,.050,.055]),hurdle:B.hurdle([.36,.29,.19]),tubs:B.tubs([.045,.15,.22]),tan:B.dory([.45,.11,.035],[.032,.030,.028]),hung:B.hung(0),crates:B.market('fish',[.42,.12,.05]),stones:B.stones([1.05,1.06,1.08]),blue:B.boat([.05,.20,.34],[.60,.57,.50],[.50,.06,.03]),casks:B.casks([.30,.25,.19],[.40,.33,.24]),reed:B.rollTop('thatch')},
 // Burghley: the best timber of all, and the cellar, the orchard and the larder of a great house.
 autumn:{fox:R.beast('fox',[.335,.120,.036],[.60,.54,.44]),hampers:B.hampers(),wagon:B.wagon([.10,.17,.10],[.52,.055,.025]),apples:B.market('apples',[.40,.29,.17]),basket:B.basket(),hurdle:B.hurdle(),hung:B.hung(.9),wood:B.cordwood(),bothy:B.roofed('shingle',[.46,.34,.19],[.24,.17,.105],'sdl.w',[.10,.17,.10]),lunch:B.picnic(red,[.72,.69,.62],'check'),skeps:B.hives(),birch:B.rollTop('birch'),rails:B.splitRails([1.08,.94,.78]),sleepers:B.sleepers([1.05,.94,.80]),stones:B.stones([1.0,.96,.86]),hedge:B.hedge([.095,.060,.020]),wedge:B.wedge(),tubs:B.tubs(),casks:B.casks([.25,.155,.08],[.38,.25,.14]),plain,pumpkins:B.market('pumpkins',[.34,.25,.15]),stockade:B.piles(true,false,[1.08,.92,.74]),storm:B.fallen(1),yew:B.hedge([.024,.052,.016],[1.1,1.08,1.0]),turf:B.rollTop('turf')},
 // Karuizawa: thatch and bamboo, red lacquer, straw casks, a pair of koi.
 blossom:{koi:R.kois([.60,.115,.020],[.66,.62,.54]),sake:B.sake(),tea:B.picnic([.40,.030,.024],[.62,.44,.10],'plain',undefined,'tea'),reed:B.rollTop('thatch'),bamboo:B.bamboo(),stones:B.stones([.86,.90,.90],false),hung:B.hung(1.2),basket:B.basket([.38,.285,.15]),farm:B.roofed('thatch',[.115,.080,.052],[.19,.16,.115],'yly',[.10,.07,.045],[.095,.060,.038]),hurdle:B.hurdle([.27,.21,.13]),hedge:B.hedge([.060,.115,.026],[.62,.50,.42]),cedar:B.piles(false,false,[1.15,.86,.68]),wedge:B.wedge(),citrus:B.market('citrus',[.30,.225,.13]),tubs:B.tubs([.42,.33,.20]),storm:B.fallen(1.5),poles:B.rollTop('poles',[1.15,.88,.70]),plain,trough:B.trough([.78,.70,.62]),dory:B.dory([.10,.085,.07],[.40,.31,.19],[.46,.045,.025]),turf:B.rollTop('turf')},
 // Pratoni: a cellar, a lemon garden, tufa under tiles, a table under the pines.
 lavender:{wine:B.casks([.23,.12,.06],[.36,.21,.11]),lemons:B.market('lemons',[.42,.33,.21]),roman:B.tiled(),tubs:B.tubs([.23,.12,.06]),stones:B.stones([1.08,.98,.82]),cart:B.wagon([.42,.11,.035],[.62,.44,.12]),hung:B.hung(.3),poles:B.rollTop('poles',[1.05,.95,.85]),lunch:B.picnic([.46,.035,.028],[.70,.67,.60],'check'),basket:B.basket([.46,.32,.16]),yellow:B.tiled([.58,.40,.17],[.40,.18,.09]),wedge:B.wedge(),hurdle:B.hurdle([.33,.24,.14]),olives:B.market('olives',[.36,.27,.17]),trough:B.trough(),wood:B.cordwood([1,.92,.85],[1.05,.9,.72]),bales:B.bales([.56,.42,.17]),storm:B.fallen(.2),plain,hedge:B.hedge([.060,.080,.036]),sleepers:B.sleepers(),turf:B.rollTop('turf')},
 // Blair: the distillery, the peat bank, the loch and the hill.
 heather:{whisky:B.casks([.25,.15,.08],[.42,.30,.17],[.075,.070,.066]),peat:B.peat(),tartan:B.picnic([.30,.030,.030],[.62,.58,.46],'tartan',[.030,.060,.065],'dram'),stones:B.stones([.84,.86,.88]),salmon:R.river([.085,.115,.135],[.60,.57,.50],[.03,.034,.04],[.42,.43,.41]),hurdle:B.hurdle([.26,.19,.12]),hung:B.hung(.8),tubs:B.tubs([.25,.15,.08]),wood:B.cordwood([.95,.9,.88],[1.1,.84,.62]),wedge:B.wedge(true),storm:B.fallen(1.4),snake:B.splitRails([.92,.90,.88]),sleepers:B.sleepers([.92,.90,.86]),boat:B.boat([.035,.085,.13],[.42,.40,.34],[.40,.27,.13]),dory:B.dory([.035,.085,.13],[.42,.40,.34],[.40,.27,.13]),creel:B.basket([.36,.25,.13]),turf:B.turfed,birch:B.rollTop('birch'),plain,stockade:B.piles(false,false,[1.05,.86,.74]),bothy:B.roofed('slate',[.34,.32,.29],[.105,.110,.120],'wd.sl',[.05,.10,.16]),trough:B.trough([.90,.88,.85])},
 // Kentucky: a hound on the log, bourbon in the shed, hens at the window, black boards round everything.
 bluegrass:{hound:R.beast('hound',[.315,.145,.048],[.60,.53,.42]),bourbon:B.casks([.27,.145,.07],[.44,.28,.14]),hens:B.roofed('shingle',[.36,.045,.030],[.085,.090,.085],'hhopdh',[.56,.54,.49]),boards:B.boards(),tubs:B.tubs([.27,.145,.07]),trough:B.trough([1.0,.92,.82]),wagon:B.wagon([.055,.15,.10],[.62,.58,.48]),hung:B.hung(.5),basket:B.basket(),white:B.boards(white,[.055,.15,.10]),gate:B.gate(white),storm:B.fallen(.8),bales:B.bales(),hedge:B.hedge([.036,.082,.022],[1.25,1.2,1.1]),lunch:B.picnic(red,white,'stripe',undefined,'churns'),wood:B.cordwood([1,.9,.8],[1,.82,.62]),plain,turf:B.rollTop('turf'),sleepers:B.sleepers([1.02,.94,.84]),snake:B.splitRails([1.0,.92,.82]),wedge:B.wedge(),hurdle:B.hurdle()}
}
// In the order in which they are jumped: straight way only, without ditches, steps and corners.
const order:Record<string,string>={
 alps:'blankets wood stockade trout trough wagon snake hung tubs poles casks wedge coop storm blankets wood hedge bothy gate boat dory stockade hung casks turf_ bales hurdle',
 jungle:'canoe bamboo fruit palm basket reed boat caiman dory hurdle storm bamboo sacks citrus tubs basket hedge wagon stockade canoe hung sacks trough caiman wedge_ casks stones turf',
 shore:'seal dory fish groyne basket pots boat hurdle tubs groyne tan pots hung crates stones blue casks reed',
 autumn:'fox hampers wagon apples basket hurdle hung - wood bothy lunch skeps birch rails sleepers stones hedge wedge tubs casks storm plain pumpkins stockade yew turf',
 blossom:'koi sake tea reed bamboo stones hung basket farm hurdle bamboo sake hedge cedar wedge citrus stones tubs storm poles plain trough dory basket turf',
 lavender:'wine lemons roman tubs stones cart hung wine poles lunch basket yellow wedge hurdle olives trough wood bales storm plain basket hedge sleepers turf',
 heather:'whisky peat tartan stones salmon hurdle hung tubs peat wood wedge storm snake sleepers stones boat dory creel turf birch plain whisky stockade bothy trough',
 bluegrass:'hound bourbon hens boards tubs trough wagon hung basket bourbon white gate storm bales hedge lunch wood plain turf sleepers snake wedge hurdle'
}
const extra:Record<string,B.Body>={turf_:B.turfed,wedge_:B.wedge()}
// Those whose body is an idea: not on the longer way, not a ditch, a step or a corner.
export const main=(g:Gate)=>!!g.num&&g.k>=3&&g.k<6&&!g.alt&&!g.corner
export function nameOf(c:Course,g:Gate){
 const l=order[c.land??'']?.split(' ');if(!l||!main(g))return undefined
 const i=c.g.filter(main).indexOf(g);return i<0?undefined:l[i%l.length]
}
export function bodyOf(c:Course|undefined,g:Gate):B.Body{
 const n=c&&nameOf(c,g);if(n&&n!=='-')return bodies[c!.land!]?.[n]??extra[n]??plain
 // The longer way is an honest fence, and so is every one whose course has no name for it.
 return c?.land==='autumn'&&g.alt&&g.num%2?birch:g.k===4?B.sleepers():plain
}
type Hue=Parameters<typeof sow>[5][number]
// The green of the brushes by its season, and how light it is. Beech in autumn is copper, heather in August violet.
export const foliage:Record<string,readonly [readonly Hue[],number]>={plain:[['white'],1],alps:[['white'],.95],jungle:[['white'],1.1],shore:[['white','apricot'],1],autumn:[['apricot','white','yellow'],1.15],blossom:[['white'],1.1],lavender:[['white'],1],heather:[['white','lilac'],1],bluegrass:[['white'],1.05]}
