import {outer,behind,seat,houses,at} from '/home/user/equestrian-horse-jump/web/arena/rome-ground'
const C=[58.9,-112.39],dx=19.84-58.9,dz=-66.84+112.39,n=Math.hypot(dx,dz),d=[dx/n,dz/n],R=[-d[1],d[0]],f=3350
// where the ray through px meets the line that runs `off` metres outside the hedge, on the side of the clock house
function hit(px:number,off:number){let v=[d[0]*f+R[0]*(px-699.5),d[1]*f+R[1]*(px-699.5)];const l=Math.hypot(v[0],v[1]);v=[v[0]/l,v[1]/l];let best=0
 for(let t=70;t<260;t+=.1){const x=C[0]+v[0]*t,z=C[1]+v[1]*t,o=outer.near(x,z).out;if(o>off&&x<-25){best=t;break}}
 const p=[C[0]+v[0]*best,C[1]+v[1]*best];return {p,z:(p[0]-C[0])*d[0]+(p[1]-C[1])*d[1],s:outer.near(p[0],p[1]).s}}
const show=(name:string,off:number,list:[number,number][])=>console.log(name.padEnd(16),off,list.map(([x,y])=>{const h=hit(x,off);return `${x}: ${(8.92+(430-y)/3350*h.z).toFixed(2)} (s${h.s.toFixed(0)} z${h.z.toFixed(0)})`}).join('  '))
show('hedge2 foot',-.1,[[480,585],[600,591],[740,602],[860,604],[1100,617]])
show('hedge2 top',.4,[[480,560],[600,566],[660,568],[740,570.5],[800,573],[900,577],[960,578.5],[1060,583],[1150,588],[1250,593]])
show('sit edge d3',3,[[740,561],[820,565],[960,573],[1130,580],[1200,583],[1290,588]])
show('sit edge d5',5,[[740,561],[820,565],[960,573],[1130,580],[1200,583],[1290,588]])
for(const [s,t,n] of [[-15.9,70.2,'corner']] as any){const [x,z]=at(s,t),q=(x-C[0])*d[0]+(z-C[1])*d[1];console.log(n,q.toFixed(1),[['cornice',280],['band',358.7],['arch top',399],['parapet',250],['roof line low',453]].map(([k,y]:any)=>k+' '+(8.92+(430-y)/3350*q).toFixed(2)).join('  '))}
console.log(houses.clock)
