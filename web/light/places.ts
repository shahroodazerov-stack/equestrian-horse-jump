// The light of each arena: one row for each place, in the order of
// content/circuit.ts. Each has the best hour of its place, and no two of them the same:
// the sentences of the arenas department are the promise. Something bright, something dark, light
// from the side, and a shadow that belongs to him. At most ten of them live from a warm low
// sun, the others from storm light, wet ground, blue hour, sea glare, clear air or lamps. It
// holds for a ride by day without rain. When it rains, web/light/skies.ts brings its own sky.
// The evenings and the landscapes stand below.
import {stops} from '../../content/circuit'
import bearings from '../../content/evenings.json'
import {surveyed} from '../../content/grounds'
import type {Course} from '../../content/courses'
import type {Rig} from '../photo-sky'
import {V} from '../mesh'
import type {Mood,MoodName} from './moods'
import {floodAxis,floods,type Floods} from './floods'
import {skyKind} from './skies'

export type Spot={
 plate:number                      // which photographed sky, see content/skies.json
 turn?:number                      // degrees that its clouds are turned away from the sun, clockwise from above. Under broken cloud the bright side lies behind the start, or one looks into white
 sun?:[number,number]              // where the sun stands: degrees to the right of straight ahead, degrees of height. Without it the survey says
 rig?:Partial<Rig>                 // light that differs from the row of the plate
 clouds?:[number,number]|false     // share of the ground in their shade, and how much sun they take
 dust?:number                      // times the haze between the stands
 row?:MoodName                     // how the vision engineer balances it, and
 mood?:Partial<Mood>               // what is different here
 lamps?:boolean                    // the lamps of the stands are lit by day
 damp?:number                      // the ground is still damp from the night. Only the picture knows it
 low?:[number,number,number?]      // mist on the ground: how thick (the light that is lost in a metre), how high, and metres above the water
 sand?:[number,number,number]       // times the colour of its sand. Without it: sandTone
 veil?:number                      // how soft the cloud before the sun makes a shadow, see softRadius. Without it the row says
 round?:[number,number,number]     // what stands round the ring throws back so much of the light: rock in the last sun. Without it the seats of web/photo-sky.ts
 blow?:number                      // metres a second that the shadows of the clouds travel
 dusk?:boolean                    // the lamps are lit and the sun has only just gone: town, hills and boats still have the light of the sky
 floods?:Floods                    // the masts of the place itself, where it is built as it really stands
}
type Three=[number,number,number]
// The sand of a show is quartz with felt in it, grey-beige. Under a noon sun the
// paint in web/harrow.ts came out at a lightness of 74 to 80, and photographs of rings lie
// between 62 and 72. Dry quartz with felt in it gives back a third of the light, damp a fifth.
// tools/light/ground-tone.ts works out where that lies in the picture, and a test holds it.
export const sandTone:Three=[.74,.74,.735]
const s=(sun:number,tint:Three,sky:number,exposure:number,haze:number,more:Partial<Rig>={}):Partial<Rig>=>({sun,tint,sky,exposure,haze,disc:sun>2,...more})
// The sky of a day row stands here as it was measured. Behind the lens it was too much of it: on what the sun meets
// there were two to five parts of light to one in the shade beside it, and a sunny day has five to eight. So the
// shade gets a sixth less, and the picture of the sky itself is as much deeper, blue and grey instead of white.
export const lessSky=.84
const day:typeof s=(sun,tint,sky,...rest)=>s(sun,tint,+(sky*lessSky).toFixed(3),...rest)
// `film` of the six grass shows was fitted to 687 photographs of them: the darkest hundredth of a sunny
// picture lies at .05 to .09, the darkest twentieth at .10 to .14, the lightest at .81 to .91 and the last hundredth at .94 to .96. Before,
// ours went from .17 to .77, and a noon looked like a room.
export const spots:Record<string,Spot>={
 // Ten in the morning in July. White light from the right and a little behind, a deep sky
 // off the sea with small hard clouds over the hill of the temple, and the seats across
 // the ring in the sun. The steep pale noon it had before left everybody under the roof in the dark.
 athens:{plate:1,turn:120,sun:[108,34],rig:day(5.9,[1.06,1,.92],.95,1.38,.0005),clouds:[.26,.62],mood:{fill:.44,contrast:1.16}},
 // Five in the afternoon in July. Fair-weather clouds over the Soers. The sun comes from the right, so far down that it reaches under the long roof:
 // the people there sat in the shade before, one brown mass, and half of the ring with them.
 aachen:{plate:18,turn:0,sun:[98,31],rig:day(5.6,[1.04,1,.93],1.20,1.40,.0006,{relief:1.05}),clouds:[.30,.62],mood:{fill:.46,sky:1.45,film:[.15,.85,.055,.80],canopy:[1.9,1.3,1.9,.012],sap:[.78,.96,.96]}},
 // Three on a Sunday in September, when the Grand Prix is ridden. The far end looks south, so the sun stands ahead on
 // the right, over the roof of the grandstand: it lights the lawn, the white stand and the cottonwoods from the side.
 calgary:{plate:44,turn:0,sun:[-124,34],rig:day(5.8,[1.07,1,.91],1.20,1.32,.0005),clouds:false,mood:{fill:.46,sky:1.35,film:[.15,.85,.055,.80],canopy:[1.9,1.3,1.9,.012],sap:[.78,.96,.96]}},
 // Three on the Sunday of the Horse Show in August, when the Grand Prix is ridden. The sun stands over the white cloth of
 // the Grandstand, which lays its shade on the edge of the lawn, and the whole new stand across from it is in the light.
 dublin:{plate:13,turn:-40,sun:[-74,44],rig:day(5.4,[1.05,1,.93],1.40,1.39,.0006,{relief:.9}),clouds:[.30,.66],mood:{fill:.54,sky:1.5,film:[.15,.85,.055,.80],canopy:[1.9,1.3,1.9,.012],sap:[.78,.96,.96]}},
 // Six in the evening in May. The light comes through the pines on the left low, and only edges, crowns and coats are gold: the lawn stays deep and cool. Their shade lies
 // over half of the ring, and the public opposite sits in the sun.
 rome:{plate:23,turn:0,sun:[-104,21],rig:day(5.4,[1.10,1,.86],1.15,1.40,.0006),clouds:false,row:'late',lamps:true,mood:{open:.94,leaf:.85,balance:[.93,1.01,1.06]}},
 // Three in the afternoon in March, under the glass roof, from the right and a little ahead:
 // the pair comes out of the lane into it, his shadow comes towards the lens and grazing light
 // gives the sand its shape. From sixty degrees a helmet put every face in the dark. The sun lies on the sand in
 // large fields with the iron of the roof drawn in them, three and a half to one against the shade, and it is dark under the
 // galleries. With a sky of 2.2 it was two to one, and sand, people, iron and glass had one middle tone.
 // No clouds: they took the sun from the horse and left the ribs of the roof beside him.
 // The paint of the sand is a warm cream (red to blue 1.46 in light), and photographs of the
 // show have it pale grey with a trace of beige. So the blue is multiplied most. In the sun it is no
 // lighter than 180 of 255: it is his ring, and the lens is open for him.
 glass:{plate:5,sun:[50,46],row:'midday',sand:[.690,.680,.685],clouds:false,rig:{sun:5.4,tint:[1.05,1,.95],sky:2.8,pale:.60},mood:{fill:.54,open:.87,toe:2.3}},
 // Ten in the morning in June, beside the water. The sun comes from the left over the harbour and makes the hulls
 // almost too white, and the face of the Rock stands in clean blue shade. His shadow is longer than he is high.
 monaco:{plate:12,turn:0,sun:[-42,55],sand:[.50,.512,.56],rig:day(5.2,[1.05,1,.93],1.4,1.32,.00045,{relief:.40,pale:.4}),clouds:false,mood:{film:[.15,.85,.055,.87],sky:1.04,contrast:1.06,fill:.70,open:1.14}},
 // A February night. The lamps and what they do to the sand are in web/arena/shaqab.ts: here is only the sky over the hole
 // in the roof, navy with a little of the light of the town in it. The lens stands as fixed as in a hall.
 doha:{plate:11,rig:{sun:0,sky:.013,haze:.0004,disc:false,polar:0}},
 // web/light/nightfall.ts lights the hall. The paint of its sand is a deep yellow, made
 // for bluer lamps. In the photographs of the show it is grey, and darker than one thinks:
 // the public sits in the dark, and at .70 the sand was as light as at noon.
 hall:{plate:5,row:'final',sand:[1.16,1.35,1.75],mood:{open:.98}},
 // Halls that are built as they really are have their own lamps and the paint of their own sand, both measured from
 // photographs of the evening through the plain film: nothing goes over them (web/arena/real/rig.ts).
 bercy:{plate:5,sand:[1,1,1]},
 palexpo:{plate:5,sand:[1,1,1]},
 // Ten minutes after the rain. A lid of slate stands behind the dome, and below its edge the low
 // sun breaks in from the right behind him: brick burns, columns and gables are white against
 // the dark, and everything has one bright side and a long shadow on wet sand. The lamps are still lit.
 // Before this it was the grey hour, and brick under a lid has no colour.
 london:{plate:31,turn:0,sun:[112,17],rig:day(5.8,[1.16,1,.80],1.0,1.44,.0006,{disc:false,relief:2.1}),clouds:false,damp:.72,lamps:true,sand:[.71,.71,.77],row:'broken',mood:{open:1.0,sky:.55,fill:.50}},
 // Three in the afternoon on the last Sunday of July. The ring looks east, so the sun stands over the bent stand behind
 // whoever starts: the houses, the bank and the open stand have it in the face. Great clouds travel over the Downs.
 hickstead:{plate:12,turn:150,sun:[150,42],rig:day(5.7,[1.05,1,.93],1.30,1.27,.0004,{relief:1}),clouds:[.24,.70],mood:{leaf:.24,sky:1.5,fill:.54,film:[.15,.85,.055,.80],canopy:[1.9,1.3,1.9,.012],sap:[.78,.96,.96]}},
 // Half past six in the evening in June, as the king had it built: the sun stands behind the start on the left and lies on
 // the whole front of the palace, on the gilding of the roofs, on the gate and on the water. A thin cloud with long hair
 // over it. Before this it was a morning in the haze, and that took the splendour out of the richest place of
 // all. The paint of its sand is yellow, so the blue is multiplied most.
 versailles:{plate:35,turn:150,sun:[-108,26],rig:day(5.8,[1.11,1,.825],1.05,1.40,.0005,{pale:-1}),clouds:false,row:'late',damp:.12,sand:[.655,.65,.73],mood:{sky:.88,open:1.10}},
 // Five in the afternoon in July. A bank of cloud goes off behind the castle, blue comes in after it, and the
 // sun reaches everything from behind on the right: the stone is warm as bread and the people under the striped
 // roof sit in the light. The paint of its sand and that of Stockholm is pink.
 chantilly:{plate:4,turn:96,sun:[116,28],rig:day(5.6,[1.13,1,.80],1.05,1.36,.0006,{relief:.95}),clouds:[.24,.70],sand:[.65,.69,.67],mood:{fill:.46,sky:.84}},
 // A fresh morning by the sea. The sun comes from behind on the left and stands on the hotel: each balcony has
 // its shade, the white is white, and the long clouds of the Atlantic are a tone darker than the walls.
 labaule:{veil:.03,plate:10,turn:-62,sun:[-118,34],rig:day(5.7,[1.05,1,.92],1.15,1.34,.0003),clouds:false,mood:{sky:1,contrast:1.2}},
 // April by the harbour: white cloud on the left, a dark one on the right behind the cranes, and their
 // shadows go over the lawn quickly. The sun comes from the left, a third of the way up.
 hamburg:{plate:14,turn:-116,sun:[-116,52],rig:day(5.6,[1.05,1,.93],1.35,1.65,.0004,{relief:1}),clouds:[.26,.72],mood:{sky:1.3,fill:.54,leaf:.30,film:[.15,.85,.055,.80],canopy:[1.9,1.3,1.9,.012],sap:[.78,.96,.96]}},
 // Eight in the evening in June, high thin cloud. The sun comes from behind on the left: the brick of both
 // towers glows, and long shadows run ahead over the ring. The paint of its sand is pink.
 stockholm:{plate:35,turn:42,sun:[-118,20],rig:day(5.4,[1.19,1,.74],1.0,1.48,.0005,{pale:-1}),clouds:false,row:'late',sand:[.675,.71,.705],mood:{open:1.08,sky:.90}},
 // Alpine air after a night of rain: nothing between the ring and the rock, cumulus with dark feet over the
 // ridge, and the sun from the right across the face of the mountains, so that every gully has its shade.
 stgallen:{plate:1,turn:60,sun:[-38,44],rig:day(5.7,[1.05,1,.93],1.30,1.22,.0004,{relief:1}),clouds:[.24,.62],mood:{leaf:.26,sky:1.4,fill:.54,film:[.15,.85,.055,.80],canopy:[1.9,1.3,1.9,.012],sap:[.78,.96,.96]}},
 // The sky of the old Dutch painters: a grey lid that ends over the horizon in a bright band, the mills
 // before it, and the sun in from the right on wet grass.
 rotterdam:{plate:39,turn:116,sun:[74,27],rig:day(5.0,[1.06,1,.90],1.20,1.40,.0007,{disc:false,relief:.95}),clouds:[.40,.72],damp:.22,row:'broken',mood:{sky:.84}},
 // Four in the afternoon in July, wind off the sea: a clear pale sky with a few wisps on the side of the sun, which stands
 // half way down on the right. It was eight in the evening here under pink and mauve, and the lawn was a grey field.
 falsterbo:{plate:15,turn:0,sun:[41,37],sand:[.62,.62,.62],rig:day(5.8,[1.05,1,.93],1.18,1.38,.0004),clouds:false,mood:{film:[.15,.85,.055,.85],contrast:1.08,open:1.38,fill:.80,sky:.94,canopy:[1.55,.70,1.6,.004],sap:[1.04,1,1.2]}},
 // Half past one in March, as in the photographs of its Grand Prix days: small white cumulus to the horizon, a sky that is paler
 // than one remembers, and the sun high in the south over the long roof. It has the clubs full in the face and grazes the gate.
 wellington:{plate:14,turn:-80,sun:[69,55],rig:day(5.9,[1.045,1,.935],1.35,1.46,.0008,{relief:.9,polar:0}),clouds:false,sand:[.80,.80,.86],mood:{fill:.74,contrast:1.06,sky:1.75,open:1.05}},
 // Half past three on a Saturday in April, when most of the photographs were taken: the sun is still high over the town, every
 // fence stands on a short hard shadow, the sand of crushed shell is nearly white and the water turquoise to where the bank ends.
 miami:{plate:12,turn:70,sand:[.73,.88,1.17],sun:[-131,53],rig:day(6.1,[1.035,1,.95],1.15,1.34,.0004,{relief:1,polar:0}),clouds:false,mood:{fill:.66,contrast:1.06,sky:1.45}},
 // One o'clock in September on the harbour: the sun is high behind the long tent and lays its shadow along the rail, the
 // sky is clean, the towers have one bright side. The sand is crushed stone, pale grey, and in the photographs almost white.
 newyork:{plate:26,turn:0,sun:[131,49],rig:day(5.8,[1.05,1,.93],2.3,1.36,.0005,{relief:1.0,polar:.1}),clouds:false,sand:[.86,.80,.82],mood:{fill:1.1,contrast:1.04,sky:1}},
 // Half past two on a Saturday in April, 2,250 m up and at the end of the dry months: the sky is pale with dust, a hard sun from
 // the left over the red roofs, and the fronts of the hotels in it. The grass is watered and bright.
 mexico:{plate:20,turn:0,sun:[-113,61],rig:day(5.8,[1.05,1,.93],1.5,1.33,.0006),clouds:false,mood:{fill:.52,contrast:1.10,sky:1.85,canopy:[1.5,1.25,1.6,.010],sap:[.80,1.0,.80]}},
 // Half past eight in the morning in November: small white cloud in rows is breaking up over the mountains, the wall of Corcovado has the sun from the
 // left and the haze of the forest before it. The sand is pale when it is dry, as in the club's own photographs.
 rio:{plate:10,turn:-120,sun:[30,38],rig:day(5.8,[1.05,1,.93],1.2,1.40,.0008,{polar:0,relief:1.05}),clouds:false,damp:.12,sand:[.83,.92,1.20],low:[.0006,30],mood:{fill:.60,contrast:1.08,sky:1.9,open:1.05,canopy:[2.0,1.5,2.1,.010],sap:[.74,.84,.80]}},
 // Five in the afternoon in October. The sun comes over the stand on the left onto the whole ring, the lanterns are
 // lit, and the red of pavilion, roofs and lanterns stands before pale sand and a light sky.
 shanghai:{plate:28,turn:0,sun:[-104,24],rig:day(5.4,[1.09,1,.88],1.20,1.44,.0009,{pale:-1}),clouds:false,row:'late',lamps:true,damp:.10,sand:[.80,.85,1.02],mood:{contrast:1.16,sky:.78,balance:[.97,1,1.04]}},
 // Clear winter noon.
 tokyo:{plate:2,sun:[104,30],rig:day(5.0,[1.07,1,.89],1.1,1.42,.0003),clouds:false},
 // Dry heat at five in October, a brassy sun on the left behind him. The shells of the opera have a side in the light and
 // one in the shade, the rock on the way back glows, and what lies far off is a little paler with dust.
 sydney:{plate:16,turn:0,sun:[-114,28],rig:day(5.9,[1.12,1,.83],1.0,1.38,.0009,{polar:.45}),clouds:false,sand:[.69,.685,.68],mood:{fill:.48,contrast:1.20}},
 // The last minutes of sun on the rock. The sky over the desert is violet by then, and so is the
 // shade in the ring: nothing of its colour is lost on the way down. The rock throws the sun back
 // into it, warm, and the bowls of fire (nightfall.ts) light the sand round them.
 alula:{plate:7,sun:[104,16],rig:day(5.4,[1.28,.97,.60],1.0,1.62,.0004,{pale:-1}),clouds:false,round:[.46,.26,.14],row:'late',sand:[.685,.785,.875],mood:{calm:0,cool:.04,balance:[1,1,1]}},
 // The mistral has swept the gulf. The sky is deep, the hills are close, and a sun half way down from the side
 // stands in every sail and draws each hoofprint.
 ramatuelle:{plate:16,turn:0,sun:[146,52],sand:[.635,.625,.61],rig:day(5.8,[1.05,1,.94],1.15,1.32,.00035,{relief:.7}),clouds:false,mood:{film:[.15,.85,.055,.89],contrast:1.12,fill:.62,open:1.14,sky:.96,canopy:[1.5,.50,1.5,.003],sap:[1.08,1,2.0]}},
 // October, the north wind has blown the sky clean and the sun is over the white tent: the grass lies in it, the
 // guests under the canvas look out of the shade.
 cascais:{plate:16,turn:0,sun:[92,44],sand:[.65,.65,.67],rig:day(5.8,[1.05,1,.94],1.15,1.32,.0004,{relief:.7}),clouds:false,mood:{film:[.15,.85,.055,.88],contrast:1.12,fill:.62,open:1.20,sky:1.0,canopy:[1.35,.45,1.4,.002],sap:[1.12,1,1.9]}},
 // Two hours before sunset in March, the wind off the strait. It has swept the sky: a plain blue that is pale over the
 // hill, and the white village before it is the brightest thing far and wide. It throws the sun back into the ring.
 // The thin cloud of plate 35, seen away from its sun, was slate and brown and looked like the smoke of a fire.
 vejer:{plate:16,turn:0,sun:[33,38],rig:day(5.8,[1.06,1,.92],1.15,1.34,.0004,{relief:.6}),clouds:false,mood:{film:[.15,.85,.055,.87],contrast:1.12,open:1.22,fill:.66,sky:.96,canopy:[1.45,.48,1.5,.003],sap:[1.12,1,1.9]}},
 // Three in the afternoon in the first week of October: the sun stands over the grandstand, no cloud, pale sand and a dark hedge.
 barcelona:{plate:16,turn:0,sun:[72,39],sand:[.56,.55,.555],rig:day(5.8,[1.06,1,.92],1.15,1.32,.0004,{relief:.7}),clouds:false,mood:{film:[.15,.85,.055,.80],contrast:1.12,fill:.62,open:1.16,sky:1.0,canopy:[1.45,.48,1.5,.003],sap:[1.10,1,1.9]}},
}
// An evening class starts at five or six. In summer the sun is then still thirty
// degrees high, and only the shadows are longer. That is the row for everybody
// without one of his own. evenings.json says from which side the sun reaches the ring.
const late=[25,2,26,15]
export function eveningSpot(site:number):Spot|undefined{
 const place=stops[site]?.place;if(!place)return
 if(evenings[place])return evenings[place]
 const [az]=(bearings as unknown as Record<string,number[]>)[place]??[270],side=((az-surveyed(place).bearing)%360+540)%360-180,plate=late[site%4]
 return plain[site]??={plate,sun:[Math.max(-140,Math.min(140,Math.round(side))),26+site%3*3],rig:s(5.1,[1.12,1,.82],1.0,1.46,.0003),clouds:false,row:'late'}
}
const plain:Spot[]=[]
// These evenings go on until the sun is low. The first three are the orange ones. Where the day itself lies in a
// low sun, the evening has to be later than that: the plain row put the sun higher again.
export const evenings:Record<string,Spot>={
 rome:{plate:24,sun:[128,17],rig:s(4.8,[1.22,.98,.70],.95,1.60,.0003),clouds:false,row:'late',lamps:true},
 alula:{plate:27,sun:[104,10],rig:s(4.8,[1.38,.95,.50],.80,1.78,.0004),clouds:false,row:'late',lamps:true,mood:{cool:.08}},
 cascais:{plate:25,sun:[116,13],rig:s(5.0,[1.26,1,.62],.90,1.60,.0003),clouds:false,row:'late',lamps:true},
 // Half past seven at the end of May. The sun goes down behind the road, in the back of whoever rides in, and the shells and the
 // white peaks towards the sea have it full.
 // The sky is still bright and blue, so the long shadows on the pale sand are blue grey and not black.
 ramatuelle:{plate:25,sun:[-175,14],rig:s(5.0,[1.25,1,.62],1.45,1.62,.0002),clouds:false,row:'late',lamps:true,mood:{fill:.50,toe:1.5,canopy:[1.3,.50,1.5,.003],sap:[1.08,1,2.0]}},
 // Behind the gate over the water, as at half past five in September: the towers of the city have it on the side they turn to
 // the island, and on the other the windows are lit. The camera is set for the horse, not for the city.
 newyork:{plate:24,sun:[-153,19],rig:s(5.6,[1.12,1,.82],1.15,1.50,.0003),clouds:false,row:'late',lamps:true,sand:[.725,.70,.665],mood:{open:1.10,fill:.44}},
 // A quarter to six in October. The shadow of the great stand lies over a good third of the sand, and the hedge, the poplars and
 // the blue shells on the other side have the last warm light.
 barcelona:{plate:32,sun:[114,18],rig:s(4.4,[1.25,.98,.66],1.12,1.60,.0005,{pale:-1}),clouds:false,row:'late',lamps:true,mood:{open:1.10,cool:.05,leaf:.10,sky:.80,contrast:1.16,balance:[.985,1.015,1]}},
 // Ten minutes before the sun is behind the hills in his back: the Rockies stand violet under a yellow sky, the stand on the right
 // burns, and the lawn is green gold between long bars of shade. From ahead on the left the whole start lay in the shade of the stand.
 calgary:{plate:37,sun:[-108,12],rig:s(4.6,[1.28,.97,.64],1.08,1.54,.0005,{pale:-1}),clouds:false,row:'late',mood:{open:1.10,cool:.05,sky:.76}},
 // The heat is over. Rose clouds over the bridge, the glass towers lit from the side, and the red rock on the way
 // back takes the last of the sun.
 sydney:{plate:29,sun:[-72,13],rig:s(4.8,[1.27,.98,.65],1.05,1.52,.0010,{pale:-1}),clouds:false,row:'late',lamps:true,mood:{open:1.08,cool:.05,sky:.86}},
 // Half past nine in June. The sun is almost behind him and has gone from half of the sand: both towers glow
 // under a blue sky with small clouds that are pale gold on the side of the sun, and his shadow runs ahead of him into the shade.
 // With plate 37 whoever rode back towards the sun had half of the picture in plain orange.
 stockholm:{plate:41,sun:[-147,13],rig:s(5.2,[1.17,1,.79],1.10,1.46,.0005,{pale:-1}),clouds:false,row:'late',lamps:true,sand:[.675,.71,.705],mood:{open:1.08,cool:.05,sky:.84,contrast:1.16}},
 // The sun goes down in the strait. Rose clouds stand over the windmills and the white village turns the colour of
 // cream; the long house on the right already lays its shade over a part of the ring.
 vejer:{plate:38,sun:[58,10],rig:s(4.6,[1.26,.98,.66],1.12,1.56,.0004,{pale:-1}),clouds:false,row:'late',mood:{open:1.10,cool:.05,sky:.88,contrast:1.14}},
 // The end of the day at the sea. The sun lies on the horizon to the right, the green lawn is striped with long
 // shade, and behind the lighthouse stand mauve cloud and a green blue.
 falsterbo:{plate:38,sun:[70,9],rig:s(4.4,[1.27,.98,.64],1.22,1.58,.0004,{pale:-1}),clouds:false,row:'late',lamps:true,mood:{open:1.12,cool:.04,sky:.92,contrast:1.16,balance:[.985,1.02,.995]}},
 // The sun goes down behind the town and no longer over the sea: it comes from behind on the left onto the pastel
 // fronts, shadows of twenty metres run over the sand, and the clouds over the bay take on violet.
 miami:{plate:38,sun:[-102,11],rig:s(4.5,[1.29,.96,.66],1.12,1.58,.0006,{pale:-1}),clouds:false,row:'late',lamps:true,sand:[.62,.62,.625],mood:{open:1.12,cool:.05,sky:.92}}
}
// Masts of thirty metres, some sixty away: the shadow of a rider is five metres long. Lower
// than the roofs, but no stand throws a shadow into the ring at night (nightfall.ts).
export const lampAxis=(side:number,end:number)=>V(31*side,24,32*end)
// Or that of the mast that really stands there.
export const keyAxis=(c:Course)=>{const f=spotFor(c)?.floods,a=f&&floodAxis(f.list[f.key]);return a?V(a.x,a.y,a.z).setLength(50):lampAxis(1,-1)}
// Paris after dark, web/light/palace.ts: the key light is the row of lamps on the
// right, the second row is made there. The plate and its sky are never seen. The lens shuts as far as by day (aim):
// with the opening of a floodlit ring the sand at nine lay brighter than at three in the sun.
const palace:Spot={plate:11,sun:[62,53],rig:s(3.0,[1,.995,.98],.30,1.52,.0003,{disc:false,polar:0}),clouds:false,row:'lamps',sand:[.58,.56,.545],mood:{fill:.38,open:.94,toe:2.5,sky:.03,aim:[.28,.62]}}
// Half past six, the jump-off: the same lamps, and the sky behind the iron is still blue.
const palaceBlue:Spot={...palace,mood:{fill:.54,open:.95,toe:2.4,sky:.03,aim:[.28,.62]}}
export const lampTurn=(right:number,high:number)=>{const [a,e]=[right,high].map(v=>v*Math.PI/180);return V(44*Math.sin(a)*Math.cos(e),44*Math.sin(e),-44*Math.cos(a)*Math.cos(e))}
export const lateUnderGlass=(c:Course)=>c.mode!==2&&!c.land&&stops[c.circuit?.site??0].scene==='glass'&&(c.conditions?.hour??0)>=blueFrom
// The lamps are lit from here on, and from here on the glass is black.
export const blueFrom=17.5,duskFrom=19
// A night class under four banks of lamps, web/light/nightfall.ts. A camera that
// shows white rails as white shows the sky black.
export const nights:Record<string,Spot>=Object.fromEntries(['athens','wellington','calgary','mexico','rio','sydney','rome','cascais'].map(p=>[p,{plate:11,/* Where the lamps are as bright as in life the lens is shut so far that no star is left. */rig:{sun:0,sky:floods[p]?.009:.03,haze:.0003,disc:false,polar:0},row:'lamps',/* White lamps take the yellow out by themselves. */sand:floods[p]?.sand??sandTone,...(floods[p]?{floods:floods[p]}:{}),...(floods[p]?.aim?{mood:{aim:floods[p].aim,open:floods[p].open}}:{})} satisfies Spot]))
// Monaco rides its Grand Prix when the sun is behind the Tete de Chien: the sky still blue over the harbour, the lamps already lit.
nights.barcelona={plate:33,sand:[.86,.80,.50],rig:{sun:0,sky:.22,haze:.0004,disc:false,polar:0},row:'blue',mood:{open:.94,fill:.26,contrast:1.12,sky:.16},floods:floods.barcelona}
nights.monaco={plate:33,sand:[.76,.715,.585],dusk:true,rig:{sun:0,sky:1.35,haze:.0004,disc:false,polar:-.5,pale:.5},row:'blue',mood:{open:.60,fill:.26,contrast:1.10,sky:.86,balance:[1.07,1,.89],canopy:[2.6,2.8,2.6,.02]},floods:floods.monaco}
// The landscapes. Their sun is a point of the compass: 0 lies up the river map,
// 90 to the right of it.
type Land=Spot&{sun:[number,number],rig:Partial<Rig>&{haze:number}}
export const lands:Record<string,Land>={
 // Cloud over the peaks, the grass wet from the night.
 alps:{plate:14,sun:[118,44],rig:s(5.4,[1.05,1,.93],1.15,1.34,.00026) as Land['rig'],clouds:[.42,.72],damp:.35,blow:9,mood:{leaf:.34}},
 // Half past seven in the morning in August, after a night of rain. The sun has just come over the
 // hills and stands over the river, before him at the macaws: gold on the wet leaves, blue in the shade.
 jungle:{low:[.0034,5],plate:41,sun:[298,22],rig:s(5.4,[1.20,1,.70],1.70,1.42,.0010,{relief:.74}) as Land['rig'],clouds:false,damp:.55,row:'late',mood:{fill:.48,leaf:.06,sky:.84}},
 // Wind from the north and fast cloud.
 shore:{plate:22,sun:[304,40],rig:s(4.4,[1.04,1,.94],1.6,1.32,.0007) as Land['rig'],clouds:[.50,.70],blow:17,row:'broken'},
 // Ten in the morning in October. A little mist is left in the hollows by the river, and
 // the sky is milky: a clear blue one painted wet earth and grey bark violet in the shade.
 autumn:{low:[.0030,1.3,.2],plate:2,sun:[226,26],rig:s(4.9,[1.14,1,.80],1.15,1.44,.0010,{pale:.55,relief:.8}) as Land['rig'],clouds:false,damp:.36,row:'late'},
 // Eight in the morning in the last week of April. It froze in the night, the air is washed
 // clean, and the sun comes through the petals from the front on the right.
 blossom:{low:[.0016,2.4],plate:16,sun:[42,27],rig:s(5.3,[1.14,1,.80],1.55,1.36,.0006,{polar:.45,relief:.8}) as Land['rig'],clouds:false,row:'midday',mood:{fill:.44,leaf:.16,sky:.86,open:1.0}},
 // Four in the afternoon in July. Dry.
 lavender:{plate:25,sun:[252,42],rig:s(5.5,[1.06,1,.91],1.05,1.36,.0007,{relief:.66,polar:.25}) as Land['rig'],clouds:false},
 // Five in the afternoon in late August, between two showers: the deck is slate over the hills and
 // torn open under the sun, and pieces of light as large as a field go over the heather.
 heather:{low:[.0014,3],plate:24,sun:[186,17],rig:s(5.2,[1.18,1,.72],1.60,1.52,.0007,{relief:1.3}) as Land['rig'],clouds:[.36,.66],blow:14,damp:.50,row:'late',mood:{fill:.36,leaf:.26,sky:.66}},
 // Eleven in the morning in August, after a night of rain: hot and clear, the air washed, a few towers of cumulus
 // far off over the hills. The sun stands high enough that every board draws its own line of shade over the grass.
 bluegrass:{plate:43,sun:[150,47],rig:s(6.0,[1.04,1,.94],1.0,1.30,.00030,{polar:.5}) as Land['rig'],clouds:false,damp:.24,row:'midday',mood:{fill:.46,leaf:.20,sky:.50}}
}
// What web/wild-lands.ts puts into the row of a landscape.
export const landLight=(id:string)=>{const {plate,sun,rig}=lands[id];return {plate,sun:[sun[1],sun[0]] as const,rig,haze:rig.haze}}
export const spotOf=(site:number):Spot|undefined=>spots[stops[site]?.place??stops[site]?.hall??stops[site]?.scene]
// The ring at home has the hour and the season of the yard, see web/home/light.ts.
export const home:{spot?:(c:Course)=>Spot}={}
// The row that lights this ride, if one does.
export function spotFor(c:Course):Spot|undefined{
 if(c.mode===1)return
 if(c.home)return skyKind(c)?undefined:home.spot?.(c)
 if(c.circuit?.floodlights)return nights[stops[c.circuit.site].place??'']
 const spot=c.land?lands[c.land]:c.mode===2?undefined:lateUnderGlass(c)?(c.conditions!.hour<duskFrom?palaceBlue:palace):c.circuit?.hour==='evening'?eveningSpot(c.circuit.site):spotOf(c.circuit?.site??0)
 return spot&&(c.night||!skyKind(c))?spot:undefined
}
// Thin cloud before the sun is a wide lamp: the edge of a shadow is soft, softer the
// higher the thing stands. Under a clear sky it is sharp.
export function veilOf(c:Course){
 const spot=spotFor(c),kind=c.night?undefined:skyKind(c)
 if(spot?.veil!==undefined)return spot.veil
 if(kind==='rain'||kind==='grey')return .40
 return spot?.row==='flat'?.32:spot?.rig?.disc===false&&spot.rig.sun?.06:0
}
// The sand of a place stays the same on a grey day and in the evening.
// Under white lamps it is the same sand without the yellow of the sun.
const underLamps:Three=[1.09,1.17,1.5]
export const sandAt=(c:Course):Three=>{
 const sand=spotFor(c)?.sand??(c.mode===1||c.mode===2?undefined:spotOf(c.circuit?.site??0)?.sand)??sandTone
 return c.circuit?.floodlights?sand.map((v,i)=>v*underLamps[i]) as Three:sand
}
// Turf in the sun: the ground behind the standing blades was lighter than they are, and
// yellower, so a dark ring went with the pair.
export const turfTone:Three=[.90,.92,.94]
// The lawn in Rome is watered every night in May. In films of the show it is a deep cool green with a fifth less red than
// that of the north, whatever the sun does.
export const lawnTone=(c:Course):Three=>c.circuit&&stops[c.circuit.site]?.place==='rome'?[turfTone[0]*.80,turfTone[1],turfTone[2]*1.06]:turfTone
export const dampOf=(c:Course)=>c.night?0:spotFor(c)?.damp??0
