import {clip,rand} from './mesh'

// The rows of lamps under the roof of a hall, as horse, helmets and wet sand mirror them (hall-light.ts).
export const beamPitch=8.2,lightLevel=22.26
// Pull the end frames away from the inner faces of the end walls.
export const bridgeAt=(i:number)=>clip(i*beamPitch,-81,81)
export const banks=[-48,-24,0,24,48]
const pitch=2.45
const {abs}=Math

// The visible geometry and reflected lighting read the same
// calibrated position, size and colour for every plate.
export const emitters=(()=>{
 const r=rand(5138),plates=[]
 for(let row=-10;row<=10;row++)for(const col of banks){
  const z=bridgeAt(row),temp=r(),level=.967+.032*r()
  for(let k=-2;k<=2;k++){
   const l=level*(.955+.045*r())
   plates.push({x:col+pitch*k,z,halfX:1.136,halfZ:.657,r:l*(1.048-.089*temp),g:l,b:l*(.824+.292*temp)})
  }
 }
 return plates
})()

export function lampAt(x:number,z:number){
 const row=Math.round(z/beamPitch),col=Math.round(x/24),k=Math.round((x-col*24)/pitch)
 if(Math.abs(row)>10||Math.abs(col)>2||Math.abs(k)>2)return
 const plate=emitters[((row+10)*5+col+2)*5+k+2]
 if(abs(plate.x-x)<=plate.halfX&&abs(plate.z-z)<=plate.halfZ)return plate
}
