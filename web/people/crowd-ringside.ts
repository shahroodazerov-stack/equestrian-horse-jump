// Who works round the ring and not in it: the crew on their chairs behind the rail, whoever works a camera, photographers,
// stewards. An arena puts them down with a role (web/arena/real/ringside.ts); here they get their clothes and what they do.
import {cast,type Person,type Role} from '../crowd'
import {stops} from '../../content/circuit'
import type {Guest} from './crowd-parties'
import {uniform} from './crowd-lane'

const {floor}=Math,old=['b07','m02','m05','b05'] as const
// Officials of a show under a roof. Those of the library have a straw hat on, and nobody keeps that on in a hall.
const bare=['b01','w04','b05','w02','b02','w01','b04','w03'] as const,roofed=(site:number|undefined)=>site!==undefined&&['hall','glass'].includes(stops[site].scene)
const works=new Set<Role>(['crew','lens','staff','tv','veteran'])
export const isAtWork=(p:Person)=>!!p.role&&works.has(p.role)
export function ringsideOf(p:Person,site:number|undefined,i:number):Guest{
 const k=floor(p.phase*97)+i,sit=!p.stand,base={...p,sheet:'standing' as const,stand:true,mirror:k%2===1,tilt:0,packed:0,sky:1,follow:.55+.5*(p.phase*3.7%1)}
 // Six in ten of them are over eighty: white hair under a peaked cap, scarlet above and black below, whoever it is.
 if(p.role==='veteran')return {...base,who:cast.official[k%3],scan:old[k%old.length],cloth:0xa3222a,dressed:{top:0xa3222a,legs:0x17181b,cloth:0xa3222a},mane:k%4?0xb9b6b0:0x8d8a85,wears:k%3?['cap','badge']:['cap','glasses'],hat:[0x15171d,0x15171d],follow:.6}
 // Whoever sits has a chair of the arena under them and gets up when a rail falls.
 if(p.role==='crew')return {...base,who:cast.crew[k%2],...uniform(site,k),job:sit?'crew':'hand',has:'seat'}
 // Television wears black.
 if(p.role==='tv')return {...base,who:cast.crew[k%2],figure:'standing'+cast.crew[k%2],cloth:[0x1a1c1f,0x23262b,0x191a1c,0x2a2c33][k%4],job:sit?'crew':'waits',has:'seat',follow:1.05}
 if(p.role==='lens'){const who=cast.lens[k%3];return {...base,who,figure:'standing'+who,cloth:0xcfccc3,job:sit?'kneels':'press',follow:1.2}}
 // Only the crew has learned to sit: a steward on a chair is one of them in a white shirt.
 if(sit)return {...base,who:cast.crew[k%2],figure:'standing'+cast.crew[k%2],cloth:[0xe6e2d6,0x1f2a44,0xd9d5c8][k%3],job:'crew',has:'seat'}
 const who=cast.official[k%3];if(roofed(site)){const scan=bare[k%bare.length],coat=[0x17181b,0x1d2436,0x22242a,0x2b2d33][k%4];return {...base,who,scan,cloth:coat,dressed:scan==='b04'?{cloth:coat}:{top:coat,cloth:coat},job:'waits',follow:.9}}
 return {...base,who,figure:'standing'+who,cloth:0xcfccc3,job:'waits',follow:.9}
}
