// The light of each arena: one row for each place, in the order of
// content/circuit.ts. Arenas wrote a sentence for every place in moods.md, and
// this table is what became of it. It holds for a ride by day without rain.
// When it rains, web/light/skies.ts brings its own sky, and an evening class
// keeps the golden hour of its place.
import {stops} from '../../content/circuit'
import type {Course} from '../../content/courses'
import type {Rig} from '../photo-sky'
import type {Mood,MoodName} from './moods'
import {skyKind} from './skies'

export type Spot={
 plate:number                      // which photographed sky, see content/skies.json
 turn?:number                      // degrees that its clouds are turned away from the sun, clockwise from above
 sun?:[number,number]              // where the sun stands: degrees to the right of straight ahead, degrees of height. Without it the survey says
 rig?:Partial<Rig>                 // light that differs from the row of the plate
 clouds?:[number,number]|false     // share of the ground in their shade, and how much sun they take
 dust?:number                      // times the haze between the stands
 row?:MoodName                     // how the vision engineer balances it, and
 mood?:Partial<Mood>               // what is different here
 lamps?:boolean                    // the lamps of the stands are lit by day
 damp?:number                      // the ground is still damp from the night. Only the picture knows it
}
type Three=[number,number,number]
const s=(sun:number,tint:Three,sky:number,exposure:number,haze:number,more:Partial<Rig>={}):Partial<Rig>=>({sun,tint,sky,exposure,haze,disc:sun>2,...more})
export const spots:Record<string,Spot>={
 // Hard white light at eleven, almost no cloud.
 athens:{plate:0,rig:s(5.9,[1.03,1,.94],.92,1.34,.0003),clouds:[.20,.60],mood:{contrast:1.13,balance:[1.02,1,.975],fill:.68}},
 // High thin cloud: a soft sun, the whole bowl evenly lit.
 aachen:{plate:10,rig:s(3.6,[1.05,1,.90],1.95,1.30,.0004),clouds:[.44,.34],mood:{fill:.80,contrast:1.04,sky:.9,balance:[1.03,1,.965]}},
 // The sun is low on the left, behind the mountains it is cold.
 calgary:{plate:2,sun:[-66,24],rig:s(5.3,[1.24,1,.58],.92,1.62,.00026,{polar:.3}),clouds:false,row:'late',mood:{fill:.42,cool:.09}},
 // A shower has passed. Dark cloud over the town, and the sun is through.
 dublin:{plate:30,rig:s(4.8,[1.12,1,.78],1.0,1.40,.0005,{polar:0}),clouds:[.50,.75],damp:.30,mood:{contrast:1.08,open:1.42,fill:.74,balance:[1.01,1,.985]}},
 // Six in the evening under the pines.
 rome:{plate:25,sun:[146,19],rig:s(5.2,[1.30,.99,.52],.80,1.62,.00055,{polar:0}),clouds:[.40,.62],dust:2.4,row:'late',lamps:true,mood:{fill:.45,balance:[1.06,1,.90]}},
 // Winter daylight under glass, clear and a little cold.
 glass:{plate:5,row:'midday',rig:{sun:4.2,tint:[1.0,1,.98],sky:1.35},dust:2.2,mood:{fill:.36,open:1.06,balance:[.985,1,1.03]}},
 // Two o'clock by the sea. The glare comes from the left.
 monaco:{plate:6,rig:s(5.7,[1.03,1,.95],1.30,1.24,.0004,{polar:.8}),clouds:false,mood:{open:1.26,contrast:1.10,balance:[1.0,1,1.0],fill:.72}},
 // Twenty minutes after sunset. web/light/nightfall.ts lights the ring.
 doha:{plate:33,rig:{sun:0,sky:.36,haze:.0008,disc:false,polar:0},row:'blue',mood:{open:.86,contrast:1.12,balance:[.97,1,1.06]}},
 // The house lights are down. web/light/nightfall.ts.
 hall:{plate:5,row:'final',mood:{balance:[.945,1,1.10],open:.95}},
 // Rain clouds that open: silver, and everything still shines.
 london:{plate:17,turn:150,rig:s(1.9,[1.0,1,1.0],2.2,1.50,.0009,{polar:0}),clouds:[.40,.45],damp:.74,lamps:true,row:'grey',mood:{contrast:1.24,colour:1.02,balance:[.955,1,1.09]}},
 // A big sky, and its shadows run over the Downs.
 hickstead:{plate:1,sun:[-122,38],rig:s(5.3,[1.05,1,.90],1.12,1.34,.00044,{polar:.15}),clouds:[.50,.75]},
 // Haze over the canal and a low sun straight ahead.
 versailles:{plate:34,sun:[34,17],rig:s(2.7,[1.18,1,.70],1.95,1.36,.0026,{polar:0,mist:.35}),clouds:false,dust:5,mood:{fill:.86,calm:.32,contrast:.96,colour:.86,open:1.12,sky:1,balance:[1.045,1,.95]}},
 // Five o'clock from behind the right shoulder, and stone as warm as bread.
 chantilly:{plate:15,sun:[128,23],rig:s(5.3,[1.19,1,.66],.95,1.45,.0004,{polar:.5}),clouds:false,row:'late',mood:{fill:.50,balance:[1.045,1,.93]}},
 // A fresh morning, with a thin white veil high up.
 labaule:{plate:35,sun:[-64,33],rig:s(4.8,[1.0,1,.97],1.45,1.32,.00035,{polar:.5}),clouds:[.30,.30],mood:{balance:[.99,1,1.01],contrast:1.12,fill:.70,open:1.27,sky:1}},
 // Broken cloud, and sun and shade by turns.
 hamburg:{plate:22,rig:s(4.4,[1.05,1,.90],1.75,1.40,.00044,{polar:.1}),clouds:[.52,.75],mood:{colour:1.16,leaf:.12,balance:[1.01,1,.97]}},
 // The evening sun of the north runs along the ring.
 stockholm:{plate:23,sun:[-98,26],rig:s(5.2,[1.36,.97,.46],.86,1.70,.00035,{polar:0}),clouds:false,row:'late',mood:{fill:.42,cool:.10,balance:[1.03,1,.96]}},
 // Alpine air after rain.
 stgallen:{plate:14,sun:[-96,42],rig:s(5.7,[1.02,1,.96],.95,1.34,.00018,{polar:.6}),clouds:[.36,.74],mood:{contrast:1.20,colour:1.14,balance:[.995,1,1.0]}},
 // Grey and pearl, with one bright band ahead.
 rotterdam:{plate:36,turn:-62,rig:s(.8,[1.02,1,.98],2.7,1.46,.0008,{polar:0}),clouds:false,damp:.22,row:'grey',mood:{contrast:1.06,colour:.98,balance:[1.0,1,1.02]}},
 // Half past eight in July: the sun lies almost on the sea.
 falsterbo:{plate:37,sun:[84,15],rig:s(4.6,[1.34,.93,.60],1.0,1.66,.0006,{polar:0}),clouds:false,row:'late',mood:{fill:.55,balance:[1.05,.975,1.01],contrast:.98}},
 // Winter sun over Florida, without a cloud.
 wellington:{plate:16,rig:s(5.5,[1.08,1,.84],1.0,1.40,.00035,{polar:.7}),clouds:false,mood:{balance:[1.03,1,.96]}},
 // The sun comes up out of the ocean: peach, and turquoise above.
 miami:{plate:38,sun:[82,12],rig:s(4.7,[1.34,.95,.58],1.10,1.60,.0005,{polar:0}),clouds:false,row:'late',lamps:true,mood:{fill:.60,cool:.0,balance:[1.02,.99,1.0]}},
 // Late in September: a deep clear blue, the towers gold on one side.
 newyork:{plate:26,sun:[-112,21],rig:s(5.4,[1.18,1,.68],.84,1.52,.0003,{polar:.6}),clouds:false,mood:{contrast:1.15,balance:[1.015,1,.985],fill:.60}},
 // The sun stands almost overhead, and thunderheads build up.
 mexico:{plate:39,sun:[64,62],rig:s(6.2,[1.0,1,.95],.82,1.26,.00045,{polar:.2}),clouds:[.34,.75],mood:{contrast:1.22,fill:.55,balance:[1.04,1,.945]}},
 // Steam over the lagoon, and the mountain fades into it.
 rio:{plate:4,sun:[-124,31],rig:s(3.1,[1.10,1,.80],2.0,1.36,.0022,{polar:0,mist:.42}),clouds:[.40,.40],dust:3,mood:{fill:.80,calm:.10,contrast:1.0,balance:[1.0,1.015,.965]}},
 // White haze without a shadow.
 shanghai:{plate:40,rig:s(.9,[1.06,1,.92],2.8,1.42,.0030,{polar:0,mist:.7}),clouds:false,dust:3,lamps:true,row:'grey',mood:{fill:.50,contrast:.94,colour:.90,balance:[1.03,1,.97],open:1.16}},
 // A still winter morning.
 tokyo:{plate:2,sun:[104,18],rig:s(4.6,[1.08,1,.84],1.25,1.46,.00045,{polar:.7}),clouds:false,mood:{balance:[.965,1,1.06],calm:.20,contrast:1.10,colour:1.0}},
 // Dry heat at four, and dust in the air.
 sydney:{plate:20,sun:[-116,30],rig:s(5.2,[1.18,1,.60],1.15,1.40,.0010,{polar:.2}),clouds:false,dust:4,mood:{balance:[1.075,1,.88],contrast:1.08,colour:1.02}},
 // The last ten minutes of sun on the rock.
 alula:{plate:27,sun:[104,11],rig:s(5.0,[1.50,.90,.36],.74,1.78,.0005,{polar:0}),clouds:false,row:'late',lamps:true,mood:{fill:.55,cool:.13,balance:[1.05,.98,.97]}},
 // The mistral has washed everything clean.
 ramatuelle:{plate:26,turn:180,sun:[84,34],rig:s(5.9,[1.02,1,.96],.90,1.30,.00012,{polar:1}),clouds:false,mood:{contrast:1.22,balance:[.965,1,1.04],colour:1.14}},
 // Sea mist that lifts.
 cascais:{plate:21,rig:s(2.6,[1.03,1,.94],2.3,1.38,.0020,{polar:0,mist:.55}),clouds:[.46,.40],mood:{fill:.72,calm:.20,contrast:1.0,balance:[1.0,1,1.0]}},
 // Two hours before sunset, whitewash and red dust.
 vejer:{plate:24,sun:[68,20],rig:s(5.1,[1.28,.98,.58],1.05,1.50,.0011,{polar:0}),clouds:[.30,.45],dust:4,mood:{fill:.62,balance:[1.07,.985,.92],contrast:1.06}},
 // From gold to rose, with the lamps lit.
 barcelona:{plate:28,sun:[128,18],rig:s(4.8,[1.34,.93,.56],.88,1.70,.0006,{polar:0}),clouds:false,row:'late',lamps:true,mood:{fill:.50,balance:[1.055,.975,.985]}}
}
export const spotOf=(site:number):Spot|undefined=>spots[stops[site]?.place??stops[site]?.scene]
// The row that lights this ride, if one does.
export function spotFor(c:Course):Spot|undefined{
 if(c.land||c.mode===1||c.mode===2||c.circuit?.hour==='evening'||c.circuit?.floodlights)return
 const spot=spotOf(c.circuit?.site??0)
 return spot&&(c.night||!skyKind(c))?spot:undefined
}
export const dampOf=(c:Course)=>c.night?0:spotFor(c)?.damp??0
