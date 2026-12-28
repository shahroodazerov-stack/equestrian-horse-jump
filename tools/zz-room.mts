import {coursesAt} from '../content/circuit'
import {floorAt,inside,roomAt} from '../content/small'
import {cut,shortened} from '../content/jumpoff'
for(const site of [1,2,3,10,14,16]){const f=floorAt(site)
 for(const c0 of coursesAt(site))for(const c of [c0,...shortened(c0)?[cut(c0)]:[]]){let a=9e9,b=9e9,pa=[0,0],pb=[0,0];for(const p of c.route){const i=inside(f,p[0],-p[1]),r=roomAt(f,p[0],-p[1]);if(i<a){a=i;pa=p as number[]}if(r<b){b=r;pb=p as number[]}}
  const mx=Math.max(...c.route.map(p=>Math.abs(p[0])));const x=mx>f.half-3
  if(b<1.6||a<2||x)console.log(site,c.id,'rail',a.toFixed(1),pa.map(v=>v.toFixed(1)).join(),'isle',b.toFixed(1),pb.map(v=>v.toFixed(1)).join(),x?'maxx '+mx.toFixed(1)+' half '+f.half:'')}
}
