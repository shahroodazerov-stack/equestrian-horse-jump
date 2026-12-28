// The light of each arena: one row for each place, in the order of
// content/circuit.ts. Each has the best hour of its place, and no two of them the same:
// the sentences of the arenas department are the promise. Something bright, something dark, light
// from the side, and a shadow that belongs to him. At most ten of them live from a warm low
// sun, the others from storm light, wet ground, blue hour, sea glare, clear air or lamps. It
// holds for a ride by day without rain. When it rains, web/light/skies.ts brings its own sky.
// The evenings and the landscapes stand below.
import {lit,stops} from '../../content/circuit'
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
 crowd?:number                     // times the light that comes back from the people round the ring. In white shirts under a high sun it is more than a tone in their clothes can say
 blow?:number                      // metres a second that the shadows of the clouds travel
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
 // Half past ten in July, before the wind gets up: not a cloud over Attica. The sun stands ahead on the left and
 // reaches under the long roof as far as the walk, so the lower rows are bright and the upper ones lie in an open shade.
 athens:{plate:20,turn:0,sun:[-45,46],rig:day(5.8,[1.05,1,.93],1.75,1.10,.0006,{polar:-.06,pale:.40,clear:.5}),clouds:false,mood:{contrast:1.0,blue:218,open:.94,nook:.72,film:[.40,.85,.055,.86]}},
 // Half past three on a Sunday in July, when the Grand Prix is ridden. Fair-weather clouds over the Soers. The sun stands high on the left
 // over the vaults of that side, so the public under the long roof at the gate sits in deep shade behind a ring in the light.
 aachen:{plate:18,turn:0,sun:[-62,54],rig:day(5.6,[1.04,1,.93],1.20,1.40,.0006,{relief:1.05}),clouds:[.30,.62],mood:{fill:.46,sky:1.45,balance:[.985,1,1.045],film:[.15,.85,.055,.80],canopy:[1.9,1.3,1.9,.012],sap:[.78,.96,.96]}},
 // Three on a Sunday in September, when the Grand Prix is ridden. The far end looks south, so the sun stands ahead on
 // the right, over the roof of the grandstand: it lights the lawn, the white stand and the cottonwoods from the side.
 calgary:{plate:44,turn:0,sun:[-124,34],rig:day(5.8,[1.07,1,.91],1.20,1.32,.0005),clouds:false,mood:{fill:.46,sky:1.35,film:[.15,.85,.055,.80],canopy:[1.9,1.3,1.9,.012],sap:[.78,.96,.96]}},
 // Three on the Sunday of the Horse Show in August, when the Grand Prix is ridden. The sun stands over the white cloth of
 // the Grandstand, which lays its shade on the edge of the lawn, and the whole new stand across from it is in the light.
 dublin:{plate:13,turn:-40,sun:[-74,44],rig:day(5.4,[1.05,1,.93],1.40,1.39,.0006,{relief:.9}),clouds:[.30,.66],mood:{fill:.54,sky:1.5,film:[.15,.85,.055,.80],canopy:[1.9,1.3,1.9,.012],sap:[.78,.96,.96]}},
 // Five in the afternoon at the end of May, when the Grand Prix is ridden. The sun stands behind him on the right, over the road, high enough
 // to light the whole lawn, and only the cypresses on that side lay their shade across it. A clear, deep sky with a rim of haze over the pines.
 rome:{plate:50,turn:185,sun:[134,37],rig:day(5.9,[1.06,1,.92],1.15,1.16,.0006),clouds:[.14,.74],mood:{fill:.92,cool:.05,contrast:1.17,blue:180,toe:1.35}},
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
 monaco:{plate:2,turn:0,sun:[-78,34],rig:day(6.0,[1.05,1,.92],1.0,1.30,.0007,{polar:.6}),clouds:false,mood:{sky:.90,contrast:1.20,fill:.46}},
 // Half an hour after sunset: the sky is a deep blue, and the ring is the brightest thing under it
 // (mood.sky, so that the lamps have it and not the sky). web/light/nightfall.ts lights the ring. The paint of its sand was
 // mustard under white lamps, twice as yellow as that of any other ring.
 doha:{plate:33,sand:[.68,.72,.86],rig:{sun:0,sky:.24,haze:.0004,disc:false,polar:0},row:'blue',mood:{open:.74,fill:.20,contrast:1.12,sky:.42}},
 // web/light/nightfall.ts lights the hall. The paint of its sand is a deep yellow, made
 // for bluer lamps. In the photographs of the show it is grey, and darker than one thinks:
 // the public sits in the dark, and at .70 the sand was as light as at noon.
 hall:{plate:5,row:'final',sand:[1.16,1.35,1.75],mood:{open:.98}},
 // Ten minutes after the rain. A lid of slate stands behind the dome, and below its edge the low
 // sun breaks in from the right behind him: brick burns, columns and gables are white against
 // the dark, and everything has one bright side and a long shadow on wet sand. The lamps are still lit.
 // Before this it was the grey hour, and brick under a lid has no colour.
 london:{plate:31,turn:0,sun:[112,17],rig:day(5.8,[1.16,1,.80],1.0,1.44,.0006,{disc:false,relief:2.1}),clouds:false,damp:.72,lamps:true,sand:[.71,.71,.77],row:'broken',mood:{open:1.0,sky:.55,fill:.50}},
 // Three in the afternoon on the last Sunday of July. The ring looks east, so the sun stands over the bent stand behind
 // whoever starts: the houses, the bank and the open stand have it in the face. Great clouds travel over the Downs.
 hickstead:{plate:12,turn:150,sun:[150,42],rig:day(5.7,[1.05,1,.93],1.30,1.27,.0004,{relief:1}),clouds:[.24,.70],mood:{leaf:.24,sky:1.5,fill:.54,film:[.15,.85,.055,.80],canopy:[1.9,1.3,1.9,.012],sap:[.78,.96,.96]}},
 // Half past twelve on the sixth of August, when the medals of 2024 were ridden for: the sun stands high over the canal on the right, small white clouds
 // over the trees, and the sand is the pale grey of crushed quarry stone: nothing here is gold.
 versailles:{plate:16,crowd:2.0,turn:0,sun:[32,53],rig:day(5.9,[1.04,1,.95],1.60,1.28,.0008),clouds:false,row:'midday',mood:{leaf:.12,blue:185}},
 // Three in the afternoon in the middle of July: the sun stands high behind him on the right, over the stand, and full on the
 // front of the stables. Small fair-weather clouds, and grass that has not seen rain for two weeks.
 chantilly:{plate:47,crowd:1.5,turn:65,sun:[129,59],rig:day(5.4,[1.04,1,.95],1.55,1.25,.0006,{relief:1.05}),clouds:[.14,.70],row:'midday',mood:{contrast:1.20,leaf:.12,blue:198}},
 // A fresh morning by the sea. The sun comes from behind on the left and stands on the hotel: each balcony has
 // its shade, the white is white, and the long clouds of the Atlantic are a tone darker than the walls.
 labaule:{plate:51,crowd:1.0,turn:60,sun:[136,62],rig:day(5.9,[1.05,1,.94],2.35,1.14,.0006),clouds:[.12,.74],row:'midday',mood:{contrast:1.20,leaf:.12,blue:200,fill:.92}},
 // April by the harbour: white cloud on the left, a dark one on the right behind the cranes, and their
 // shadows go over the lawn quickly. The sun comes from the left, a third of the way up.
 hamburg:{plate:14,turn:-116,sun:[-116,52],rig:day(5.6,[1.05,1,.93],1.35,1.65,.0004,{relief:1}),clouds:[.26,.72],mood:{sky:1.3,fill:.54,leaf:.30,film:[.15,.85,.055,.80],canopy:[1.9,1.3,1.9,.012],sap:[.78,.96,.96]}},
 // Eight in the evening in June, high thin cloud. The sun comes from behind on the left: the brick of both
 // towers glows, and long shadows run ahead over the ring. The paint of its sand is pink.
 stockholm:{plate:35,turn:42,sun:[-118,20],rig:day(5.4,[1.19,1,.74],1.0,1.48,.0005,{pale:-1}),clouds:false,row:'late',sand:[.675,.71,.705],mood:{open:1.08,sky:.90}},
 // Alpine air after a night of rain: nothing between the ring and the rock, cumulus with dark feet over the
 // ridge, and the sun from the right across the face of the mountains, so that every gully has its shade.
 stgallen:{plate:1,turn:60,sun:[-38,44],rig:day(5.7,[1.05,1,.93],1.30,1.22,.0004,{relief:1}),clouds:[.24,.62],mood:{leaf:.26,sky:1.4,fill:.54,film:[.15,.85,.055,.80],canopy:[1.9,1.3,1.9,.012],sap:[.78,.96,.96]}},
 // Sunday at three in June, the hour of the Grand Prix: a high sun on the seats of the grandstand, fair clouds, the wood in
 // full leaf and sand so pale that it lights the horses from below.
 rotterdam:{plate:13,crowd:1.5,turn:0,sun:[15,56],rig:day(3.6,[1.03,1,.97],2.60,1.25,.0008),veil:.30,clouds:false,row:'midday',mood:{contrast:1.16,leaf:.12,blue:208,canopy:[1.0,5.0,4.5,.004],sap:[.96,1.16,1.62],nook:.58}},
 // Four in the afternoon in July, wind off the sea: a clear pale sky with a few wisps on the side of the sun, which stands
 // half way down on the right. It was eight in the evening here under pink and mauve, and the lawn was a grey field.
 falsterbo:{plate:15,turn:0,sun:[78,28],rig:day(5.6,[1.06,1,.91],1.10,1.38,.0006),clouds:false,mood:{contrast:1.18}},
 // Three in the afternoon in March, as in the photographs of its Grand Prix days: white cumulus stands over the flat land,
 // the sun comes from the right over the long roof, and the sand is pale and nearly grey.
 wellington:{plate:14,turn:-30,sun:[77,40],rig:day(5.4,[1.045,1,.935],1.15,1.42,.0009,{relief:.9}),clouds:[.24,.72],sand:[.745,.735,.785],mood:{fill:.46,contrast:1.12,sky:1.06,open:1.05}},
 // Ten past six on the fifth of April, as the Grand Prix ends: the sun stands fifteen degrees high over the town, the tent lays
 // its shadow to the middle of the ring and the fences theirs towards the sea. The sand is crushed shell and quartz, grey-beige.
 miami:{plate:2,turn:0,sand:[.73,.735,.78],sun:[-102,15.4],rig:day(5.0,[1.12,1,.86],1.95,1.56,.0002,{polar:0,mist:.20}),clouds:false,mood:{fill:1,contrast:1.05,sky:1.05}},
 // One o'clock in September on the harbour: the sun is high behind the long tent and lays its shadow along the rail, the
 // sky is clean, the towers have one bright side. The sand is crushed stone, pale grey, and in the photographs almost white.
 newyork:{plate:26,turn:0,sun:[126,43],rig:day(5.8,[1.05,1,.93],2.3,1.36,.0005,{relief:1.0,polar:.1}),clouds:false,sand:[.86,.80,.82],mood:{fill:1.1,contrast:1.04,sky:1}},
 // Half past three on a Saturday in April, 2,250 m up: white cumulus over the whole valley with deep blue between, a hard sun from
 // the left over the red roofs, and the fronts of the hotels in it. The grass is watered and bright.
 mexico:{plate:14,turn:-150,sun:[-101,46],rig:day(5.8,[1.04,1,.95],1.0,1.31,.0004,{polar:.5,relief:1.1}),clouds:[.26,.72],mood:{fill:.42,contrast:1.14,sky:1}},
 // The rain has gone out to sea an hour ago. Dark blue cloud hangs behind the mountains, vapour lies
 // at their feet, and the sun has broken through on the left and lies on the whole ring: gold on sand that is nearly dry.
 rio:{plate:14,turn:0,sun:[30,38],rig:day(5.8,[1.06,1,.92],1.05,1.38,.0005,{polar:.4,relief:1.05}),clouds:[.24,.70],damp:.22,sand:[.735,.725,.76],low:[.0006,30],mood:{fill:.46,contrast:1.14,sky:1,open:1.05}},
 // Half past ten on a morning in May, thin white cloud on a pale sky. The sun comes over the roof of the long side, whose shade
 // lies on the first fifteen metres of the sand; under the roofs it is grey and even.
 shanghai:{plate:35,turn:0,sun:[-128,55],rig:day(2.6,[1.01,1,.99],4.3,1.30,.0011,{pale:.85,polar:-.30,white:.8,clear:.1}),clouds:false,veil:.4,mood:{blue:236,film:[.05,.85,.05,.85],under:.9,bed:[1.35,1.1,1.15],canopy:[.8,1.7,1.4,.002]}},
 // Noon at the end of July: the sun is almost overhead, a little behind the left shoulder, so the great stand on the right lies
 // in the light and everything stands on its own short shadow. Heaped summer cloud all round the horizon.
 tokyo:{plate:14,turn:24,sun:[-128,70],rig:day(4.1,[1.03,1,.96],3.7,1.18,.0008,{pale:.4,white:.95,polar:-.22,clear:.4}),clouds:[.16,.60],mood:{blue:206,film:[.30,.85,.055,.86]}},
 // Two in the afternoon in October, dry and clear, a white sun half way up on the right. What lies far off beyond the paddocks is a
 // little paler with dust.
 sydney:{plate:44,turn:0,sun:[122,56],rig:day(4.5,[1.05,1,.92],1.65,1.14,.0004,{polar:-.10,pale:.30,clear:.5}),clouds:false,mood:{film:[.30,.85,.050,.85],contrast:1.06,blue:176,canopy:[1.0,1.9,2.4,.003],sap:[.68,.60,.80]}},
 // The last minutes of sun on the rock. The sky over the desert is violet by then, and so is the
 // shade in the ring: nothing of its colour is lost on the way down. The rock throws the sun back
 // into it, warm, and the bowls of fire (nightfall.ts) light the sand round them.
 alula:{plate:52,turn:0,sun:[-61,33],rig:day(5.4,[1.06,1,.91],1.75,1.20,.0003,{polar:.22,clear:.3}),clouds:false,round:[.36,.28,.19],mood:{film:[.15,.85,.055,.79],contrast:1.08,blue:192,canopy:[1.0,1.5,1.4,.003],sap:[.82,.74,.72]}},
 // The mistral has swept the gulf. The sky is deep, the hills are close, and a sun half way down from the side
 // stands in every sail and draws each hoofprint.
 ramatuelle:{plate:26,turn:180,sun:[-100,33],rig:day(6.1,[1.05,1,.92],.95,1.30,.00012,{polar:.7}),clouds:false,mood:{contrast:1.24,fill:.46,sky:.95}},
 // The mist off the Atlantic is lifting, a rest of it lies before the hill and the harbour. The sun comes from
 // behind on the right onto the pink palace and the wall of blue tiles.
 cascais:{veil:.05,plate:35,turn:-187,sun:[112,31],rig:day(5.2,[1.05,1,.92],1.35,1.36,.0014,{mist:.20}),clouds:false,low:[.0020,6],row:'broken',mood:{sky:.74,contrast:1.20}},
 // Two hours before sunset in March, the wind off the strait. It has swept the sky: a plain blue that is pale over the
 // hill, and the white village before it is the brightest thing far and wide. It throws the sun back into the ring.
 // The thin cloud of plate 35, seen away from its sun, was slate and brown and looked like the smoke of a fire.
 vejer:{plate:25,sun:[84,25],rig:day(5.8,[1.07,1,.90],1.0,1.38,.0007,{polar:.3}),clouds:false,round:[.34,.29,.22],sand:[.77,.79,.86],mood:{fill:.44,contrast:1.18,sky:.94}},
 // The evening of the final in September: the sun comes from the right behind him, where no stand is, so the start and the first line
 // lie in it, and the brick arches on the left burn. The iron lamps are lit.
 // The camera is set a little to the green and the blue: a lawn in the last sun is gold and green, not khaki.
 barcelona:{plate:28,turn:0,sun:[112,23],rig:day(5.0,[1.20,1,.74],1.1,1.54,.0006,{pale:-1}),clouds:false,row:'late',lamps:true,mood:{open:1.05,leaf:.10,balance:[.95,1.02,1.03]}},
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
 // Athens: the classes of July go on after eight, when it is cool, and the prizes are given when the sun has just gone. Pictures of 2019
 // and 2021 show a mauve sky, the hills dark under it, and the lawn even and green under the four masts. The one on the left behind the
 // gate throws the shadows. The glow lies where the sun went down, over the horse box park.
 athens:{plate:33,turn:-69,sun:[-146,38],rig:{dusk:true,sun:2.3,tint:[1,.99,.95],sky:.42,exposure:1.7,haze:.0004,disc:false,polar:-.55,pale:.5},clouds:false,row:'late',lamps:true,mood:{bed:[1.5,1.15,1.2],open:1,cool:.05,sky:.78}},
 rome:{plate:24,sun:[149,17],rig:s(4.8,[1.22,.98,.70],.95,1.60,.0003),clouds:false,row:'late',lamps:true},
 alula:{plate:37,sun:[-38,12],rig:s(4.4,[1.20,.98,.74],1.15,1.50,.0006,{pale:-.35,polar:-.48}),clouds:false,row:'late',lamps:true,mood:{bed:[1.5,1.15,1.2],open:1.08,cool:.05,sky:.88,canopy:[.8,.8,.5,.002],sap:[.8,.72,.72]}},
 ramatuelle:{plate:25,sun:[72,13],rig:s(5.2,[1.28,1,.58],.85,1.62,.0002),clouds:false,row:'late',lamps:true},
 // Ahead on the left over the river, as at half past five in September: one side of each tower lies
 // in the sun, and in the other the windows are lit. Further round to the left the old warehouse
 // over the stand took the sun from the whole ring. The camera is set for the horse, not for the city.
 newyork:{plate:24,sun:[-46,27],rig:s(5.6,[1.12,1,.82],1.15,1.50,.0003),clouds:false,row:'late',lamps:true,sand:[.725,.70,.665],mood:{open:1.10,fill:.44}},
 // The last quarter of an hour. The shadow of the town goes over the lawn, one sheet of sun is left on it,
 // and the brick arches stand in the light to their feet under clouds that are turning mauve.
 barcelona:{plate:32,sun:[-54,9],rig:s(4.4,[1.25,.98,.66],1.12,1.60,.0005,{pale:-1}),clouds:false,row:'late',lamps:true,mood:{open:1.10,cool:.05,leaf:.10,sky:.80,contrast:1.16,balance:[.985,1.015,1]}},
 // Ten minutes before the sun is behind the hills in his back: the Rockies stand violet under a yellow sky, the stand on the right
 // burns, and the lawn is green gold between long bars of shade. From ahead on the left the whole start lay in the shade of the stand.
 calgary:{plate:37,sun:[72,12],rig:s(4.6,[1.28,.97,.64],1.08,1.54,.0005,{pale:-1}),clouds:false,row:'late',mood:{open:1.10,cool:.05,sky:.76}},
 // The heat is over and the day visitors have gone home. The sun stands just over the gums and lies flat across the sand.
 sydney:{plate:37,sun:[55,13],rig:s(4.8,[1.27,.98,.65],1.05,1.52,.0010,{pale:-1}),clouds:false,row:'late',lamps:true,mood:{bed:[1.5,1.15,1.2],open:1.08,cool:.05,sky:.86}},
 // Half past nine in June. The sun is almost behind him and has gone from half of the sand: both towers glow
 // under a blue sky with small clouds that are pale gold on the side of the sun, and his shadow runs ahead of him into the shade.
 // With plate 37 whoever rode back towards the sun had half of the picture in plain orange.
 stockholm:{plate:41,sun:[-147,13],rig:s(5.2,[1.17,1,.79],1.10,1.46,.0005,{pale:-1}),clouds:false,row:'late',lamps:true,sand:[.675,.71,.705],mood:{open:1.08,cool:.05,sky:.84,contrast:1.16}},
 // The sun goes down in the strait. Rose clouds stand over the windmills and the white village turns the colour of
 // cream; the long house on the right already lays its shade over a part of the ring.
 vejer:{plate:42,sun:[108,15],rig:s(4.8,[1.26,.98,.66],1.05,1.52,.0008,{pale:-1}),clouds:false,row:'late',lamps:true,round:[.34,.27,.18],mood:{open:1.08,cool:.05,sky:.88}},
 // Tokyo, the qualifiers: they began at seven in the evening. The sun goes down behind the west stand and the main building, the
 // masts are on already, and the upper rows of the east stand have the last of it.
 tokyo:{plate:41,sun:[-62,12],rig:s(4.4,[1.20,.99,.74],1.18,1.52,.0008,{pale:-1}),clouds:false,row:'late',lamps:true,mood:{bed:[1.5,1.15,1.2],open:1.10,cool:.05,sky:.86}},
 // Half past six on the same day in May. The haze has eaten the sun but for a warm light from the right, the flaps in the edge of
 // the roof are open, and the boxes with the floods stand in the gaps before the towers.
 shanghai:{plate:38,sun:[72,12],rig:s(3.0,[1.13,1,.86],2.6,1.46,.0012,{pale:.35}),clouds:false,row:'late',lamps:true,mood:{bed:[1.5,1.15,1.2],open:1.08,cool:.04,sky:.92}},
 // The end of the day at the sea. The sun lies on the horizon to the right, the green lawn is striped with long
 // shade, and behind the lighthouse stand mauve cloud and a green blue.
 falsterbo:{plate:38,sun:[70,9],rig:s(4.4,[1.27,.98,.64],1.22,1.58,.0008,{pale:-1}),clouds:false,row:'late',lamps:true,mood:{open:1.12,cool:.04,sky:.92,contrast:1.16,balance:[.985,1.02,.995]}},
 // The sun goes down behind the town and no longer over the sea: it comes from behind on the left onto the pastel
 // fronts, shadows of twenty metres run over the sand, and the clouds over the bay take on violet.
 miami:{plate:38,sun:[-118,11],rig:s(4.5,[1.29,.96,.66],1.12,1.58,.0006,{pale:-1}),clouds:false,row:'late',lamps:true,sand:[.62,.62,.625],mood:{open:1.12,cool:.05,sky:.92}}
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
export const nights:Record<string,Spot>=Object.fromEntries(lit.map(p=>[p,{plate:11,/* Where the lamps are as bright as in life the lens is shut so far that no star is left. */rig:{sun:0,sky:floods[p]?.009:.03,haze:.0003,disc:false,polar:0},row:'lamps',/* White lamps take the yellow out by themselves. */sand:floods[p]?.sand??sandTone,...(floods[p]?{floods:floods[p]}:{}),...(floods[p]?.aim?{mood:{aim:floods[p].aim,open:floods[p].open}}:{})} satisfies Spot]))
// White metal halide on nearly white sand: in every photograph of the finals it is the brightest thing after the lamps.
nights.tokyo.sand=[.80,.755,.655]
nights.shanghai.sand=[.79,.745,.65]
// Lamps on posts along the road light the middle and leave the banks to themselves.
nights.sydney.sand=[.66,.60,.49]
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
export const spotOf=(site:number):Spot|undefined=>spots[stops[site]?.place??stops[site]?.scene]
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
export const dampOf=(c:Course)=>c.night?0:spotFor(c)?.damp??0
