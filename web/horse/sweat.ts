// How wet he is from his own work. The core says what he has spent (state 12: about .17 to
// .30 after a round in the ring, .36 after ten minutes' worth of country), the place says
// how warm it is there in the month of its show, the sky how much sun lies on him. Nothing
// is remembered, so a seek shows the same horse, and what has been sweated does not dry.
//  x  wet    0 dry, .1 the first damp hairs, .7 after a short round indoors, .87 at the end of a warm one, 1 he streams
//  y  lather 0 none, 1 white where leather or thigh rubs
//  z  blown  how far the nostrils stand open and red
import type * as T from 'three'
import {clip} from '../mesh'
import {climateOf,placeOf} from '../../content/climate'
import {conditionsOf} from '../light/conditions'
import type {Course} from '../../content/courses'

// Degrees at the hour of riding, usual for the month in content/climate.ts, with some more
// where the air is damp and sweat does not dry.
const degrees:Record<string,number>={
 athens:32,aachen:22,calgary:17,dublin:18,rome:22,monaco:27,doha:27,london:22,hickstead:19,versailles:24,chantilly:21,labaule:16,hamburg:13,
 stockholm:17,stgallen:20,rotterdam:17,falsterbo:17,wellington:28,miami:30,newyork:22,mexico:21,rio:28,shanghai:21,tokyo:21,sydney:20,alula:18,
 sttropez:24,cascais:21,vejer:18,barcelona:22,alps:12,jungle:29,shore:11,autumn:12,blossom:9,lavender:24,heather:16,bluegrass:17
}
// What a stride costs him in sweat here: 1 on a mild day, .8 in a hall in winter, 1.4 in the sun of Florida.
export function warmth(c:Course|null|undefined){
 if(!c)return 1
 const climate=climateOf(c),w=conditionsOf(c);if(climate?.hall)return .80
 const day=clip((w.hour-6.5)/3)*clip((20-w.hour)/3),feels=(degrees[placeOf(c)??'']??19)+(c.night?-3:4.5*(1-w.cloud)*day)-2*clip(w.rain*2)-.25*w.wind[0]
 return .42+.029*Math.max(6,feels)
}
const soft=(x:number)=>{const t=clip(x);return t*t*(3-2*t)}
export function sweated(s:ArrayLike<number>,c:Course|null|undefined,out:{set(x:number,y:number,z:number):unknown}){
 // A round of 70 seconds counts 1. The country runs slower on the same number and lasts longer.
 // A short round in a hall is over at a load of .5, and there he was .35 wet, which no eye can see on a bay. Now it shows from the
 // sixth fence and is plain at the last one, and what is left up to 1 belongs to the country.
 const load=s[12]/(c?.mode===2?.15:.25)*warmth(c),wet=.87*(1-Math.exp(-Math.pow(load/.38,1.7)))+.13*soft(load-.95)
 // Nobody rides in cold: from the practice ring he brings the first damp hairs.
 out.set(Math.max(wet,.10*Math.min(1.2,warmth(c))),soft((load-.28)/1.2),soft((load-.12)/.6))
}
