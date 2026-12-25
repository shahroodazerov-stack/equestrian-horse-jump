// How dark the shade of a stand is in each arena, and whether a ride begins in it.
//   npx tsx tools/light/shade.ts              all 32 by day
//   npx tsx tools/light/shade.ts evening      at six
//   npx tsx tools/light/shade.ts rome         the free sides of one place, for the row in web/light/places.ts
//
// left: the light on level ground in the shade beside that in the sun, sky and what the
// cloth of a roof lets through. gate: the part of the first forty metres that lies in the
// sun, ring: the part of the whole ring. The stands are walls of about their height, as
// in tools/assets/places/evening.ts, so the last two are good to a tenth.
import {existsSync,readFileSync} from 'node:fs'
import {hours,stops,visit} from '../../content/circuit'
import {schooling} from '../../content/courses'
import {surveyed} from '../../content/grounds'
import {shadeOf,limits} from '../../web/light/shade'
import {eveningSpot,spotOf} from '../../web/light/places'
const {sin,cos,tan,abs,hypot,PI}=Math,rad=PI/180
const tops:Record<string,number>={soers:16,spruce:20,anglesea:23,iron:14.6,gradoni:8,terrace:4,canopy:12.5,canvas:11.5,timber:12.5,markopoulo:18.5}
export function reach(site:number){
 const stop=stops[site],file='public/places/'+stop.place+'.json'
 if(!stop.place||!existsSync(file))return
 const d=JSON.parse(readFileSync(file,'utf8')),n=d.grid
 const ground=(x:number,z:number)=>{const k=(n-1)/(2*d.half),i=Math.min(n-1,Math.max(0,Math.round((x+d.half)*k))),j=Math.min(n-1,Math.max(0,Math.round((z+d.half)*k)));return d.relief[j*n+i]/10}
 const walls:number[][]=[]
 for(let j=0;j<4;j++){const s=stop.sides?.[j]??{},h=tops[(s as {stand?:string}).stand??(s as {roof?:string}).roof??'']??(j===2||(s as {open?:boolean}).open?1.2:7.5),l=j%2?60:45,e=j%2?49:64
  walls.push(j===0?[-l,-e,l,-e,h]:j===1?[-e,-l,-e,l,h]:j===2?[-l,e,l,e,h]:[e,-l,e,l,h])}
 for(const b of d.buildings){const p=b.p,top=(b.y??0)+b.h;for(let i=0,m=p.length/2;i<m;i++){const k=(i+1)%m;if(Math.min(hypot(p[2*i],p[2*i+1]),hypot(p[2*k],p[2*k+1]))<340)walls.push([p[2*i],p[2*i+1],p[2*k],p[2*k+1],top])}}
 const trees:number[][]=[];for(let i=0;i<d.trees.length;i+=5){const [x,y,z,h]=d.trees.slice(i,i+5);if(hypot(x,z)<200&&h>4)trees.push([x,z,y+h,.3*h])}
 const [u0,v0]=schooling.spawn,yaw=schooling.yaw
 return (right:number,high:number)=>{
  const u=sin(right*rad),v=-cos(right*rad),rise=tan(high*rad)
  const lit=(x:number,z:number)=>{
   for(const [x0,z0,x1,z1,h] of walls){const ex=x1-x0,ez=z1-z0,det=u*ez-v*ex;if(abs(det)<1e-6)continue;const t=((x0-x)*ez-(z0-z)*ex)/det,s=((x0-x)*v-(z0-z)*u)/det;if(t>0&&s>=0&&s<=1&&h>t*rise)return 0}
   for(let t=60;t<650;t+=22)if(ground(x+u*t,z+v*t)>t*rise+.5)return 0
   for(const [tx,tz,h,r] of trees){const t=(tx-x)*u+(tz-z)*v;if(t>0&&abs((tx-x)*v-(tz-z)*u)<r&&h>t*rise)return .35}
   return 1
  }
  let gate=0,g=0,ring=0,r=0
  for(let a=0;a<=40;a+=4)for(const b of [-4,0,4]){gate+=lit(u0+a*sin(yaw)+b*cos(yaw),-(v0+a*cos(yaw)-b*sin(yaw)));g++}
  for(let x=-39;x<=39;x+=13)for(let z=-54;z<=54;z+=13.5){ring+=lit(x,z);r++}
  return {gate:gate/g,ring:ring/r}
 }
}
const word=process.argv[2],site=word?stops.findIndex(s=>s.place===word):-1
if(site>=0){
 const free=reach(site)!,rows:[number,number,number,number][]=[]
 for(let right=-180;right<180;right+=10)for(const high of [24,28,32,36,42,50]){const {gate,ring}=free(right,high);rows.push([right,high,gate,ring])}
 for(const r of rows.sort((a,b)=>b[2]+b[3]-.01*b[1]-(a[2]+a[3]-.01*a[1])).slice(0,16))console.log(`right ${r[0]}  high ${r[1]}  gate ${r[2].toFixed(2)}  ring ${r[3].toFixed(2)}`)
}else for(let i=0;i<stops.length;i++){
 const late=word==='evening';if(late&&!hours(i).includes('evening'))continue
 const spot=late?eveningSpot(i):spotOf(i);if(!spot?.sun)continue
 // Behind a thin cloud the sun is weak and shade hardly dark, as it should be.
 const left=shadeOf(visit(schooling,i,0,!!stops[i].sand,false,late)),f=reach(i)?.(...spot.sun),veiled=spot.rig?.disc===false,out=left&&(left.left<limits[0]||!veiled&&left.left>limits[1])
 console.log((stops[i].place??stops[i].scene).padEnd(12),'left',left?left.left.toFixed(2):' -  ',veiled?'cloud':'     ',out?'OUTSIDE':'       ','gate',f?.gate.toFixed(2),'ring',f?.ring.toFixed(2),f&&f.gate<.7?'BEGINS IN SHADE':'')
}
