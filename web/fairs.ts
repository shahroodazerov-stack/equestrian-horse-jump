// What each show brings along: the size of its village, the colours of its
// canvas and where the cameras stand. A park in the middle of a city has no
// field of lorries, and nobody drives onto a beach.
import type {Fair} from './village'
import {stops} from '../content/circuit'

const front:Fair['cameras']=[[-51.5,-66.8,0],[51.2,-66.5,1],[51.8,68.5,0]],gate:Fair['cameras']=[[51.8,68.5,0],[-51.5,68.5,1]]
// Sides with only a rail, and the side of the gate. Athens keeps its old
// collecting ring there.
export const openSides=(site:number)=>[0,1,2,3].map(i=>i===2?site>0:!!stops[site].sides?.[i].open&&!stops[site].sides?.[i].stand)
// How far the buildings on each side reach back from the rail, in metres.
const depth:Record<string,number>={soers:30,spruce:31,anglesea:34,iron:30,gradoni:26,terrace:15,markopoulo:34,shaqab:62,canopy:21,canvas:24,timber:23}
export const clearance=(site:number)=>site===7?[190,62,30,62]:[0,1,2,3].map(i=>{const s=stops[site].sides?.[i];return i===2?30:s?.stand?depth[s.stand]:s?.open?22:s?.roof?depth[s.roof]:site?20:27})
export const fairs:Record<string,Partial<Fair>>={
 athens:{cloth:0xf6f3ea,second:0x4d93c6,timber:0x9a7a52,sand:0xcdb184,cars:46,cameras:gate},
 aachen:{second:0xefe6c4,timber:0x7d5f42,halls:6,shops:5,cameras:gate},
 calgary:{second:0xe9e0cc,timber:0xa06c3f,halls:4,shops:4,cars:70,cameras:front},
 dublin:{second:0xf3efe4,timber:0x80624a,halls:4,shops:2,lorries:3,boxes:0,cars:14,cameras:front},
 rome:{cloth:0xf8f4ea,second:0xd9b27a,timber:0xa27c54,sand:0xcbb088,halls:4,shops:2,lorries:3,boxes:1,cars:12,cameras:gate,rows:[{kind:'pine',h:23,gap:13,off:34,sides:[0,1,3]},{kind:'pine',h:27,gap:17,off:50,sides:[0,1,3]},{kind:'pine',h:22,gap:14,off:38,sides:[2]}],under:.62},
 monaco:{second:0xfaf6ee,timber:0xa9845c,halls:3,shops:1,lorries:3,boxes:1,cars:18,cameras:front},
 doha:{cloth:0xf0e4cb,second:0xd9af64,timber:0x9b7750,sand:0xd3ba8e,halls:4,shops:2,lorries:6,boxes:1,cars:40,cameras:gate},
 london:{second:0xd2b985,timber:0x86674a,halls:6,shops:2,lorries:3,boxes:1,cars:14,cameras:front},
 hickstead:{second:0xe3c26b,halls:5,shops:5,lorries:15,cars:90,cameras:front,rows:[{kind:'olive',h:17,gap:15,off:30,sides:[1]},{kind:'olive',h:15,gap:16,off:19,sides:[0,3]}]},
 versailles:{axis:38,cloth:0xf7f3e8,second:0xd8b45c,halls:4,shops:1,lorries:2,boxes:1,cars:0,cameras:front,rows:[{kind:'olive',h:15,gap:11,off:27,sides:[1,3]}]},
 chantilly:{cloth:0xf7f3e8,second:0xd9b663,halls:4,shops:2,lorries:3,boxes:1,cars:8,cameras:front,rows:[{kind:'olive',h:16,gap:12,off:20,sides:[3]},{kind:'olive',h:18,gap:14,off:31,sides:[1]}]},
 labaule:{second:0xf0ece0,halls:5,shops:3,lorries:6,cars:30,cameras:front,rows:[{kind:'pine',h:14,gap:11,off:18,sides:[0]}]},
 hamburg:{second:0xf3efe4,halls:5,shops:4,lorries:12,cars:60,cameras:front,rows:[{kind:'olive',h:19,gap:15,off:18,sides:[0,3]}]},
 stockholm:{second:0xf2c640,halls:2,shops:2,lorries:3,boxes:1,cars:20,cameras:gate,rows:[{kind:'olive',h:15,gap:12,off:31,sides:[0,1,3]}]},
 stgallen:{second:0xf3efe4,halls:4,shops:3,cars:60,cameras:front,rows:[{kind:'olive',h:14,gap:14,off:19,sides:[0]}]},
 rotterdam:{second:0xf1a24a,halls:5,shops:4,cars:40,cameras:front,rows:[{kind:'olive',h:18,gap:13,off:19,sides:[1]}]},
 falsterbo:{second:0xf4cf5a,halls:5,shops:5,lorries:12,cars:60,cameras:front,rows:[{kind:'pine',h:13,gap:13,off:29,sides:[1,3]},{kind:'pine',h:10,gap:12,off:19,sides:[0]}]},
 wellington:{second:0xf3efe4,halls:5,shops:3,lorries:10,boxes:3,cars:80,palms:true,cameras:front,rows:[{kind:'palm',h:13,gap:9,off:15,sides:[0]},{kind:'palm',h:14,gap:9,off:27,sides:[1,3]}]},
 miami:{cloth:0xfaf7ef,second:0x7cc4c0,timber:0xc2a27a,sand:0xe2d2ae,halls:4,shops:1,lorries:0,boxes:1,cars:0,hedges:false,palms:true,cameras:front,rows:[{kind:'palm',h:9,gap:8,off:15,sides:[0,3]}]},
 newyork:{second:0xd9b25f,halls:4,shops:2,lorries:0,boxes:1,cars:0,cameras:front,rows:[{kind:'olive',h:13,gap:15,off:20,sides:[0]},{kind:'olive',h:14,gap:13,off:18,sides:[3]}]},
 mexico:{second:0xf3efe4,halls:4,shops:2,lorries:5,cars:30,cameras:front,rows:[{kind:'olive',h:17,gap:13,off:20,sides:[0]},{kind:'olive',h:19,gap:13,off:30,sides:[1,3]}]},
 rio:{second:0xf2c94b,halls:4,shops:2,lorries:5,cars:30,palms:true,cameras:front,rows:[{kind:'palm',h:16,gap:10,off:27,sides:[1]},{kind:'palm',h:14,gap:10,off:15,sides:[0,3]}]},
 shanghai:{second:0xe2b65a,halls:4,shops:2,lorries:3,boxes:1,cars:12,cameras:front,rows:[{kind:'olive',h:10,gap:9,off:18,sides:[0]},{kind:'olive',h:14,gap:12,off:29,sides:[1,3]}]},
 tokyo:{field:true,second:0xf3efe4,halls:2,shops:2,lorries:5,cars:16,cameras:front,rows:[{kind:'olive',h:16,gap:12,off:26,sides:[0,1,2,3]}]},
 sydney:{second:0xe8b653,halls:4,shops:3,lorries:10,cars:60,cameras:front,rows:[{kind:'olive',h:19,gap:14,off:30,sides:[1]},{kind:'olive',h:17,gap:15,off:19,sides:[0,3]}]},
 alula:{cloth:0xecd9b4,second:0xb9643c,timber:0x8f5f3c,sand:0xcf9f6f,halls:4,shops:2,lorries:3,boxes:1,cars:10,hedges:false,palms:true,cameras:front,rows:[{kind:'palm',h:10,gap:8,off:27,sides:[1]},{kind:'palm',h:8,gap:7,off:15,sides:[0,3]}]},
 ramatuelle:{cloth:0xfaf6ec,second:0x9fc3d2,timber:0xbf9d74,sand:0xe0cfa9,halls:4,shops:2,lorries:0,boxes:1,cars:0,hedges:false,cameras:front,rows:[{kind:'pine',h:11,gap:13,off:17,sides:[3]}]},
 cascais:{field:true,second:0xefb84f,halls:4,shops:2,lorries:5,cars:30,cameras:front,rows:[{kind:'pine',h:12,gap:11,off:16,sides:[0]},{kind:'pine',h:14,gap:13,off:27,sides:[1,3]}]},
 vejer:{cloth:0xf8f4e8,second:0xe7b04e,halls:4,shops:3,lorries:12,cars:50,cameras:front,rows:[{kind:'olive',h:8,gap:11,off:16,sides:[0,3]}]},
 barcelona:{second:0xecc15c,halls:5,shops:3,lorries:8,cars:40,cameras:front,rows:[{kind:'pine',h:14,gap:12,off:29,sides:[0,2,3]}]}
}
