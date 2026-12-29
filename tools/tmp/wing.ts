import {backlot} from '../../tests/rig-canvas'
import * as T from 'three'
import {visit} from '../../content/circuit'
import {coursesAt} from '../../content/circuit'
import {bake,group,withDetail} from '../../web/mesh'
import {design} from '../../web/arena/fences'
import {decorateWing,filler,wingStyle} from '../../web/wings'
import {lorries,lotOf} from '../../web/arena/real/lots'
await backlot()
const site=+process.argv[2],bad=new Map<string,string>(),point=new T.Vector3(),seen=new Set<string>()
for(const track of coursesAt(site)){const c=visit(track,site,0,false)
 for(const g of c.g){if(!wingStyle(c,g))continue;const own=design(c,g)!,lot=lotOf(own)!,key=[lot.wing,own.num,Math.round(g.h*8)/8].join('/');if(seen.has(key))continue;seen.add(key)
  for(const low of [true,false])withDetail(low,()=>{const h=Math.max(1.55,g.h+.44);for(const side of [-1,1]){const local=new T.Group(),p=group(local);decorateWing(local,p,c,g,side,h,low);bake(p,true);local.updateMatrixWorld(true);let a=9,b=-9,y1=-9,y2=-9,n=0
   local.traverse(o=>{if(!(o instanceof T.Mesh))return;const q=o.geometry.attributes.position;for(let i=0;i<q.count;i++){point.fromBufferAttribute(q,i).applyMatrix4(o.matrixWorld);const u=point.x*side-g.w/2;n++;a=Math.min(a,u);b=Math.max(b,u);if(u>.57)y2=Math.max(y2,point.y-h);else y1=Math.max(y1,point.y-h)}})
   if(a<=.022||b>=1.265||y1>=.045||y2>=.75)bad.set(key+(low?' low':''),[a,b,y1,y2].map(v=>v.toFixed(3)).join(' '))}})}}
console.log(seen.size,'looked at');for(const [k,v] of bad)console.log(k,v)
