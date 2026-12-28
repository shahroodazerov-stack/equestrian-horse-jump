import type {Things} from './core'
// The simulation takes nothing in the ring that reaches further than eight metres. A pond or a bank that does
// is told to it as six smaller ones round its middle. Nothing of it is seen.
const most=8
export const roundThings=(all:Things):Things=>all.flatMap(t=>{
 const [x,v,r]=t;if(r<=most)return [t]
 const out=r-most
 return [...Array(6).keys()].map(i=>[x+out*Math.cos(i*Math.PI/3),v+out*Math.sin(i*Math.PI/3),most] as Things[number])
})
