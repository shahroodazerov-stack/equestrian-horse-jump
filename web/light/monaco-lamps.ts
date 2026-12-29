// Port Hercule after sunset, beside photographs of its Grand Prix nights (0085 and 0114 in docs/venues/monaco.md): the sand
// lies white under the lamps on truss, and all round it people sit in light of another kind. Warm bulbs under the parasols and behind
// the fronts of the arches, red gels and white table lamps on both floors of the pavilion, amber on the posts of the road.
import type {LampOf} from '../engine/render/lamps'

type P=[number,number,number]
const line=([x0,z0]:readonly [number,number],[x1,z1]:readonly [number,number])=>{const L=Math.hypot(x1-x0,z1-z0),dx=(x1-x0)/L,dz=(z1-z0)/L;return {L,at:(u:number,y:number,o:number):P=>[x0+dx*u-dz*o,y,z0+dz*u+dx*o]}}
const wall=[[13,-18],[15.5,-9],[20,0],[25,8],[28.5,17],[31,27],[33.5,38],[35,50],[37,66],[38,92]] as const,up=3.5
const red:P=[1,.17,.13]
// No two bulbs of a caterer are equally old.
const uneven=(i:number)=>{const s=Math.sin(i*127.1+3.7)*43758.5453;return .72+.56*(s-Math.floor(s))}
export const evening=():LampOf[]=>{
 const out:LampOf[]=[],put=(at:P,power:number,more:Partial<LampOf>)=>out.push({at,power:power*uneven(out.length),size:.35,reach:12,...more})
 // Under the parasols of the restaurants at the foot of the wall.
 // On the evening of the final a bank of seats stands there, and the masts shine on it from over the sand: white shirts, light hair (0059).
 for(const [x,z,ax,az] of [[1,6,17,9],[5,24,24,27],[9,44,28,46]] as const)out.push({at:[x,11,z],aim:[ax,1.6,az],power:.36,beam:60,field:110,kelvin:5400,size:.6,reach:34})
 // What goes over the wall falls on the upper seats beyond the tent.
 out.push({at:[12,12,46],aim:[52,6,70],power:1.0,beam:44,field:78,kelvin:5400,size:.6,reach:70})
 // The fronts under the four flat arches: what one sees of the public there is their outline.
 for(const [a,b] of [[2.2,24.2],[33.4,56.2],[65.6,86.8]] as const){let s=0;for(let i=1;i<wall.length;i++){const f=line(wall[i-1],wall[i]);for(let u=0;u<f.L;u+=3.6)if(s+u>a+1.2&&s+u<b-1.2)put(f.at(u,2.0,-2.0),.0040,{kelvin:2850,reach:9});s+=f.L}}
 // The pavilion. Below, red lamps on the floor against the cloth and only a little warm white over the tables on the right (0062).
 for(const [u,o,p] of [[8.4,-8.8,1.2],[12.6,-9.2,.9],[17.2,-9.0,.6]] as const)put([27.2-u,1.3,61.9-o],.0300*p,{tint:red,reach:10});put([27.2-18.4,3.0,61.9+3.2],.0110,{kelvin:2900,reach:9})
 // Above, red stands against the cloth of the left half alone (0059); on the right hang two chandeliers, and the cloth there is warm white.
 for(const [u,o,p] of [[1.0,-3.0,1.2],[1.4,-8.6,1.5],[5.8,-12.4,1.3],[9.6,-12.4,.8]] as const)put([27.2-u,4.9,61.9-o],.0400*p,{tint:red,reach:12});for(const [u,o,y] of [[12.9,-4.8,7.5],[18.0,-8.2,5.4]] as const)put([27.2-u,y,61.9-o],.0110,{kelvin:2850,reach:9})
 // The lamps on the truss beside the gate stand open to the back: white rails, the hem of the tent and the first tables have it from them.
 for(const [x,z,ax] of [[-4,34,20],[30,38,14]] as const)out.push({at:[x,11,z],aim:[ax,5.0,61],power:1.25,beam:46,field:88,kelvin:5400,size:.6,reach:52})
 // The boards on the masts shine on their own truss first: it stands white against the dark houses (0059).
 for(const [x,z,h,way] of [[1.4,61.6,11.4,2.5],[30.4,58.2,11.4,-2.4]] as const)out.push({at:[x+.9*Math.sin(way),h+1.0,z+.9*Math.cos(way)],aim:[x,h-7,z],power:.0125,beam:70,field:150,kelvin:5600,size:.6,reach:11})
 for(const [t,y,o,n,power] of [[line([20.6,-9.6],[39.4,43.4]),up+6.95,1.6,5,.0150],[line([-12.7,20.6],[-24.2,-6.6]),11.2,-6.6,1,.0125]] as const)for(let i=0;i<n;i++){const u=n>1?t.L*(i+.55)/5.2:t.L*.70;out.push({at:t.at(u,y+1.0,o+.9),aim:t.at(u,y-6,o),power,beam:70,field:150,kelvin:5600,size:.6,reach:10})}
 // The way into the ring is lit from inside like a shop window.
 for(const o of [-2.6,-6.8])put([27.2-4.1,2.5,61.9-o],.0064,{kelvin:2150,reach:8})
 // The house at the other end.
 const h=line([-24.6,-9.2],[-5.6,-18.2]);for(const u of [2.6,7.8,13,18.2]){put(h.at(u,2.7,-2.4),.0066,{kelvin:2800,reach:9});if(u<14)put(h.at(u,6.6,-3.4),.0330*(u<5?1.5:.6),{tint:red,reach:11});put(h.at(u,6.2,-1.0),.0085,{kelvin:2900,reach:8})}
 // The great stand over the road: a bank of red under the ridge of every second bay, and white over each row of tables.
 const g=line([20.6,-9.6],[39.4,43.4]);for(let i=0;i<8;i++){const u=g.L*(i+.5)/8;if(i!==2&&i!==5)put(g.at(u,up+4.5,-9.5),.040*[1.3,.7,0,1.4,.8,0,1.5,.9][i],{tint:red,reach:14,size:.6});put(g.at(u+1.4,up+4.2,-2.6),.0190,{kelvin:3000,reach:12})}
 // Sodium on the posts of the road.
 for(const [x,z] of [[14.6,-12.2],[21.8,3.2],[29.6,24],[33.4,45.5],[-31.5,-20],[-16.5,26.8]] as const)out.push({at:[x,11,z],aim:[x+2,0,z],power:.055,beam:120,field:170,kelvin:2300,size:.6,reach:40})
 return out
}
// The path that climbs through the wood under the ramparts: the lamps of `posts` in web/arena/real/condamine.ts.
export const path=[[-101,36.3,-148.5,7.4,1.2],[-79,32.7,-126.1,7,1.1],[-60,37.9,-131.3,6.7,1.2],[-41,31.3,-126.8,7.8,.9],[-19,39.5,-133.6,7.3,1.1],[2,32.8,-129.4,7.5,1],[21,39.3,-134.6,7.9,1.1],[43,37.9,-135.8,6.7,.9]] as const
