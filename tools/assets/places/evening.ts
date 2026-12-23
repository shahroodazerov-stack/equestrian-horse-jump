// Where the evening sun stands over each surveyed ring. From every bearing a
// late class can have, look along the light past stands, houses, trees and
// hills, and keep the low sun that reaches most of the footing.
// npx tsx tools/assets/places/evening.ts      writes content/evenings.json
import {readFileSync,writeFileSync} from 'node:fs'
import {stops} from '../../../content/circuit'
import {surveyed} from '../../../content/grounds'
const {sin,cos,tan,abs,hypot,PI}=Math,rad=PI/180
const tops:Record<string,number>={soers:16,spruce:20,anglesea:23,iron:14.6,gradoni:8,terrace:4,canopy:12.5,canvas:11.5,timber:12.5,markopoulo:18.5}
const out:Record<string,number[]>={}
stops.forEach((stop,site)=>{
 if(!stop.place||stop.scene==='crescent')return
 const d=JSON.parse(readFileSync('public/places/'+stop.place+'.json','utf8')),{lat,bearing}=surveyed(stop.place),n=d.grid
 const ground=(x:number,z:number)=>{const k=(n-1)/(2*d.half),i=Math.min(n-1,Math.max(0,Math.round((x+d.half)*k))),j=Math.min(n-1,Math.max(0,Math.round((z+d.half)*k)));return d.relief[j*n+i]/10}
 const walls:number[][]=[]
 for(let j=0;j<4;j++){const s=stop.sides?.[j]??{},h=tops[s.stand??s.roof??'']??(j===2||s.open?1.2:7.5),l=j%2?60:45,e=j%2?49:64
  walls.push(j===0?[-l,-e,l,-e,h]:j===1?[-e,-l,-e,l,h]:j===2?[-l,e,l,e,h]:[e,-l,e,l,h])}
 for(const b of d.buildings){const p=b.p,top=(b.y??0)+b.h;for(let i=0,m=p.length/2;i<m;i++){const k=(i+1)%m;if(Math.min(hypot(p[2*i],p[2*i+1]),hypot(p[2*k],p[2*k+1]))<340)walls.push([p[2*i],p[2*i+1],p[2*k],p[2*k+1],top])}}
 const trees:number[][]=[];for(let i=0;i<d.trees.length;i+=5){const [x,y,z,h]=d.trees.slice(i,i+5);if(hypot(x,z)<200&&h>4)trees.push([x,z,y+h,.3*h])}
 let best=[-9,0,0,0]
 for(let az=lat<0?300:235;lat<0?az>=235:az<=308;az+=lat<0?-6:6)for(const e of [13,15,17,20,23]){
  const a=(az-bearing)*rad,u=sin(a),v=-cos(a),rise=tan(e*rad);let lit=0,all=0
  for(let x=-39;x<=39;x+=13)for(let z=-54;z<=54;z+=13.5){
   let open=1
   for(const [x0,z0,x1,z1,h] of walls){const ex=x1-x0,ez=z1-z0,det=u*ez-v*ex;if(abs(det)<1e-6)continue;const t=((x0-x)*ez-(z0-z)*ex)/det,s=((x0-x)*v-(z0-z)*u)/det;if(t>0&&s>=0&&s<=1&&h>t*rise){open=0;break}}
   if(open)for(let t=60;t<650;t+=22)if(ground(x+u*t,z+v*t)>t*rise+.5){open=0;break}
   if(open)for(const [tx,tz,h,r] of trees){const t=(tx-x)*u+(tz-z)*v;if(t>0&&abs((tx-x)*v-(tz-z)*u)<r&&h>t*rise){open=.35;break}}
   lit+=open;all++
  }
  lit/=all;const score=Math.min(lit,.86)-.022*Math.max(0,e-15)-.0006*abs(az-(lat<0?270:275))
  if(score>best[0])best=[score,az,e,lit]
 }
 out[stop.place]=[best[1],best[2]];console.log(stop.place.padEnd(12),'bearing',best[1],'height',best[2],'lit',best[3].toFixed(2))
})
writeFileSync('content/evenings.json',JSON.stringify(out).replaceAll('],','],\n').replace('{','{\n').replace(/}$/,'\n}')+'\n')
