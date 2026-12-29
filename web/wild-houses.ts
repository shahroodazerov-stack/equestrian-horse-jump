// Houses of the countryside, each built the way its region builds: chalets
// with balconies, thatched farms, stone cottages, crofts, horse barns, huts by
// the sea. Scanned timber, stone, plaster, thatch and tiles cover them.
import * as T from 'three'
import {noise} from './wild-relief'
import {twelve,noiseShader} from './wild-ground'
import {nearRows} from './cells'
import {picture} from './view/textures'
import {greatHouse} from './great-house'

let sheets:[T.DataArrayTexture,T.DataArrayTexture]|undefined,going:Promise<void>|undefined
// The face of a clipped hedge: needles of yew, and leaves for box and beech (tools/assets/plants/hedge.py).
let cut:[T.Texture,T.Texture]|undefined
export const loadHouses=()=>going??=Promise.all([twelve('wild/homes'),...(['yew','leaf'].map(n=>picture('trees/near/hedge-'+n,{up:false,repeat:true})))] as const).then(([p,a,b])=>{sheets=p as typeof sheets;cut=[a as T.Texture,b as T.Texture]}).catch(e=>{going=undefined;throw e})

// 20 to 29 belong to the carver's materials, see H in nature/crafted.ts.
export const L={planks:0,boards:1,black:2,plaster:3,stone:4,stucco:5,rubble:6,thatch:7,tile:8,shingle:9,slats:10,siding:11,glass:12,paper:13,bloom:14,plain:15,hedge:16,wicker:17,cut:18,shoot:19,spray:30,hay:31,timber:32,plume:33,ivy:34,gourd:35,ashlar:36,leaded:37}
export type C=readonly [number,number,number]
export type P=[number,number,number]
const R=Math.PI/180
export class Kit{
 far=false // flowers and leaves are left out of distant houses
 p:number[]=[];n:number[]=[];m:number[]=[];c:number[]=[]
 tri(a:P,b:P,c:P,l:number,t:C,ua=[0,0],ub=[0,0],uc=[0,0],shade=1){
  const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],k=Math.hypot(...n);if(!k)return // three points on one line show nothing
  for(const [q,w] of [[a,ua],[b,ub],[c,uc]] as const){this.p.push(...q as P);this.n.push(n[0]/k,n[1]/k,n[2]/k);this.m.push(w[0],w[1],l);this.c.push(t[0]*shade,t[1]*shade,t[2]*shade)}
 }
 // Corners anticlockwise from the lower left. The scan runs along the lower edge.
 face(a:P,b:P,c:P,d:P,l:number,t:C,shade=1,at=[0,0]){
  const w=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]),h=Math.hypot(d[0]-a[0],d[1]-a[1],d[2]-a[2]),g=l===L.glass||l===L.paper,[x,y]=at,s=g?1:w,u=g?1:h
  this.tri(a,b,c,l,t,[x,y],[x+s,y],[x+s,y+u],shade);this.tri(a,c,d,l,t,[x,y],[x+s,y+u],[x,y+u],shade)
 }
 // One piece of timber: a post, a rail, a beam. Its grain runs along it, and a thick one shows its year rings where it was sawn.
 private stick(q:(i:number,j:number,k:number)=>P,long:number,thick:number,broad:number,t:C,shade:number,under:number){
  const [x,y,z]=q(-1,0,0),m=q(0,0,0),o=[(Math.abs(x*7.31+z*3.17))%23,Math.abs(x*3.7+y*5.3+z*9.1)%41]
  // Which way round the corners go depends on how the piece lies: every face looks away from its middle.
  const face=(a:P,b:P,c:P,d:P,l:number,v:C,g:number,uv:readonly (readonly [number,number])[])=>{
   const e=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],f=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],n=(e[1]*f[2]-e[2]*f[1])*(a[0]+c[0]-2*m[0])+(e[2]*f[0]-e[0]*f[2])*(a[1]+c[1]-2*m[1])+(e[0]*f[1]-e[1]*f[0])*(a[2]+c[2]-2*m[2]),[A,B,C_,D]=uv.map(w=>[...w])
   if(n>0){this.tri(a,b,c,l,v,A,B,C_,g);this.tri(a,c,d,l,v,A,C_,D,g)}else{this.tri(a,c,b,l,v,A,C_,B,g);this.tri(a,d,c,l,v,A,D,C_,g)}}
  const side=(j0:number,k0:number,j1:number,k1:number,w:number,g:number,i:number)=>{const u=o[0]+i*1.7;face(q(-1,j0,k0),q(1,j0,k0),q(1,j1,k1),q(-1,j1,k1),L.timber,t,g,[[u,o[1]],[u,o[1]+long],[u+w,o[1]+long],[u+w,o[1]]])}
  side(-1,1,1,1,thick,shade,0);side(1,-1,-1,-1,thick,shade,1);side(1,1,1,-1,broad,shade,2);side(-1,-1,-1,1,broad,shade*under,3)
  // The heart of the tree lies a little beside the middle.
  const big=Math.min(thick,broad)>.09,w=(j:number,k:number)=>big?[k*broad/2+broad*.11,j*thick/2-thick*.07] as const:[k*broad/2+o[0],j*thick/2*.2+o[1]] as const
  for(const e of [-1,1])face(q(e,-1,-1),q(e,-1,1),q(e,1,1),q(e,1,-1),big?L.cut:L.timber,big?[t[0]*1.1,t[1]*1.05,t[2]]:t,shade*.9,[w(-1,-1),w(-1,1),w(1,1),w(1,-1)])
 }
 box(x:number,y:number,z:number,w:number,h:number,d:number,l:number,t:C,turn=0,shade=1){
  const c=Math.cos(turn),s=Math.sin(turn),q=(i:number,j:number,k:number):P=>[x+i*w/2*c+k*d/2*s,y+j*h/2,z-i*w/2*s+k*d/2*c],o=[x*.37+z*.21,y]
  if(l===L.boards){
   const long=Math.max(w,h,d),mid=w+h+d-long-Math.min(w,h,d)
   if(mid<.62&&long>2*mid){if(long===w)this.stick(q,w,h,d,t,shade,.55);else if(long===h)this.stick((i,j,k)=>q(-j,i,k),h,w,d,t,shade,1);else this.stick((i,j,k)=>q(-k,j,i),d,h,w,t,shade,.55);return}
  }
  this.face(q(-1,-1,1),q(1,-1,1),q(1,1,1),q(-1,1,1),l,t,shade,o);this.face(q(1,-1,-1),q(-1,-1,-1),q(-1,1,-1),q(1,1,-1),l,t,shade,o)
  this.face(q(1,-1,1),q(1,-1,-1),q(1,1,-1),q(1,1,1),l,t,shade,o);this.face(q(-1,-1,-1),q(-1,-1,1),q(-1,1,1),q(-1,1,-1),l,t,shade,o)
  this.face(q(-1,1,1),q(1,1,1),q(1,1,-1),q(-1,1,-1),l,t,shade,o);this.face(q(-1,-1,-1),q(1,-1,-1),q(1,-1,1),q(-1,-1,1),l,t,shade*.55,o)
 }
 beam(a:P,b:P,k:number,l:number,t:C,h=k){
  const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],n=Math.hypot(...d),x=d.map(v=>v/n),flat=Math.hypot(x[0],x[2]),s=flat>.01?[-x[2]/flat,0,x[0]/flat]:[1,0,0],u=[s[1]*x[2]-s[2]*x[1],s[2]*x[0]-s[0]*x[2],s[0]*x[1]-s[1]*x[0]].map(v=>-v)
  const q=(e:P,i:number,j:number):P=>[e[0]+s[0]*i*k/2+u[0]*j*h/2,e[1]+s[1]*i*k/2+u[1]*j*h/2,e[2]+s[2]*i*k/2+u[2]*j*h/2]
  if(l===L.boards){const m=(i:number,j:number,g:number):P=>{const e=q(a,g,j),f=q(b,g,j);return [0,1,2].map(v=>e[v]+(f[v]-e[v])*(i+1)/2) as P};this.stick(m,n,h,k,t,1,.8);return}
  for(const [i0,j0,i1,j1] of [[1,-1,1,1],[-1,1,-1,-1],[1,1,-1,1],[-1,-1,1,-1]]){this.face(q(a,i0,j0),q(b,i0,j0),q(b,i1,j1),q(a,i1,j1),l,t,1);}
  this.face(q(a,-1,-1),q(a,1,-1),q(a,1,1),q(a,-1,1),l,t,.8);this.face(q(b,1,-1),q(b,-1,-1),q(b,-1,1),q(b,1,1),l,t,.8)
 }
 // A tuft of leaves or flowers. `kept`: from afar too, with a quarter of the corners.
 tuft(x:number,y:number,z:number,r:number,t:C,seed:number,flat=1,kept=false){
  if(this.far&&!kept)return
  if(r>.16&&r<.7&&flat!==-1&&!this.far){for(let i=0;i<3;i++){const a=seed*2.3+i*2.1,e=r*.42;this.tuft(x+e*Math.cos(a),y+e*.7*Math.sin(a*1.7),z+e*Math.sin(a),r*(.58+.16*Math.sin(seed+i*2)),t,seed+i*3.7,-1)}return}
  const g=new T.IcosahedronGeometry(1,this.far?0:1),p=g.getAttribute('position'),v:P[]=[]
  for(let i=0;i<p.count;i++){const a=p.getX(i),b=p.getY(i),c=p.getZ(i),k=r*(.62+.7*noise(a*2.6+seed,b*2.6+c*1.7+seed));v.push([x+a*k,y+b*k*Math.abs(flat),z+c*k])}
  for(let i=0;i<v.length;i+=3)this.tri(v[i],v[i+1],v[i+2],L.bloom,t,[v[i][0]*2+v[i][2],v[i][1]*2],[v[i+1][0]*2+v[i+1][2],v[i+1][1]*2],[v[i+2][0]*2+v[i+2][2],v[i+2][1]*2])
  // It takes its light as one round thing and not as a cut stone.
  for(let i=0;i<v.length;i++){const a=v[i][0]-x,b=v[i][1]-y,c=v[i][2]-z,q=Math.hypot(a,b,c)||1,o=(this.n.length/3-v.length+i)*3;this.n[o]=a/q;this.n[o+1]=b/q;this.n[o+2]=c/q}g.dispose()
 }
 // The end of this kit: its own lists go. They are several times as large as the shape, and whoever builds a place keeps them with it. `more`: it will be built on.
 geometry(more=false){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));g.setAttribute('matter',new T.Float32BufferAttribute(this.m,3));g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));if(!more)this.p=this.n=this.m=this.c=undefined as never;return g}
}
// The four walls of a block. Front is +z, then right, back and left.
const wall=(w:number,d:number,side:number,u:number,y:number,out=0):P=>side===0?[u,y,d/2+out]:side===1?[w/2+out,y,-u]:side===2?[-u,y,-d/2-out]:[-w/2-out,y,u]
const long=(w:number,d:number,side:number)=>side%2?d:w
function walls(k:Kit,w:number,d:number,y0:number,y1:number,l:number,t:C,sides=[0,1,2,3],dx=0,dz=0){for(const s of sides){const e=long(w,d,s)/2,m=(p:P):P=>[p[0]+dx,p[1],p[2]+dz];k.face(m(wall(w,d,s,-e,y0)),m(wall(w,d,s,e,y0)),m(wall(w,d,s,e,y1)),m(wall(w,d,s,-e,y1)),l,t,1,[s*3.7,y0])}}
type Pane={frame?:C,shut?:C,sill?:C,bars?:[number,number],box?:C,lit?:number,surround?:C}
function pane(k:Kit,w:number,d:number,s:number,u:number,y:number,a:number,h:number,o:Pane={},dx=0,dz=0){
 const m=(p:P):P=>[p[0]+dx,p[1],p[2]+dz],at=(i:number,j:number,out:number)=>m(wall(w,d,s,u+i,y+j,out)),turn=s*Math.PI/2,f=o.frame??[.62,.60,.55],put=(i:number,j:number,out:number,bw:number,bh:number,bd:number,l:number,t:C)=>{const p=at(i,j,out);k.box(...p,bw,bh,bd,l,t,turn)}
 k.face(at(-a/2,-h/2,.02),at(a/2,-h/2,.02),at(a/2,h/2,.02),at(-a/2,h/2,.02),L.glass,[o.lit??.25,.5+.5*Math.sin(u*7+y*3+s),0])
 const e=.075;for(const i of [-1,1])put(i*a/2,0,.045,e,h+e,.10,L.plain,f);for(const j of [-1,1])put(0,j*h/2,.045,a+e,e,.10,L.plain,f)
 const [nx,ny]=o.bars??[2,2];for(let i=1;i<nx;i++)put(-a/2+a*i/nx,0,.035,.035,h,.05,L.plain,f);for(let j=1;j<ny;j++)put(0,-h/2+h*j/ny,.035,a,.035,.05,L.plain,f)
 if(o.surround){for(const i of [-1,1])put(i*(a/2+.12),0,.05,.17,h+.30,.09,L.stucco,o.surround);put(0,h/2+.13,.06,a+.44,.18,.12,L.stucco,o.surround)}
 if(o.sill)put(0,-h/2-.08,.10,a+.26,.08,.22,L.stucco,o.sill)
 if(o.shut)for(const i of [-1,1]){put(i*(a*.75+.08),0,.05,a*.48,h+.06,.05,L.slats,o.shut)}
 if(o.box){put(0,-h/2-.10,.20,a+.1,.20,.24,L.boards,[.10,.055,.03]);for(let i=0;i<Math.round(a*3.4);i++){const p=at(-a/2+.14+i*.30,-h/2+.09,.24);k.tuft(...p,.19,o.box,u*3+i*1.7+s,.8)}}
}
// Two slopes. The ridge runs along z, or along x when turned.
type Roof={w:number,d:number,y:number,pitch:number,eave:number,gable:number,thick:number,l:number,t:C,edge:C,turned?:boolean,dx?:number,dz?:number,ends?:{l:number,t:C}|undefined}
export function roof(k:Kit,o:Roof){
 const {y,eave,gable,thick}=o,span=(o.turned?o.d:o.w)/2,run=(o.turned?o.w:o.d)/2,tan=Math.tan(o.pitch*R),top=y+span*tan,c=Math.cos(o.pitch*R),q=(a:number,h:number,b:number):P=>o.turned?[b+(o.dx??0),h,-a+(o.dz??0)]:[a+(o.dx??0),h,b+(o.dz??0)]
 const x=span+eave,low=y-eave*tan,z=run+gable,up=thick/c
 for(const s of [-1,1]){
  const A=q(s*x,low+up,s*z),B=q(s*x,low+up,-s*z),C=q(0,top+up,-s*z),D=q(0,top+up,s*z);k.face(A,B,C,D,o.l,o.t)
  const a=q(s*x,low,s*z),b=q(s*x,low,-s*z),e=q(0,top,-s*z),f=q(0,top,s*z);k.face(b,a,f,e,L.boards,[.13,.085,.05],.55)
  k.face(a,b,B,A,L.plain,o.edge,.8);k.face(b,e,C,B,L.plain,o.edge);k.face(f,a,A,D,L.plain,o.edge)
  if(o.ends){const g=(b:number):[P,P,P]=>[q(-span,y,b),q(span,y,b),q(0,top,b)],[i,j,m]=g(s*run);if(s>0)k.tri(i,j,m,o.ends.l,o.ends.t,[0,0],[2*span,0],[span,span*tan]);else k.tri(j,i,m,o.ends.l,o.ends.t,[0,0],[2*span,0],[span,span*tan])}
 }
 // A cap along the ridge.
 k.beam(q(0,top+up-.02,-z),q(0,top+up-.02,z),.26,o.l===L.thatch?L.thatch:L.plain,o.t.map(v=>v*.85) as unknown as C,.13);return top+up
}
const chimney=(k:Kit,x:number,z:number,y0:number,y1:number,w:number,d:number,l:number,t:C)=>{k.box(x,(y0+y1)/2,z,w,y1-y0,d,l,t);k.box(x,y1+.06,z,w+.16,.13,d+.16,L.stucco,[.30,.28,.25]);for(const i of w>1?[-.28,.28]:[0])k.box(x+i,y1+.30,z,.24,.38,.24,L.plain,[.30,.13,.08])}
const steps=(k:Kit,x:number,z:number,y:number,w:number)=>{for(let i=0;i<4;i++)k.box(x,y-.10-.2*i-.6,z+.32*i,w+.2*i,1.2,.7,L.stone,[.26,.25,.23])}
const door=(k:Kit,w:number,d:number,s:number,u:number,y:number,a:number,h:number,t:C,frame:C,dx=0,dz=0)=>{const p=wall(w,d,s,u,y+h/2,.03),turn=s*Math.PI/2;k.box(p[0]+dx,p[1],p[2]+dz,a,h,.08,L.boards,t,turn);for(const i of [-1,1]){const q=wall(w,d,s,u+i*(a/2+.07),y+h/2,.05);k.box(q[0]+dx,q[1],q[2]+dz,.14,h+.14,.12,L.plain,frame,turn)}const q=wall(w,d,s,u,y+h+.07,.05);k.box(q[0]+dx,q[1],q[2]+dz,a+.28,.14,.12,L.plain,frame,turn)}

const geranium:C=[.52,.035,.045],rose:C=[.62,.22,.26],leaf:C=[.060,.115,.028],white:C=[.66,.635,.57]
type Made={w:number,d:number,h:number,rare?:boolean,build:(k:Kit)=>void,shade?:(k:Kit)=>void}
function minka(i:number):Made{
 const w=12.5+2.5*i,d=8,h=2.9,dark:C=[.052,.036,.025],reed:C=i?[.225,.185,.128]:[.165,.140,.105]
 return {w:w+3.4,d:d+3.4,h:h+5.4,build(k){
  walls(k,w,d,-2.4,.45,L.stone,[.23,.225,.21]);walls(k,w,d,.45,h,L.plaster,[.60,.565,.48])
  for(const s of [0,1,2,3]){const e=long(w,d,s),n=Math.round(e/1.82);for(let j=0;j<=n;j++){const p=wall(w,d,s,-e/2+e*j/n,(h+.45)/2,.04);k.box(...p,.17,h-.45,.15,L.boards,dark,s*Math.PI/2)}for(const y of [.55,1.5,h-.12]){const p=wall(w,d,s,0,y,.035);k.box(...p,e,.14,.12,L.boards,dark,s*Math.PI/2)}}
  // Paper doors behind the veranda.
  for(let j=0;j<Math.floor(w/1.82)-1;j++){const u=-w/2+1.82*(j+1)+(w-1.82*Math.floor(w/1.82))/2;if(u+1.7>w/2-.8)continue;k.face(wall(w,d,0,u+.08,.62,.05),wall(w,d,0,u+1.74,.62,.05),wall(w,d,0,u+1.74,h-.5,.05),wall(w,d,0,u+.08,h-.5,.05),L.paper,[.68,.62,.48])}
  k.box(0,.48,d/2+.62,w,.10,1.25,L.boards,[.17,.11,.065]);for(let j=0;j<=5;j++){const x=-w/2+.1+(w-.2)*j/5;k.box(x,h/2+.2,d/2+1.12,.13,h,.13,L.boards,dark);k.box(x,-1.15,d/2+1.12,.5,2.3,.5,L.stone,[.23,.225,.21])}
  for(const u of [-.3,.3]){pane(k,w,d,2,u*w,1.95,1.5,.8,{frame:dark,bars:[6,1]})}for(const s of [1,3])pane(k,w,d,s,.8,1.95,1.5,.8,{frame:dark,bars:[6,1]})
  // The thatch: a thick rounded eave and a steep hip with small gables at the crown.
  const W=w/2+1.25,D=d/2+1.45,H=5.3,n=9,m=30,rx=w*.30,ring=(t:number)=>{const c=Math.pow(t,1.12),bulge=.42*Math.sin(Math.PI*t);return {x:W+(rx-W)*c+bulge,z:D+(.16-D)*c+bulge,y:h-.18+.62*Math.min(1,t*9)+(H-.62)*Math.pow(t,.96)}}
  const spot=(t:number,u:number):P=>{const {x,z,y}=ring(t),r=Math.min(.9,z),per=[2*(x-r),r*Math.PI/2,2*(z-r),r*Math.PI/2],all=2*(per[0]+per[1]+per[2]+per[3]);let s=(u%1)*all;const o=[[1,1],[1,-1],[-1,-1],[-1,1]]
   for(let q=0;q<4;q++){const [sx,sz]=o[q],flat=q%2?per[2]:per[0];if(s<flat){return q===0?[-(x-r)+s,y,z]:q===1?[x,y,z-r-s]:q===2?[x-r-s,y,-z]:[-x,y,-(z-r)+s]}s-=flat;if(s<per[1]){const a=s/r;const A=q*Math.PI/2;void sx;void sz;const cx=q===0||q===1?x-r:-(x-r),cz=q===0||q===3?z-r:-(z-r);const th=-a-A+Math.PI/2;return [cx+r*Math.cos(th),y,cz+r*Math.sin(th)]}s-=per[1]}return [-(x-r),y,z]}
  for(let j=0;j<n;j++)for(let u=0;u<m;u++){const A=spot(j/n,u/m),B=spot(j/n,(u+1)/m),C=spot((j+1)/n,(u+1)/m),E=spot((j+1)/n,u/m);k.face(A,B,C,E,L.thatch,reed,j?1-.08*Math.sin(j*2.1):.62,[u*1.3,j*.75])}
  for(let u=0;u<m;u++){const A=spot(0,u/m),B=spot(0,(u+1)/m),z=(p:P):P=>[p[0]*(1-1.2/W),p[1]+.08,p[2]*(1-1.2/D)];k.face(z(A),z(B),B,A,L.thatch,reed,.35)}
  const y=h-.18+H;k.beam([-rx-.5,y+.06,0],[rx+.5,y+.06,0],.86,L.thatch,[.15,.12,.085],.46);for(let j=0;j<6;j++){const x=-rx+.1+(2*rx-.2)*j/5;for(const s of [-1,1])k.beam([x,y+.62,-s*.16],[x,y-.42,s*.72],.12,L.boards,dark)}k.beam([-rx-.7,y+.38,0],[rx+.7,y+.38,0],.13,L.boards,dark)
 }}
}
function mas(i:number):Made{
 const w=13+2*i,d=8.2,h=i===2?6.6:5.7,ochre=i!==0,l=ochre?L.stucco:L.rubble,t:C=ochre?i===1?[.54,.36,.17]:[.52,.27,.19]:[.47,.375,.255],shut:C=([[.175,.245,.33],[.24,.31,.22],[.30,.27,.40]] as C[])[i],tile:C=[.40,.195,.105],lime:C=[.50,.45,.36]
 return {w:w+8,d:d+3,h:h+2,build(k){
  walls(k,w,d,-2.6,h,l,t);const o={pitch:17,eave:.42,gable:.22,thick:.16,l:L.tile,t:tile,edge:[.34,.19,.11] as C}
  const top=roof(k,{...o,w,d,y:h,turned:true,ends:{l,t}});for(const s of [0,2])for(const [y,e] of [[h-.02,.30],[h-.16,.17]]){const p=wall(w,d,s,0,y,e/2);k.box(...p,w+.1,.13,e,L.tile,tile,s*Math.PI/2)}
  const W=6.2,D=6.4,H=3.4,x=(w+W)/2-.1;walls(k,W,D,-2.6,H,L.rubble,[.45,.36,.25],[0,1,2],x,-.6);roof(k,{...o,w:W,d:D,y:H,turned:true,dx:x,dz:-.6,ends:{l:L.rubble,t:[.45,.36,.25]}})
  const g:Pane={shut,sill:lime,surround:lime,frame:[.50,.47,.40]};for(const u of [-.36,-.12,.12,.36]){pane(k,w,d,0,u*w,h-1.45,.95,1.35,g);if(Math.abs(u)>.2)pane(k,w,d,0,u*w,1.55,1.0,1.55,{...g,box:u>0?rose:undefined})}
  door(k,w,d,0,-.12*w,-.05,1.25,2.3,shut,lime);k.box(-.12*w,2.55,d/2+.05,1.9,.34,.14,L.stucco,lime);pane(k,w,d,0,.12*w,1.35,1.9,2.4,{bars:[4,3],surround:lime,frame:shut})
  for(const s of [1,3])for(const u of [-.24,.24]){pane(k,w,d,s,u*d,h-1.45,.9,1.25,g);if(s===3)pane(k,w,d,s,u*d,1.55,.9,1.35,g)}for(const u of [-.3,0,.3]){pane(k,w,d,2,u*w,h-1.45,.85,1.15,g);pane(k,w,d,2,u*w,1.6,.85,1.25,g)}
  pane(k,W,D,0,-.6,1.45,2.5,2.5,{bars:[4,2],frame:shut,surround:lime},x,-.6);pane(k,W,D,1,0,1.7,1,1.2,g,x,-.6)
  chimney(k,-w*.32,0,h+.4,top+.95,.9,.62,l,t)
  // A pergola under vines, and lavender by the door.
  const z=d/2;for(const u of [.02,.24,.46])k.box(u*w,1.25,z+3.1,.30,2.7,.30,L.rubble,[.45,.36,.25]);for(let j=0;j<9;j++)k.beam([w*(.0+.058*j),2.66,z],[w*(.0+.058*j),2.66,z+3.6],.10,L.boards,[.19,.14,.10]);k.beam([-.1,2.55,z+3.1],[w*.49,2.55,z+3.1],.16,L.boards,[.19,.14,.10])
  for(let j=0;j<34;j++)k.tuft(w*(-.01+.50*((j*.618)%1)),2.82+.10*Math.sin(j*3),z+.3+3.2*((j*.379)%1),.55,j%9===4?[.30,.15,.30]:[.085,.145,.034],j*1.3,.42)
  for(let j=0;j<12;j++)k.tuft(-w*.5+.4+j*.42,.24,z+.5+.1*Math.sin(j*2),.34,j%3?[.27,.16,.40]:[.13,.16,.09],j*2.1,.9)
 }}
}
function cottage(i:number):Made{
 const w=11.5+2.5*i,d=6.4,h=4.4,t:C=([[.46,.355,.205],[.50,.40,.245],[.42,.33,.205]] as C[])[i],lime:C=[.56,.47,.32],slate:C=[.205,.180,.140],pitch=49
 return {w:w+1,d:d+4,h:h+4,build(k){
  walls(k,w,d,-2.4,h,L.rubble,t);const o={pitch,eave:.32,gable:.05,thick:.13,l:L.shingle,t:slate,edge:[.25,.21,.15] as C},top=roof(k,{...o,w,d,y:h,turned:true,ends:{l:L.rubble,t}})
  const g:Pane={frame:[.56,.52,.44],surround:lime,sill:lime,bars:[3,3]}
  for(const u of i===1?[-.30,.02,.32]:[-.27,.27]){
   // A gable rises through the eave over each bay.
   const W=2.7,H=h+.9,x=u*w;k.face([x-W/2,h-.6,d/2+.02],[x+W/2,h-.6,d/2+.02],[x+W/2,H,d/2+.02],[x-W/2,H,d/2+.02],L.rubble,t);const y=H+W/2*Math.tan(pitch*R),back=d/2-(y-h)/Math.tan(pitch*R)
   k.tri([x-W/2,H,d/2+.02],[x+W/2,H,d/2+.02],[x,y,d/2+.02],L.rubble,t,[0,0],[W,0],[W/2,W/2*Math.tan(pitch*R)]);for(const s of [-1,1]){k.tri([x+s*W/2,h-.6,d/2],[x+s*W/2,H,d/2],[x+s*W/2,H,d/2-1.3],L.rubble,t,[0,0],[0,1],[1,1]);k.tri([x+s*W/2,h-.6,d/2],[x+s*W/2,H,d/2-1.3],[x+s*W/2,H,d/2],L.rubble,t,[0,0],[1,1],[0,1])
    const e=W/2+.22,q:P[]=[[x+s*e,H-.22*Math.tan(pitch*R)+.13,d/2+.24],[x+s*e,H-.22*Math.tan(pitch*R)+.13,d/2-1.3],[x,y+.15,back],[x,y+.15,d/2+.24]];if(s>0)k.face(q[0],q[1],q[2],q[3],L.shingle,slate);else k.face(q[1],q[0],q[3],q[2],L.shingle,slate);k.beam([x+s*e,H-.22*Math.tan(pitch*R)+.02,d/2+.16],[x,y+.03,d/2+.16],.09,L.stucco,lime,.17)}
   pane(k,w,d,0,x,h-.35,1.35,1.25,g);pane(k,w,d,0,x,1.45,1.75,1.35,{...g,bars:[4,3],box:i===2?rose:undefined})
  }
  const dx=i===1?-.14*w:0;door(k,w,d,0,dx,-.02,1.05,2.1,([[.05,.10,.085],[.10,.13,.19],[.20,.055,.04]] as C[])[i],lime);k.box(dx,2.42,d/2+.42,1.9,.10,.85,L.shingle,slate);for(const s of [-1,1])k.beam([dx+s*.8,1.9,d/2+.03],[dx+s*.8,2.36,d/2+.7],.09,L.boards,[.13,.09,.06])
  for(const s of [1,3]){pane(k,w,d,s,0,h-.2,1.1,1.1,g);pane(k,w,d,s,-1.3,1.5,1.2,1.2,g)}for(const u of [-.32,0,.32]){pane(k,w,d,2,u*w,1.5,1.4,1.2,g);pane(k,w,d,2,u*w,h-1,1.1,.95,g)}
  for(const s of [-1,1])chimney(k,s*(w/2-.42),0,h+1.4,top+1.15,.72,1.15,L.rubble,t)
  // Roses round the door, and a border along the front.
  for(let j=0;j<46;j++){const a=j/45,x=dx+(a<.5?-1:1)*(1.05+.35*Math.sin(j*5)),y=a<.5?a*2*3.2:(1-a)*2*3.2;k.tuft(x+(y>2.6?(dx-x)*.6:0),y+.1,d/2+.16,.30,j%3===0?rose:leaf,j*1.7+i,1)}
  for(let j=0;j<30;j++)k.tuft(-w/2+.4+(w-.8)*j/29,.22,d/2+.55+.12*Math.sin(j*2.7),.36,[[.40,.25,.50],[.60,.50,.52],leaf,[.62,.36,.10],leaf,rose][j%6] as C,j*2.9+i,.95)
 }}
}
function croft(i:number):Made{
 const w=13+3*i,d=5.8,h=2.6,t:C=[.63,.615,.57],slate:C=[.070,.074,.082],trim:C=([[.26,.045,.035],[.05,.13,.20]] as C[])[i]
 return {w:w+1,d:d+2,h:h+3.4,build(k){
  walls(k,w,d,-2.2,h,L.stucco,t);k.box(0,-.92,0,w+.1,2.2,d+.1,L.stone,[.15,.15,.145]);const top=roof(k,{w,d,y:h,pitch:43,eave:.22,gable:.02,thick:.11,l:L.shingle,t:slate,edge:[.30,.29,.27],turned:true,ends:{l:L.stucco,t}})
  const g:Pane={frame:[.62,.6,.55],sill:[.25,.25,.24],bars:[2,2]};for(const u of [-.36,-.17,.17,.36])pane(k,w,d,0,u*w,1.5,.95,1.15,g);door(k,w,d,0,0,-.02,1.05,2.05,trim,[.60,.58,.53])
  for(const u of [-.3,.05,.32])pane(k,w,d,2,u*w,1.55,.8,.9,g);for(const s of [1,3])pane(k,w,d,s,0,h+.75,.65,.8,g)
  for(const s of [-1,1])chimney(k,s*(w/2-.35),0,h+1.3,top+.8,.7,1.1,L.stucco,t)
  for(const u of [-.25,.25]){const x=u*w,y=h+1.05;k.box(x,y+.25,d/2-1.25,1.25,1.3,1.5,L.stucco,t);k.box(x,y+.95,d/2-1.2,1.5,.12,1.8,L.shingle,slate);k.face([x-.45,y-.15,d/2-.48],[x+.45,y-.15,d/2-.48],[x+.45,y+.75,d/2-.48],[x-.45,y+.75,d/2-.48],L.glass,[.25,.4,0]);for(const j of [-1,0,1])k.box(x+j*.45,y+.3,d/2-.46,.06,.95,.05,L.plain,[.6,.58,.53])}
  for(let r=0;r<6;r++)for(let j=0;j<14;j++)k.beam([w*.40-1.5+j*.2,.12+r*.18,-d/2-.6],[w*.40-1.5+j*.2,.12+r*.18,-d/2-.1],.17,L.boards,[.10,.065,.04])
 }}
}
function barn(i:number):Made{
 const w=13.5,d=i?26:36,h=4.1,black:C=i?[.30,.052,.036]:[.030,.029,.027],trim:C=[.66,.64,.59],tin:C=i?[.16,.165,.17]:[.055,.085,.070]
 return {w:w+2,d:d+2,h:h+6,build(k){
  walls(k,w,d,-2.2,.5,L.stone,[.28,.27,.25]);walls(k,w,d,.5,h,L.siding,black);const top=roof(k,{w,d,y:h,pitch:37,eave:.75,gable:.8,thick:.15,l:L.shingle,t:tin,edge:trim,ends:{l:L.boards,t:black}})
  // Stall doors down both sides, each with its open upper leaf.
  const n=Math.floor(d/3.6);for(const s of [1,3])for(let j=0;j<n;j++){const u=(j+.5-n/2)*3.6;door(k,w,d,s,u,.02,1.25,1.25,black,trim);const p=wall(w,d,s,u,1.98,.02);k.box(...p,1.25,1.2,.05,L.plain,[.010,.009,.008],s*Math.PI/2);const q=wall(w,d,s,u+1.25,1.95,.06);k.box(...q,1.2,1.25,.06,L.boards,trim,s*Math.PI/2);const a=wall(w,d,s,u,2.72,.05);k.box(...a,1.55,.14,.12,L.plain,trim,s*Math.PI/2)}
  for(const s of [0,2]){door(k,w,d,s,0,0,3.7,3.4,black,trim);const T_=s*Math.PI/2;for(const [a,b] of [[-1,1],[1,-1]]){const p=wall(w,d,s,a*1.75,.15,.10),q=wall(w,d,s,b*1.75,3.25,.10);k.beam(p,q,.13,L.plain,trim)}for(const u of [-.32,.32])pane(k,w,d,s,u*w,2,1.3,1.3,{frame:trim,bars:[3,3]});const p=wall(w,d,s,0,h+1.9,.03);k.box(...p,1.7,1.7,.08,L.boards,black,T_);for(const e of [-1,1]){const q=wall(w,d,s,e*.9,h+1.9,.05);k.box(...q,.13,1.8,.12,L.plain,trim,T_);const r=wall(w,d,s,0,h+1.9+e*.9,.05);k.box(...r,1.9,.13,.12,L.plain,trim,T_)}}
  for(const s of [-1,1])for(const e of [-1,1])k.box(s*(w/2+.02),(h+.4)/2,e*(d/2+.02),.2,h-.4,.2,L.plain,trim)
  for(const z of i?[-.28,.28]:[-.36,0,.36]){const y=top-.35;k.box(0,y+.6,z*d,1.6,1.7,1.6,L.siding,trim);for(const s of [0,1,2,3]){const p=wall(1.6,1.6,s,0,y+.75,.02);k.box(p[0],p[1],p[2]+z*d,1.0,.95,.06,L.slats,[.10,.10,.095],s*Math.PI/2)}const c:P=[0,y+2.75,z*d],q=(a:number,b:number):P=>[a*1.08,y+1.42,z*d+b*1.08];for(const [a,b,e,f] of [[-1,1,1,1],[1,1,1,-1],[1,-1,-1,-1],[-1,-1,-1,1]])k.tri(q(a,b),q(e,f),c,L.shingle,tin,[0,0],[2.1,0],[1,1.6]);k.box(0,y+3.05,z*d,.05,.7,.05,L.plain,[.35,.26,.10]);k.box(.12,y+3.2,z*d,.55,.16,.03,L.plain,[.40,.30,.12])}
 }}
}
function farmhouse():Made{
 const w=14.5,d=9.4,h=6.1,t:C=[.64,.625,.575],slate:C=[.085,.090,.095],shut:C=[.028,.060,.050],trim:C=[.66,.645,.60]
 return {w:w+1,d:d+4,h:h+3,build(k){
  walls(k,w,d,-2.2,.55,L.stone,[.27,.15,.11]);walls(k,w,d,.55,h,L.siding,t);const top=roof(k,{w,d,y:h,pitch:31,eave:.5,gable:.4,thick:.15,l:L.shingle,t:slate,edge:trim,turned:true,ends:{l:L.siding,t}})
  for(const u of [-.38,-.19,0,.19,.38]){pane(k,w,d,0,u*w,h-1.35,1.05,1.65,{shut,frame:trim,bars:[2,4]});if(u)pane(k,w,d,0,u*w,1.95,1.1,2.0,{shut,frame:trim,bars:[2,4]})}door(k,w,d,0,0,.55,1.3,2.35,[.20,.035,.03],trim)
  for(const s of [1,3])for(const u of [-.25,.25]){pane(k,w,d,s,u*d,h-1.35,1,1.6,{shut,frame:trim,bars:[2,4]});pane(k,w,d,s,u*d,1.95,1,1.9,{shut,frame:trim,bars:[2,4]})}for(const u of [-.33,0,.33]){pane(k,w,d,2,u*w,h-1.35,1,1.6,{shut,frame:trim});pane(k,w,d,2,u*w,1.95,1,1.8,{shut,frame:trim})}
  // The porch: deck, turned posts, rail and a shallow roof.
  const z=d/2,o=2.5;k.box(0,-.2,z+o/2,w,1.4,o,L.boards,[.30,.29,.27]);for(let j=0;j<=6;j++){const x=-w/2+.18+(w-.36)*j/6;k.box(x,1.85,z+o-.16,.20,2.75,.20,L.plain,trim)}k.face([-w/2-.2,3.14,z+o+.25],[w/2+.2,3.14,z+o+.25],[w/2+.2,3.82,z],[-w/2-.2,3.82,z],L.shingle,slate);k.box(0,3.12,z+o/2+.05,w+.3,.16,o+.2,L.plain,trim)
  for(const [a,b] of [[-w/2+.2,-1.25],[1.25,w/2-.2]])for(const y of [.62,1.38]){k.beam([a,y,z+o-.16],[b,y,z+o-.16],.08,L.plain,trim)}for(let x=-w/2+.4;x<w/2-.3;x+=.2)if(Math.abs(x)>1.2)k.box(x,1.0,z+o-.16,.045,.74,.045,L.plain,trim);steps(k,0,z+o+.2,.5,2.3)
  for(const s of [-1,1])chimney(k,s*w*.40,0,h+1.6,top+1.0,1.15,.75,L.stone,[.26,.115,.075]);for(let j=0;j<26;j++)k.tuft(-w/2+.3+(w-.6)*j/25+(Math.abs(j-12.5)<3?(j<12.5?-1.4:1.4):0),.25,z+o+.5,.46,j%4===1?[.55,.48,.56]:leaf,j*1.7,.95)
 }}
}
function lodge(i:number):Made{
 const w=12+2*i,d=7,f=1.3,h=f+2.8,t:C=([[.055,.215,.205],[.44,.33,.10]] as C[])[i],trim:C=[.60,.57,.48],rust:C=[.27,.085,.050]
 return {w:w+4,d:d+5,h:h+3,build(k){
  const W=w+3.6,D=d+4;for(let a=0;a<=4;a++)for(let b=0;b<=3;b++)k.box(-W/2+.2+(W-.4)*a/4,-.6,-D/2+.2+(D-.4)*b/3,.26,3.6,.26,L.boards,[.13,.09,.06]);k.box(0,f-.09,0,W,.18,D,L.boards,[.21,.14,.085]);walls(k,w,d,f,h,L.siding,t)
  roof(k,{w:W,d:D,y:h-.32,pitch:25,eave:.6,gable:.6,thick:.10,l:L.boards,t:rust,edge:trim,turned:true,ends:{l:L.slats,t}});for(const [a,b,c,e] of [[-1,1,1,1],[1,1,1,-1],[1,-1,-1,-1],[-1,-1,-1,1]]){const A:P=[a*(W/2-.12),f,b*(D/2-.12)],B:P=[c*(W/2-.12),f,e*(D/2-.12)],n=Math.round(Math.hypot(B[0]-A[0],B[2]-A[2])/2.4);for(let j=0;j<n;j++){const s=j/n,x=A[0]+(B[0]-A[0])*s,z=A[2]+(B[2]-A[2])*s;k.box(x,(f+h)/2,z,.15,h-f,.15,L.boards,trim)}for(const y of [.35,.95])k.beam([A[0],f+y,A[2]],[B[0],f+y,B[2]],.07,L.boards,trim)}
  const g:Pane={frame:trim,shut:[.17,.09,.05],bars:[2,1]};for(const u of [-.33,.33])pane(k,w,d,0,u*w,f+1.55,1.2,1.2,g);door(k,w,d,0,0,f,1.2,2.15,[.17,.09,.05],trim);for(const s of [1,3])for(const u of [-.22,.22])pane(k,w,d,s,u*d,f+1.55,1,1.1,g);for(const u of [-.3,.3])pane(k,w,d,2,u*w,f+1.55,1,1.1,g)
  for(let j=0;j<7;j++)k.box(0,f-.2-.2*j-.1,D/2+.2+.28*j,1.8,.10,.32,L.boards,[.21,.14,.085]);for(let j=0;j<16;j++)k.tuft(-W/2+.6+(W-1.2)*j/15,f+1.0,D/2+.02,.26,j%2?[.55,.08,.30]:leaf,j*2.3,.9)
 }}
}
// Turned shapes: domes, turrets and mill towers.
export function lathe(k:Kit,x:number,z:number,rows:readonly (readonly [number,number])[],n:number,l:number,t:C,from=0){
 for(let j=1;j<rows.length;j++)for(let i=0;i<n;i++){const a=from+i/n*6.28319,b=from+(i+1)/n*6.28319,q=(r:number,y:number,w:number):P=>[x+r*Math.sin(w),y,z+r*Math.cos(w)],[r0,y0]=rows[j-1],[r1,y1]=rows[j];k.face(q(r0,y0,a),q(r0,y0,b),q(r1,y1,b),q(r1,y1,a),l,t,1,[i*6.28*r0/n,y0])}
}
const ogee=(k:Kit,x:number,z:number,y:number,r:number,h:number,t:C)=>{lathe(k,x,z,[[r*1.12,y],[r*1.12,y+.18],[r*.98,y+.25],[r*1.03,y+h*.22],[r*.92,y+h*.40],[r*.60,y+h*.58],[r*.28,y+h*.72],[r*.14,y+h*.86],[.05,y+h]],14,L.plain,t);k.box(x,y+h+.7,z,.07,1.5,.07,L.plain,[.34,.26,.10]);k.box(x+.35,y+h+1.05,z,.75,.42,.03,L.plain,[.46,.34,.12])}
function ranch(i:number):Made{
 const w=11.5+2*i,d=13,h=3.5,log:C=([[.250,.150,.082],[.170,.098,.056]] as C[])[i],tin:C=([[.055,.090,.075],[.150,.105,.075]] as C[])[i],rock:C=[.25,.235,.21]
 return {w:w+5,d:d+7,h:h+5,build(k){
  walls(k,w,d,-2.6,.9,L.stone,rock);walls(k,w,d,.9,h,L.siding,log);const pitch=38,top=roof(k,{w,d,y:h,pitch,eave:1.2,gable:1.9,thick:.20,l:L.shingle,t:tin,edge:[.12,.075,.045],ends:{l:L.siding,t:log}})
  // A gable of glass between heavy posts.
  const g:Pane={frame:[.10,.065,.04],bars:[1,2]};for(const u of [-.24,-.08,.08,.24]){pane(k,w,d,0,u*w,1.95,1.5,2.0,{...g,lit:.5});const e=(1-2*Math.abs(u))*w/2*Math.tan(pitch*R)-1.0;if(e>1)pane(k,w,d,0,u*w,h+.25+e/2,1.5,e,g)}
  for(const s of [-1,1]){k.beam([s*w*.47,.5,d/2+1.75],[s*w*.47,h+.5,d/2+1.75],.32,L.boards,log);k.beam([s*(w/2+.9),h-.62,d/2+1.72],[0,top-.42,d/2+1.72],.26,L.boards,log,.34)}k.beam([-w*.5,h+.3,d/2+1.75],[w*.5,h+.3,d/2+1.75],.30,L.boards,log);k.beam([0,h+.3,d/2+1.75],[0,top-.5,d/2+1.75],.26,L.boards,log)
  const z=d/2,o=3.6;k.box(0,.42,z+o/2,w+2.6,.16,o,L.boards,[.26,.17,.10]);for(let j=0;j<=6;j++)k.box(-w/2-1.1+(w+2.2)*j/6,-.8,z+o-.2,.24,2.4,.24,L.boards,log);for(const [a,b] of [[[-w/2-1.2,z+o-.1],[-1.4,z+o-.1]],[[1.4,z+o-.1],[w/2+1.2,z+o-.1]],[[-w/2-1.2,z+.1],[-w/2-1.2,z+o-.1]],[[w/2+1.2,z+.1],[w/2+1.2,z+o-.1]]] as [number,number][][]){for(const y of [.85,1.45])k.beam([a[0],y,a[1]],[b[0],y,b[1]],.10,L.boards,log);const n=Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/.5);for(let j=0;j<=n;j++)k.box(a[0]+(b[0]-a[0])*j/n,.95,a[1]+(b[1]-a[1])*j/n,.07,1.0,.07,L.boards,log)}
  steps(k,0,z+o+.2,.42,2.4);for(const s of [1,3])for(const u of [-.3,0,.3])pane(k,w,d,s,u*d,2.1,1.2,1.35,{frame:[.10,.065,.04],shut:i?[.05,.10,.08]:undefined});for(const u of [-.25,.25])pane(k,w,d,2,u*w,2.1,1.3,1.3,g)
  k.box(-w/2-.55,(top-2.6)/2+.4,-d*.12,1.5,top+3.4,2.3,L.stone,rock);k.box(-w/2-.55,top+2.15,-d*.12,1.8,.2,2.6,L.stucco,[.22,.21,.19])
  for(let j=0;j<14;j++)k.tuft(-w/2-.8+(w+1.6)*((j*.618)%1),.15,z+o+.7,.5,[[.36,.20,.46],leaf,[.62,.42,.08],leaf][j%4] as C,j*1.7+i,.9);for(let r=0;r<6;r++)for(let j=0;j<18;j++)k.beam([w/2+.12,.12+r*.21,-d*.38+j*.21],[w/2+.75,.12+r*.21,-d*.38+j*.21],.19,L.boards,j%3?[.30,.20,.12]:[.21,.135,.08])
 }}
}
// Flint walls, brick dressings and pantiles.
function flint(i:number):Made{
 const w=12+3*i,d=6.2,h=i===2?4.9:3.3,t:C=[.235,.232,.222],brick:C=[.30,.115,.065],pan:C=([[.36,.135,.060],[.30,.115,.060],[.085,.080,.082]] as C[])[i],trim:C=([[.12,.22,.24],[.55,.53,.47],[.09,.16,.12]] as C[])[i]
 return {w:w+1,d:d+3,h:h+4,build(k){
  walls(k,w,d,-2.3,h,L.stone,t);walls(k,w+.06,d+.06,-.2,.45,L.plain,brick);const o={pitch:47,eave:.30,gable:.06,thick:.13,l:L.tile,t:pan,edge:brick},top=roof(k,{...o,w,d,y:h,turned:true,ends:{l:L.stone,t}})
  for(const s of [0,1,2,3])for(const e of [-1,1]){const p=wall(w,d,s,e*(long(w,d,s)/2-.19),h/2,.02);k.box(...p,.42,h,.10,L.plain,brick,s*Math.PI/2)}for(const e of [-1,1])for(const s of [-1,1])k.beam([e*(w/2+.03),h-.1,s*d/2],[e*(w/2+.03),top-.12,0],.16,L.plain,brick,.34)
  const g:Pane={frame:[.60,.58,.52],bars:[2,3]},dressed=(s:number,u:number,y:number,a:number,b:number,q=g)=>{for(const e of [-1,1]){const p=wall(w,d,s,u+e*(a/2+.13),y,.03);k.box(...p,.25,b+.35,.08,L.plain,brick,s*Math.PI/2)}const p=wall(w,d,s,u,y+b/2+.16,.03);k.box(...p,a+.55,.26,.09,L.plain,brick,s*Math.PI/2);pane(k,w,d,s,u,y,a,b,q)}
  for(const u of [-.36,-.14,.16,.38]){dressed(0,u*w,1.55,1.05,1.15,{...g,box:u<0?rose:undefined});if(i===2)dressed(0,u*w,h-.75,1,1,g)}door(k,w,d,0,.02*w,-.02,1.0,2.05,trim,[.6,.58,.52]);for(const u of [-.32,0,.32])dressed(2,u*w,1.6,.95,1.05);for(const s of [1,3])dressed(s,0,h+.75,.8,.9)
  if(i<2)for(const u of [-.24,.26]){const x=u*w,y=h+.75;k.box(x,y+.25,d/2-1.1,1.35,1.5,1.6,L.tile,pan);k.face([x-.5,y-.2,d/2-.28],[x+.5,y-.2,d/2-.28],[x+.5,y+.75,d/2-.28],[x-.5,y+.75,d/2-.28],L.glass,[.25,.6,0]);for(const j of [-1,0,1])k.box(x+j*.5,y+.28,d/2-.26,.07,1.0,.06,L.plain,[.6,.58,.52]);k.box(x,y+1.05,d/2-1.05,1.7,.12,1.95,L.tile,pan)}
  for(const s of [-1,1])chimney(k,s*(w/2-.4),0,h+1.4,top+1.0,.7,1.0,L.plain,brick);for(let j=0;j<20;j++)k.tuft(-w/2+.4+(w-.8)*j/19,.2,d/2+.5+.1*Math.sin(j*2.7),.36,([[.20,.24,.52],leaf,[.60,.30,.40],[.30,.34,.22]] as C[])[j%4],j*2.9+i,.95)
 }}
}
// A tower mill. Its sails turn, so they are kept apart.
function mill():Made{return {w:12,d:12,h:20,rare:true,build(k){
 const tar:C=[.050,.046,.044],white:C=[.66,.645,.60];lathe(k,0,0,[[5.0,-2.5],[4.7,.2],[3.0,13.2]],20,L.plain,tar);lathe(k,0,0,[[3.35,13.15],[3.35,13.5],[2.9,13.6]],20,L.boards,white);lathe(k,0,0,[[3.0,13.5],[3.05,14.2],[2.7,15.2],[1.9,16.1],[.9,16.8],[.3,17.4],[.05,17.9]],16,L.siding,white)
 for(const [y,a] of [[2.6,.5],[5.6,-.4],[8.4,.6],[11,-.2],[5.6,2.4],[8.4,3.4]]){const r=4.7-1.7*y/13.2,x=r*Math.sin(a),z=r*Math.cos(a);k.box(x,y,z,1.05,1.5,.34,L.plain,white,a);k.box(x*1.045,y,z*1.045,.8,1.25,.12,L.plain,[.03,.035,.04],a);k.box(x*1.06,y,z*1.06,.06,1.25,.06,L.plain,white,a);k.box(x*1.06,y,z*1.06,.8,.06,.06,L.plain,white,a)}
 k.box(0,1.1,4.72,1.5,2.5,.4,L.boards,[.10,.20,.22]);k.beam([0,14.6,2.2],[0,14.75,3.7],.42,L.boards,tar);k.beam([0,14.5,-2.6],[0,15.6,-5.4],.22,L.boards,white);for(let j=0;j<8;j++){const a=j/8*6.283;k.beam([0,15.7,-5.6],[1.5*Math.cos(a),15.7+1.5*Math.sin(a),-5.6],.10,L.boards,white,.5)}
 const w=9,d=5.2;walls(k,w,d,-2,2.7,L.stone,[.235,.232,.222],[0,1,2,3],7.6,-1);roof(k,{w,d,y:2.7,pitch:46,eave:.3,gable:.05,thick:.13,l:L.tile,t:[.36,.135,.060],edge:[.30,.115,.065],turned:true,dx:7.6,dz:-1,ends:{l:L.stone,t:[.235,.232,.222]}});for(const u of [-.3,.05,.35])pane(k,w,d,0,u*w,1.45,1,1.1,{frame:[.6,.58,.52]},7.6,-1)
}}}
export function sails(){
 const k=new Kit(),white:C=[.66,.645,.60];for(let j=0;j<4;j++){const a=j*Math.PI/2+.3,c=Math.cos(a),s=Math.sin(a),q=(u:number,v:number,z:number):P=>[u*c-v*s,u*s+v*c,z];k.beam(q(-.2,0,0),q(9.2,0,0),.24,L.boards,white,.20);for(let i=0;i<=17;i++)k.beam(q(1.9+i*.43,-.35,.02),q(1.9+i*.43,1.75,.16),.055,L.plain,white);for(const v of [.62,1.2,1.75])k.beam(q(1.9,v,.05+v*.07),q(9.2,v,.05+v*.07),.06,L.plain,white);k.face(q(1.9,.05,.0),q(9.2,.05,.0),q(9.2,1.72,.13),q(1.9,1.72,.13),L.slats,white);k.face(q(9.2,.05,-.02),q(1.9,.05,-.02),q(1.9,1.72,.11),q(9.2,1.72,.11),L.slats,white,.8)}k.box(0,0,.1,.9,.9,.7,L.plain,[.12,.10,.09]);return k.geometry()
}
// White walls, blue shutters and a deep verandah under round tiles.
function fazenda(i:number):Made{
 const w=17+3*i,d=9,h=3.9,t:C=([[.66,.64,.58],[.60,.46,.22]] as C[])[i],blue:C=([[.045,.13,.30],[.055,.20,.13]] as C[])[i],tile:C=[.36,.150,.070]
 return {w:w+6,d:d+8,h:h+3.5,build(k){
  walls(k,w+5,d+5,-3.6,.5,L.stone,[.22,.20,.175]);walls(k,w,d,.6,h,L.stucco,t);for(const s of [0,1,2,3])for(const e of [-1,1]){const p=wall(w,d,s,e*(long(w,d,s)/2-.17),(h+.8)/2,.02);k.box(...p,.36,h-.8,.10,L.plain,blue,s*Math.PI/2)}
  roof(k,{w:w+5.4,d:d+5.4,y:h-.62,pitch:23,eave:.5,gable:.5,thick:.16,l:L.tile,t:tile,edge:[.28,.13,.07],turned:true,ends:{l:L.stucco,t}});k.box(0,.62,0,w+5.2,.36,d+5.2,L.stone,[.27,.19,.14])
  for(const [a,b,c,e] of [[-1,1,1,1],[1,1,1,-1],[1,-1,-1,-1],[-1,-1,-1,1]]){const A:P=[a*(w/2+2.5),.8,b*(d/2+2.5)],B:P=[c*(w/2+2.5),.8,e*(d/2+2.5)],n=Math.round(Math.hypot(B[0]-A[0],B[2]-A[2])/3);for(let j=0;j<n;j++){const s=j/n,x=A[0]+(B[0]-A[0])*s,z=A[2]+(B[2]-A[2])*s;k.box(x,1.05,z,.44,.5,.44,L.stucco,t);k.box(x,(h+.8)/2,z,.24,h-.8,.24,L.boards,blue);for(const q of [-1,1])k.beam([x,h-.7,z],[x+(Math.abs(B[0]-A[0])>1?q*.6:0),h-.15,z+(Math.abs(B[2]-A[2])>1?q*.6:0)],.12,L.boards,blue)}k.beam([A[0],h-.06,A[2]],[B[0],h-.06,B[2]],.22,L.boards,blue)}
  const g:Pane={shut:blue,frame:[.62,.60,.54],surround:blue,bars:[2,4]};for(const u of [-.40,-.24,-.09,.09,.24,.40])if(Math.abs(u)>.1)pane(k,w,d,0,u*w,2.2,1.05,1.9,g);door(k,w,d,0,0,.8,1.6,2.6,blue,[.6,.58,.52]);for(const u of [-.36,-.12,.12,.36])pane(k,w,d,2,u*w,2.2,1.05,1.7,g);for(const s of [1,3])for(const u of [-.25,.25])pane(k,w,d,s,u*d,2.2,1.05,1.8,g);steps(k,0,d/2+2.9,.72,2.6)
  for(let j=0;j<9;j++){const x=-w/2-1.4+(w+2.8)*j/8;if(Math.abs(x)>1.5){k.tuft(x,h-1.15,d/2+2.45,.36,j%2?[.62,.06,.34]:leaf,j*2.3,.9);k.beam([x,h-1.0,d/2+2.45],[x,h-.2,d/2+2.45],.02,L.plain,[.1,.1,.1])}}for(let j=0;j<26;j++)k.tuft(-w/2-2.4+(w+4.8)*j/25+(Math.abs(j-12.5)<2.2?(j<13?-1.5:1.5):0),.25,d/2+3.3,.55,[[.62,.06,.34],leaf,[.62,.30,.05],leaf][j%4] as C,j*1.7,.95)
 }}
}
// The old house beyond the lake: pale limestone, tall windows, towers with lead cupolas, chimneys like columns.
// The great house of Burghley (great-house.ts) comes in three forms: every stone, from afar, and what throws its shadow.
function mansion():Made{return {w:80,d:52,h:33,rare:true,build:k=>greatHouse(k,k.far?1:0),shade:k=>greatHouse(k,2)}}
// A white castle: harled walls, crow-stepped gables and pointed turrets.
function castle():Made{return {w:66,d:26,h:28,rare:true,build(k){
 const t:C=[.655,.645,.605],slate:C=[.075,.080,.088],edge:C=[.50,.49,.46],g:Pane={frame:[.60,.59,.55],bars:[2,4]}
 const range=(x:number,z:number,w:number,d:number,h:number,pitch:number,turned:boolean,n:number,floors:number)=>{
  walls(k,w,d,-3.5,h,L.stucco,t,[0,1,2,3],x,z);const top=roof(k,{w,d,y:h,pitch,eave:.18,gable:-.25,thick:.12,l:L.shingle,t:slate,edge:slate,turned,dx:x,dz:z,ends:{l:L.stucco,t}})
  // Steps up both gables.
  const span=turned?d:w,run=turned?w:d,rise=span/2*Math.tan(pitch*R),m=Math.max(4,Math.round(span/1.5));for(const e of [-1,1])for(let j=0;j<=m;j++){const u=-span/2+span*j/m,y=h+rise*(1-2*Math.abs(u)/span)+.25,b=span/m+.04;if(turned)k.box(x+e*(run/2-.05),y-.45,z+u,.62,1.5,b,L.stucco,t);else k.box(x+u,y-.45,z+e*(run/2-.05),b,1.5,.62,L.stucco,t)}
  for(const s of [0,1,2,3]){const e=long(w,d,s),c=s%2?Math.max(1,Math.round(d/4.6)):n;for(let j=0;j<c;j++)for(let f=0;f<floors;f++)pane(k,w,d,s,-e/2+e*(j+.5)/c,2+f*(h-2.2)/Math.max(1,floors-.35),1.15,f===floors-1?1.4:1.95,g,x,z)}
  for(const e of [-.42,.42])if(turned)chimney(k,x+e*w,z,h+rise*.55,top+1.5,1.7,1.0,L.stucco,t);return top}
 const turret=(x:number,z:number,y0:number,y1:number,r:number)=>{lathe(k,x,z,[[.25,y0-2.4],[r*.72,y0-1.0],[r,y0],[r,y1],[r+.16,y1+.05]],14,L.stucco,t);lathe(k,x,z,[[r+.24,y1],[.05,y1+r*2.7]],14,L.shingle,slate);k.box(x,y1+r*2.7+.4,z,.06,1,.06,L.plain,[.35,.27,.1])}
 range(-6,0,40,11,11.5,44,true,9,3);range(-28,1.5,12,9.5,8.5,42,true,3,2);range(24.5,1,18,10,9,42,true,4,2)
 // The great tower with battlements, a cap house and corner turrets.
 {const x=9,z=2.6,W=12.5,H=20;walls(k,W,W,-3.5,H,L.stucco,t,[0,1,2,3],x,z);for(const s of [0,1,2,3]){for(let j=0;j<9;j++){const p=wall(W+.6,W+.6,s,-W/2+W*(j+.5)/9,H+1.15,-.2);k.box(p[0]+x,p[1],p[2]+z,.8,.9,.4,L.stucco,t,s*Math.PI/2)}const p=wall(W+.6,W+.6,s,0,H+.3,-.2);k.box(p[0]+x,p[1],p[2]+z,W+.6,.9,.4,L.stucco,t,s*Math.PI/2);for(let f=0;f<5;f++)for(const u of [-.26,.26])pane(k,W,W,s,u*W,2.2+f*3.9,1.15,1.9,g,x,z)}k.face([x-W/2,H,z+W/2],[x+W/2,H,z+W/2],[x+W/2,H,z-W/2],[x-W/2,H,z-W/2],L.plain,slate);range(x,z,8,6.4,H+2.6,46,true,2,1);for(const a of [-1,1])for(const b of [-1,1])turret(x+a*W/2,z+b*W/2,H-2.6,H+2.2,1.35)}
 {const x=-14,z=4.6;range(x,z,7.6,7,16,48,false,2,4);for(const a of [-1,1])turret(x+a*3.8,z+3.5,13.6,17.2,1.05);k.box(x,1.5,z+3.6,2,3.1,.2,L.boards,[.10,.065,.04]);k.box(x,3.4,z+3.65,2.8,.5,.4,L.stucco,edge)}
 for(const [x,z] of [[-34,6.1],[-22,6.1],[33.4,6]])turret(x,z,6.4,9.8,1.0);k.beam([9,25.5,2.6],[9,35,2.6],.14,L.plain,[.6,.6,.58]);k.face([9.1,32.4,2.6],[12.6,32.2,2.7],[12.6,34.5,2.7],[9.1,34.8,2.6],L.plain,[.05,.14,.38]);k.face([12.6,32.2,2.7],[9.1,32.4,2.6],[9.1,34.8,2.6],[12.6,34.5,2.7],L.plain,[.05,.14,.38])
}}}
const kinds:Record<string,()=>Made[]>={ranch:()=>[ranch(0),ranch(1),barn(1)],minka:()=>[minka(0),minka(1)],mas:()=>[mas(0),mas(1),mas(2)],hamlet:()=>[cottage(0),cottage(1),cottage(2),mansion()],croft:()=>[croft(0),croft(1),castle()],farm:()=>[barn(0),farmhouse(),barn(1)],shore:()=>[flint(0),flint(1),flint(2),mill()],fazenda:()=>[fazenda(0),fazenda(1),lodge(0)]}
const book=new Map<string,Made[]>()
export const housesOf=(village:string)=>{let m=book.get(village);if(!m&&kinds[village])book.set(village,m=kinds[village]());return m??[]}
export type Stand={kind:number,x:number,y:number,z:number,turn:number,size:number,tone:number,far:boolean}

// Scans at their true size, tinted to the colour of the region.
const metres=[2,2,1.8,2,1.7,1.8,1.5,.95,2.5,3,1.5,1.6]
export function houseMaterial(warm:number){
 const [pic,rel]=sheets??[null,null],m=new T.MeshStandardMaterial({roughness:.88,vertexColors:true,side:T.DoubleSide})
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{sheet:{value:pic},slopes:{value:rel},yew:{value:cut?.[0]??null},leafage:{value:cut?.[1]??null}})
  s.vertexShader='attribute vec3 matter;varying vec3 mat_,at3,wide3;varying float own;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n{vec4 w=vec4(transformed,1.);vec3 n=normal;own=0.;\n#ifdef USE_INSTANCING\nw=instanceMatrix*w;n=mat3(instanceMatrix)*n;own=fract(instanceMatrix[3].x*.37+instanceMatrix[3].z*.71);\n#endif\nmat_=matter;at3=vec3(position.x,position.y,position.z);wide3=mat3(modelMatrix)*n;}')
  s.fragmentShader=`varying vec3 mat_,at3,wide3;varying float own;uniform highp sampler2DArray sheet,slopes;uniform sampler2D yew,leafage;${noiseShader}
  // Which plant a hedge is cut from: dark green is yew, brighter green box, everything else beech in its autumn leaf.
  // Leaves that stay on the twig all winter: most copper, some faded to tan, some dark, a few still green at the rib.
  vec3 dead(float r){return r<.52?mix(vec3(.72,.66,.62),vec3(1.05,1.,.95),r/.52):r<.80?vec3(1.28,1.52,1.75):r<.92?vec3(.46,.42,.45):vec3(.62,1.12,.72);}
  float plantOf(vec3 t){return t.g>t.r*1.3?t.g>(t.r+t.b)*1.34?1.:0.:2.;}
  const float metres_[12]=float[12](${metres.map(v=>v.toFixed(2)).join(',')});const vec3 mean_[12]=vec3[12](MEANS);
  vec3 bump_;float gloss_,glow_,crev_;
`.replace('MEANS',means.map(v=>`vec3(${v.map(n=>n.toFixed(3)).join(',')})`).join(','))+s.fragmentShader.replace('#include <color_fragment>',`{
   int l=int(mat_.z+.5);vec2 u=mat_.xy;bump_=vec3(0.,0.,1.);gloss_=.9;glow_=0.;crev_=1.;vec3 tint=vColor;float d=length(vViewPosition);
   if(l<12){
    float k=1./metres_[l];vec2 q=u*k+own*vec2(3.17,1.71);vec2 dx=dFdx(u)*k,dy=dFdy(u)*k;
    // Shift every other course so that no two tiles of the scan line up.
    float row=floor(q.y);q.x+=row*.381;vec4 c=textureGrad(sheet,vec3(q,float(l)),dx,dy);vec3 n=textureGrad(slopes,vec3(q,float(l)),dx,dy).xyz;
    float big=noise(u*.55+own*9.)*.6+noise(u*2.1+own*5.)*.4,deep=l==8||l==4||l==6?1.:.72;vec3 g=mix(vec3(1.),c.rgb/mean_[l],deep);
    diffuseColor.rgb=tint*g*(.74+.52*big);bump_=vec3(n.xy*2.-1.,1.);crev_=mix(1.,n.z,.85);
    // Rain, splash and shelter: dark feet, streaks below sills, pale sheltered timber.
    float foot=smoothstep(.95,-.1,at3.y+.5*(noise(vec2(u.x*1.7,own*7.))-.5)),run=smoothstep(.52,.86,noise(vec2(u.x*3.1,u.y*.22)+own*11.));
    if(l==3||l==5||l==11||l==1)diffuseColor.rgb*=mix(vec3(1.),vec3(.52,.50,.42),foot*.75)*mix(vec3(1.),vec3(.74,.72,.68),run*.55);
    // Masonry draws water from the ground: the lowest course is dark, with green in it, where the grass stands against it.
    if(l==4||l==6)diffuseColor.rgb*=mix(vec3(1.),vec3(.44,.47,.33),smoothstep(.55,-.05,at3.y+.35*(noise(vec2(u.x*2.3,own*5.))-.5)));
    // Oxide paint goes chalky board by board where the weather comes from, and the wood shows grey where it has gone.
    if((l==11||l==1)&&tint.r>1.6*tint.g){float brd=floor((l==11?u.y:u.x)/.19),gone=smoothstep(.42,.86,.55*noise(vec2(brd*3.7,(l==11?u.x:u.y)*.35)+own*3.)+.45*noise(u*vec2(.5,.9)+own*8.)),bare=smoothstep(.70,.80,noise(vec2(u.x*(l==11?1.3:7.),u.y*(l==11?7.:1.3))+own*2.))*smoothstep(3.,.2,at3.y);
     diffuseColor.rgb=mix(diffuseColor.rgb*(.88+.2*h2(vec2(brd,own*7.))),vec3(dot(diffuseColor.rgb,vec3(.3,.5,.2)))*vec3(1.75,1.02,.88),.42*gone);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.17,.155,.135)*c.rgb/mean_[l],bare*.6);}
    if(l==9||l==7||l==8){float moss=smoothstep(.55,.80,noise(u*.9+own*4.)*.6+noise(u*4.3)*.4);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.075,.095,.030)*(.6+.8*c.a),moss*(l==7?.62:.42));}
   }else if(l==12){
    // A dim room behind the pane, curtains at the sides, a lamp in some.
    vec3 e=normalize(cameraPosition-(at3));vec2 p=u;float fold=.5+.5*sin(p.x*62.+3.*noise(vec2(p.x*9.,p.y*2.))),side=smoothstep(.27,.23,min(p.x,1.-p.x)+.05*sin(p.y*7.))+smoothstep(.86,.90,p.y)*.6;float lamp=step(.62,fract(tint.g*17.3+own*5.1));
    vec3 room=mix(vec3(.018,.016,.014),vec3(.16,.13,.10),smoothstep(.0,.8,noise(p*vec2(3.,2.4)+tint.g*9.+own*7.))*.5);room=mix(room,vec3(.42,.39,.33)*(.55+.45*fold),clamp(side,0.,1.)*.85);
    diffuseColor.rgb=room;gloss_=.06;glow_=lamp*${warm.toFixed(2)}*(1.-.5*length(p-vec2(.5,.6)));
   }else if(l==13){
    vec2 g=abs(fract(u*vec2(4.,6.))-.5);float bar=max(smoothstep(.44,.47,g.x),smoothstep(.45,.475,g.y));bar=max(bar,step(.47,abs(u.x-.5)));bar=max(bar,step(u.y,.26)*.9);
    diffuseColor.rgb=mix(tint*(.92+.14*noise(u*17.)),vec3(.075,.045,.026),bar);glow_=(1.-bar)*${(warm*.8).toFixed(2)}*.45;
   }else if(l==14){
    // Leaves and flowers one over the other: each has a place, a turn and a size of its own, and the upper one hides the lower.
    // Red and pink ones are roses, wound from the heart outward; the others have five petals and an eye.
    vec3 w_=abs(cross(dFdx(at3),dFdy(at3)));vec2 q=(w_.y>max(w_.x,w_.z)?at3.xz:w_.x>w_.z?at3.zy:at3.xy)*19.+own*7.,c_=floor(q);bool plant=tint.g>tint.r*1.15,rose_=!plant&&tint.r>1.45*max(tint.g,tint.b);
    float best=-1.,who=0.,e_=0.,ring_=0.,side_=0.;vec2 lean_=vec2(0.);bool bloom_=false;
    for(int i=0;i<9;i++){
     vec2 id=c_+vec2(float(i%3),float(i/3))-1.;float r1=h2(id),r2=h2(id+31.),r3=fract(r1*57.31+r2*13.17),a=6.2832*r3;vec2 o=q-id-.5-.62*(vec2(r1,r2)-.5);bool f_=!plant&&r2>.40;float rank=r3+(f_?1.2:0.);if(rank<best)continue;
     if(f_){float R=(rose_?.60:.52)+.22*r1,b_=atan(o.y,o.x)+a,e=length(o)/R;if(e>.80+.20*(rose_?abs(cos(b_*2.5)):pow(abs(cos(b_*2.5)),.7)))continue;best=rank;who=r1;e_=e;bloom_=true;ring_=rose_?fract(e*2.7+b_/6.2832):abs(cos(b_*2.5));side_=b_;lean_=o/R*.85+.5*(vec2(r1,r3)-.5);}
     else{vec2 t_=vec2(cos(a),sin(a)),p_=vec2(dot(o,t_),dot(o,vec2(-t_.y,t_.x)));float x_=p_.x/(.80+.25*r1),v_=.40*(1.-x_*x_)*(1.-.40*x_);if(abs(x_)>1.||abs(p_.y)>v_)continue;best=rank;who=r1;bloom_=false;e_=abs(p_.y)/max(v_,.01);side_=x_;ring_=r3;lean_=1.1*(vec2(r1,r2)-.5)+.45*sign(p_.y)*vec2(-t_.y,t_.x);}
    }
    float edge_=abs(dot(normalize(vNormal),normalize(vViewPosition))),far_=smoothstep(12.,38.,d);if(best<0.&&edge_<.62&&d<45.)discard;
    vec3 green=plant?tint*(.62+.86*who):vec3(.046,.094,.022)*(.55+.95*who),mean_=plant?tint:mix(vec3(.040,.080,.020),tint*.92,.62);
    if(best<0.){diffuseColor.rgb=mix(plant?tint*.16:vec3(.008,.014,.004),mean_,far_);crev_=.35;}
    else if(bloom_){vec3 petal=tint*(.62+.50*who);if(rose_)petal*=mix(.34,1.08,smoothstep(.0,.85,ring_))*mix(.66,1.05,e_);else{petal*=mix(.80,1.12,ring_)*mix(.82,1.06,e_);petal=mix(vec3(.46,.31,.035),petal,smoothstep(.17,.25,e_));}diffuseColor.rgb=mix(petal,mean_,far_*.8);bump_=vec3(lean_*(1.-far_)+(rose_?(ring_-.5)*.5*lean_:vec2(0.)),1.);crev_=mix(.72+.28*e_,1.,far_);gloss_=.62;}
    else{diffuseColor.rgb=mix(green*mix(1.28,.86,smoothstep(.0,.16,e_))*(.80+.32*e_)*mix(vec3(1.),vec3(1.30,1.12,.70),step(.80,ring_)),mean_,far_*.8);bump_=vec3(lean_*(1.-far_),1.);crev_=mix(.50+.5*min(1.,best),.9,far_);gloss_=.60;}
   }else if(l==16){
    // A clipped hedge: a felt of shoots, dark between them, lighter where this year's have grown past the cut. The
    // leaves lie on the face itself, so the picture is laid along the two directions the face runs in. It is laid
    // twice, once turned about, and the shoot that stands out further wins, so that no hedge repeats itself.
    vec3 w_=abs(normalize(wide3));vec2 q=(w_.y>.6?at3.xz:w_.x>w_.z?at3.zy:at3.xy);float kind_=plantOf(tint),k_=kind_>1.5?.56:1.25;
    vec2 a_=q*k_+own,b_=vec2(-q.x,q.y)*k_*.93+vec2(.37,.61);float yew_=step(kind_,.5);
    vec4 c1=yew_>.5?texture2D(yew,a_):texture2D(leafage,a_),c2=yew_>.5?texture2D(yew,b_):texture2D(leafage,b_);
    float turn_=smoothstep(-.10,.10,(noise(q*2.3+own*7.)-.5)*1.1+(c2.a-c1.a)*.9);vec4 c=mix(c1,c2,turn_);vec2 n_=c.xy*2.-1.;n_.x*=mix(1.,-1.,turn_);
    float high=clamp((c.a-.3)/.7,0.,1.),big=noise(q*1.3+3.+own*5.)*.6+noise(q*4.1+9.)*.4,fresh=smoothstep(.62,.98,high)*smoothstep(.35,.75,noise(q*2.7+21.)),b=c.b/(yew_>.5?.44:.56);
    diffuseColor.rgb=tint*pow(b,1.45)*(.36+.54*big)*mix(vec3(1.),vec3(1.10,1.,.82),big)*mix(vec3(1.),kind_>1.5?vec3(1.12,1.10,1.02):vec3(1.42,1.28,.92),fresh);
    // No two leaves of a beech turn alike. Both halves of a leaf lie on one axis, so that axis tells the leaves apart.
    if(kind_>1.5){float leaf_=.5+.5*sin(6.*atan(n_.y,n_.x)+9.*big);diffuseColor.rgb*=mix(vec3(1.),dead(leaf_),min(1.,length(n_)*2.4));}
    bump_=vec3(n_*1.15,1.);crev_=.22+.78*smoothstep(.30,.95,high);gloss_=.96;
   }else if(l==19){
    // A single shoot that stands out from the cut: needles in two ranks, or leaves on a twig. Everything between is air.
    float kind_=plantOf(tint),n_=kind_<.5?9.:kind_<1.5?5.:3.,side=sign(u.x),x=abs(u.x),y=u.y,reach_=min(1.,.35+y*4.)*(1.-.60*y*y*y),v=(y-x*(kind_<.5?.42:.30))*n_+(side>0.?.5:0.),f=abs(fract(v)-.5),t_=clamp(x/reach_,0.,1.);
    float wide_=kind_<.5?.27*(1.-.6*t_*t_):.47*sin(3.1416*pow(t_,.8));if(x>.05*(1.-y*.6)&&(x>reach_||f>wide_||v<0.))discard;
    float r1=h2(vec2(floor(v),side+mat_.x*.01+floor(at3.x*13.)+floor(at3.z*17.)*7.)),r2=fract(r1*37.7);diffuseColor.rgb=tint*(.70+.55*y)*(kind_>1.5?dead(r1)*(.80+.35*r2)*(1.-.25*smoothstep(.06,.0,f)):vec3(1.35,1.22,.90)*(.62+.75*r1));
    // Every leaf looks its own way and is folded along its rib.
    bump_=kind_>1.5?vec3((r1-.5)*1.3,(r2-.5)*1.1+sign(fract(v)-.5)*.35,1.):vec3((r1-.5)*.5,0.,1.);crev_=.55+.45*y;gloss_=.97;
   }else if(l==30){
    // The end of a spruce branch: twigs in two ranks along a stem, each a brush of needles, paler where this year grew.
    float side=sign(u.x),x=abs(u.x),y=u.y,near_=1.-smoothstep(7.,16.,d),reach_=min(1.,.30+2.3*y)*pow(max(0.,1.-y),.72)*1.35,v=(y-x*.40)*8.+(side>0.?.5:0.),f=abs(fract(v)-.5),t_=clamp(x/max(reach_,.02),0.,1.);
    float brush_=abs(fract(x*31.+fract(v)*3.)-.5)*2.,wide_=mix(.40,.30+.22*brush_,near_)*(1.-.45*t_*t_)+.35*smoothstep(18.,40.,d);if(x>.075*(1.-y*.5)&&(x>reach_||f>wide_||v<0.))discard;
    float r1=h2(vec2(floor(v)+floor(at3.y*9.)*3.,side+floor(at3.x*7.)+floor(at3.z*7.)*5.)),tip_=max(smoothstep(.55,1.,t_),smoothstep(.80,1.,y));
    diffuseColor.rgb=tint*(.70+.55*r1)*(.62+.50*y+.18*brush_*near_)*mix(vec3(1.),vec3(1.55,1.38,.95),tip_*.75);bump_=vec3((fract(v)-.5)*.9*near_,0.,1.);crev_=.45+.55*smoothstep(0.,.5,y);gloss_=.97;
   }else if(l==31){
    // Loose hay: strands laid every way, heap over heap, and the dark between them.
    vec2 q=u/.95;float a=(noise(u*1.9+own*5.)-.5)*2.6;vec2 q1=mat2(cos(a),-sin(a),sin(a),cos(a))*q,q2=mat2(.42,-.91,.91,.42)*q*1.17+.37;vec2 dx=dFdx(q),dy=dFdy(q);
    vec4 c1=textureGrad(sheet,vec3(q1,7.),dx,dy),c2=textureGrad(sheet,vec3(q2,7.),dx,dy);vec3 n1=textureGrad(slopes,vec3(q1,7.),dx,dy).xyz,n2=textureGrad(slopes,vec3(q2,7.),dx,dy).xyz;
    float b1=dot(c1.rgb,vec3(.4)),b2=dot(c2.rgb,vec3(.4)),over=smoothstep(-.09,.09,b1-b2+(noise(u*5.3+7.)-.5)*.42);vec3 c=mix(c2.rgb,c1.rgb,over)/mean_[7],n=mix(n2,n1,over);
    float big=noise(u*1.3+own*9.)*.55+noise(u*4.7)*.45,fine=noise(vec2(u.x*37.+u.y*11.,u.y*6.));diffuseColor.rgb=tint*pow(max(c,vec3(.05)),vec3(1.25))*(.62+.62*big)*(.86+.28*fine)*mix(vec3(1.),vec3(.86,1.03,.80),smoothstep(.55,.8,noise(u*2.3+3.)));
    bump_=vec3((n.xy*2.-1.)*1.25,1.);crev_=mix(.45,1.,n.z);gloss_=.95;
   }else if(l==32){
    // One piece of wood, not a wall of boards: fibres and streaks along it, knots that the grain flows round, checks that
    // opened as it dried and silver where the weather has been longest.
    vec2 g=u;float fine=1.-smoothstep(9.,26.,d),mid=1.-smoothstep(30.,80.,d);g.x+=.010*(noise(vec2(u.x*5.,u.y*1.1))-.5)+.006*(noise(vec2(u.x*3.,u.y*3.7)+7.)-.5);
    vec2 cell=vec2(.23,.61),id=floor(u/cell),at_=(id+.25+.5*vec2(h2(id),h2(id+17.)))*cell,k_=(u-at_)*vec2(1.,.62);float has=step(.60,h2(id+5.)),size_=.010+.014*h2(id+9.),e=length(k_)/size_,knot=has*smoothstep(1.15,.85,e)*mid,flow=has*exp(-e*e*.16);
    g.x-=(u.x-at_.x)*flow*.72;
    float fibre=noise(vec2(g.x*240.,g.y*5.)),streak=noise(vec2(g.x*62.,g.y*.9+3.)),broad=noise(vec2(g.x*11.,g.y*.55)),n_=noise(vec2(g.x*19.,g.y*.42+31.)),open_=smoothstep(.56,.74,noise(vec2(g.x*6.,g.y*.7)+19.)),crack=smoothstep(.028,.006,abs(n_-.5))*open_*mid*(1.-flow);
    float silver=smoothstep(.42,.78,noise(vec2(u.x*4.,u.y*.5)+51.)*.6+streak*.4),lum=dot(tint,vec3(.3,.5,.2));vec3 wood=tint*(.44+.34*broad+.38*mix(.5,streak,mid)+.22*mix(.5,fibre,fine));
    // Under paint only the deeper marks still show.
    float bare=smoothstep(1.25,1.6,tint.r/max(tint.b,.001))*smoothstep(.40,.50,tint.g/max(tint.r,.001))*smoothstep(1.0,.86,tint.g/max(tint.r,.001));knot*=mix(.25,1.,bare);wood=mix(tint*(.78+.22*mix(.5,streak,mid)+.12*broad),wood,mix(.35,1.,bare));wood=mix(wood,vec3(1.02,.99,.93)*lum*(.60+.46*streak),silver*.46*bare);
    wood*=mix(vec3(1.),vec3(.44,.34,.27)*(.75+.35*sin(e*9.)),knot);wood*=1.-.74*crack;diffuseColor.rgb=wood;bump_=vec3((fibre-.5)*.34*fine+(streak-.5)*.30*mid+(n_-.5)*18.*crack*fine,0.,1.);crev_=1.-.55*crack;gloss_=.92;
   }else if(l==33){
    // The feathery head of a reed: fine threads in two ranks that hang from one stalk, every one of its own length.
    float side=sign(u.x),x=abs(u.x),y=u.y,near_=1.-smoothstep(6.,18.,d),v=(y+x*.34)*17.+(side>0.?.5:0.),id=floor(v),r1=h2(vec2(id,side+floor(at3.x*9.)+floor(at3.z*9.)*3.)),reach_=min(1.,.18+2.6*y)*pow(max(0.,1.-y),.62)*1.5*(.62+.48*r1),f=abs(fract(v)-.5),t_=clamp(x/max(reach_,.02),0.,1.);
    float seed_=abs(fract(x*13.+r1*7.)-.5)*2.,wide_=mix(.46,.13+.25*seed_*(1.-t_*.6),near_);if(x>.030&&(x>reach_||f>wide_))discard;
    diffuseColor.rgb=tint*(.66+.60*r1)*(.74+.34*seed_*near_+.16*y);bump_=vec3((fract(v)-.5)*.6*near_,0.,1.);crev_=.6+.4*smoothstep(0.,.4,y);gloss_=.97;
   }else if(l==34){
    // Ivy on a wall: leaves with five points that lie over each other like tiles, each turned a little its own way, waxy,
    // with pale veins. Towards the rim of the mat they thin out.
    vec2 q=u*12.,base=floor(q);float top=-1.,near_=1.-smoothstep(9.,24.,d);vec3 leaf_=vec3(0.);vec2 lean_=vec2(0.);float who=0.,vein=0.;
    for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 c=base+vec2(i,j),id=c+floor(at3.xy*.7)*13.;float r1=h2(id),r2=h2(id+7.3),r3=h2(id+19.1);vec2 at_=c+.5+.55*(vec2(r1,r2)-.5);vec2 m_=at_/12.;if(min(min(m_.x,m_.y),1.-max(m_.x,m_.y))<.05+.13*r3)continue;
     vec2 e=q-at_;float turn_=3.1416+(r2-.5)*1.9,cs=cos(turn_),sn=sin(turn_);e=mat2(cs,-sn,sn,cs)*e;e.y+=.16;float a=abs(atan(e.x,e.y)),len=length(e)/(.62+.34*r1);
     float lobe=max(max(pow(max(0.,1.-a/.62),1.25),.80*pow(max(0.,1.-abs(a-1.12)/.60),1.25)),.52*pow(max(0.,1.-abs(a-2.15)/.70),1.2)),edge=.50+.50*lobe;
     if(len<edge&&r3>top){top=r3;who=r1;lean_=(vec2(r2,r1)-.5)*.9+e*.35;float ray=min(min(a,abs(a-1.12)),abs(a-2.15))*len;vein=smoothstep(.055,.012,ray)*near_;leaf_=vec3(1.)*(.70+.55*len);}}
    if(top<0.)discard;
    diffuseColor.rgb=tint*(.55+.95*who)*leaf_*mix(vec3(1.),vec3(1.35,1.18,.80),step(.86,top))*(1.+.75*vein);bump_=vec3(lean_,1.);crev_=.45+.55*top;gloss_=.58;
   }else if(l==35){
    // The skin of a pumpkin: hard and waxed, with streaks from stalk to blossom, pale pores, and corky scars where it rubbed.
    float near_=1.-smoothstep(5.,16.,d),mid_=1.-smoothstep(14.,40.,d),streak=noise(vec2(u.x*64.+own*9.,u.y*3.1))*.6+noise(vec2(u.x*151.,u.y*7.7))*.4,blot=noise(u*vec2(7.,3.7)+own*5.)*.6+noise(u*19.)*.4;
    vec2 g=u*vec2(74.,58.),i_=floor(g),f=fract(g)-.5-.5*(vec2(h2(i_),h2(i_+7.7))-.5);float pore=smoothstep(.20,.07,length(f))*step(.45,h2(i_+3.1)),scar=smoothstep(.022,.004,abs(noise(u*vec2(4.3,6.7)+31.)*.8+noise(u*23.)*.2-.5))*smoothstep(.52,.70,noise(u*vec2(2.3,1.9)+11.));
    diffuseColor.rgb=tint*mix(1.,.80+.40*streak,mid_)*(.88+.24*blot);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*1.15+vec3(.07,.06,.03),pore*.55*near_);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.34,.25,.13),scar*.55);
    float e_=.006,h0=noise(u*38.)*.6+streak*.4,hx=noise((u+vec2(e_,0.))*38.)*.6,hy=noise((u+vec2(0.,e_))*38.)*.6;bump_=vec3(-(hx-noise(u*38.)*.6)*.55*near_+f.x*pore*.5*near_,-(hy-noise(u*38.)*.6)*.55*near_+f.y*pore*.5*near_,1.);
    crev_=1.;gloss_=mix(.40+.16*blot,.88,scar);
   }else if(l==17){
    // Split willow, woven over and under upright stakes.
    float row=floor(u.y/.036),k=u.x/.115+.5*mod(row,2.),v=fract(u.y/.036)-.5,over=.5+.5*cos(6.2832*k),fine=1.-smoothstep(14.,50.,d),q=noise(vec2(row*7.3,floor(u.x*1.7)));
    diffuseColor.rgb=tint*mix(1.,(.46+.78*over)*(1.22-2.6*v*v)*(.74+.52*q),fine);bump_=vec3(-sin(6.2832*k)*.55*fine,v*1.7*fine,1.);crev_=mix(.8,.35+.65*over*(1.-2.4*v*v),fine);gloss_=.72;
   }else if(l==18){
    // The sawn end of a trunk: year rings round the pith, a darker heart, cracks that opened as it dried.
    float e=length(u),a=atan(u.y,u.x),wob=.012*sin(a*3.+own*9.)+.02*(noise(u*4.)-.5),ring=.5+.5*sin((e+wob)*260.),slow=noise(vec2((e+wob)*21.,3.3)),fine=1.-smoothstep(5.,20.,d);
    float crack=smoothstep(.10,.0,abs(fract(a*.955+.17*noise(vec2(e*9.,1.)))-.5)*e*5.)*smoothstep(.05,.2,e)*step(.55,noise(vec2(floor(a*.955)*3.7,2.)));
    diffuseColor.rgb=tint*(.80+.34*slow)*mix(1.,.86+.24*ring,fine)*(1.-.55*crack)*(.86+.2*noise(u*11.));gloss_=.8;
   }else if(l==36){
    // Limestone cut square and laid in courses, no two blocks from the same bed. Black runs where the rain comes down.
    float wear=clamp((mat_.z-20.)*2.5,0.,1.),row=floor(u.y/.34),long_=.62+.34*h2(vec2(row,3.1)),x=u.x/long_+h2(vec2(row,8.7))*7.;vec2 id=vec2(floor(x),row),in_=vec2(fract(x)*long_,fract(u.y/.34)*.34);
    float px=max(fwidth(u.x),fwidth(u.y)),e=min(min(in_.x,long_-in_.x),min(in_.y,.34-in_.y)),joint=smoothstep(.006+px*.8,.0,e)*min(1.,.012/max(px,.004)),r1=h2(id+.5),r2=h2(id+17.3),fine=smoothstep(.10,.02,px);
    vec3 g=textureGrad(sheet,vec3(u*.6,5.),dFdx(u)*.6,dFdy(u)*.6).rgb/mean_[5];vec3 n=textureGrad(slopes,vec3(u*.6,5.),dFdx(u)*.6,dFdy(u)*.6).xyz;
    float big=noise(u*.21+own*9.)*.6+noise(u*.83+4.)*.4;vec3 bed=mix(vec3(1.07,.99,.86),vec3(.92,.96,1.02),r2);diffuseColor.rgb=tint*mix(vec3(1.),g,.75)*mix(1.,.88+.22*r1,.5+.5*fine)*mix(vec3(1.),bed,.75)*(.80+.40*big)*(1.-.30*joint);
    float run=noise(vec2(u.x*2.7,u.y*.17+3.))*.6+noise(vec2(u.x*9.1,u.y*.45))*.4,wet_=smoothstep(.62-.42*wear,.86-.30*wear,run)*(.18+.82*wear);diffuseColor.rgb*=mix(vec3(1.),vec3(.44,.43,.41),wet_*.85);
    float lichen=smoothstep(.66,.80,noise(u*3.3+9.)*.6+noise(u*11.)*.4);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.40,.36,.20),lichen*.22*fine);
    bump_=vec3((n.xy*2.-1.)*.7+fine*.5*(vec2(r1,r2)-.5)*.10,1.);crev_=mix(1.,n.z,.6)*(1.-.5*joint);gloss_=.93;
   }else if(l==37){
    // Small panes in lead, each set a little askew, so that one shows the sky and the next one the park. Behind them is
    // a room with walls, a ceiling and a far end, half of them with a blind partly down, and a few with a lamp.
    vec2 wide_=tint.rg*10.;float id=tint.b,bars=step(20.7+.5,mat_.z),k1=fract(id*7.31),k2=fract(id*13.7),k3=fract(id*29.3);
    vec3 dx_=dFdx(-vViewPosition),dy_=dFdy(-vViewPosition);vec2 ux=dFdx(u),uy=dFdy(u);float det=ux.x*uy.y-ux.y*uy.x;vec3 t_=normalize((dx_*uy.y-dy_*ux.y)*sign(det)),b_=normalize((dy_*ux.x-dx_*uy.x)*sign(det)),v_=normalize(-vViewPosition),n_=normalize(cross(t_,b_));
    vec3 ray=vec3(dot(v_,t_),dot(v_,b_),max(.08,abs(dot(v_,n_))));vec3 lo=vec3(-1.3,-1.0-1.5*step(4.,u.y-u.y),0.),hi=vec3(wide_.x+1.3,wide_.y+.75,5.5);
    vec3 far_=(mix(lo,hi,step(0.,ray))-vec3(u,0.))/(ray+vec3(1e-4));float s=min(min(abs(far_.x),abs(far_.y)),far_.z);vec3 hit=vec3(u,0.)+ray*s;
    vec3 room=far_.z<=s+.001?mix(vec3(.17,.105,.060),vec3(.30,.10,.07),step(.6,k3)):abs(far_.y)<=s+.001?(ray.y>0.?vec3(.46,.43,.38):vec3(.11,.07,.045)):vec3(.24,.17,.11);
    if(far_.z<=s+.001){vec2 f=abs(fract(hit.xy*vec2(.55,.8)+k2)-.5);room*=.75+.35*step(max(f.x,f.y),.36);}
    room*=.10+1.0*exp(-hit.z*.45);
    // Blind of linen close to the pane, curtains a hand further in.
    vec2 p1=u+ray.xy/ray.z*.10,p2=u+ray.xy/ray.z*.24;float hang=wide_.y*(k1>.52?1.-.62*k2:1.02),edge_=.16+.20*k3,fold=.5+.5*sin(p2.x*34.+2.*noise(vec2(p2.x*5.,p2.y)));
    float cur=smoothstep(edge_+.02,edge_,min(p2.x,wide_.x-p2.x)+.05*sin(p2.y*1.3+k1*9.));room=mix(room,mix(vec3(.23,.055,.040),vec3(.34,.29,.20),step(.45,k3))*(.35+.45*fold)*.95,cur);
    room=mix(room,vec3(.40,.355,.265)*(.86+.08*sin(p1.y*21.))*1.05,smoothstep(hang-.02,hang+.02,p1.y));
    float lamp=step(.905,k2)*step(k1,.6);glow_=lamp*${(warm*1.6).toFixed(2)}*(.10+2.6*exp(-2.4*length(hit-vec3(wide_.x*.4,1.4,2.2))))*(1.-.5*cur);
    float px=max(fwidth(u.x),fwidth(u.y)),fine=smoothstep(.040,.014,px);vec2 q=u/vec2(.155,.215),cell=floor(q),in_=abs(fract(q)-.5);float came=max(smoothstep(.44-px*2.,.47,in_.x),smoothstep(.455-px*2.,.48,in_.y))*fine;
    float lights=max(2.,floor(wide_.x/.78+.5)),tiers=wide_.y>3.5?3.:2.;vec2 light=floor(vec2(u.x/wide_.x*lights,u.y/wide_.y*tiers));
    vec2 askew=(vec2(h2(cell+id*31.),h2(cell+id*57.+9.))-.5)*.030*fine+(vec2(h2(light+id*77.),h2(light+id*19.+3.))-.5)*.11;
    diffuseColor.rgb=mix(room*(.95+.08*h2(cell+id*5.)),vec3(.035,.036,.038),came*.85);bump_=vec3(askew,1.);gloss_=mix(.075,.55,came);crev_=1.;
    // From far away the stone bars are drawn and not built.
    if(bars>.5){float w=.066+px*.4,a=abs(fract(u.x/wide_.x*lights+.5)-.5)*wide_.x/lights,b=min(abs(u.y-wide_.y*(tiers>2.5?.40:.60)),tiers>2.5?abs(u.y-wide_.y*.72):9.),m=max(smoothstep(w+px*.5,w-px*.5,a),smoothstep(w+px*.5,w-px*.5,b));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.36,.315,.232),m);gloss_=mix(gloss_,.93,m);glow_*=1.-m;}
   }else{diffuseColor.rgb=tint*(.86+.20*noise(u*3.7+own*3.)+.06*noise(u*31.));gloss_=.62;}
  }`)
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=gloss_;')
   .replace('#include <normal_fragment_maps>','{vec3 px=dFdx(-vViewPosition),py=dFdy(-vViewPosition);vec2 ux=dFdx(mat_.xy),uy=dFdy(mat_.xy);float det=ux.x*uy.y-ux.y*uy.x;if(abs(det)>1e-12){vec3 t=normalize((px*uy.y-py*ux.y)*sign(det)),b=normalize((py*ux.x-px*uy.x)*sign(det));normal=normalize(normal+(t*bump_.x+b*bump_.y)*.95);}\n#ifdef DOUBLE_SIDED\n// A shoot takes the light of the hedge it grows from, whichever side of it is seen. What one sees of a hedge looks at\n// the lens, so that also settles which way is out where the whole thing has been mirrored.\nif(int(mat_.z+.5)==19||int(mat_.z+.5)==20){normal*=faceDirection;normal*=dot(normal,vViewPosition)<0.?-1.:1.;}\n#endif\n}')
   .replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=vec3(1.,.56,.22)*glow_;')
   .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nif(gloss_>.5)material.specularColor*=gloss_>.95?.18:.45;else if(int(mat_.z+.5)==37){vec3 r_=(vec4(reflect(normalize(-vViewPosition),normal),0.)*viewMatrix).xyz;material.specularColor=vec3(.125)*mix(.16,1.,smoothstep(.015,.075,r_.y-.13*noise(vec2(atan(r_.z,r_.x)*23.,own*7.))));}if(gloss_>.95)material.specularF90=.12;')
   .replace('#include <aomap_fragment>','reflectedLight.indirectDiffuse*=crev_;reflectedLight.indirectSpecular*=crev_;')
 }
 m.customProgramCacheKey=()=>'wild-houses2'+warm;return m
}
export function raise(root:T.Object3D,village:string,list:readonly Stand[],warm:number){
 const made=housesOf(village),mat=houseMaterial(warm),turn=new T.Quaternion(),up=new T.Vector3(0,1,0)
 made.forEach((m,i)=>{
  const own=list.filter(s=>s.kind===i);if(!own.length)return
  const form=(far:boolean)=>{const k=new Kit();k.far=far;m.build(k);return k.geometry()},plain=form(true),large=!!m.shade,cast=new Kit(),at=own.map(s=>new T.Matrix4().compose(new T.Vector3(s.x,s.y,s.z),turn.setFromAxisAngle(up,s.turn),new T.Vector3(s.size,s.size,s.size)))
  m.shade?.(cast)
  // Mouldings, glazing bars and the like are drawn while they can be told apart, and never for houses that stand far from the ride.
  nearRows(root,mat,at,'Village · '+village+' '+i,own.every(s=>s.far)?[{g:plain,to:1400}]:[{g:form(false),to:large?225:150},{g:plain,from:large?225:150,to:1400}],{g:cast.p.length?cast.geometry():plain,to:large?230:190,near:large?100:55},own.map(s=>new T.Color().setScalar(s.tone)),own.map(s=>s.far))
 })
}
// The places to ride towards are built with the same walls, windows and doors.
export {walls,wall,pane,door,chimney,steps,type Pane}
const means=[[.122,.113,.088],[.080,.057,.043],[.008,.008,.008],[.407,.366,.351],[.160,.135,.113],[.424,.418,.400],[.244,.174,.105],[.089,.080,.067],[.285,.080,.024],[.279,.238,.179],[.171,.066,.021],[.072,.046,.032]]
