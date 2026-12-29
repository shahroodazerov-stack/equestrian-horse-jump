// The heights of a mown sward as they stand from the saddle and from the stand: tufts of a hand's width, one against
// the other, no two alike. In the photographs of evening classes it is their creases that draw the lawn, thin and dark
// on the side away from the sun; at noon they are hardly there. One tile of four metres, one number to eight millimetres.
import * as T from 'three'

const N=512,L=4
export const tuftSpan=L
let tile:T.DataTexture|undefined
// Repeatable from year to year: the lawn is the same lawn.
const dice=(seed:number)=>()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
function grain(n:number,seed:number){
 const r=dice(seed),g=Float32Array.from({length:n*n},r),out=new Float32Array(N*N),at=new Uint16Array(N),to=new Float32Array(N)
 for(let i=0;i<N;i++){const x=i*n/N,f=x-(at[i]=x|0);to[i]=f*f*(3-2*f)}
 for(let y=0;y<N;y++){const a=at[y]*n,b=(at[y]+1)%n*n,v=to[y];for(let x=0;x<N;x++){const i=at[x],j=(i+1)%n,u=to[x];out[y*N+x]=(g[a+i]*(1-u)+g[a+j]*u)*(1-v)+(g[b+i]*(1-u)+g[b+j]*u)*v}}
 return out
}
export function tuftHeights(){
 const h=new Float32Array(N*N),cm=N/L
 // Leaves hang out of every tuft: its edge is ragged at three widths.
 const pull=(a:number)=>{const p=grain(40,a),q=grain(110,a+1),s=grain(230,a+2),o=new Float32Array(N*N);for(let i=0;i<o.length;i++)o[i]=((p[i]-.5)*.10+(q[i]-.5)*.05+(s[i]-.5)*.024)*cm;return o}
 const px=pull(1),py=pull(11)
 for(const [cells,top,seed] of [[26,1,5],[41,.8,6]]){
  const r=dice(seed),c=N/cells
  for(let j=0;j<cells;j++)for(let i=0;i<cells;i++){
   const x=(i+r())*c,y=(j+r())*c,s=r(),R=c*(.55+.6*s),up=top*(.35+.65*s),e=Math.ceil(R+.09*cm)
   for(let v=Math.floor(y)-e;v<=y+e;v++)for(let u=Math.floor(x)-e;u<=x+e;u++){
    const k=(v&N-1)*N+(u&N-1),a=(u+px[k]-x)/R,b=(v+py[k]-y)/R,d=1-a*a-b*b
    if(d>0){const z=up*d**.42;if(z>h[k])h[k]=z}
   }
  }
 }
 const fine=grain(170,8),wide=grain(24,9);let lo=9,hi=-9
 for(let i=0;i<h.length;i++){const z=h[i]=h[i]*.86+.14*fine[i]+.10*(wide[i]-.5);if(z<lo)lo=z;if(z>hi)hi=z}
 return Uint8Array.from(h,z=>255*(z-lo)/(hi-lo))
}
export function tuftTile(low?:boolean){
 if(!tile){tile=new T.DataTexture(tuftHeights(),N,N,T.RedFormat);tile.name='Tufts';tile.wrapS=tile.wrapT=T.RepeatWrapping;tile.magFilter=T.LinearFilter;tile.minFilter=T.LinearMipmapLinearFilter;tile.generateMipmaps=true;tile.needsUpdate=true}
 if(tile.anisotropy!==(low?2:8)){tile.anisotropy=low?2:8;tile.needsUpdate=true}
 return tile
}
// Light of the sun on it. p in metres, with z turned round; to: towards the sun on the ground, rise: tangent of its height.
// x is what is left of the direct light, y the height itself.
export const tuftShader=(low?:boolean)=>`uniform sampler2D tuftMap;
 vec2 tuftAt(vec2 p,vec2 to,float rise,float high){
  float h0=texture2D(tuftMap,p/${L.toFixed(1)}).r,h1=texture2D(tuftMap,(p+to*.03)/${L.toFixed(1)}).r,b=texture2D(tuftMap,(p-to*.02)/${L.toFixed(1)}).r,s=(b-h1)*high/.05;
  float over=(h1-h0)*high-.03*rise;
  over=max(over,(texture2D(tuftMap,(p+to*.075)/${L.toFixed(1)}).r-h0)*high-.075*rise);
  ${low?'':`over=max(over,(texture2D(tuftMap,(p+to*.14)/${L.toFixed(1)}).r-h0)*high-.14*rise);`}
  return vec2(clamp((1.+s/rise)/sqrt(1.+s*s),0.,2.3)*(1.-.86*smoothstep(.0,.007,over)),h0);
 }
`
