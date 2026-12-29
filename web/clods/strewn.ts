// The lumps that lay in the ring before he came in. Thirty horses have gone before him in his class: what their hoofs
// turned over lies in patches where they galloped and landed, the throw of one print as a handful, single pieces between.
// The ground itself draws the thousands (nature/arena-sand.ts); round the horse, where a lens comes close, the big ones
// are real and stand up. Each square of the ring always has the same ones, whenever he comes by.
import type {Course} from '../../content/courses'
import {harrow} from '../harrow'
import {rand} from '../mesh'
import {sizeOf} from '../soil-paint'

export const cell=3.5,across=8,most=52,reach=[10.5,13.5] as const
const {floor,min,max,cos,sin,PI}=Math,fract=(v:number)=>v-floor(v),step=(a:number,b:number,v:number)=>{const t=min(1,max(0,(v-a)/(b-a)));return t*t*(3-2*t)}
// The same patches as those the ground is drawn with.
const hash=(x:number,y:number)=>{let a=fract(x*.1031),b=fract(y*.1031),c=a;const d=a*(b+33.33)+b*(c+33.33)+c*(a+33.33);a+=d;b+=d;c+=d;return fract((a+b)*c)}
const noise=(x:number,y:number)=>{const i=floor(x),j=floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g);return (hash(i,j)*(1-u)+hash(i+1,j)*u)*(1-v)+(hash(i,j+1)*(1-u)+hash(i+1,j+1)*u)*v}
export type Lying={x:number,z:number,size:number,seed:number,dry:number}
export function strewn(c:Course,low:boolean){
 if(low||c.mode===1||!c.circuit?.sand)return undefined
 const rake=harrow(c.circuit.site,c.home),{width,length}=sizeOf(c,low),bed=c.home?1:min(1,.25+.75*max(rake.turned,min(1,rake.crumbs)*rake.clod))
 const thick=(x:number,z:number)=>rake.strewn<1?.10+.90*step(.44,.66,.23+.36*noise(x*.41+71,z*.41+71)+.24*noise(x*1.9+13,z*1.9+13)):.16+.84*step(.40,.66,.21+.40*noise(x*.55+31,z*.55+31)+.34*noise(x*1.6+9,z*1.6+9))
 return {rake,square(i:number,j:number):Lying[]{
  const r=rand(Math.imul(i*7919+j*104729+c.circuit!.site*31+17,2654435761)),out:Lying[]=[];r()
  // Where horses hardly went a square stays half empty.
  for(let tries=0;tries<most*3&&out.length<most;tries++){
   // A print throws six or seven of them, most behind it and to one side. The rest are small and lie alone.
   const x=(i+r())*cell,z=(j+r())*cell,here=thick(x,z)*bed,n=r()<.7?4+floor(6*r()):1,way=2*PI*r(),bend=.5+.9*r();if(r()>here)continue
   for(let k=0;k<n&&out.length<most;k++){
    const a=way+(r()-.5)*bend*2,d=n>1?.04+.40*r()**1.7:0,X=x+d*cos(a),Z=z+d*sin(a);if(Math.abs(X)>width/2-.3||Math.abs(Z)>length/2-.3)continue
    out.push({x:X,z:Z,size:n>1?.0065+.0215*r()**2.3:.005+.009*r(),seed:r(),dry:r()*(n>1?1:.8)})
   }
  }
  return out
 }}
}
