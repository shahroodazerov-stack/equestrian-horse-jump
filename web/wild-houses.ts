// Houses of the countryside, each built the way its region builds: chalets
// with balconies, thatched farms, stone cottages, crofts, horse barns, huts by
// the sea. Scanned timber, stone, plaster, thatch and tiles cover them.
import * as T from 'three'
import {noise} from './wild-relief'
import {stack,noiseShader} from './wild-ground'

let sheets:[T.DataArrayTexture,T.DataArrayTexture]|undefined,going:Promise<void>|undefined
const picture=async(url:string)=>{const i=new Image();i.src=url;await i.decode();return i}
export const loadHouses=()=>going??=(async()=>{const [a,b]=await Promise.all([picture('./wild/homes.webp'),picture('./wild/homes-n.webp')]);sheets=[stack(a,true),stack(b,false)]})().catch(e=>{going=undefined;throw e})

const L={planks:0,boards:1,black:2,plaster:3,stone:4,stucco:5,rubble:6,thatch:7,tile:8,shingle:9,slats:10,siding:11,glass:12,paper:13,bloom:14,plain:15}
type C=readonly [number,number,number]
type P=[number,number,number]
const R=Math.PI/180
class Kit{
 far=false // flowers and leaves are left out of distant houses
 p:number[]=[];n:number[]=[];m:number[]=[];c:number[]=[]
 tri(a:P,b:P,c:P,l:number,t:C,ua=[0,0],ub=[0,0],uc=[0,0],shade=1){
  const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],k=Math.hypot(...n)||1
  for(const [q,w] of [[a,ua],[b,ub],[c,uc]] as const){this.p.push(...q as P);this.n.push(n[0]/k,n[1]/k,n[2]/k);this.m.push(w[0],w[1],l);this.c.push(t[0]*shade,t[1]*shade,t[2]*shade)}
 }
 // Corners anticlockwise from the lower left. The scan runs along the lower edge.
 face(a:P,b:P,c:P,d:P,l:number,t:C,shade=1,at=[0,0]){
  const w=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]),h=Math.hypot(d[0]-a[0],d[1]-a[1],d[2]-a[2]),g=l===L.glass||l===L.paper,[x,y]=at,s=g?1:w,u=g?1:h
  this.tri(a,b,c,l,t,[x,y],[x+s,y],[x+s,y+u],shade);this.tri(a,c,d,l,t,[x,y],[x+s,y+u],[x,y+u],shade)
 }
 box(x:number,y:number,z:number,w:number,h:number,d:number,l:number,t:C,turn=0,shade=1){
  const c=Math.cos(turn),s=Math.sin(turn),q=(i:number,j:number,k:number):P=>[x+i*w/2*c+k*d/2*s,y+j*h/2,z-i*w/2*s+k*d/2*c],o=[x*.37+z*.21,y]
  this.face(q(-1,-1,1),q(1,-1,1),q(1,1,1),q(-1,1,1),l,t,shade,o);this.face(q(1,-1,-1),q(-1,-1,-1),q(-1,1,-1),q(1,1,-1),l,t,shade,o)
  this.face(q(1,-1,1),q(1,-1,-1),q(1,1,-1),q(1,1,1),l,t,shade,o);this.face(q(-1,-1,-1),q(-1,-1,1),q(-1,1,1),q(-1,1,-1),l,t,shade,o)
  this.face(q(-1,1,1),q(1,1,1),q(1,1,-1),q(-1,1,-1),l,t,shade,o);this.face(q(-1,-1,-1),q(1,-1,-1),q(1,-1,1),q(-1,-1,1),l,t,shade*.55,o)
 }
 beam(a:P,b:P,k:number,l:number,t:C,h=k){
  const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],n=Math.hypot(...d),x=d.map(v=>v/n),flat=Math.hypot(x[0],x[2]),s=flat>.01?[-x[2]/flat,0,x[0]/flat]:[1,0,0],u=[s[1]*x[2]-s[2]*x[1],s[2]*x[0]-s[0]*x[2],s[0]*x[1]-s[1]*x[0]].map(v=>-v)
  const q=(e:P,i:number,j:number):P=>[e[0]+s[0]*i*k/2+u[0]*j*h/2,e[1]+s[1]*i*k/2+u[1]*j*h/2,e[2]+s[2]*i*k/2+u[2]*j*h/2]
  for(const [i0,j0,i1,j1] of [[1,-1,1,1],[-1,1,-1,-1],[1,1,-1,1],[-1,-1,1,-1]]){this.face(q(a,i0,j0),q(b,i0,j0),q(b,i1,j1),q(a,i1,j1),l,t,1);}
  this.face(q(a,-1,-1),q(a,1,-1),q(a,1,1),q(a,-1,1),l,t,.8);this.face(q(b,1,-1),q(b,-1,-1),q(b,-1,1),q(b,1,1),l,t,.8)
 }
 // A tuft of leaves or flowers.
 tuft(x:number,y:number,z:number,r:number,t:C,seed:number,flat=1){
  if(this.far)return
  const g=new T.IcosahedronGeometry(1,r>.45?2:1),p=g.getAttribute('position'),v:P[]=[]
  for(let i=0;i<p.count;i++){const a=p.getX(i),b=p.getY(i),c=p.getZ(i),k=r*(.62+.7*noise(a*2.6+seed,b*2.6+c*1.7+seed));v.push([x+a*k,y+b*k*flat,z+c*k])}
  for(let i=0;i<v.length;i+=3)this.tri(v[i],v[i+1],v[i+2],L.bloom,t,[v[i][0]*2+v[i][2],v[i][1]*2],[v[i+1][0]*2+v[i+1][2],v[i+1][1]*2],[v[i+2][0]*2+v[i+2][2],v[i+2][1]*2]);g.dispose()
 }
 geometry(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));g.setAttribute('matter',new T.Float32BufferAttribute(this.m,3));g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));return g}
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
function roof(k:Kit,o:Roof){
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
type Made={w:number,d:number,h:number,build:(k:Kit)=>void}
function chalet(i:number):Made{
 const w=10.4+1.5*i,d=9.4+.9*i,a=2.75,b=2.7,wood:C=([[.150,.078,.036],[.095,.052,.029],[.205,.112,.052]] as C[])[i],shut:C=i===1?[.045,.115,.060]:[.30,.045,.035]
 return {w:w+3,d:d+4,h:a+b+3,build(k){
  walls(k,w,d,-2.6,.35,L.stone,[.27,.26,.24]);walls(k,w,d,.35,a,L.plaster,white);walls(k,w+.34,d+.34,a,a+b,L.siding,wood);k.face([-w/2-.17,a,-d/2-.17],[w/2+.17,a,-d/2-.17],[w/2+.17,a,d/2+.17],[-w/2-.17,a,d/2+.17],L.boards,wood,.5)
  const top=roof(k,{w:w+.34,d:d+.34,y:a+b,pitch:23,eave:1.45,gable:1.75,thick:.24,l:L.shingle,t:i===2?[.20,.17,.14]:[.135,.122,.110],edge:wood,ends:{l:L.boards,t:wood}})
  for(const x of [-.5,-.26,0,.26,.5]){const y=a+b+(.5-Math.abs(x))*w*Math.tan(23*R)-.14;for(const s of [-1,1])k.beam([x*w,y,s*(d/2-.2)],[x*w,y,s*(d/2+1.72)],.22,L.boards,wood,.26)}
  for(const s of [-1,1])for(const x of [-.43,.43])k.beam([x*w,a+1.2,s*(d/2+.17)],[x*w,a+b-.02,s*(d/2+1.45)],.15,L.boards,wood)
  // The balcony with its carved boards and flowers.
  const bz=d/2+.17,deep=1.35,rail=(p:P,q:P)=>{const n=Math.round(Math.hypot(q[0]-p[0],q[2]-p[2])/.17),turn=Math.abs(q[0]-p[0])>.1?0:Math.PI/2;for(let j=0;j<=n;j++){const t=j/n;k.box(p[0]+(q[0]-p[0])*t,p[1]+.50,p[2]+(q[2]-p[2])*t,.125,.80,.035,L.boards,wood,turn)}k.beam([p[0],p[1]+.96,p[2]],[q[0],q[1]+.96,q[2]],.11,L.boards,wood)
   for(let j=0;j<n*.42;j++){const t=(j+.5)/(n*.42),g=j%5===4?[.66,.60,.55] as C:j%7===3?rose:geranium;k.tuft(p[0]+(q[0]-p[0])*t,p[1]+1.02,p[2]+(q[2]-p[2])*t+(turn?0:.13),.20,g,j*1.9+i,.85);if(j%2)k.tuft(p[0]+(q[0]-p[0])*t,p[1]+.86,p[2]+(q[2]-p[2])*t+(turn?0:.16),.19,leaf,j*2.3+i,1.1)}}
  k.box(0,a+.05,bz+deep/2,w+.34,.15,deep,L.boards,wood);rail([-w/2-.1,a+.12,bz+deep-.05],[w/2+.1,a+.12,bz+deep-.05]);for(const s of [-1,1]){rail([s*(w/2+.1),a+.12,bz],[s*(w/2+.1),a+.12,bz+deep-.05]);k.box(s*(w/2+.02),a+b/2+.1,bz+deep-.07,.16,b,.16,L.boards,wood)}
  for(const u of [-.33,.33])pane(k,w,d,0,u*w,1.62,1.15,1.2,{shut,sill:[.4,.38,.34],box:geranium});door(k,w,d,0,0,.35,1.15,2.1,wood,[.30,.27,.22]);steps(k,0,d/2+.4,.35,1.7)
  for(const u of [-.34,0,.34])pane(k,w+.34,d+.34,0,u*w,a+1.28,u?1.05:1.7,u?1.25:2.0,{bars:u?[2,2]:[2,3],shut:u?shut:undefined});pane(k,w+.34,d+.34,0,0,a+b+1.0,.9,.9,{box:geranium});pane(k,w+.34,d+.34,2,0,a+b+1.0,.9,.9)
  for(const s of [1,3])for(const u of [-.3,0,.3]){pane(k,w,d,s,u*d,1.62,1.05,1.15,{shut,sill:[.4,.38,.34],box:u?undefined:geranium});pane(k,w+.34,d+.34,s,u*d,a+1.3,1,1.15,{shut,box:geranium})}
  for(const u of [-.3,.3]){pane(k,w,d,2,u*w,1.62,1.05,1.15,{shut});pane(k,w+.34,d+.34,2,u*w,a+1.3,1,1.15,{shut})}
  chimney(k,w*.2,-d*.18,a+b,top+.75,.8,.8,L.plaster,white)
  for(let r=0;r<5;r++)for(let j=0;j<16;j++)k.beam([-w/2-.75,.24+r*.21,-d*.36+j*.215+(r%2)*.1],[-w/2-.12,.24+r*.21,-d*.36+j*.215+(r%2)*.1],.19,L.boards,j%3?[.28,.19,.11]:[.20,.13,.075])
 }}
}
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
 const w=13+2*i,d=8.2,h=i===2?6.6:5.7,ochre=i===1,l=ochre?L.stucco:L.rubble,t:C=ochre?[.52,.375,.215]:[.47,.375,.255],shut:C=([[.175,.245,.33],[.24,.31,.22],[.30,.27,.40]] as C[])[i],tile:C=[.40,.195,.105],lime:C=[.50,.45,.36]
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
function cabana(i:number):Made{
 const w=9.5+2*i,d=5.6,h=2.7,band:C=([[.055,.16,.36],[.50,.36,.10]] as C[])[i],reed:C=[.235,.195,.135]
 return {w:w+3,d:d+5,h:h+3,build(k){
  walls(k,w,d,-1.8,.75,L.stucco,band);walls(k,w,d,.75,h,L.stucco,[.68,.665,.62]);const o={pitch:38,eave:.55,gable:.45,thick:.30,l:L.thatch,t:reed,edge:reed};roof(k,{...o,w,d,y:h,turned:true,ends:{l:L.stucco,t:[.68,.665,.62]}})
  const g:Pane={frame:band,shut:band,bars:[2,2]};for(const u of [-.32,.32])pane(k,w,d,0,u*w,1.6,1,1.05,g);door(k,w,d,0,0,0,1.1,2.1,band,[.6,.58,.53]);for(const u of [-.25,.25])pane(k,w,d,2,u*w,1.6,.9,1,g);for(const s of [1,3])pane(k,w,d,s,0,1.6,.9,1,g)
  const z=d/2;for(let j=0;j<=4;j++)k.beam([-w*.48+w*.96*j/4,-.8,z+2.6],[-w*.48+w*.96*j/4,2.25,z+2.6],.15,L.boards,[.24,.18,.125]);k.beam([-w*.5,2.2,z+2.6],[w*.5,2.2,z+2.6],.14,L.boards,[.24,.18,.125]);k.face([-w*.52,2.28,z+2.9],[w*.52,2.28,z+2.9],[w*.52,2.72,z+.1],[-w*.52,2.72,z+.1],L.thatch,reed);k.face([w*.52,2.22,z+2.9],[-w*.52,2.22,z+2.9],[-w*.52,2.66,z+.1],[w*.52,2.66,z+.1],L.thatch,reed,.4);k.box(0,-.05,z+1.35,w,.12,2.8,L.boards,[.30,.24,.17])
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
const kinds:Record<string,()=>Made[]>={chalets:()=>[chalet(0),chalet(1),chalet(2)],minka:()=>[minka(0),minka(1)],mas:()=>[mas(0),mas(1),mas(2)],hamlet:()=>[cottage(0),cottage(1),cottage(2)],croft:()=>[croft(0),croft(1)],farm:()=>[barn(0),farmhouse(),barn(1)],shore:()=>[cabana(0),cabana(1)],lodge:()=>[lodge(0),lodge(1)]}
const book=new Map<string,Made[]>()
export const housesOf=(village:string)=>{let m=book.get(village);if(!m&&kinds[village])book.set(village,m=kinds[village]());return m??[]}
export type Stand={kind:number,x:number,y:number,z:number,turn:number,size:number,tone:number,far:boolean}

// Scans at their true size, tinted to the colour of the region.
const metres=[2,2,1.8,2,1.7,1.8,1.5,.95,2.5,3,1.5,1.6]
export function houseMaterial(warm:number){
 const [pic,rel]=sheets!,m=new T.MeshStandardMaterial({roughness:.88,vertexColors:true})
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{sheet:{value:pic},slopes:{value:rel}})
  s.vertexShader='attribute vec3 matter;varying vec3 mat_,at3,wide3;varying float own;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n{vec4 w=vec4(transformed,1.);vec3 n=normal;own=0.;\n#ifdef USE_INSTANCING\nw=instanceMatrix*w;n=mat3(instanceMatrix)*n;own=fract(instanceMatrix[3].x*.37+instanceMatrix[3].z*.71);\n#endif\nmat_=matter;at3=vec3(position.x,position.y,position.z);wide3=mat3(modelMatrix)*n;}')
  s.fragmentShader=`varying vec3 mat_,at3,wide3;varying float own;uniform highp sampler2DArray sheet,slopes;${noiseShader}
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
    float a=noise(at3.xz*23.+at3.y*19.)*.6+noise(at3.xy*51.+at3.z*37.)*.4;vec3 green=vec3(.055,.11,.026)*(.5+1.1*a);bool leafy=tint.g>tint.r*1.2;
    diffuseColor.rgb=leafy?tint*(.35+1.45*a):mix(green,tint*(.65+.75*a),smoothstep(.36,.52,noise(at3.xy*17.+at3.z*13.)));bump_=vec3((pn(at3.xy*29.+at3.z*21.).yz)*.35,1.);
   }else{diffuseColor.rgb=tint*(.86+.20*noise(u*3.7+own*3.)+.06*noise(u*31.));gloss_=.62;}
  }`)
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=gloss_;')
   .replace('#include <normal_fragment_maps>','{vec3 px=dFdx(-vViewPosition),py=dFdy(-vViewPosition);vec2 ux=dFdx(mat_.xy),uy=dFdy(mat_.xy);float det=ux.x*uy.y-ux.y*uy.x;if(abs(det)>1e-12){vec3 t=normalize((px*uy.y-py*ux.y)*sign(det)),b=normalize((py*ux.x-px*uy.x)*sign(det));normal=normalize(normal+(t*bump_.x+b*bump_.y)*.95);}}')
   .replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=vec3(1.,.56,.22)*glow_;')
   .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nif(gloss_>.5)material.specularColor*=.45;')
   .replace('#include <aomap_fragment>','reflectedLight.indirectDiffuse*=crev_;reflectedLight.indirectSpecular*=crev_;')
 }
 m.customProgramCacheKey=()=>'wild-houses'+warm;return m
}
export function raise(root:T.Object3D,village:string,list:readonly Stand[],warm:number){
 const made=housesOf(village),mat=houseMaterial(warm),at=new T.Matrix4(),turn=new T.Quaternion(),up=new T.Vector3(0,1,0),tone=new T.Color()
 made.forEach((m,i)=>{
  for(const far of [false,true]){
  const own=list.filter(s=>s.kind===i&&s.far===far);if(!own.length)continue
  const k=new Kit();k.far=far;m.build(k);const o=new T.InstancedMesh(k.geometry(),mat,own.length);own.forEach((s,j)=>{o.setMatrixAt(j,at.compose(new T.Vector3(s.x,s.y,s.z),turn.setFromAxisAngle(up,s.turn),new T.Vector3(s.size,s.size,s.size)));o.setColorAt(j,tone.setScalar(s.tone))})
  o.name='Village · '+village+' '+i;o.castShadow=o.receiveShadow=true;o.frustumCulled=false;root.add(o)}
 })
}
const means=[[.122,.113,.088],[.080,.057,.043],[.008,.008,.008],[.407,.366,.351],[.160,.135,.113],[.424,.418,.400],[.244,.174,.105],[.089,.080,.067],[.285,.080,.024],[.279,.238,.179],[.171,.066,.021],[.072,.046,.032]]
