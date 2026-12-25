// Cuts the carved logs of the country courses once more, a millimetre and a half at a time instead of three centimetres,
// and writes what relief.py needs to finish them: heights, stains, how the fur runs. OUT gets one folder per log.
//   npx tsx tools/assets/relief.ts OUT [name…]
import {existsSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {cutsOf,sealOf} from './relief-cuts'
import {front} from '../../web/nature/fence-relief'
const [out,...only]=process.argv.slice(2),list=new URL('relief.json',import.meta.url).pathname,seals:Record<string,number>=existsSync(list)?JSON.parse(readFileSync(list,'utf8')):{}
for(const c of cutsOf(only)){
 const nx=c.w>4?3072:1280,ny=c.w>4?576:640,at=front(c.figures,c.W,c.R,c.h,c.l),f=['X','Y','Z','r','g','b','off','edge','t','q','wx','wy','side','limb','lx','ly','rise','fin'] as const
 const a=Object.fromEntries(f.map(n=>[n,new Float32Array(nx*ny)])) as Record<typeof f[number],Float32Array>,ids=new Map<unknown,number>()
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
  const p=at(-c.W+2*c.W*(i+.5)/nx,(j+.5)/ny),o=p.o,k=j*nx+i;a.X[k]=p.X;a.Y[k]=p.Y;a.Z[k]=p.Z;a.off[k]=p.off;a.edge[k]=p.edge;a.t[k]=o.t;a.q[k]=o.q;a.side[k]=Math.sign(o.side??0);a.rise[k]=p.rise;a.lx[k]=p.lx;a.ly[k]=p.ly
  if(o.l){const col=typeof o.l.c==='function'?o.l.c(o.t,o.q,p.lx,p.ly):o.l.c;[a.r[k],a.g[k],a.b[k]]=col;if(!ids.has(o.l))ids.set(o.l,ids.size+1);const s=Math.hypot(...(o.way??[1,0]))||1;a.wx[k]=(o.way?.[0]??1)/s*p.flip;a.wy[k]=(o.way?.[1]??0)/s;a.limb[k]=ids.get(o.l)!;a.fin[k]=o.l.fin?1:0}
 }
 const to=`${out}/${c.name}`;mkdirSync(to,{recursive:true});for(const n of f)writeFileSync(`${to}/${n}.f32`,a[n])
 writeFileSync(`${to}/cut.json`,JSON.stringify({W:c.W,R:c.R,h:c.h,l:c.l,ground:c.ground,nx,ny}));seals[c.name]=sealOf(c);console.log(c.name,nx,ny,'limbs',ids.size)
}
writeFileSync(list,JSON.stringify(seals)+'\n')
