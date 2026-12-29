// The bin on two wheels that every council hands out, 240 litres: a body that widens to its rim, corners taken off, a flange, a lid
// that hangs over in front, a grip at the back, wheels on an axle. Lids seldom shut quite.
import {paint} from '../surfaces'
import type {Body,P3} from '../body'

const {sin,cos,PI}=Math
const hash=(a:number,b=0)=>{const s=sin(a*12.9898+b*78.233)*43758.5453;return s-Math.floor(s)}
// yaw 0 has its front to +z. `ajar` is how far the lid stands off, in shares of a right angle.
export function wheelie(b:Body,low:boolean,x:number,y:number,z:number,yaw:number,body:number,lid:number,ajar=.02){
 const c=cos(yaw),s=sin(yaw),at=(u:number,h:number,v:number):P3=>[x+u*c+v*s,y+h,z-u*s+v*c],shell=paint('fibre',body),top=paint('fibre',lid),black=paint('fibre',0x17191a),k=.88+.2*hash(x,z)
 type Ring=readonly [h:number,w:number,f:number,r:number,cut:number]
 const ring=([h,w,f,r,q]:Ring,lift=0):P3[]=>([[-w+q,f],[w-q,f],[w,f-q],[w,-r+q],[w-q,-r],[-w+q,-r],[-w,-r+q],[-w,f-q]] as const).map(([u,v])=>at(u,h+lift*(v+r),v))
 const wall=(m:typeof shell,A:P3[],B:P3[])=>{for(let i=0;i<8;i++){const j=(i+1)%8;b.quad(m,A[i],A[j],B[j],B[i])}}
 b.hue=[k,k,k]
 const R:Ring[]=low?[[.05,.21,.20,.19,.03],[.97,.285,.33,.31,.04]]:[[.05,.205,.19,.19,.04],[.12,.215,.215,.20,.045],[.80,.255,.285,.265,.05],[.925,.262,.297,.275,.05],[.93,.290,.332,.312,.05],[.985,.292,.335,.315,.05]]
 for(let i=1;i<R.length;i++)wall(shell,ring(R[i-1]),ring(R[i]))
 // The lid: a skirt over the flange, a shallow dome with a rib round it.
 const a=Math.tan(ajar*PI/2),L:Ring[]=low?[[.965,.30,.36,.33,.05],[1.05,.27,.32,.30,.05]]:[[.962,.300,.362,.330,.05],[1.018,.300,.360,.330,.05],[1.040,.270,.325,.300,.06],[1.036,.255,.308,.285,.06],[1.062,.200,.240,.215,.07]]
 for(let i=1;i<L.length;i++)wall(top,ring(L[i-1],a),ring(L[i],a))
 {const T=ring(L[L.length-1],a);for(let i=1;i<7;i++)b.tri(top,T[0],T[i],T[i+1]);const U=ring(L[0],a);if(ajar>.05)for(let i=1;i<7;i++)b.tri(black,U[0],U[i+1],U[i])}
 b.hue=undefined
 for(const e of [-1,1])b.pipe(black,[at(e*.215,.10,-.215),at(e*.275,.10,-.215)],.10,low?6:14,.10,true)
 if(low)return
 for(const e of [-1,1])b.pipe(paint('steel',0x8b9092),[at(e*.274,.10,-.215),at(e*.279,.10,-.215)],.045,8,.045,true)
 b.pipe(black,[at(-.215,.10,-.215),at(.215,.10,-.215)],.014,5);b.pipe(shell,[at(-.20,.965,-.31),at(-.20,.985,-.37),at(.20,.985,-.37),at(.20,.965,-.31)],.017,6)
 // Two ribs under the rim, the step for the foot of whoever tips it, a square of worn letters.
 b.slab(shell,...at(0,.075,-.20),.34,.05,.05,'');for(const h of [.70,.755]){const f=.19+(h-.05)*.121+.006;b.pipe(shell,[at(-.20,h,f),at(.20,h,f)],.008,4)}
 {const g=(h:number)=>.215+(h-.12)*.103+.003,w=paint('render',0xc9ccc6);b.hue=[.8,.8,.78];b.quad(w,at(-.07,.40,g(.40)),at(.07,.40,g(.40)),at(.07,.49,g(.49)),at(-.07,.49,g(.49)));b.hue=undefined}
}
