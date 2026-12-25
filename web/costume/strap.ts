// The harness of a helmet, put right after it is loaded. harness() in tools/assets/people/dress.py lays every strap as one
// smooth tube of the same width, and they met in an empty ring: no buckle, no hole, no end. On a photograph the two arms
// go under a divider below the ear. On one side a short strap comes out of it, goes through a pin buckle and lies
// on the chin strap as a second layer, through a keeper, and its end stands off and hangs. On the other side the chin strap is
// folded back and sewn. The straps are flat, have edges, and turn a little on their way.
import type * as T from 'three'
import {add,bar,ramp,shape,sheet,v,type Shape,type V} from './shape'

type Place={p:V,t:V,n:V,s:V} // where, along, away from the skin, across
const UNDER=1.785e-3 // from the middle line of a sewn band to the top of it, see band() in dress.py
const SEWN=1,PLASTIC=8.5/16 // what the materials call them: supple() and hardware() in web/costume/fabrics.ts

// A flat strap along `path`: across it a flank, a bevelled edge and a top that is crowned by a hair. An end is cut round and
// has a face of its own. `loose` straps are seen from below, too.
type Cut={wide:(s:number)=>number,thick:number,ends?:[boolean,boolean],loose?:boolean,plain?:boolean,shade?:(s:number)=>number}
function strap(o:Shape,path:Place[],{wide,thick,ends=[false,false],loose=false,plain=false,shade=()=>1}:Cut){
 const way=[0];for(let i=1;i<path.length;i++)way.push(way[i-1]+path[i].p.distanceTo(path[i-1].p))
 const long=way.at(-1)!,H=thick,rows:{l:Place,half:number,s:number,face?:number,flat?:number}[]=[]
 const half=(s:number)=>{const w=wide(s)/2;let k=1;ends.forEach((on,e)=>{const d=(e?long-s:s)/w;if(on&&d<1)k=Math.min(k,Math.sqrt(Math.max(.10,1-(1-d)**2.6)))});return w*k}
 path.forEach((l,i)=>rows.push({l,half:half(way[i]),s:way[i]}))
 if(ends[0])rows.unshift({...rows[0],face:-1,flat:0},{...rows[0],face:-1});if(ends[1])rows.push({...rows.at(-1)!,face:1},{...rows.at(-1)!,face:1,flat:0})
 // Across in halves, up in thicknesses, and where that corner looks.
 const b=(h:number)=>Math.min(.45,.00045/h),top=[[-1,-.2,-1,0],[-1,.74,-1,.12],[0,1,-.42,.9],[-.5,1.03,-.06,1],[0,1.04,0,1],[.5,1.03,.06,1],[0,1,.42,.9],[1,.74,1,.12],[1,-.2,1,0]],under=[[1,-.2,.1,-1],[0,-.22,0,-1],[-1,-.2,-.1,-1]],line=loose?[...top,...under]:top
 for(const {l,half:h,s,face,flat} of rows)line.forEach(([x,y,a,c],k)=>{
  const across=(k===2?-1+b(h):k===6?1-b(h):x)*h,up=flat===0?-.2*H:y*H,edge=Math.min(h-Math.abs(across),ends[0]?s:9,ends[1]?long-s:9)
  o.at.push(l.p.clone().addScaledVector(l.s,across).addScaledVector(l.n,up));o.up.push(face?l.t.clone().multiplyScalar(face):l.s.clone().multiplyScalar(a).addScaledVector(l.n,c).normalize())
  // Leaning, so that the seam runs in stitches round a cut end, too.
  o.uv.push([s+across,across]);o.tint.push([plain?1:Math.min(1,Math.max(0,edge)/.1),1,shade(s),SEWN])
 })
 sheet(o,rows.length,line.length,loose,3)
}
// A row of rings on one plate, each with corners of its own, so its edges stay crisp.
function plate(o:Shape,c:Place,round:(a:number)=>number,rings:[number,number][],tone:number,seg=48){
 for(let e=0;e<rings.length-1;e++){
  const [i,j]=[rings[e],rings[e+1]],rise=j[1]-i[1],run=i[0]-j[0],size=Math.hypot(rise,run)
  for(const [k,h] of [i,j])for(let q=0;q<seg;q++){
   const a=q/seg*2*Math.PI,out=c.t.clone().multiplyScalar(Math.cos(a)).addScaledVector(c.s,Math.sin(a)),r=Math.max(0,round(a)-k)
   o.at.push(c.p.clone().addScaledVector(out,r).addScaledVector(c.n,h));o.up.push(out.clone().multiplyScalar(rise/size).addScaledVector(c.n,run/size).normalize());o.uv.push([0,0]);o.tint.push([1,1,1,tone])
  }
  sheet(o,2,seg,true)
 }
}

// The pieces a part falls into, of the corners that `which` lets in.
function pieces(g:T.BufferGeometry,which:(i:number)=>boolean){
 const x=g.index!,top=new Map<number,number>(),root=(i:number)=>{while(top.get(i)!==i)i=top.get(i)!;return i},out=new Map<number,number[]>()
 for(let i=0;i<g.attributes.position.count;i++)if(which(i))top.set(i,i)
 for(let f=0;f<x.count;f+=3){const [a,b,c]=[x.getX(f),x.getX(f+1),x.getX(f+2)];if(top.has(a)&&top.has(b)&&top.has(c)){top.set(root(b),root(a));top.set(root(c),root(a))}}
 for(const i of top.keys())(out.get(root(i))??out.set(root(i),[]).get(root(i))!).push(i)
 return [...out.values()]
}
// A way along places: at any distance, lifted by h and y to the side, or a finer row of places from a to b.
function along(C:Place[]){
 const way=[0];for(let i=1;i<C.length;i++)way.push(way[i-1]+C[i].p.distanceTo(C[i-1].p))
 const at=(s:number,h=0,y=0):Place=>{
  let i=0;while(i<C.length-2&&way[i+1]<s)i++;const f=Math.min(1,Math.max(0,(s-way[i])/(way[i+1]-way[i]))),a=C[i],b=C[i+1],t=a.t.clone().lerp(b.t,f).normalize(),n=a.n.clone().lerp(b.n,f);n.addScaledVector(t,-n.dot(t)).normalize();const side=t.clone().cross(n)
  return {p:a.p.clone().lerp(b.p,f).addScaledVector(n,h).addScaledVector(side,y),t,n,s:side}
 }
 const walk=(a:number,b:number,h:(s:number)=>number=()=>0,step=.0012)=>{const m=Math.max(2,Math.ceil((b-a)/step));return Array.from({length:m+1},(_,i)=>{const s=a+(b-a)*i/m;return at(s,h(s))})}
 return {at,walk,way,long:way.at(-1)!}
}
const DOWN=v(0,-1,0)
// `dark`: the buckle is of burnished steel, not of bright. `beside`: where the shell draws a place near its rim, see lowRim() in helmet.ts.
export function harness(hide:T.BufferGeometry,hard:T.BufferGeometry,dark=false,beside:(p:V)=>V=p=>p){
 const {position:p,normal:q,uv:u,color:c}=hide.attributes,leather=shape(),metal=shape(),gone=new Set<number>(),rings=new Set<number>(),STEEL=(dark?1.5:.5)/16
 // The sewn bands of the head: the middle line of each, out of its pattern (nine corners across, see band() in dress.py).
 const bands=pieces(hide,i=>c.getW(i)>.6&&p.getY(i)>.4).filter(l=>l.length>150).map(l=>{
  const rows=new Map<number,number[]>();for(const i of l){const k=Math.round(u.getX(i)*1e6);(rows.get(k)??rows.set(k,[]).get(k)!).push(i)}
  const line=[...rows].sort((a,b)=>a[0]-b[0]).map(([,r])=>r.sort((a,b)=>u.getY(a)-u.getY(b))).filter(r=>r.length>6).map(r=>{const m=r[r.length>>1],n=v().fromBufferAttribute(q,m).normalize();return {p:beside(v().fromBufferAttribute(p,m).addScaledVector(n,-UNDER)),n}})
  return {l,line}
 }).filter(b=>b.line.length>8)
 // Along, away from the skin and across, at right angles, and smooth from row to row.
 const laid=(line:{p:V,n:V}[]):Place[]=>line.map(({p},i)=>{
  const t=line[Math.min(line.length-1,i+1)].p.clone().sub(line[Math.max(0,i-1)].p).normalize(),n=v();for(let k=-2;k<=2;k++)n.add(line[Math.min(line.length-1,Math.max(0,i+k))].n)
  n.addScaledVector(t,-n.dot(t)).normalize();return {p:p.clone(),t,n,s:t.clone().cross(n)}
 })
 const back=bands.filter(b=>b.l.length>400),chin=bands.filter(b=>!back.includes(b)),pad=chin.find(b=>b.line[0].p.z*b.line.at(-1)!.p.z<-1e-4)
 if(!pad||chin.length!==7)return
 for(const b of chin)for(const i of b.l)gone.add(i)
 const like=pad.l[0],from=Math.min(...pad.line.map(l=>Math.abs(l.p.z)).filter(z=>z>.03))
 for(const k of [-1,1]){
  const mine=chin.filter(b=>b!==pad&&b.line[b.line.length>>1].p.z*k>0),low=mine.reduce((a,b)=>a.line.at(-1)!.p.y<b.line.at(-1)!.p.y?a:b),arms=mine.filter(b=>b!==low).sort((a,b)=>b.line[0].p.x-a.line[0].p.x)
  const {at,walk,way,long:end}=along(laid(low.line)),J=at(0)
  // A strap that turns about its own middle, and comes away from the skin by what its lower edge needs.
  const turned=(l:Place,by:number,half:number):Place=>{const n=l.n.clone().multiplyScalar(Math.cos(by)).addScaledVector(l.s,Math.sin(by));return {p:l.p.clone().addScaledVector(l.n,Math.abs(Math.sin(by))*half),t:l.t,n,s:l.t.clone().cross(n)}}
  // Where they meet they lie flat under the divider, also behind a thick lobe.
  const under=(l:Place)=>{const d=l.p.clone().sub(J.p),h=d.dot(J.n),near=1-ramp(d.length(),.011,.020);if(h>.0003)l.p.addScaledVector(J.n,(.0003-h)*near);l.n.lerp(J.n,near).addScaledVector(l.t,-l.n.dot(l.t)).normalize();l.s.copy(l.t).cross(l.n);return l}
  arms.forEach((b,e)=>{const line=laid(b.line).map(under),w=e?.0104:.0116,most=(e?.30:.13)*k;strap(leather,line.map((l,i)=>turned(l,most*Math.sin(Math.PI*Math.min(1,i/(line.length-1)*1.12))**2,w/2)),{wide:()=>w,thick:.0016,shade:s=>.55+.45*ramp(line.length*.0018-s,0,.02)})})
  // How much room there is down to the pad under the chin.
  const to=way.find(s=>Math.abs(at(s).p.z)<from)??end,z=Math.min(1,Math.max(.80,to/.078)),W=.0140,w=.0128
  // The divider: a rounded plate with an arm for every strap.
  const looks=[...arms.map(b=>b.line[Math.max(0,b.line.length-9)].p),at(.012).p].map(o=>{const d=o.clone().sub(J.p);return Math.atan2(d.dot(J.s),d.dot(J.t))})
  plate(metal,J,a=>.0088+looks.reduce((s,o)=>s+.0032*Math.exp(-((Math.atan2(Math.sin(a-o),Math.cos(a-o))/.50)**2)),0),[[0,-.0008],[0,.0030],[.0005,.0036],[.0021,.0038],[.0026,.0033],[1,.0033]],PLASTIC)
  if(k>0){
   // Folded back and sewn.
   strap(leather,walk(0,end),{wide:()=>W,thick:.0017,shade:s=>.5+.5*ramp(s,.030*z,.036*z)});strap(leather,walk(.004,.033*z,()=>.0018),{wide:()=>w,thick:.0014,ends:[false,true],shade:s=>.6+.4*ramp(s,.004,.012)})
   continue
  }
  const B=.0225*z,K=B+.0165*z,long=.0245*z,a_=.0068,o_=W/2+.0024,tall=.0014
  strap(leather,walk(B-.0012,end),{wide:()=>W,thick:.0017,shade:s=>.5+.5*ramp(s,K-B+long*.4,K-B+long)})
  // The short strap: under the frame, over the bar, over the chin strap, through the keeper, and on into the air.
  const h=(s:number)=>.0002+.0019*ramp(s,B-.0050,B-.0008)-.0003*ramp(s,B+.001,B+.005),short=walk(.004,K+.003,h,.0009)
  let l=short.at(-1)!,spot=l.p.clone();const n0=l.n.clone(),t0=l.t.clone(),side=DOWN.clone().addScaledVector(t0,-DOWN.dot(t0)).addScaledVector(n0,-DOWN.dot(n0)),STEP=.0010
  for(let x=STEP;x<=long;x+=STEP){
   const f=x/long,t=t0.clone().addScaledVector(n0,.24*ramp(f,0,.5)-.14*ramp(f,.45,1)).addScaledVector(side,.55*ramp(f,.05,.9)).normalize(),n=n0.clone().addScaledVector(t,-n0.dot(t)).normalize();spot=spot.clone().addScaledVector(t,STEP)
   l=turned({p:spot.clone(),t,n,s:t.clone().cross(n)},.26*ramp(f,.1,1)*k,0);short.push(l)
  }
  const cut=[0];for(let i=1;i<short.length;i++)cut.push(cut[i-1]+short[i].p.distanceTo(short[i-1].p))
  strap(leather,short,{wide:()=>w,thick:tall,ends:[false,true],loose:true,shade:s=>.6+.4*ramp(s,.004,.012)})
  // Holes, each with a pressed rim.
  for(const s of [B+.0085*z,K+.0075*z,K+.0150*z]){
   let i=0;while(i<short.length-2&&cut[i+1]<s-.004)i++;const o=short[i],c:Place={...o,p:o.p.clone().addScaledVector(o.n,tall*1.04)},round=()=>.0017
   plate(leather,c,round,[[0,-.00005],[.0004,.00016],[.0007,.00004]],SEWN,12);const m=leather.tint.length;for(let e=m-48;e<m;e++)leather.tint[e][0]=1
   plate(metal,c,round,[[.0007,.00004],[1,.00004]],6.5/16,12);const d=metal.tint.length;for(let e=d-24;e<d;e++)metal.tint[e][2]=0
  }
  // The buckle: a frame round both, its bar in the fold, and the pin through the hole on to the upper edge.
  const frame=Array.from({length:28},(_,i)=>{const a=i/28*2*Math.PI,f=(x:number)=>Math.sign(x)*Math.abs(x)**.55,x=a_*f(Math.cos(a)),y=o_*f(Math.sin(a));return at(B+x,.0037+.0007*x/a_,y).p})
  bar(metal,frame,.00095,STEEL,true);bar(metal,[-1,-.8,-.4,0,.4,.8,1].map(y=>at(B,.0036-.0024*ramp(1-Math.abs(y),0,.25),y*o_).p),.0008,STEEL)
  bar(metal,([[.0006,.0022],[-.0010,.0036],[-.0030,.0040],[-a_,.0046],[-a_-.0010,.0045]] as const).map(([x,y])=>at(B+x,y).p),i=>i===4?.0003:.00065,STEEL)
  // The keeper.
  const H=.0035,D=W/2+.0002,loop:[number,number,number][]=[[-D,-.0004,-1],[-D,.0014,-1],[-D,H-.0009,-1],[-D+.0004,H-.0002,-.6],[-D+.0012,H+.0001,0],[-D/2,H+.0002,0],[0,H+.0002,0],[D/2,H+.0002,0],[D-.0012,H+.0001,0],[D-.0004,H-.0002,.6],[D,H-.0009,1],[D,.0014,1],[D,-.0004,1]]
  const m=at(K),hoop=loop.map(([y,h,lean])=>({p:m.p.clone().addScaledVector(m.s,y).addScaledVector(m.n,h),n:m.s.clone().multiplyScalar(lean).addScaledVector(m.n,1-Math.abs(lean)).normalize()}))
  strap(leather,hoop.map((o,i)=>{const t=hoop[Math.min(12,i+1)].p.clone().sub(hoop[Math.max(0,i-1)].p).normalize(),n=o.n.clone().addScaledVector(t,-o.n.dot(t)).normalize();return {p:o.p,t,n,s:t.clone().cross(n)}}),{wide:()=>.0050,thick:.0008,plain:true})
 }
 const soft=along(laid(pad.line)),half=soft.long/2
 strap(leather,soft.walk(0,soft.long),{wide:s=>.0225-.0045*ramp(Math.abs(s-half),half-.016,half),thick:.0031,ends:[true,true]})
 // The open rings where the straps met.
 const x=hard.attributes,joint=pieces(hard,i=>Math.floor(x.color.getW(i)*16)===8&&x.position.getY(i)>.4).filter(l=>{const m=l.reduce((s,i)=>s.add(v().fromBufferAttribute(x.position,i)),v()).divideScalar(l.length);return Math.abs(m.z)>.04})
 for(const l of joint)for(const i of l)rings.add(i)
 add(hide,leather,like,gone);if(joint.length)add(hard,metal,joint[0][0],rings)
}
