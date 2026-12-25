// What goes on around a ride, for everybody who looks on: the public, the people in the lane,
// the sound. The shots write it down with every picture, and nobody has to know their clocks.
//   lane     he comes down the lane behind the gate, seconds since one sees him
//   enters   he is out of the dark and in the light of the ring
//   named    the picture has his name, and the loudspeakers have said it
//   bows     he greets the jury
//   names    the prize-giving, while they are called
//   hymn     for the winner, everybody stands
//   lap      the lap of honour
export type Part='lane'|'enters'|'named'|'bows'|'names'|'hymn'|'lap'
// `greeted` is how long ago the rider on the lap waved to the stand, and `seen` how long ago he
// came out of the lane into the light. `saluted` stays when the ride begins: he has greeted the jury
// just before it.
export const scene:{part?:Part,age:number,greeted:number,seen:number,saluted:boolean}={age:0,greeted:Infinity,seen:Infinity,saluted:false}
let from=0,lit=0
// `clock` are the seconds of the shot. A part that goes on keeps its beginning.
export function goes(part:Part|undefined,clock=0){
 if(part==='lane'||!scene.part||clock<lit)lit=clock
 if(scene.part!==part||clock<from){scene.part=part;from=clock;scene.greeted=Infinity}
 if(part)scene.saluted=part==='bows'
 scene.age=clock-from;scene.seen=part?clock-lit:Infinity
}
