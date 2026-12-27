// The horses that the other three bring to the final where everybody rides everybody's horse.
// They are the best horses of the ten best riders of an open class (web/show.ts), and each of
// them goes in a way of its own: somebody who has ridden it for years knows it, and the three
// strangers have one look at it. The figures are those of content/horse.ts, and the ride goes by them:
// under the same scripted rider at 1.45 m they are clear in 54 (Marengo) to 90 (Fontane) of 100.
import {tr} from '../../content/text'
import {neutral,type Mount} from '../../content/horse'
import type {Horse as Wear} from '../../content/wardrobe'

export type Guest={name:string,look:number,wears:Partial<Wear>,mount:Mount,says:string}
const m=(power:number,scope:number,care:number,courage:number,temper:number,stamina:number,stride:number,trust:number):Mount=>({...neutral,power,scope,care,courage,temper,stamina,stride,trust})
export const guests=():Record<string,Guest>=>({
 Fontane:{name:'Fontane',look:0,wears:{coat:'bright'},mount:m(78,82,76,74,42,62,54,70),says:tr`Honest. Does what you ask, and no more.`},
 Kestrel:{name:'Kestrel',look:1,wears:{coat:'steel'},mount:m(90,90,42,92,66,60,78,60),says:tr`Brave and strong. Touches a pole and does not mind.`},
 Zilver:{name:'Zilver',look:3,wears:{coat:'dapple'},mount:m(74,84,82,66,20,70,40,66),says:tr`Cold and careful. Needs your leg all the way round.`},
 Marengo:{name:'Marengo',look:2,wears:{coat:'chestnut'},mount:m(84,72,78,62,90,58,30,56),says:tr`Hot. Wants to go quicker from fence to fence.`},
 Harrier:{name:'Harrier',look:4,wears:{coat:'liver'},mount:m(68,86,56,78,60,82,88,64),says:tr`A very long stride. Leave one out, or wait for it.`},
 Nordan:{name:'Nordan',look:3,wears:{coat:'skewbald'},mount:m(92,74,52,70,14,86,36,68),says:tr`Lazy and very strong. A soft leg does nothing.`},
 Copperhead:{name:'Copperhead',look:2,wears:{coat:'flaxen'},mount:m(90,80,88,46,86,56,44,46),says:tr`Quick, careful and nervous. Sit still and look ahead.`},
 'Banshee Bay':{name:'Banshee Bay',look:0,wears:{coat:'darkbay'},mount:m(82,88,94,30,58,60,50,42),says:tr`Hates to touch a pole. Shy of what it does not know.`},
 Romero:{name:'Romero',look:1,wears:{coat:'black'},mount:m(76,92,70,88,74,64,66,72),says:tr`Bold and hot. Takes hold as soon as it lands.`},
 Alpenglow:{name:'Alpenglow',look:5,wears:{coat:'bayroan'},mount:m(66,78,90,58,34,74,58,62),says:tr`Light and careful, and never in a hurry.`}
})
