// One seat of the stand at Horsley Park after photographs 0842 and 0009: a shell of white plastic on a bracket, hollow like a hand,
// with a rolled rim, narrower than its place so that one sees dark between two of them. 64 triangles. Its origin is the tread under
// its front edge, as in real/tiers.ts, which puts them up.
import * as T from 'three'

const {hypot,min,round,sqrt}=Math
type V=[number,number,number]
// Height, front face, half the width, how far the sides come forward, light in the hollow.
const rows=[[.370,.014,.176,0,.70],[.418,-.012,.194,.010,1.02],[.412,-.318,.196,.060,.60],[.520,-.398,.203,.092,.66],[.735,-.446,.200,.082,1.0],[.820,-.474,.156,.044,1.14]] as const
export function seat(){
 const p:number[]=[],n:number[]=[],q:number[]=[]
 const at=(i:number,t:number,o=0):V=>{const r=rows[i];return [r[2]*t,r[0]+(i<2?.014*t*t:0),r[1]+r[3]*t*t-o]}
 const minus=(a:V,b:V):V=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cross=(a:V,b:V):V=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
 // The way the shell looks at a point, from its neighbours. Lip and heel are bends, so they take the mean of both sides.
 const way=(i:number,t:number,s:number):V=>{const u=minus(at(i,min(1,t+.2)),at(i,t-.2)),v=minus(at(min(5,i+1),t),at(i&&i-1,t)),m=cross(u,v),l=hypot(...m)||1;return [m[0]/l*s,m[1]/l*s,m[2]/l*s]}
 const put=(a:V,b:V,c:V,d:V,N:readonly V[],k:readonly number[])=>{for(const i of [0,1,2,0,2,3]){p.push(...[a,b,c,d][i]);n.push(...N[i%N.length]);q.push(k[i%k.length])}}
 const cut=[-1,-.5,.5,1]
 for(let i=1;i<6;i++)for(let k=1;k<4;k++){const [a,b]=[cut[k-1],cut[k]],g=(j:number,t:number)=>rows[j][4]*(t*t>.9?.93:1);put(at(i-1,a),at(i-1,b),at(i,b),at(i,a),[way(i-1,a,1),way(i-1,b,1),way(i,b,1),way(i,a,1)],[g(i-1,a),g(i-1,b),g(i,b),g(i,a)])}
 const o=.03;for(let i=3;i<6;i++){
  for(const [a,b] of [[0,-1],[1,0]] as const)put(at(i-1,a,o),at(i-1,b,o),at(i,b,o),at(i,a,o),[way(i-1,a,-1),way(i-1,b,-1),way(i,b,-1),way(i,a,-1)],[i>3?.92:.55,i>3?.92:.55,.92,.92])
  // The rim, an inch deep, in its own shade.
  put(at(i-1,1),at(i-1,1,o),at(i,1,o),at(i,1),[[1,.1,0]],[.5]);put(at(i-1,-1,o),at(i-1,-1),at(i,-1),at(i,-1,o),[[-1,.1,0]],[.5])}
 for(let k=1;k<4;k++)put(at(5,cut[k-1]),at(5,cut[k]),at(5,cut[k],o),at(5,cut[k-1],o),[[0,.96,.28]],[1.12])
 // Dark under the pan, and one bracket that carries it.
 put([.196,.382,-.318],[-.196,.382,-.318],[-.19,.388,-.02],[.19,.388,-.02],[[0,-1,0]],[.12]);put([-.03,0,-.20],[.03,0,-.20],[.03,.40,-.17],[-.03,.40,-.17],[[0,0,1]],[.10])
 const m=p.length/3,g=new T.BufferGeometry(),ink=new Uint8Array(4*m),lay=new Int8Array(4*m)
 for(let i=0;i<m;i++){const v=min(255,round(222*sqrt(q[i])));ink.set([v,v,v,10],4*i);lay.set([127,0,0,p[3*i+1]<.5?100:124],4*i)}
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('ink',new T.BufferAttribute(ink,4,true));g.setAttribute('lay',new T.BufferAttribute(lay,4,true));g.computeBoundingSphere()
 return g
}
