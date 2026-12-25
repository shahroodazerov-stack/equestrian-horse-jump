// What a rider wears round the neck in the ring. The shirt in the model ends in a smooth ring that lies on the skin like a cuff,
// and the coat showed a white bib without a tie. For the men the collar is turned down over that ring, with two points, a tie
// with a knot and a fold below it. For the women the ring gets a second layer that closes in front, one end on the other.
// Both stand away from the neck a little. The shirt darkens where something lies on it, also under the edge of the coat.
import * as T from 'three'
import type {Build} from '../rider'
import {add,bar,ramp,shape,sheet,v,type Shape,type V} from './shape'

const WAYS=180,LOW=-.150,STEP=.002,ROWS=104,TURN=2*Math.PI,deg=Math.PI/180
const mix=(a:number,b:number,f:number)=>a+(b-a)*f,through=(x:number,l:[number,number][])=>{let i=0;while(i<l.length-2&&l[i+1][0]<x)i++;const [a,b]=[l[i],l[i+1]];return mix(a[1],b[1],ramp(x,a[0],b[0]))}
type Map2=Float32Array
const cell=(w:number,r:number)=>((w%WAYS)+WAYS)%WAYS+WAYS*Math.min(ROWS-1,Math.max(0,r))

export function neckwear(linen:T.BufferGeometry,hard:T.BufferGeometry,skin:T.BufferGeometry,coat:T.BufferGeometry[],fit:Pick<Build,'neck'|'skull'>,wears:'tie'|'band'|'stock',lean=1){
 const p=linen.attributes.position,c=linen.attributes.color,n=p.count,foot=v(...fit.neck),up=v(...fit.skull).sub(foot).normalize(),ahead=v(1).addScaledVector(up,-up.x).normalize(),side=ahead.clone().cross(up),q=v()
 // The way round the neck (0 in front, to the right of the rider), the height above its foot and the distance from its axis.
 const spot=(x:V):[number,number,number]=>{q.copy(x).sub(foot);const a=q.dot(ahead),b=q.dot(side);return [Math.atan2(b,a),q.dot(up),Math.hypot(a,b)]}
 const out=(a:number)=>ahead.clone().multiplyScalar(Math.cos(a)).addScaledVector(side,Math.sin(a)),spots=Array.from({length:n},(_,i)=>spot(q.fromBufferAttribute(p,i).clone())),neck=spots.map(([,h,r])=>h>LOW&&h<.07&&r<.21)
 const ring=(i:number)=>neck[i]&&c.getX(i)<.2&&c.getW(i)<.5
 // The ring in the model lies on the skin. Its upper edge moves out by a few millimetres, most in front.
 const top=new Float32Array(WAYS).fill(-1),base=new Float32Array(WAYS).fill(1)
 for(let i=0;i<n;i++)if(ring(i)){const [a,h]=spots[i],w=Math.round(a/TURN*WAYS);for(const e of [-2,-1,0,1,2]){const k=cell(w+e,0);top[k]=Math.max(top[k],h);base[k]=Math.min(base[k],h)}}
 const round=(l:Float32Array)=>{for(let e=0;e<6;e++){const o=l.slice();for(let w=0;w<WAYS;w++)l[w]=.5*o[w]+.25*(o[cell(w-1,0)]+o[cell(w+1,0)])}};round(top);round(base)
 const on=(l:Map2,a:number)=>{const x=a/TURN*WAYS,i=Math.floor(x);return mix(l[cell(i,0)],l[cell(i+1,0)],x-i)}
 const place=new Float32Array(p.array.length);for(let i=0;i<n;i++)place.set([p.getX(i),p.getY(i),p.getZ(i)],3*i)
 for(let i=0;i<n;i++)if(ring(i)){
  const [a,h]=spots[i],f=.5+.5*Math.cos(a),by=(.0012+.0034*f*f)*ramp(h-on(top,a),-.026,-.001);q.fromArray(place,3*i).addScaledVector(out(a),by).toArray(place,3*i);spots[i][2]+=by
 }
 linen.setAttribute('position',new T.BufferAttribute(place,3))
 // How far out the cloth reaches, by way and height. Everything that is laid on it asks here.
 const fill=(map:Map2,tri:[number,number,number][],how:(old:number,r:number)=>number)=>{
  const [A,B,C]=tri.map(([a,h,r])=>[a/TURN*WAYS,(h-LOW)/STEP,r]);for(const e of [B,C]){while(e[0]-A[0]>WAYS/2)e[0]-=WAYS;while(e[0]-A[0]<-WAYS/2)e[0]+=WAYS}
  const d=(B[1]-C[1])*(A[0]-C[0])+(C[0]-B[0])*(A[1]-C[1]);if(Math.abs(d)<1e-9)return
  for(let r=Math.max(0,Math.floor(Math.min(A[1],B[1],C[1])));r<=Math.min(ROWS-1,Math.ceil(Math.max(A[1],B[1],C[1])));r++)for(let w=Math.floor(Math.min(A[0],B[0],C[0]));w<=Math.ceil(Math.max(A[0],B[0],C[0]));w++){
   const s=((B[1]-C[1])*(w-C[0])+(C[0]-B[0])*(r-C[1]))/d,t=((C[1]-A[1])*(w-C[0])+(A[0]-C[0])*(r-C[1]))/d;if(s<-.02||t<-.02||s+t>1.02)continue
   const k=cell(w,r);map[k]=how(map[k],s*A[2]+t*B[2]+(1-s-t)*C[2])
  }
 }
 const lay=(map:Map2,g:T.BufferGeometry,at:(i:number)=>[number,number,number],which:(s:[number,number,number])=>boolean,how:(old:number,r:number)=>number)=>{const x=g.index!;for(let f=0;f<x.count;f+=3){const l=[x.getX(f),x.getX(f+1),x.getX(f+2)].map(at);if(l.every(which))fill(map,l,how)}}
 const cloth:Map2=new Float32Array(WAYS*ROWS).fill(-1);lay(cloth,linen,i=>spots[i],([,h,r])=>h>LOW-.01&&h<.07&&r<.21,Math.max)
 for(let w=0;w<WAYS;w++){let last=-1;for(let r=0;r<ROWS;r++){const k=cell(w,r);if(cloth[k]>0)last=cloth[k];else if(last>0)cloth[k]=last}for(let r=ROWS-1;r>=0;r--){const k=cell(w,r);if(cloth[k]>0)last=cloth[k];else cloth[k]=last}}
 const soft=(map:Map2,times:number)=>{for(let e=0;e<times;e++){const o=map.slice();for(let r=0;r<ROWS;r++)for(let w=0;w<WAYS;w++)map[cell(w,r)]=.4*o[cell(w,r)]+.15*(o[cell(w-1,r)]+o[cell(w+1,r)]+o[cell(w,r-1)]+o[cell(w,r+1)])}};soft(cloth,3)
 const read=(map:Map2,a:number,h:number)=>{const x=a/TURN*WAYS,y=(h-LOW)/STEP,i=Math.floor(x),j=Math.floor(y);return mix(mix(map[cell(i,j)],map[cell(i+1,j)],x-i),mix(map[cell(i,j+1)],map[cell(i+1,j+1)],x-i),y-j)}
 const reach=(a:number,h:number)=>read(cloth,a,h),at=(a:number,h:number,r:number)=>foot.clone().addScaledVector(up,h).addScaledVector(out(a),r)
 // Stretched cloth bridges a hollow: the tightest line over the places of one column.
 const taut=(h:number[],r:number[])=>r.map((_,i)=>{let m=r[i];for(let a=0;a<i;a++)for(let b=i+1;b<r.length;b++)m=Math.max(m,mix(r[a],r[b],(h[i]-h[a])/(h[b]-h[a]||1)));return m})

 const o=shape(),held:V[]=[]
 // A piece of cloth: rows by columns of places, what holds each of them, and the edges that show how thick it is.
 type Cloth={thick:number,kind:number,uv:(r:number,c:number)=>[number,number],edge?:(r:number,c:number)=>number,shade?:(r:number,c:number)=>number,holds?:(r:number,c:number)=>V,rims:{top?:boolean,bottom?:boolean,start?:boolean,end?:boolean}}
 const piece=(P:V[][],{thick,kind,uv,edge=()=>.1,shade=()=>1,holds=(r,c)=>P[r][c],rims}:Cloth)=>{
  const R=P.length,C=P[0].length,N=P.map((l,r)=>l.map((_,c)=>P[Math.min(R-1,r+1)][c].clone().sub(P[Math.max(0,r-1)][c]).cross(l[Math.min(C-1,c+1)].clone().sub(l[Math.max(0,c-1)])).normalize()))
  // All one way: the one in which most of them look away from the axis of the neck.
  let vote=0;P.forEach((l,r)=>l.forEach((x,c)=>{vote+=Math.sign(N[r][c].dot(out(spot(x)[0])))}));if(vote<0)for(const l of N)for(const m of l)m.negate()
  const put=(x:V,m:V,r:number,c:number,e:number)=>{o.at.push(x);o.up.push(m);o.uv.push(uv(r,c));o.tint.push([Math.min(1,Math.max(0,e)/.1),kind,shade(r,c),0]);held.push(holds(r,c))}
  const away=(r:number,c:number)=>{const m=v();if(rims.top&&r===0)m.add(P[0][c]).sub(P[1][c]);if(rims.bottom&&r===R-1)m.add(P[R-1][c]).sub(P[R-2][c]);if(rims.start&&c===0)m.add(P[r][0]).sub(P[r][1]);if(rims.end&&c===C-1)m.add(P[r][C-1]).sub(P[r][C-2]);return m.lengthSq()>0?m.addScaledVector(N[r][c],-m.dot(N[r][c])).normalize():m}
  for(let r=0;r<R;r++)for(let c=0;c<C;c++)put(P[r][c].clone(),N[r][c].clone().addScaledVector(away(r,c),.5).normalize(),r,c,edge(r,c))
  sheet(o,R,C,false,2)
  const flank=(l:[number,number][],e=0)=>{for(const down of [0,.35,1])for(const [r,c] of l){const m=away(r,c);put(P[r][c].clone().addScaledVector(N[r][c],-thick*down).addScaledVector(m,down===.35?thick*.18:0),m.clone().addScaledVector(N[r][c],down?0:.8).normalize(),r,c,e)}sheet(o,3,l.length,false,1)}
  const cs=Array.from({length:C},(_,i)=>i),rs=Array.from({length:R},(_,i)=>i)
  if(rims.top)flank(cs.map(c=>[0,c]));if(rims.bottom)flank(cs.map(c=>[R-1,c]));if(rims.start)flank(rs.map(r=>[r,0]),kind===PIPED?.05:0);if(rims.end)flank(rs.map(r=>[r,C-1]))
 }
 const GONE=.12,LEAF=.5,PIPED=.35,TIE=1
 const H=on(top,0)-.0005
 // In front of the shirt: so far to the side, so high, so far off it.
 const before=(x:number,h:number,z:number)=>{const r=reach(Math.atan2(x,.08),h);return foot.clone().addScaledVector(up,h).addScaledVector(side,x).addScaledVector(ahead,Math.sqrt(Math.max(0,r*r-x*x))+z)}
 // An end that hangs from a knot down into the coat.
 const hang=({half,middle,lift,fold,pull}:{half:(y:number)=>number,middle:(y:number)=>number,lift:number,fold:number,pull:number})=>{
  const down=Array.from({length:34},(_,i)=>.024+.098*(i/33)**1.15),across=Array.from({length:33},(_,i)=>i/16-1),core=taut(down.map(y=>H-y),down.map(y=>reach(0,H-y)+lift+.0036*ramp(y,.034,.052)*ramp(y,.115,.070)))
  const D=down.map((y,r)=>across.map(u=>{
   const x=middle(y)+u*half(y),h=H-y,a=Math.atan2(x,core[r]),deep=1-ramp(y,.030,.074),bulge=.0021*(1-u*u)*(1+.5*deep)-fold*deep*ramp(y,.029,.036)*Math.exp(-((u/.27)**2))-pull*(1-ramp(y,.03,.10))*Math.cos(u*7.4+lean)-.0009*ramp(Math.abs(u),.90,1)-.0046*(1-ramp(y,.0290,.0370))
   return foot.clone().addScaledVector(up,h).addScaledVector(side,x).addScaledVector(ahead,Math.max(core[r]+bulge,Math.sqrt(Math.max(0,(reach(a,h)+lift-.0009)**2-x*x))))
  })),spine=down.map(y=>at(0,H-y,reach(0,H-y)))
  piece(D,{thick:.0021,kind:TIE,uv:(r,c)=>[across[c]*half(down[r])*.71+down[r]*.71,across[c]*half(down[r])*-.71+down[r]*.71],edge:(r,c)=>(1-Math.abs(across[c]))*half(down[r]),shade:r=>.45+.55*ramp(down[r],.0295,.0360),holds:r=>spine[r],rims:{start:true,end:true}})
 }
 const metal=shape(),pinned:V[]=[]
 if(wears==='tie'){
  // The collar, turned down. It is long and pointed in front, and at the sides it goes no further than the coat leaves room.
  const G=5.5*deg,cols=97,from=Array.from({length:cols},(_,i)=>{const x=i/(cols-1)*2-1,s=Math.sign(x)*(.45*Math.abs(x)+.55*Math.abs(x)**2.4);return Math.PI+s*(Math.PI-G)})
  const turnOf=(a:number)=>{const d=Math.abs(((a+Math.PI)%TURN+TURN)%TURN-Math.PI)/deg;return {d,s:a>Math.PI?-1:1}}
  const long=(d:number)=>through(d,[[5.5,.0630],[22,.0480],[44,.0320],[62,.0195],[95,.0175],[180,.0190]]),goes=(d:number)=>through(d,[[5.5,22],[24,35],[44,49.5],[62,64],[90,90],[180,180]])
  const rows=[0,1,2,3,4,.09,.18,.27,.36,.45,.54,.63,.72,.81,.90,.96,1],P:V[][]=rows.map(()=>[]),runs:number[]=[]
  for(const a of from){
   const {d,s}=turnOf(a),H=on(top,a),R=reach(a,H-.002),L=long(d),off=mix(.0034,.0015,ramp(d,42,64)),end=s*goes(d)*deg;runs.push(L)
   const line=rows.slice(4).map((w,i)=>{const f=i?w:0,b=s*mix(d*deg,end*s,f),h=H-.002-(L-.002)*f;return {b,h,r:reach(b,h)+off+.0011*f*f*ramp(d,60,20)}}),r=taut(line.map(l=>l.h),line.map(l=>l.r));for(let e=0;e<3;e++)for(let i=1;i<r.length-1;i++)r[i]=Math.max(line[i].r-.0008,.5*r[i]+.25*(r[i-1]+r[i+1]))
   P[0].push(at(a,H-.0008,R-.0030));P[1].push(at(a,H+.0012,R-.0016));P[2].push(at(a,H+.0019,R+off*.35));P[3].push(at(a,H+.0009,R+off*.85));line.forEach((l,i)=>P[i+4].push(at(l.b,l.h,r[i])))
  }
  const root=from.map(a=>at(a,on(top,a)-.012,reach(a,on(top,a)-.012)))
  piece(P,{thick:.0013,kind:LEAF,uv:(r,c)=>[P[r][c].distanceTo(P[4][c])*(r<4?-1:1),(from[c]-Math.PI)*.075],edge:(r,c)=>r<4?.05:Math.min(P[r][c].distanceTo(P[rows.length-1][c]),P[r][c].distanceTo(P[r][c>cols/2?cols-1:0])),holds:(r,c)=>r<5?root[c]:root[c].clone().lerp(P[r][c],ramp(r,4,12)),rims:{bottom:true,start:true,end:true}})
  // The tie: the part that goes round under the collar, the end that hangs, and the knot over both.
  const arc=Array.from({length:41},(_,i)=>(i/20-1)*56*deg),wide=[0,.06,.2,.4,.6,.8,.94,1]
  const B=wide.map(w=>arc.map(a=>{const h=on(top,a)-.0035-.0215*w;return at(a,h,reach(a,h)+.0011+.0007*Math.sin(Math.PI*w))}))
  piece(B,{thick:.0009,kind:TIE,uv:(r,c)=>[arc[c]*.08,.0215*wide[r]],rims:{top:true,bottom:true},holds:(r,c)=>root[from.reduce((m,a,i)=>Math.abs(Math.atan2(Math.sin(a-arc[c]),Math.cos(a-arc[c])))<Math.abs(Math.atan2(Math.sin(from[m]-arc[c]),Math.cos(from[m]-arc[c])))?i:m,0)]})
  const tilt=.07*lean,middle=(y:number)=>-tilt*(y-.012)
  // Below the knot it widens. A fold runs down its middle, and it bows away from the chest before it goes into the coat.
  hang({half:y=>through(y,[[.024,.0074],[.031,.0086],[.052,.0150],[.125,.0262]]),middle,lift:.0030,fold:.0040,pull:.0006})
  // The knot: wide above and narrow below, wrapped from one side, with the loop that comes over the top beside it.
  const tall=.0305,K=Array.from({length:40},(_,i)=>i/39*tall),turn=Array.from({length:45},(_,i)=>i/44*Math.PI),knot=K.map(y=>turn.map(e=>{
   const w=through(y,[[0,.0140],[.007,.0146],[.018,.0118],[tall,.0086]]),deep=through(y,[[0,.0060],[.009,.0096],[.019,.0106],[tall,.0088]])*Math.sqrt(Math.max(.02,1-Math.max(0,1-y/.0032)**2))*mix(.62,1,Math.sqrt(Math.max(0,1-Math.max(0,1-(tall-y)/.0030)**2))),k=Math.cos(e),x=w*Math.sign(k)*Math.abs(k)**.8,z=deep*Math.sin(e)**.72
   const f=y-.0082+.40*x*lean,wrap=ramp(f,-.0011,.0010),pull=.00030*Math.sin(x*820*(1+.5*y/tall)+3*lean)*Math.sin(e)*ramp(y,.012,.024)-.00045*Math.exp(-(((x+.0025*lean)/.0016)**2))*ramp(y,.016,tall)
   return before(middle(y)+x,H+.0008-y,-.0012+z-(1-wrap)*.0011*Math.sin(e)-.0005*Math.exp(-((f/.0011)**2))*Math.sin(e)+pull)
  })),hub=at(0,H-.012,reach(0,H-.012))
  piece(knot,{thick:.001,kind:TIE,uv:(r,c)=>{const x=turn[c]*.0135,y=K[r],s=y-.0082-.40*(x-.021)*lean<0?-1:1;return [x*.75+s*y*.66,y*.75-s*x*.66]},shade:(r,c)=>(.55+.45*Math.sin(turn[c]))*(.6+.4*ramp(K[r],0,.004))*(.7+.3*ramp(tall-K[r],0,.004)),holds:()=>hub,rims:{}})
 }else if(wears==='stock'){
  // A stock: a long scarf of white cloth, wound round the ring in flat folds and tied in a square knot. Its two ends lie across each other, held by a pin.
  const cols=121,ways=Array.from({length:cols},(_,i)=>(i/(cols-1)*2-1)*Math.PI),steps=[...Array.from({length:27},(_,i)=>i/26),2,3,4],last=26
  const W=steps.map((w,r)=>ways.map(a=>{
   const b=on(base,a)+.0015,t=on(top,a)+.0010,k=w*3.6+.30*Math.sin(a*1.4+.6)+.10*Math.sin(a*5.1),fold=1-(k-Math.floor(k)),off=.0014+.0021*(ramp(fold,0,.22)*(.35+.65*fold))*ramp(Math.abs(a),0,.24)
   if(r<=last){const h=mix(b,t,w);return at(a,h,reach(a,h)+off*mix(1,.6,ramp(w,.9,1)))}
   return at(a,t+[.0006,.0001,-.012][r-last-1],reach(a,t)+[.0002,-.0012,-.0022][r-last-1])
  }))
  const root=(r:number,c:number)=>{const h=mix(on(base,ways[c]),on(top,ways[c]),Math.min(1,steps[Math.min(last,r)]));return at(ways[c],h,reach(ways[c],h))}
  piece(W,{thick:.001,kind:LEAF,uv:(r,c)=>[W[Math.min(last,r)][c].distanceTo(W[0][c]),ways[c]*.075],shade:(r,c)=>r>last?.7:.62+.38*ramp(W[r][c].distanceTo(at(ways[c],mix(on(base,ways[c])+.0015,on(top,ways[c])+.0010,steps[r]),reach(ways[c],mix(on(base,ways[c])+.0015,on(top,ways[c])+.0010,steps[r])))),.0010,.0026),holds:root,rims:{}})
  hang({half:y=>through(y,[[.024,.0090],[.034,.0130],[.060,.0190],[.125,.0250]]),middle:y=>-(y-.018)*.20*lean,lift:.0022,fold:.0014,pull:.0009});hang({half:y=>through(y,[[.024,.0090],[.034,.0135],[.060,.0195],[.125,.0250]]),middle:y=>(y-.018)*.17*lean,lift:.0044,fold:.0020,pull:.0008})
  const tall=.0250,K=Array.from({length:34},(_,i)=>i/33*tall),turn=Array.from({length:45},(_,i)=>i/44*Math.PI),hub=at(0,H-.014,reach(0,H-.014))
  piece(K.map(y=>turn.map(e=>{
   const w=through(y,[[0,.0125],[.010,.0158],[.017,.0150],[tall,.0112]]),deep=through(y,[[0,.0055],[.011,.0086],[tall,.0074]])*Math.sqrt(Math.max(.02,1-Math.max(0,1-y/.0034)**2))*mix(.6,1,Math.sqrt(Math.max(0,1-Math.max(0,1-(tall-y)/.0032)**2))),k=Math.cos(e),x=w*Math.sign(k)*Math.abs(k)**.72,z=deep*Math.sin(e)**.62
   const f=y-.0105-.55*x*lean,g=y-.0185-.30*x*lean,s=Math.sin(e);return before(x,H-.0015-y,-.0010+z-(1-ramp(f,-.0010,.0009))*.0013*s-.0005*(Math.exp(-((f/.0011)**2))+Math.exp(-((g/.0012)**2)))*s+.0003*Math.sin(x*560+y*260)*s)
  })),{thick:.001,kind:LEAF,uv:(r,c)=>[turn[c]*.0135,K[r]],shade:(r,c)=>(.55+.45*Math.sin(turn[c]))*(.6+.4*ramp(K[r],0,.004))*(.7+.3*ramp(tall-K[r],0,.004)),holds:()=>hub,rims:{}})
  const y=.0600,far=reach(0,H-y),pin=at(0,H-y,far);bar(metal,Array.from({length:15},(_,i)=>{const x=(i/7-1)*.0195;return before(x+.003*lean,H-y-x*.16*lean,.0122-9*x*x)}),i=>i===0||i===14?.0006:.0010,2.5/16);for(let i=0;i<metal.at.length;i++)pinned.push(pin)
 }else{
  // One end lies on the other in front, with a round corner. Over the top the cloth goes back down on the inside. The piping runs along
  // the edge that is seen, not inside and not on the end that lies below: there it looked like a line that frays.
  const A=-17*deg,E=TURN+9*deg,cols=121,ways=Array.from({length:cols},(_,i)=>{const x=i/(cols-1);return mix(A,E,.5+.5*Math.sign(x-.5)*Math.abs(2*x-1)**.72)}),steps=[0,.05,.16,.3,.45,.6,.75,.88,.96,1,2,3,4]
  const P=steps.map((w,r)=>ways.map(a=>{
   const last=(E-a)*.075,first=(a-A)*.075,b=on(base,a)+.0010,corner=.0085*(1-Math.sqrt(Math.max(0,1-Math.max(0,1-last/.0085)**2)))+.004*(1-ramp(first,0,.006)),t=on(top,a)+.0006-corner-.0030*Math.exp(-(((Math.min(Math.abs(a),Math.abs(a-TURN)))/(16*deg))**2)),off=.0009+.0016*ramp(a,TURN-31*deg,TURN-15*deg)
   if(r<10){const h=mix(b,t,w);return at(a,h,reach(a,h)+off+.0004*Math.sin(Math.PI*w))}
   return at(a,t+[.0006,.0001,-.012][r-10],reach(a,t)+off-[.0008,.0017,.0024][r-10])
  }))
  const over=(a:number)=>ramp(a,TURN-31*deg,TURN-15*deg)
  piece(P,{thick:.0012,kind:PIPED,uv:(r,c)=>[P[Math.min(9,r)][c].distanceTo(P[0][c]),ways[c]*.075],edge:(r,c)=>r>9||ways[c]<A+26*deg?.05:Math.min(P[r][c].distanceTo(P[9][c]),(E-ways[c])*.075),shade:(r,c)=>(.6+.4*ramp(steps[Math.min(9,r)],0,.12))*(1-.45*(ways[c]<A+20*deg?1:0)*(1-over(ways[c]))),holds:(r,c)=>at(ways[c],mix(on(base,ways[c]),on(top,ways[c]),Math.min(1,steps[Math.min(9,r)])),reach(ways[c],mix(on(base,ways[c]),on(top,ways[c]),Math.min(1,steps[Math.min(9,r)])))),rims:{bottom:false,start:true,end:true}})
 }
 // Shade where something lies on the shirt, and where the coat closes over it.
 const under:Map2=new Float32Array(WAYS*ROWS),close:Map2=new Float32Array(WAYS*ROWS),mine=o.at.map(x=>spot(x))
 for(let f=0;f<o.full.length;f+=3)fill(under,[mine[o.full[f]],mine[o.full[f+1]],mine[o.full[f+2]]],()=>1);soft(under,3)
 for(const g of coat){const x=g.attributes.position,l=Array.from({length:x.count},(_,i)=>spot(q.fromBufferAttribute(x,i).clone()));lay(close,g,i=>l[i],([a,h,r])=>h>LOW-.01&&h<.08&&r<.24&&Math.abs(a)<2.9,()=>1)};soft(close,14)
 const dim=(a:number,h:number)=>1-.72*ramp(read(close,a,h),.04,.85)
 const tint=new Float32Array(4*n);for(let i=0;i<n;i++){const l=[c.getX(i),c.getY(i),c.getZ(i),c.getW(i)];if(wears!=='tie'&&ring(i))l[1]=GONE;if(neck[i]&&l[3]<.5){const [a,h]=spots[i];l[2]*=dim(a,h)*(1-.70*ramp(read(under,a,h),.01,.8))}tint.set(l,4*i)}
 linen.setAttribute('color',new T.BufferAttribute(tint,4));o.tint.forEach((t,i)=>{t[2]*=dim(mine[i][0],mine[i][1])})
 // The neck darkens on its way down behind the collar. The model marks whole corners as covered, which ended in teeth.
 const s=skin.attributes;for(let i=0;i<s.position.count;i++){const [a,h,r]=spot(q.fromBufferAttribute(s.position,i).clone()),d=h-on(top,a);if(r<.1&&d<.014&&d>-.09&&s.color.getW(i)>.5)s.color.setX(i,ramp(d,.010,-.018))}
 // Every place goes with the shirt below it: the shares of the nearest corners.
 const j=linen.attributes.skinIndex,w=linen.attributes.skinWeight,near=Array.from({length:n},(_,i)=>i).filter(i=>neck[i]&&c.getW(i)<.5),pts=near.map(i=>q.fromArray(place,3*i).clone()),known=new Map<V,{bones:number[],shares:number[]}>()
 const shares=(x:V)=>{
  const old=known.get(x);if(old)return old
  const sum=new Map<number,number>();let least=1;for(const y of pts)least=Math.min(least,x.distanceToSquared(y))
  pts.forEach((y,e)=>{const d=x.distanceToSquared(y)-least;if(d>4e-4)return;const f=Math.exp(-d/7e-5),i=near[e];for(let k=0;k<4;k++){const m=w.getComponent(i,k)*f;if(m>0)sum.set(j.getComponent(i,k),(sum.get(j.getComponent(i,k))??0)+m)}})
  const four=[...sum].sort((a,b)=>b[1]-a[1]).slice(0,4),all=four.reduce((s,f)=>s+f[1],0);while(four.length<4)four.push([0,0])
  // The suit keeps shares in steps of a 255th, and together they must be one, or the place is drawn towards the ground.
  const parts=four.map(f=>Math.round(f[1]/all*255));parts[0]+=255-parts.reduce((s,f)=>s+f,0);const made={bones:four.map(f=>f[0]),shares:parts.map(f=>f/255)};known.set(x,made);return made
 }
 add(linen,o,near[0],new Set(),i=>shares(held[i]));if(metal.at.length)add(hard,metal,Array.from({length:hard.attributes.position.count},(_,i)=>i).reduce((m,i)=>hard.attributes.position.getY(i)>hard.attributes.position.getY(m)?i:m,0),new Set(),i=>shares(pinned[i]))
}
