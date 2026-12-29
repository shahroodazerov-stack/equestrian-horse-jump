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
 alone?:number                      // where `turn` leaves the sun of the photograph alone in the sky: from how far round, 0 to 1, the sky comes that is laid over it
 glow?:[number,number]             // where the sun went down, right of straight ahead and height, when the light on the ring comes from lamps
 pull?:number                      // how many times higher than in the photograph its bright part may stand, where thin cloud bears more than the usual 1.6
 sun?:[number,number]              // where the sun stands: degrees to the right of straight ahead, degrees of height. Without it the survey says
 rig?:Partial<Rig>                 // light that differs from the row of the plate
 clouds?:[number,number,number?]|false // share of the ground in their shade, how much sun they take, and their size where the usual 34 leaves a patch no wider than a fence
 dust?:number                      // times the haze between the stands
 row?:MoodName                     // how the vision engineer balances it, and
 mood?:Partial<Mood>               // what is different here
 lamps?:boolean                    // the lamps of the stands are lit by day
 damp?:number                      // the ground is still damp from the night. Only the picture knows it
 low?:[number,number,number?]      // mist on the ground: how thick (the light that is lost in a metre), how high, and metres above the water
 sand?:[number,number,number]       // times the colour of its sand. Without it: sandTone
 veil?:number                      // how soft the cloud before the sun makes a shadow, see softRadius. Without it the row says
 round?:[number,number,number]     // what stands round the ring throws back so much of the light: rock in the last sun. Without it the seats of web/photo-sky.ts
 // `above`: how much more whoever looks down on them sees of it. Laps, shoulders and hats lie in the sun, and a picture taken from in front does not show them.
 crowd?:number|readonly [shade:number,sun:number,above?:number,blue?:number,roofed?:number] // times the light that comes back from the people round the ring; `roofed` is the first two for whoever sits under a roof; `blue` is how much of the blue of an open sky lies in the folds of their shirts. In white shirts under a high sun it is more than a tone in their clothes can say
   // How much warm light a sunlit lawn and the neighbours throw into the faces and shirts of an open stand, 0 where it is missing.
   back?:number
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
// ours went from .17 to .77, and a noon looked like a room. That curve is steeper than the plain one, so `blue` stands lower here: with these numbers
// open sky comes out at .42 to .55 red, .58 to .69 green, .76 to .84 blue as in 608 photographs with blue sky over the six rings.
export const spots:Record<string,Spot>={
 // Five to three in July, not a cloud over Attica. On the picture of 2021 from the end of the stand its roof throws a strip of
 // shade over the rail and a few metres of the lawn, so the sun stands behind the stand, on the right of whoever rides in.
 athens:{plate:51,turn:0,sun:[79,62],crowd:[1.75,1.25],rig:day(5.4,[1.05,1,.93],2.2,1.10,.0004,{relief:1,glare:1.2,clear:.7,polar:.60,aureole:.3,milk:-.05,even:.8,round:1.1}),clouds:false,mood:{contrast:1.0,blue:150,open:1.0,nook:.46,film:[.52,.85,.036,.86],bed:[2.2,1.7,1.4],canopy:[.95,2.0,1.2,.003],gaps:[1.5,1.5],sap:[.80,.82,.88]}},
 // Half past six on an evening in July, as on the two best photographs of the place: the sun stands low over the vaults of the bow, every tuft and
 // every fence has its shade towards the gate, and white cumulus lies over the wooded hill.
 aachen:{plate:45,turn:10,pull:1,sun:[6,17],crowd:[2.0,.66],back:1,rig:day(7.2,[1.20,1,.68],1.42,1.86,.0006,{relief:1,milky:true,glare:1.9,body:2.0,even:.3,round:1.15,milk:.16,aureole:.8,wooded:1}),clouds:[.30,.62,64],mood:{most:.90,nook:.55,canopy:[.95,2.4,2.4,.005],bole:.55,gaps:[1.4,1.3],fill:.46,balance:[1.03,.99,1.0],film:[.60,.85,.020,.86],blue:186}},
 // Three on a Sunday in September, when the second round of the Grand Prix begins: the hard, clear light of the prairie as on photographs 0275 and 0721.
 // A deep blue sky, small clouds with flat feet all the way to the mountains, short shadows, and the stripes of the mower on the lawn.
 calgary:{plate:14,turn:-90,sun:[-138,42],crowd:1.25,rig:day(5.9,[1.05,1,.91],2.1,1.60,.0006,{relief:1,glare:1.7,body:2.3,even:.3,round:1.15,milk:-.70}),clouds:false,mood:{most:.90,nook:.55,fill:.46,film:[.65,.85,.030,.86],blue:164,sap:[1.0,1.06,1.10],canopy:[1.04,4.4,2.3,.003],bole:.90,gaps:[1.45,1.36]}},
 // Half past five on the Sunday of the Horse Show in August, after the jump-off. The sun stands over the white cloth of
 // the Grandstand, which lays its shade on the edge of the lawn, and the whole new stand across from it is in the light.
 dublin:{plate:46,turn:-20,pull:1,sun:[-47,31],crowd:[1.65,1.25],back:.9,rig:day(5.7,[1.15,1,.76],2.1,1.82,.0009,{relief:1,glare:1.9,body:2.5,lift:.75,even:.05,round:1.15,milk:.30,wooded:.7}),clouds:[.16,.42,64],mood:{most:.90,nook:.55,balance:[1.02,1,.955],canopy:[0.82,3.5,2.9,0.0024],bole:.55,gaps:[1.45,1.4],sap:[1.17,1.04,1.06],fill:.54,film:[.75,.85,.018,.86],blue:188}},
 // Five in the afternoon at the end of May, when the Grand Prix is ridden, measured beside a photograph from the far corner. The sun stands over
 // the road and rakes along the front of the clock house. Long streaks of high cloud in a blue that is darker than the lawn in the sun: that is
 // what lets the crowns of the pines stand out against it.
 rome:{plate:69,turn:150,sun:[134,37],crowd:[1.18,1.30,0,1],rig:day(6.4,[1.06,1,.94],2.15,1.60,.00016,{even:.35,relief:1.2,glare:1.4,clear:1,polar:.08,aureole:.45,milk:.02}),clouds:false,mood:{most:.90,nook:.55,film:[.42,.95,.046,.88],leaf:.10,contrast:1.12,blue:184,canopy:[1.0,3.0,.5,.001],gaps:[1.3,1.3],bole:1.0,sap:[.90,1,1.34],balance:[1.0,1,1.0]}},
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
 // Half past five in the afternoon, when the classes before the Grand Prix are ridden (0183, 0167). The sun stands over the Tête de Chien, to the
 // left of whoever looks at the town: its fronts are in blue shade with a bright edge, (104, 105, 118), the mountain darker still, (78, 98, 130),
 // the sand sparkles against the light, and a shadow is longer than the horse is high. From ten in the morning, as it was, all of it lay flat in the sun.
 // Thin cloud drawn out by the wind (0194), pale over the mountain: fat cumulus stood there that looked like thick paint.
 monaco:{plate:67,turn:0,crowd:[1.35,1.35,0,.7],sun:[106,38],/* 82 is the middle of 19 photographs by day */sand:[.645,.65,.733],rig:day(5.2,[1.05,1,.93],1.5,1.45,.00010,{relief:1,glare:1.2,clear:.5,polar:.4,aureole:.3,even:.8,round:1.1,milk:-.6,wooded:.8,/* pale and bright towards the hills: 192, 217, 249 on 0183 */lens:[1.58,1.12,1.16]}),clouds:false,mood:{most:.90,nook:.50,blue:222,film:[.50,.85,.036,.87],sky:1.36,contrast:1.06,fill:.70,open:1.14,/* The umbrella pines of the boulevard are 65, 72, 45 on 0183, their tops 100, 105, 78: a dry yellow green, with light between the tufts. */canopy:[2.3,6,6,.004],gaps:[1.5,1.5],sap:[1.22,1,.72],/* shade is a fifth bluer than red on 0183, the sand in the sun is not */cool:.14}},
 // A February night. The lamps and what they do to the sand are in web/arena/shaqab.ts: here is only the sky over the hole
 // in the roof, navy with a little of the light of the town in it. The lens stands as fixed as in a hall.
 // Beside white poles its sand is two steps darker: 205, 195 and 183 of 255 on 0546, 199, 183 and 168 on 0330, 191, 176 and 155 on 0150.
 doha:{plate:11,sand:[.87,.85,.765],rig:{sun:0,sky:.0105,haze:.0004,disc:false,polar:0,air:[.0122,.0114,.0245]},mood:{aim:[.29,.80],canopy:[.6,.5,.5,0],sap:[.72,.82,1.02],bole:.35,bed:[1,1,1]}},
 // web/light/nightfall.ts lights the hall. The paint of its sand is a deep yellow, made
 // for bluer lamps. In the photographs of the show it is grey, and darker than one thinks:
 // the public sits in the dark, and at .70 the sand was as light as at noon.
 hall:{plate:5,row:'final',sand:[1.16,1.35,1.75],mood:{open:.98}},
 // Halls that are built as they really are have their own lamps and the paint of their own sand, both measured from
 // photographs of the evening through the plain film: nothing goes over them (web/arena/real/rig.ts).
 bercy:{plate:5,sand:[1.03,.995,.90]},
 // (Palexpo: the sand is as light as on 0014 and 0024, a third darker than a white fence.)
 palexpo:{plate:5,sand:[.87,.88,.975]},
 // Half past four on a Saturday in August, in the fourth dry week, when the Grand Prix is ridden. Big white
 // clouds come up over the river and go over the roofs one after the other, as on photograph 0447, and their shade walks across
 // the ring. The sun stands ahead on the right over the river, so the fronts of the hospital lie in open shade and one long side
 // of its court is lit.
 london:{plate:46,turn:0,sun:[-24,27],sand:[.97,.94,.95],rig:day(5.8,[1.09,1,.85],1.5,1.68,.00017,{relief:1,glare:1.9,body:2.3,clear:.7,aureole:.5,milk:.40}),clouds:[.24,.5],mood:{most:.90,film:[.40,.92,.042,.88],contrast:1.16,fill:.52,open:1.15,sky:1.0,balance:[1.012,1,.99],blue:218,nook:.5,canopy:[1.5,1.35,1.9,.005],sap:[.82,.80,.68]}},
 // Twenty past four on the last Sunday of July, when the last of the Derby ride. The ring looks east, so the sun stands behind the left
 // shoulder of whoever starts: the houses, the bank and the open stand have it in the face. Great clouds travel over the Downs.
 hickstead:{plate:46,turn:12,sun:[130,50],crowd:[1.95,1.37],rig:day(5.9,[1.09,1,.85],2.1,1.44,.0004,{relief:1,glare:1.8,body:2.3,even:.05,round:1.15,milk:.22,wooded:1}),clouds:[.20,.55,64],mood:{most:.90,nook:.55,canopy:[1.05,1.55,3.6,.002],bole:.5,gaps:[1.5,1.4],leaf:.24,balance:[1.012,1,1],fill:.54,sap:[.99,1,1.30],film:[.80,.85,.020,.86],blue:192}},
 // Half past twelve on the sixth of August, when the medals of 2024 were ridden for: the sun stands high over the canal on the right, small white clouds
 // over the trees, and the sand is the pale grey of crushed quarry stone: nothing here is gold.
 versailles:{plate:14,crowd:[2.1,1.15,1.5,.7],turn:0,sun:[32,53],sand:[.757,.724,.675],rig:day(5.9,[1.04,1,.95],2.15,1.30,.00034,{relief:.9,glare:2.0,white:.8,clear:.85,rim:.9,body:1.7,even:.40,round:.9,aureole:.25,milk:-.08}),clouds:false,row:'midday',mood:{nook:.55,film:[.65,.85,.030,.86],leaf:.12,blue:168,bed:[2,1.6,1.3],canopy:[2.45,2.8,5.2,.003],gaps:[1.62,1.5],sap:[1.20,1.08,1.95]}},
 // Three in the afternoon in the middle of July: the sun stands high behind him on the right, over the stand, and full on the
 // front of the stables. Small fair-weather clouds, and grass that has not seen rain for two weeks.
 chantilly:{plate:46,crowd:[1.75,1.75,0,.5],turn:29,pull:1.04,sun:[129,59],rig:day(5.4,[1.04,1,.95],2.0,1.28,.00015,{relief:1,glare:1.7,clear:.6,polar:.15,aureole:.5,milk:.14}),clouds:false,row:'midday',mood:{most:.90,nook:.55,film:[.65,.85,.030,.86],contrast:1.20,leaf:.12,blue:190,canopy:[.80,2.6,3.4,.003],gaps:[1.6,1.6],sap:[.95,1,1.1],bed:[2,1.6,1.3]}},
 // Three in the afternoon in June, measured beside a photograph from the bank on the canal side. The sun stands behind the great stand on the right: the
 // lawn has it from the front and lets it through its blades, and the white walls under the roof are blue in their shade. Not a cloud, and paler towards the sun.
 labaule:{plate:66,turn:0,sun:[150,46],crowd:[.95,.95,0,1],rig:day(6.6,[1.09,1,.86],2.4,1.55,.0002,{relief:1,glare:1.0,clear:.8,polar:.6,aureole:.35,milk:.02,brim:[1.10,1,.95]}),clouds:false,row:'midday',mood:{canopy:[1.1,4.7,4.5,.004],gaps:[1.5,1.36],most:.90,nook:.45,cool:.28,colour:1.05,film:[.70,.95,.050,.86],contrast:1.14,leaf:0,blue:158,bole:.36,balance:[1.012,1,1.0]}},
 // Three o'clock on the Sunday of the Derby in the middle of May. The shadows of the planks on their posts in photograph 2387 and of the hedges in 0017 say where
 // the sun stands: high over the corner of the start and the big stand. The oaks behind the start are lit through, the wall and the public on the bank have it in the face.
 hamburg:{plate:69,turn:-112,pull:1,sun:[210,53],/* under the roof half of that (0402) */crowd:[2.0,1.42,0,0,1.1],back:1,rig:day(5.7,[1.10,1,.84],2.1,1.60,.0002,{relief:1,glare:1.6,even:.04,round:1.15,clear:.8,milk:.04,aureole:1.1,wooded:1}),clouds:[.26,.58,64],mood:{most:.90,nook:.55,canopy:[.52,2.95,9.0,.005],sap:[1.04,1.07,1.38],bole:.26,gaps:[1.3,1.2],fill:.54,leaf:.12,film:[.66,.85,.021,.86],blue:160}},
 // A quarter to six in the afternoon in the middle of June, by the shadow of the roof on the sand in photograph 0056. The sun stands
 // over the bow on the right: the far side and the right one are in the shade, the whole left one is lit. Clean air, and white clouds stand all round over the roof under a deep blue, 0061.
 stockholm:{plate:45,turn:62,alone:.30,sun:[50.75,27.5],crowd:.88,sand:[1.10,.95,.835],rig:day(5.8,[1.07,1,.89],1.6,1.72,.0004,{relief:1,glare:1.9,body:2.3,clear:.6,aureole:.5,milk:-.10,polar:.55}),clouds:[.16,.5],mood:{film:[.40,.92,.042,.88],contrast:1.14,fill:.58,open:1.05,sky:1.12,balance:[1,1,1],blue:222,nook:.5,canopy:[1.4,1.3,1.5,.005],sap:[.80,.82,.58]}},
 // Alpine air after a night of rain: nothing between the ring and the rock, cumulus with dark feet over the
 // ridge, and the sun from the right across the face of the mountains, so that every gully has its shade.
 stgallen:{plate:5,turn:4,sun:[-20,29],crowd:[1.45,.76],back:.6,rig:day(5.9,[1.10,1,.83],2.1,1.62,.0008,{relief:1,glare:1.9,body:2.3,lift:.62,even:.05,round:1.15,milk:.45,wooded:1}),clouds:[.24,.62,64],mood:{most:.90,nook:.55,canopy:[.58,2.3,2.2,0.002],bole:.5,gaps:[1.3,1.2],sap:[.96,1,1.2],leaf:.26,balance:[1,1,1.02],fill:.54,film:[.78,.85,.021,.86],blue:160}},
 // Sunday at three in June, the hour of the Grand Prix: a high sun on the seats of the grandstand, fair clouds, the wood in
 // full leaf and sand so pale that it lights the horses from below.
 rotterdam:{plate:13,crowd:[1.55,1.2,0,.7],turn:0,sun:[15,56],rig:day(3.6,[1.03,1,.98],2.80,1.16,.00042,{glare:1.9,white:.86,milk:.45,even:.5}),veil:.30,clouds:false,row:'midday',mood:{film:[.65,.85,.030,.86],contrast:1.12,leaf:.12,blue:186,canopy:[.88,5.9,3.1,.002],gaps:[1.28,1.27],sap:[1.22,1.29,1.62],nook:.50,bed:[1.8,1.5,1.12]}},
 // Four in the afternoon in July, wind off the sea: thin high cloud drawn out over pale blue, thickest towards the sun half way down on
 // the right (0018, 0172, 0260). Fat white cumulus stood here, evened out until they had cut edges, and no photograph has them.
 falsterbo:{plate:70,turn:0,/* under the roof of the derby stand, open behind and to the ring, half the light and less (0019) */crowd:[1.46,1.60,0,.7,.30],/* twenty past three on the Sunday, worked out from the shadows and the great birch on 0004 */sun:[15,49],sand:[.62,.62,.62],rig:day(5.15,[1.045,1,.94],1.66,1.47,.00012,{relief:1,glare:1.4,clear:.6,polar:.35,aureole:.5,even:0,round:1.3,milk:0,wooded:1}),clouds:false,mood:{most:.90,nook:.16,blue:200,film:[.50,.85,.036,.87],contrast:1.08,open:1.30,fill:.92,sky:.60,canopy:[.62,1.8,1.3,.003],bole:.62,sap:[1.02,1,.95]}},
 // Half past one in March, as in the photographs of its Grand Prix days: small white cumulus to the horizon, a sky that is paler
 // than one remembers, and the sun high in the south over the long roof. It has the clubs full in the face and grazes the gate.
 wellington:{plate:72,turn:0,sun:[69,48],back:.9,rig:day(6.4,[1.07,1,.90],1.20,1.42,.0004,{relief:1.05,forms:.8,milk:-.04,lens:[.98,.88,1.08],even:.3,round:1.15,brim:[.80,1.02,1.38]}),clouds:false,sand:[.845,.815,.835],mood:{most:.90,bed:[1.25,1.1,1.15],nook:.75,film:[.55,.88,.034,.87],contrast:1.08,blue:205,open:1.02}},
 // Five o'clock on a Saturday in April, when the Grand Prix is ridden: the sun stands over the hotels, every fence throws its shadow
 // twice its own height towards the sea, the public there has it in the face, and it shines into the breakers from the land.
 miami:{plate:49,turn:-42,sand:[.585,.700,.905],sun:[-124,50],back:.6,rig:day(6.7,[1.07,1,.90],1.12,1.37,.0004,{relief:1,polar:0,brim:[.84,1.16,1.60]}),clouds:false,mood:{most:1.12,nook:.85,film:[.45,.90,.040,.87],contrast:1.06,blue:178,bed:[1.25,1.1,1.15]}},
 // One o'clock in September on the harbour: the sun is high behind the long tent and lays its shadow along the rail, streaks
 // of ice cloud stand over the harbour, the towers have one bright side. The sand is crushed stone, warm and pale like oats.
 newyork:{plate:15,turn:0,sun:[131,38],back:.7,rig:day(6.2,[1.08,1,.88],1.9,1.27,.0003,{relief:1.0,milk:-.7,lens:[.92,.86,1.14],brim:[.76,.98,1.40]}),clouds:false,sand:[.768,.766,.858],mood:{most:.90,nook:.88,film:[.40,.90,.042,.87],contrast:1.06,blue:166,bed:[1.25,1.1,1.15],canopy:[1.6,1.3,4.2,.017],gaps:[1.2,1.3],sap:[.76,.60,1.02]}},
 // Three o'clock on a Saturday in April, 2,250 m up and at the end of the dry months: white clouds stand in a sky pale with dust, the sun
 // comes over the red roofs, on the backs of those who stand there and full on the tents of the guests. The grass is watered and bright.
 mexico:{plate:1,turn:0,sun:[-104,40],back:.9,rig:day(6.8,[1.08,1,.88],1.30,1.33,.0001,{relief:1.15,milk:.10,lens:[.62,.92,1.12],forms:.6,even:.5,round:1.15,brim:[.90,1.02,1.18]}),clouds:false,low:[.00008,30],mood:{most:.90,nook:.6,film:[.95,.66,.004,.87],contrast:1.10,open:.95,blue:206,bed:[1.25,1.1,1.15],canopy:[2.15,1.0,2.3,.002],gaps:[1.4,1.55],sap:[.92,.93,.54]}},
 // Half past eight in the morning in November: small white cloud in rows is breaking up over the mountains, the wall of Corcovado has the sun from the
 // left and the haze of the forest before it. The sand is pale when it is dry, as in the club's own photographs.
 rio:{plate:71,turn:0,sun:[35,26],back:.8,rig:day(6.6,[1.13,1,.80],1.02,1.42,.00012,{relief:1.08,even:.02,round:.80,brim:[.84,1.02,1.24]}),clouds:false,damp:.12,sand:[.79,.87,1.12],low:[.00007,30],mood:{most:.90,nook:.75,film:[.55,.88,.034,.87],contrast:1.10,blue:200,open:1.07,bed:[1.25,1.1,1.15],canopy:[2.0,1.25,2.2,.004],gaps:[1.25,1.4],sap:[.74,.84,.80]}},
 // Five in the afternoon in October. The sun comes over the stand on the left onto the whole ring, the lanterns are
 // lit, and the red of pavilion, roofs and lanterns stands before pale sand and a light sky.
 shanghai:{plate:45,turn:0,sun:[-128,55],sand:[.85,.88,.92],rig:day(3.05,[1.07,1,.91],3.60,1.20,.00045,{milk:-.6,relief:1,pale:.55}),clouds:false,veil:.08,mood:{blue:164,film:[.56,.85,.030,.86],contrast:1.10,under:.60,nook:.9,cool:-.10,bed:[1.35,1.1,1.15],canopy:[.8,1.7,1.4,.002]}},
 // Noon at the end of July: the sun is almost overhead, a little behind the left shoulder, so the great stand on the right lies
 // in the light and everything stands on its own short shadow. Heaped summer cloud all round the horizon.
 // Summer cumulus with grey feet in a deep blue, as on 1068 and 0936. The bank that was here before had the colour of a wash of paint.
 tokyo:{plate:46,turn:-70,pull:1.1,sun:[-128,70],rig:day(4.1,[1.03,1,.96],3.7,1.18,.0006,{relief:.9,glare:1.9,body:2.2,foot:.62,even:.35,round:1.15,milk:-.35,clear:.4}),clouds:[.16,.60],crowd:1.5,mood:{blue:158,film:[.30,.85,.055,.86],canopy:[.92,3.3,3.2,.004],sap:[.60,.64,.50]}},
 // Two in the afternoon in October, dry and clear, a white sun half way up on the right. What lies far off beyond the paddocks is a
 // little paler with dust.
 sydney:{plate:51,turn:0,sun:[122,56],rig:day(4.5,[1.05,1,.92],1.65,1.14,.0004,{polar:-.10,pale:.30,clear:.5,milk:0,relief:1,wash:[[.54,1.0,1.94],[.68,1.03,1.56],1]}),clouds:false,mood:{film:[.34,.85,.044,.85],contrast:1.06,blue:149,canopy:[.9,2.6,2.1,.003],sap:[.86,.66,.30]}},
 // The last minutes of sun on the rock. The sky over the desert is violet by then, and so is the
 // shade in the ring: nothing of its colour is lost on the way down. The rock throws the sun back
 // into it, warm, and the bowls of fire (nightfall.ts) light the sand round them.
 alula:{plate:33,turn:0,sun:[-61,33],rig:day(5.4,[1.06,1,.91],1.75,1.20,.0003,{milk:0,clear:.02,even:.8,round:1.1,deep:.80,teal:.35,dust:.12,wash:[[-1.3,.72,3.0],[.60,1.01,1.72],.9]}),clouds:false,round:[.36,.28,.19],mood:{film:[.20,.85,.046,.79],contrast:1.05,blue:163,canopy:[1.0,1.5,1.4,.003],sap:[.82,.74,.72]}},
 // The mistral has swept the gulf. The sky is deep, the hills are close, and a sun half way down from the side
 // stands in every sail and draws each hoofprint.
 ramatuelle:{plate:66,turn:0,sun:[146,52],sand:[.695,.705,.72],rig:day(5.8,[1.05,1,.94],1.5,1.50,.00022,{relief:1,glare:1.2,clear:.62,polar:.4,aureole:.3,even:.55,round:1.1,milk:-1.0,/* 149, 202, 244 on 0111 */lens:[.08,.79,1.28]}),clouds:false,mood:{most:.90,nook:.45,blue:204,film:[.50,.85,.036,.89],contrast:1.12,fill:.62,open:1.14,sky:.96,/* (71, 91, 66) behind the tents on 0111, from 29 in the gaps to 130 on the tops */canopy:[1.36,.72,1.45,.003],gaps:[1.15,1.5],sap:[.97,1,1.2]}},
 // October, the north wind has blown the sky clean and the sun is over the white tent: the grass lies in it, the
 // guests under the canvas look out of the shade.
 cascais:{plate:69,turn:0,sun:[92,44],sand:[.65,.65,.67],rig:day(5.8,[1.05,1,.94],1.15,1.66,.00018,{relief:1,glare:1.4,clear:.6,polar:.4,aureole:.5,milk:.04}),clouds:false,mood:{most:.90,nook:.45,blue:166,film:[.50,.85,.036,.88],contrast:1.12,fill:.62,open:1.20,sky:1.0,canopy:[1.55,1.6,1.5,.003],sap:[1.02,1,1.4]}},
 // Two hours before sunset in March, the wind off the strait: pale blue with a few small clouds low over the wood, as on nine of
 // its photographs (0204, 0207, 0304). The thin cloud of plate 35, seen away from its sun, was slate and brown and looked like smoke.
 vejer:{plate:67,turn:0,sun:[46,28],rig:day(5.8,[1.09,1,.88],1.40,1.74,.00016,{relief:1,glare:1.3,clear:.6,polar:.15,aureole:.4,even:.5,round:1.1,milk:.80}),clouds:false,mood:{most:.92,nook:.20,blue:252,film:[.50,.85,.036,.87],contrast:1.10,open:1.20,fill:.72,sky:1.60,canopy:[2.30,.40,1.45,.001],gaps:[1.35,1.12],/* half of the hedge is darker than 70 of 255 on 0182 and 0229, a quarter darker than 33 */cut:[.40,.58],sap:[1.02,1,1.4]}},
 // Three in the afternoon in the first week of October: the sun stands over the grandstand, no cloud, pale sand and a dark hedge.
 barcelona:{plate:63,turn:-15,sun:[36,42],sand:[.525,.485,.455],rig:day(5.8,[1.06,1,.92],1.5,1.58,.00016,{relief:1,glare:1.4,clear:.6,polar:.4,aureole:.5,milk:.04}),clouds:false,mood:{most:1.05,nook:.12,blue:165,film:[.50,.85,.036,.86],contrast:1.08,fill:.94,open:1.22,sky:1.0,balance:[.955,1,1.075],canopy:[1.45,1.8,2.4,.003],sap:[1.0,1,1.35]}},
}
// An evening class starts at five or six. In summer the sun is then still thirty
// degrees high, and only the shadows are longer. That is the row for everybody
// without one of his own. evenings.json says from which side the sun reaches the ring.
const late=[25,2,26,15]
export function eveningSpot(site:number):Spot|undefined{
 const place=stops[site]?.place;if(!place)return
 if(evenings[place])return evenings[place]
 const [az]=(bearings as unknown as Record<string,number[]>)[place]??[270],side=((az-surveyed(place).bearing)%360+540)%360-180,plate=late[site%4]
 // The woods on the hills are the same at six as at noon, and so is the film in the camera.
 const {rig,mood}=spots[place]??{},wooded=rig?.wooded
 return plain[site]??={plate,sun:[Math.max(-140,Math.min(140,Math.round(side))),26+site%3*3],rig:s(5.1,[1.12,1,.82],1.0,1.46,.0003,wooded?{wooded}:{}),clouds:false,row:'late',...(wooded&&mood?.film?{mood:{film:mood.film}}:{})}
}
const plain:Spot[]=[]
// These evenings go on until the sun is low. The first three are the orange ones. Where the day itself lies in a
// low sun, the evening has to be later than that: the plain row put the sun higher again.
// The evening class of a ring whose day has been set after photographs: the same lens, the same leaves and the same lawn, two or three hours later. The sun stands low
// where the map and the calendar have it, warmer and with less strength, and the sky is that of an evening with clouds in it.
const later=(p:string,plate:number,turn:number,sun:[number,number],rig:Partial<Rig>,mood:Partial<Mood>={},more:Partial<Spot>={}):Spot=>({...spots[p],plate,turn,sun,clouds:false,row:'late',rig:{...spots[p].rig,...rig},mood:{...spots[p].mood,cool:.05,...mood},...more})
export const evenings:Record<string,Spot>={
 // Athens: the classes of July go on after eight, when it is cool, and the prizes are given when the sun has just gone. Pictures of 2019
 // and 2021 show a mauve sky, the hills dark under it, and the lawn even and green under the four masts. The one on the left behind the
 // gate throws the shadows. The glow lies where the sun went down, over the horse box park.
 athens:{plate:7,turn:0,glow:[145,9],sun:[-146,38],rig:{dusk:true,sun:1.2,tint:[1,.99,.95],sky:.74,exposure:1.7,haze:.0004,disc:false,polar:0,pale:.3,ember:{at:143,light:.265}},clouds:false,row:'late',lamps:true,mood:{bed:[1.5,1.15,1.2],open:1.28,cool:.18,sky:.57,nook:.42,canopy:[.52,1.5,.7,.002]}},
 // Rome, an hour before the prizes, as on photograph 1736: grey and white cloud over the pines, the light in under it from the side of Raffaello, green and
 // gold on every crown, and what turns away from it is nearly black.
 rome:later('rome',22,45,[149,16],{sun:6.5,tint:[1.30,1,.42],sky:1.40,exposure:1.72,even:.05,milk:.02},{contrast:1.12,balance:[1.03,1,.84],canopy:[1.5,3.7,.8,.001],sap:[.94,1,1.16]},{lamps:true,crowd:[1.75,1.75,0,.25]}),
 // Versailles, Chantilly, La Baule, Rotterdam, Wellington and Rio in the last class of the day: the lens, the leaves and the footing of their noon.
 versailles:later('versailles',41,18,[140,15],{sun:5.6,tint:[1.26,.99,.62],sky:1.30,exposure:1.60,milk:.10},{canopy:[1.25,2.2,2.6,.003],sap:[1.12,1.06,1.30],blue:186},{crowd:[1.75,1.05,1.5,.25]}),
 chantilly:later('chantilly',41,0,[140,17],{sun:5.6,tint:[1.26,.99,.64],sky:1.30,exposure:1.62,milk:.10}),
 labaule:later('labaule',23,0,[-124,15],{sun:5.8,tint:[1.27,.99,.62],sky:1.45,exposure:1.72,milk:.08,polar:0},{blue:196}),
 rotterdam:later('rotterdam',9,0,[70,14],{sun:5.2,tint:[1.25,.99,.66],sky:1.45,exposure:1.50,milk:.16}),
 // Wellington, three quarters of an hour before the sun is down: it stands low behind the gate, in the bright gap under a bank of cloud.
 wellington:later('wellington',41,0,[140,10],{sun:5.4,tint:[1.29,.985,.58],sky:1.30,exposure:1.60,milk:.30,even:.5,clear:.4,brim:undefined,lens:undefined},{blue:225}),
 // Five o'clock in April. The sun goes down behind him, over the trees of the clubhouse, and that end of the ring is in their shade first. The wall of Corcovado
 // has it from the side. Small high cloud in rows, and the air over the lagoon pale.
 rio:later('rio',9,0,[-150,17],{sun:5.4,tint:[1.24,.99,.68],sky:1.35,exposure:1.55,milk:.12,even:.5,clear:.4,brim:undefined},{blue:235}),
 alula:{plate:33,turn:0,sun:[-38,14],pull:2.6,round:[.40,.32,.23],rig:s(6.8,[1.10,1,.86],.95,1.50,.00035,{polar:-.10,aureole:1.1,west:[1.24,.85,.72,50],clear:.35,deep:.42,dew:.4,dust:.7,east:.62}),clouds:false,row:'late',mood:{blue:188,bed:[1.5,1.15,1.2],open:1.08,cool:.05,sky:.88,canopy:[.8,.8,.5,.002],sap:[.8,.72,.72]}},
 cascais:{plate:25,sun:[116,13],rig:s(5.0,[1.26,1,.62],.90,1.60,.0003,{even:.5}),clouds:false,row:'late',lamps:true,mood:{fill:1.0,toe:1.2,cool:.05,blue:190,canopy:[1.3,.50,1.5,.003],sap:[1.08,1,2.0]}},
 // Half past seven at the start of July. The sun stands over the Tete de Chien, behind him on the right: the sand is cream and gold between long
 // shadows, the fronts along the harbour have it full, and the lamps on the masts are already on (photograph 0058, half an hour later).
 // The sun has gone behind the Tete de Chien and the lamps are on, but the sky is still pale: (161, 193, 246) high up and nearly white over the hill, the sand under
 // the lamps (219, 210, 190), the rock (85, 99, 123) and the town before it in even light (0058).
 monaco:{plate:15,turn:0,sun:[113,15],sand:[1.38,1.31,1.19],crowd:1.5,rig:s(1.5,[1.15,1,.84],2.5,2.35,.00020,{even:.75,pale:.80,glare:1.0,wooded:.8}),clouds:false,row:'late',lamps:true,mood:{open:1.18,sky:1.40,fill:1.0,toe:1.2,cool:.05,blue:232,film:[.50,.85,.036,.87],canopy:[1.3,.6,1.5,.003],sap:[1.06,1,1.5],contrast:1.05}},
 // Half past seven at the end of May. The sun goes down behind the road, in the back of whoever rides in, and the shells and the
 // white peaks towards the sea have it full.
 // In fact it stands 25 degrees farther round, straight behind, where every fence would be flat.
 // The sky is still bright and blue, so the long shadows on the pale sand are blue grey and not black.
 ramatuelle:{plate:52,turn:0,sun:[-150,14],/* 0255, 0142 and 0089 have 167, 160, 143 to 119, 106, 97 where the low sun lies on it; it was 180, 163, 140 */sand:[.72,.735,.775],rig:s(5.6,[1.26,1,.61],1.50,1.62,.0002,{even:.5,glare:1.2,milk:-.6,/* 70 to 96, 152 to 180, 226 to 242 up there on 0089 and 0142 */lens:[.05,.86,1.32]}),clouds:false,row:'late',lamps:true,mood:{fill:1.0,toe:1.2,cool:.05,blue:290,canopy:[1.3,.50,1.5,.003],sap:[1.03,1,1.1]}},
 // Behind the gate over the water, as at half past five in September: the towers of the city have it on the side they turn to
 // the island, and on the other the windows are lit. The camera is set for the horse, not for the city.
 newyork:{plate:52,turn:0,sun:[-150,18],rig:s(5.7,[1.19,1,.73],1.12,1.42,.0003),clouds:false,row:'late',lamps:true,sand:[1.06,.98,.97],mood:{open:1.22,fill:.56,blue:285,bed:[1.25,1.1,1.15],canopy:[1.6,1.0,1.6,.004],sap:[.74,.66,.64]}},
 // A quarter to six in October. The shadow of the great stand lies over a good third of the sand, and the hedge, the poplars and
 // the blue shells on the other side have the last warm light.
 barcelona:{plate:32,sun:[114,18],rig:s(4.4,[1.25,.98,.66],1.12,1.60,.0005,{pale:-1}),clouds:false,row:'late',lamps:true,mood:{open:1.10,cool:.05,leaf:.10,sky:.80,contrast:1.16,balance:[.985,1.015,1],canopy:[1.3,.70,1.8,.003],sap:[1.08,1,1.9]}},
 // Ten minutes before the sun is behind the hills in his back: the Rockies stand violet under a yellow sky, the stand on the right
 // burns, and the lawn is green gold between long bars of shade. From ahead on the left the whole start lay in the shade of the stand.
 calgary:later('calgary',70,0,[72,17],{sun:5.6,tint:[1.27,.98,.66],sky:1.35,exposure:1.76,milk:.10,even:.05,aureole:.9},{open:1.10,sky:1.0,blue:208}),
 // Aachen: the Nations Cup of the Thursday goes on until the sun lies on the hill behind the far stand, ahead on the right.
 aachen:later('aachen',9,0,[24,10],{sun:6.0,tint:[1.30,.98,.58],sky:1.10,exposure:1.80,even:.05,milk:.30},{},{lamps:true}),
 // Dublin: half past seven in August. The sun comes over the houses behind the start and has the Anglesea Stand and the trees full in the face.
 dublin:later('dublin',24,0,[142,15],{sun:5.2,tint:[1.26,.99,.64],sky:1.25,exposure:1.85,relief:1,even:.05,milk:.20,wooded:.7},{sap:[1.10,1.03,1.0],canopy:[.78,3.0,2.0,.0024]}),
 // Hickstead: the sun is over the far bank, and the oaks throw their shade towards the horse.
 hickstead:later('hickstead',9,0,[20,15],{sun:5.4,tint:[1.26,.98,.64],sky:1.35,exposure:1.66,milk:.10}),
 // Hamburg: behind the big stand on the left, so that half of the ring lies in its shade and the wood across it burns.
 hamburg:later('hamburg',28,14,[-88,17],{sun:5.4,tint:[1.25,.98,.66],sky:1.35,exposure:1.70,milk:.16},{blue:230}),
 // St. Gallen: from behind, on the bank, the arena and the hills over it.
 stgallen:later('stgallen',32,0,[141,15],{sun:5.4,tint:[1.27,.98,.64],sky:1.42,exposure:1.70,milk:.15},{blue:182},{crowd:.56}),
 // The heat is over and the day visitors have gone home. The sun stands just over the gums and lies flat across the sand.
 /* Set beside photograph 0853, a jump-off at Horsley Park with the sun in the west 19 degrees up: pale rough sand, and the shade on it grey and not brown. */
 sydney:{plate:41,turn:0,pull:1.8,sun:[58,19],sand:[.94,1.02,1.26],rig:s(5.3,[1.13,1,.80],.70,1.60,.0004,{polar:.05,clear:.3,even:.3}),clouds:false,row:'late',lamps:true,mood:{blue:190,fill:.09,toe:3.0,calm:.5,bed:[1.5,1.15,1.2],open:1.08,cool:.09,sky:.92,canopy:[1.15,1.6,.6,.003],sap:[.82,.84,.78]}},
 // Seven in June. The sun stands over the roof on his right and has gone from half of the sand; the towers and the stand on the
 // left glow under a blue sky, and the lamps are on because the last class ends at nine.
 stockholm:{plate:41,sun:[69,15],rig:s(5.2,[1.17,1,.79],1.10,1.46,.0005,{pale:-1}),clouds:false,row:'late',lamps:true,sand:[1.02,.90,.79],mood:{open:1.08,cool:.05,sky:.84,contrast:1.16}},
 // A clear evening after a windy day, the usual one there in March: the long house on the right already lays its shade over a part of the
 // ring. A sky with rose clouds made every tree milky and looked like a painting.
 /* The land behind the dunes lies in a warm haze in the last hour, a thin veil high up takes the light (0261, 0266). */
 vejer:{plate:29,sun:[58,12],rig:s(5.0,[1.25,1,.64],1.25,1.58,.00010),clouds:false,row:'late',mood:{sky:1.25,fill:.95,toe:1.2,cool:.05,blue:170,canopy:[1.3,.48,1.5,.003],sap:[1.10,1,1.9]}},
 /* Clean air after a day of wind: towards the sun the stands and the flats stand black before the sky (photograph 1259). */
 tokyo:{plate:33,turn:0,pull:2.6,dust:.14,sun:[-35.8,7.1],sand:[.70,.72,.765],round:[.34,.28,.19],rig:s(2.8,[1.20,1.05,.60],1.32,1.5,.00013,{polar:-.10,glare:1.9,aureole:2.3,west:[1.40,.86,.50,36],clear:.35,deep:1.1,dew:1,dust:.25,east:.82}),clouds:false,crowd:[.70,1],row:'late',lamps:true,mood:{blue:192,fill:.62,toe:2.7,contrast:1.10,bed:[1.5,1.15,1.2],open:1.02,cool:.05,sky:.57,canopy:[1,1,.9,.003],sap:[.84,.88,.8]}},
 // Half past six on the same day in May. The haze has eaten the sun but for a warm light from the right, the flaps in the edge of
 // the roof are open, and the boxes with the floods stand in the gaps before the towers.
 shanghai:{sand:[.76,.67,.62],plate:38,sun:[72,12],rig:s(3.0,[1.13,1,.86],2.6,1.46,.0012,{pale:.35}),clouds:false,row:'late',lamps:true,mood:{bed:[1.5,1.15,1.2],open:1.08,cool:.04,sky:.92}},
 // The end of the day at the sea. The sun lies on the horizon to the right, the green lawn is striped with long
 // shade, and behind the lighthouse stand mauve cloud and a green blue.
 falsterbo:{plate:38,sun:[70,9],rig:s(4.4,[1.27,.98,.64],1.22,1.58,.0004,{pale:-1}),clouds:false,row:'late',lamps:true,mood:{open:1.12,cool:.04,sky:.92,contrast:1.16,balance:[.985,1.02,.995],canopy:[1.3,.55,1.5,.003],sap:[1.06,1,1.6]}},
 // The last class of the day in April, an hour and a half before sunset: the sky is still blue, the sun stands behind the hotels, and the
 // edge of their shadow runs down the middle of the ring from one end to the other.
 miami:{plate:49,turn:-20,crowd:[2.4,.95,1.1,.35,.5],sun:[-102,15.4],rig:s(5.0,[1.19,.99,.70],.72,1.36,.0002,{mist:.05,milk:.28,aureole:.55,clear:.02,even:.5,round:.01,pale:-.5,deep:.12}),clouds:false,row:'late',sand:[.555,.565,.60],mood:{fill:1,under:[1.7,1.55,1.05],contrast:1.08,blue:232,sap:[.80,.74,.76],bed:[1.25,1.1,1.15]}},
 // Five in the afternoon in April. The sun stands behind the red roofs and the gums, and their shadow has reached the first fences.
 mexico:{plate:26,turn:0,sun:[-95,25],back:.9,rig:s(5.1,[1.11,1,.84],.85,1.46,.0004),clouds:false,row:'late',mood:{bed:[1.25,1.1,1.15],canopy:[1.4,1.05,1.5,.005],sap:[.88,.82,.72]}}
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
export const nights:Record<string,Spot>=Object.fromEntries(lit.map(p=>[p,{plate:11,/* Where the lamps are as bright as in life the lens is shut so far that no star is left. */rig:{sun:0,sky:floods[p]?((floods[p].aim?.[1]??0)>1?.005:.009):.03,haze:.0003,disc:false,polar:0},row:'lamps',/* White lamps take the yellow out by themselves. */sand:floods[p]?.sand??sandTone,...(floods[p]?{floods:floods[p]}:{}),...(floods[p]?.aim?{mood:{aim:floods[p].aim,open:floods[p].open,...(floods[p].white?{white:floods[p].white}:{}),...(floods[p].balance?{balance:floods[p].balance}:{}),...(floods[p].most?{most:floods[p].most}:{})}}:{})} satisfies Spot]))
// White metal halide on nearly white sand: in every photograph of the finals it is the brightest thing after the lamps.
nights.tokyo.sand=[.66,.68,.655]
// The finals began at seven in the evening on the fourth of August, a quarter of an hour after sunset: a last glow in the north-west
// between the west stand and the grandstand (photograph 1259), and deep blue above the lamps.
Object.assign(nights.tokyo,{plate:37,turn:0,glow:[-40,5]})
// The town under it is pale grey and hardly mauve (photograph 1063), not brown, and the few low clouds are slim.
nights.tokyo.rig={...nights.tokyo.rig,sky:.5,polar:0,ember:{at:-40,light:.31,cloud:.30,pale:.85}}
// The haze over Shanghai holds a little of the light: 10, 12, 17 in the evening pictures.
nights.shanghai.rig={...nights.shanghai.rig,sky:.05}
// Lamps on posts along the road light the middle and leave the banks to themselves.
nights.sydney.sand=[.66,.60,.49]
nights.sydney.rig={...nights.sydney.rig,sky:.005}
// White lamps on the sand of Barcelona: 201, 196, 161 in the middle of 26 pictures of the final, by day 218, 202, 176.
// Over the roofs of the club the sky is black by half past nine; the crowd on the blue shells has the masts in the face (0001, 0010, 0337).
nights.barcelona={plate:33,turn:0,crowd:1.36,glow:[128,8],sun:[128,8],/* (214, 210, 193) in the middle of six photographs of the night, ours was (209, 200, 175) */sand:[.64,.772,.755],rig:{sun:0,sky:.17,haze:.0004,disc:false,pale:.2},row:'blue',mood:{most:1.4,open:.69,fill:.24,contrast:1.12,sky:.10},floods:floods.barcelona}
// Cascais rides on the Saturday from nine, and in June the last light stands over the Atlantic until ten: a clear sky, deep blue down to a pale
// rim behind the stand, and the pines black before it. The lens is shut for the lamps: white troughs lie at 215 and the lawn at 129, 147, 80
// in four photographs, and with the lens wide open the lawn was as yellow as a lemon.
nights.cascais={plate:33,turn:0,/* 120, 103, 99 in the middle of the crowd on 0019 */crowd:2.1,glow:[128,8],sun:[128,8],rig:{sun:0,sky:.13,haze:.0004,disc:false,pale:.2},row:'blue',mood:{most:1.4,open:.62,fill:.22,contrast:1.14,sky:.05,balance:[.995,1,.985]},floods:floods.cascais}
// Calgary under its lamps in September, an hour after the sun has gone behind the mountains: the west still has a rim of light.
nights.calgary={...nights.cascais,crowd:1.5,glow:[72,6],sun:[72,8],rig:{...nights.cascais.rig,sky:.24},mood:{...nights.cascais.mood,balance:[1,1,1]},floods:floods.calgary}
// Monaco rides its Grand Prix half an hour after the sun has gone behind the Tete de Chien. In the photographs of those evenings the sky is
// deep blue with the last light under thin cloud over the hill, the town a dark slope full of windows, and the ring the only bright thing.
// The public at the wall and in the stands wears white and has the masts full in the face: 225 in a shirt, 190 on a forehead (0059).
nights.monaco={plate:62,turn:0,crowd:2.35,sun:[124,10],sand:[.715,.722,.60],dusk:true,rig:{sun:0,sky:.50,haze:.0004,disc:false,pale:.84},row:'blue',mood:{most:1.4,open:.62,fill:.26,contrast:1.12,sky:.28,balance:[.955,1,1.05],canopy:[2.6,2.8,2.6,.02]},floods:floods.monaco}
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
export const dampOf=(c:Course)=>c.night?0:spotFor(c)?.damp??0
