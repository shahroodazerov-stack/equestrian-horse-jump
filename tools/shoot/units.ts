// A graphics card reads sixteen pictures in one fragment shader, and shadow maps count.
// The software renderer of these machines reads thirty-two, so a shader that would not
// even start on the player's computer looks right here. Whoever takes a picture is told.
import type * as T from 'three'
export const most=16
export function crowded(r:T.WebGLRenderer,limit=most){
 const gl=r.getContext() as WebGL2RenderingContext,kinds:number[]=[gl.SAMPLER_2D,gl.SAMPLER_3D,gl.SAMPLER_CUBE,gl.SAMPLER_2D_SHADOW,gl.SAMPLER_2D_ARRAY,gl.SAMPLER_2D_ARRAY_SHADOW,gl.SAMPLER_CUBE_SHADOW,gl.INT_SAMPLER_2D,gl.UNSIGNED_INT_SAMPLER_2D]
 return (r.info.programs??[]).flatMap(p=>{
  const program=(p as unknown as {program:WebGLProgram}).program,all=Array.from({length:gl.getProgramParameter(program,gl.ACTIVE_UNIFORMS)},(_,i)=>gl.getActiveUniform(program,i)!).filter(u=>u&&kinds.includes(u.type)),n=all.reduce((a,u)=>a+u.size,0)
  return n>limit?[{n,names:all.map(u=>u.name+(u.size>1?' x'+u.size:''))}]:[]
 })
}
