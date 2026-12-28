// Rough grazing beyond the reach of single blades. A hillside is never a lawn:
// tussocks with straw on their crowns and dark lanes between them, hummocks,
// stands of bracken, sheep paths that wind along the slope, terraces trodden
// one above the other, scree below the crags and molehills in kept parkland.
// Low sun rakes over all of it, so each of them has height and throws a shade.
import * as T from 'three'
import {kept} from '../engine/kept'
import {rand,clip} from '../mesh'

let made:T.DataTexture|undefined
// Tussocks on eight metres of ground, tiling: slope in red and green, height
// in blue, and in alpha how much of the tussock is last year's straw.
export function tussocks(){
 if(made)return made
 const n=512,t=new T.DataTexture(kept('tussocks',()=>mops(n)),n,n,T.RGBAFormat);t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true
 return made=t
}
function mops(n:number){
 const m=n-1,q=rand(9137),h=new Float32Array(n*n),straw=new Float32Array(n*n).fill(.35)
 // Low waves underneath, so that no two tussocks stand at one height.
 for(let o=0,cells=5,w=.16;o<3;o++,cells*=2,w*=.5){const v=Array.from({length:cells*cells},q);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const X=x/n*cells,Y=y/n*cells,a=Math.floor(X),b=Math.floor(Y),f=(X-a)*(X-a)*(3-2*(X-a)),g=(Y-b)*(Y-b)*(3-2*(Y-b)),c=(a+1)%cells,e=(b+1)%cells;h[y*n+x]+=w*((v[b*cells+a]*(1-f)+v[b*cells+c]*f)*(1-g)+(v[e*cells+a]*(1-f)+v[e*cells+c]*f)*g)}}
 // Each tussock is a mop: blades rise from the root, part, and hang over. The
 // wind of a whole winter has combed them to one side.
 for(let i=0;i<900;i++){
  const cx=q()*n,cy=q()*n,r=8+20*q()*q()+5*q(),tall=(.30+.5*q())*Math.min(1,r/20),dry=q()*q(),R=Math.ceil(r*1.4),bins=Math.round(9+r*1.5),lock=Float32Array.from({length:bins},q),lean=(q()-.5)*3,wide=1+.5*q(),ca=Math.cos(q()*3.14),sa=Math.sqrt(1-ca*ca)
  for(let y=-R;y<=R;y++)for(let x=-R;x<=R;x++){
   const X0=x-r*.16,Y0=y+r*.07,X=X0*ca+Y0*sa,Y=(Y0*ca-X0*sa)*wide,l=Math.hypot(X,Y)/r,at=(Math.atan2(Y,X)/6.2832+.5)*bins+lean*l,b=Math.floor(at),f=at-b,s=lock[(b%bins+bins)%bins]*(1-f)+lock[((b+1)%bins+bins)%bins]*f,g=lock[((b*3+Math.floor(l*5))%bins+bins)%bins],d=l*(1.22-.42*s);if(d>=1)continue
   const k=(Math.floor(cy)+y&m)*n+(Math.floor(cx)+x&m),up=tall*(Math.sqrt(1-d*d)*.75+.25*(1-d))*(1+(.42*(s-.5)+.20*(g-.5))*Math.min(1,l*1.6))+.04;if(up>h[k]){h[k]=up;straw[k]=clip(dry*.8+.30*(1-d)+.5*(s-.5)*l+.15*(g-.5))}
  }
 }
 // Fine blades in the lanes too.
 for(let i=0;i<n*n;i++)h[i]+=.035*(q()+q()-1)
 const out=new Uint8Array(4*n*n)
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=y*n+x,dx=h[y*n+(x+1&m)]-h[y*n+(x-1&m)],dy=h[(y+1&m)*n+x]-h[(y-1&m)*n+x];out[4*i]=clip(.5+dx*2.2)*255+.5;out[4*i+1]=clip(.5+dy*2.2)*255+.5;out[4*i+2]=clip(h[i]*1.2)*255;out[4*i+3]=straw[i]*255}
 return out
}
// How each landscape is grazed: height of the tussocks, sheep paths, bracken
// (and its colour), scree, molehills, and banks where grass, stones and sage hang down the slope.
export const grazed:Record<string,{rough:number,paths:number,bracken:number,fern:readonly[number,number,number],scree:number,moles:number,hang?:number}>={
 alps:{rough:.72,paths:.9,bracken:.0,fern:[.10,.13,.03],scree:1,moles:0,hang:1},
 jungle:{rough:.8,paths:.25,bracken:.5,fern:[.055,.12,.02],scree:0,moles:0},
 autumn:{rough:.5,paths:.5,bracken:.42,fern:[.165,.086,.034],scree:0,moles:.8},
 blossom:{rough:.45,paths:.4,bracken:.12,fern:[.10,.15,.03],scree:0,moles:.8},
 lavender:{rough:.75,paths:.6,bracken:.0,fern:[.17,.13,.05],scree:.8,moles:0},
 heather:{rough:.8,paths:1,bracken:.6,fern:[.112,.098,.036],scree:.9,moles:0},
 bluegrass:{rough:.4,paths:.3,bracken:.0,fern:[.10,.15,.03],scree:0,moles:1},
}
// needs: noise(), pn(), h2(). Colour, slope and shade of rough grass at a point.
export const moorShader=(low:boolean)=>`
 uniform sampler2D moorMap;
 vec3 raked;// lean of the normal, light that is left
 // One size of tussock. The ground towards the sun stands higher: then this point lies in its shade.
 vec4 crowns(vec2 q,float size,float shift,mat2 turn,vec2 L,float te,float amp){
  vec2 z=q/size+shift;vec4 c=texture2D(moorMap,z);raked.xy+=((c.xy-.502)*turn)*vec2(-amp,amp);
  ${low?'raked.z*=mix(1.,.62+.62*c.z,amp);':`float a=texture2D(moorMap,z+L*.021).z,b=texture2D(moorMap,z+L*.055).z;raked.z*=1.-amp*.72*smoothstep(.02,.20,max(a-c.z-.021*te*13.,b-c.z-.055*te*13.));`}
  return c;
 }
`
export const bend=(q:string)=>`vec2(${q}.x*.829+${q}.y*.559,${q}.y*.829-${q}.x*.559)`
