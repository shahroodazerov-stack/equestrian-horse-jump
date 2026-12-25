// Whoever sits beside the lens is drawn with round shoulders. The new points come from the
// triangles of the file, and a point that only one of two neighbours has is a gap one looks through.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {unpack} from '../../web/people/crowd-pack'
import {folded,leaning,smooth} from '../../web/people/crowd-smooth'

const raw=readFileSync('public/crowd/near.bin'),{people}=await unpack(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.length) as ArrayBuffer)
// The edges that only one triangle has: the hem of a shirt, the end of a sleeve.
function open(index:ArrayLike<number>,name:(i:number)=>number){
 const many=new Map<number,number>();for(let t=0;t<index.length;t+=3)for(let k=0;k<3;k++){const a=name(index[t+k]),b=name(index[t+(k+1)%3]);if(a===b)continue;const e=Math.min(a,b)*2**21+Math.max(a,b);many.set(e,(many.get(e)??0)+1)}
 return [...many].filter(([,n])=>n===1).map(([e])=>[Math.floor(e/2**21),e%2**21])
}
let before=0,after=0,longest=0;const t=performance.now();for(const {shape} of people.values())smooth(shape);const ms=performance.now()-t
for(const [key,{shape:q}] of people){
 const s=smooth(q),names=new Map<string,number>(),at=(i:number)=>i<q.n?[0,1,2].map(k=>q.position[i*4+k]):[0,1,2].map(k=>s.position[(i-q.n)*4+k]),kind=(i:number)=>i<q.n?q.skin[i*8+3]:s.skin[(i-q.n)*8+3],hold=(i:number)=>i<q.n?q.skin.subarray(i*8,i*8+7):s.skin.subarray((i-q.n)*8,(i-q.n)*8+7)
 const place=(i:number)=>{const k=[...at(i),kind(i)].join();let n=names.get(k);if(n===undefined)names.set(k,n=names.size);return n}
 const old=open(q.full,place),rim=new Set(old.flat()),first=names.size,now=open(s.index,place)
 for(const [a,b] of now)assert((a>=first||rim.has(a))&&(b>=first||rim.has(b)),key+' has a gap')
 assert(now.length<=old.length*2,`${key} has ${now.length} open edges and had ${old.length}`)
 // Both sides of a seam bend with the same bones, or it opens when an arm goes up.
 const bones=new Map<number,string>();for(const i of new Set(s.index)){const n=place(i),h=hold(i).join(),there=bones.get(n);if(i>=q.n){assert(there===undefined||there===h,key+' comes apart at a seam');bones.set(n,h)}}
 for(let i=0;i<s.n;i++){const h=s.skin.subarray(i*8,i*8+8);assert(h[0]<26&&h[1]<26&&h[2]<26&&Math.abs(h[4]+h[5]+h[6]-255)<=2,key)}
 before+=q.full.length/3;after+=s.index.length/3;longest=Math.max(longest,s.index.length/3)
 const lean=leaning(q);for(let p=0;p<lean.length;p+=3)assert(Math.abs(Math.hypot(lean[p],lean[p+1],lean[p+2])-1)<1e-3)
}
assert(after<2.4*before&&longest<10000,`${after/people.size} triangles each, ${longest} at most`)
// A direction comes back out of its sixteen bits, as the shader takes it apart.
for(let i=0;i<500;i++){
 const y=1-2*(i+.5)/500,r=Math.sqrt(1-y*y),v=[r*Math.cos(i*2.4),y,r*Math.sin(i*2.4)],n=folded(v[0],v[1],v[2])+32768;assert(n>=0&&n<65536)
 const a=Math.floor(n/256)/127.5-1,b=n%256/127.5-1,up=1-Math.abs(a)-Math.abs(b),t_=Math.max(0,-up),w=[a-(a>=0?t_:-t_),up,b-(b>=0?t_:-t_)],l=Math.hypot(...w);assert((w[0]*v[0]+w[1]*v[1]+w[2]*v[2])/l>.9998,v.join())
}
console.log({people:people.size,triangles:Math.round(before/people.size),smooth:Math.round(after/people.size),most:longest,ms:Math.round(ms)})
