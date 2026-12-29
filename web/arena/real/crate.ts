// THE FRUIT CRATE that stands behind every ring: a net of plastic one can put a finger through, with a rim to carry it by and a hole for
// the hand at each end. The scanned one of the pack had its slots painted on, and one metre away they were brown smudges.
import * as T from 'three'

const L=.53,D=.36,H=.245
// Where the picture of the gear is plain orange plastic with a little dirt on it.
const patch=[1868/2048,5/2048,45/2048,122/2048]
export function crate(far:number){
 const P:number[]=[],N:number[]=[],U:number[]=[],I:number[]=[]
 const wide=(y:number)=>.955+.045*y/H
 // One bar from its middle and its size; `open` leaves the faces away that nobody sees where it runs into the next.
 const bar=(x:number,y:number,z:number,a:number,b:number,c:number,open='')=>{
  for(const [ax,s] of [[0,1],[0,-1],[1,1],[1,-1],[2,1],[2,-1]] as const){if(open.includes('xyz'[ax]))continue
   const h=[a/2,b/2,c/2],e=P.length/3,p=(ax+1)%3,q=(ax+2)%3
   for(const [i,j] of [[-1,-1],[1,-1],[1,1],[-1,1]]){const v=[x,y,z];v[ax]+=s*h[ax];v[p]+=i*h[p];v[q]+=j*h[q];const w=wide(v[1]);P.push(v[0]*w,v[1],v[2]*w);const n=[0,0,0];n[ax]=s*127;N.push(n[0],n[1],n[2],127)
    U.push(patch[0]+patch[2]*(.5+.48*Math.sin(v[1]*9+v[ax?0:2]*2.1)),patch[1]+patch[3]*(.5+.48*Math.sin((v[0]+v[2])*4.3+ax)))}
   I.push(...(s>0?[e,e+1,e+2,e,e+2,e+3]:[e,e+2,e+1,e,e+3,e+2]))
  }
 }
 if(far){for(const s of [-1,1]){bar(0,H/2,s*D/2,L,H,.008);bar(s*L/2,H/2,0,.008,H,D)}bar(0,.008,0,L,.008,D)}
 else{
  for(const s of [-1,1]){
   // The long side: a rim with a lip that hangs over, a band below it, a foot, two bands between and the thin ribs.
   bar(0,H-.004,s*(D/2+.006),L+.030,.008,.022);bar(0,H-.018,s*(D/2+.0155),L+.034,.030,.003);bar(0,H-.040,s*D/2,L,.022,.005);bar(0,.019,s*D/2,L,.034,.005)
   for(const y of [.088,.140])bar(0,y,s*D/2,L,.008,.006)
   for(let i=0;i<25;i++)bar((i-12)*L/25.6,.115,s*D/2,i%6===0?.016:.007,.17,.0045,'y')
   // The short side with the hole for the hand and a thicker edge round it.
   bar(s*(L/2+.006),H-.004,0,.022,.008,D-.012);bar(s*(L/2+.0155),H-.018,0,.003,.030,D+.012);bar(s*L/2,.019,0,.005,.034,D)
   for(const u of [-1,1])bar(s*L/2,H-.058,u*(D/4+.028),.005,.056,D/2-.056)
   bar(s*L/2,H-.090,0,.007,.012,D);bar(s*L/2,.088,0,.006,.008,D)
   for(let i=0;i<17;i++)bar(s*L/2,.095,(i-8)*D/17.6,.0045,.13,i%4===0?.015:.007,'y')
   // The corners are round and carry the next crate.
   for(const u of [-1,1]){bar(s*(L/2-.006),H/2-.006,u*(D/2-.006),.020,H-.014,.020,'y');bar(s*(L/2-.03),.004,u*(D/2-.03),.05,.008,.05)}
  }
  for(let i=0;i<13;i++)bar((i-6)*L/13.4,.012,0,i%3===0?.014:.008,.007,D-.01,'z')
  for(let i=0;i<8;i++)bar(0,.013,(i-3.5)*D/8.4,L-.01,.006,i%3===1?.012:.007,'x')
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(P),3));g.setAttribute('normal',new T.BufferAttribute(new Int8Array(N),4,true))
 g.setAttribute('uv',new T.BufferAttribute(new Uint16Array(U.map(v=>v*65535)),2,true));g.setIndex(new T.BufferAttribute(new Uint32Array(I),1));g.computeBoundingSphere();g.computeBoundingBox();return g
}
