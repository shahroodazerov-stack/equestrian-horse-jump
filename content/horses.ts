// The horses, one by one. Traits run from 0 to 100, see content/horse.ts, and
// follow the build: long quarters push, a long back carries a long stride, a
// compact horse is quick to turn and quick to boil. None is good at everything:
// each has something you ride for and something you ride around.
import type {CoatId} from './coats'
import type {Traits} from './horse'
// Bred and trusted. What work has taught him comes from the yard.
type Character=Traits&{trust:number}
export type HorseSheet={
 name:string
 look:number    // which of the six bodies in `mounts`
 coat:CoatId
 says:string    // what a rider says who knows this horse
 traits:Character
 price?:number  // for the four that a career has to buy, in dollars
}
const t=(power:number,scope:number,care:number,courage:number,temper:number,stamina:number,stride:number,trust:number):Character=>({power,scope,care,courage,temper,stamina,stride,trust})
export const horses:readonly HorseSheet[]=[
 {name:'Thalia',look:0,coat:'darkbay',traits:t(66,60,60,64,46,68,50,70),
  says:'She will carry you out of a mistake. One. Then it is your turn.'},
 {name:'Orion',look:1,coat:'black',traits:t(84,76,30,80,36,52,68,58),
  says:'He jumps from anywhere and lands in one piece. The poles are your problem.'},
 {name:'Sienna',look:2,coat:'chestnut',traits:t(70,52,82,54,86,66,26,56),
  says:'Sit still. She has already seen it and she is already going.'},
 {name:'Selene',look:3,coat:'dapple',traits:t(86,58,64,62,12,84,42,62),
  says:'You ride every single stride. Then she jumps the stand.'},
 {name:'Mistral',look:4,coat:'buckskin',traits:t(62,88,46,76,74,82,86,54),
  says:'He eats the ground. Six strides are five, and nobody told your hands.'},
 {name:'Vesper',look:5,coat:'seal',traits:t(78,64,90,34,54,58,48,46),
  says:'He would rather die than touch a pole. He would also rather not see the water.'},
 // To buy later.
 {name:'Bellwether',look:3,coat:'fleabitten',price:18000,traits:t(56,58,54,90,20,44,46,86),
  says:'He was doing this before you could ride. Hold the mane and learn something.'},
 {name:'Juniper',look:4,coat:'painted',price:42000,traits:t(80,78,68,42,64,46,64,26),
  says:'All the jump in the world, and no idea yet what it is for.'},
 {name:'Kestrel',look:1,coat:'steel',price:260000,traits:t(90,90,42,92,66,60,78,50),
  says:'Point him at it and he goes. Point him well, because he goes anyway.'},
 {name:'Tinderbox',look:2,coat:'liver',price:340000,traits:t(92,78,88,56,92,60,38,44),
  says:'On her day nobody beats her. You find out in the warm-up whether it is her day.'}
]
// The horse under everybody's first lesson, whatever it looks like: he has done
// this a thousand times and forgives a bad distance. He has a little fire, so
// that he keeps some power of his own under a rider who does not ask for it.
export const schoolmaster:Character=t(95,95,95,90,60,80,57,90)
export const horseNamed=(name:string)=>horses.find(h=>h.name===name)
// The first six stand in the order of `mounts`, so a stock pair finds its traits by number.
export const traitsOf=(mount:number)=>horses[mount]?.traits
