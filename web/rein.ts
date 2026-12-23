// The rendered strap consists of straight spans. Store the change of
// the shared vertical and lateral profile across each span, once.
export const spans=20
const slope=Float64Array.from({length:spans},(_,i)=>
 spans*(Math.sin((i+1)*Math.PI/spans)-Math.sin(i*Math.PI/spans)))

export function leatherLength(x:number,y:number,z:number,bow:number,sag:number){
 const xx=x*x
 let sum=0
 for(let i=0;i<spans;i++){
  const rate=slope[i],dy=y-sag*rate,dz=z+bow*rate
  sum+=Math.sqrt(xx+dy*dy+dz*dz)
 }
 return sum/spans
}

// A soft loop can continue moving after the bit and glove change
// direction. Send the impulse from the mouth towards the hand. Taper
// it at both ends and suppress travel as the leather straightens.
export function reinWave(t:number,seconds:number,sag:number,speed:number){
 if(sag<=.029||seconds<=-.05||seconds>=.52||t<=0||t>=1)return 0
 const fade=(x:number)=>{const u=Math.min(1,Math.max(0,x));return u*u*(3-2*u)}
 const time=seconds+.05-.043*t
 if(time<=0)return 0
 const slack=fade((sag-.029)/.081)
 const load=.45+.55*fade((speed-4.5)/4)
 const strength=slack*load*Math.sin(Math.PI*t)**2*Math.cos(Math.PI*t)*2.6
 const decay=fade(time/.066)*fade((.52-seconds)/.154)*Math.exp(-5*time)
 return .018*strength*decay*Math.sin(time*24)
}
