// NUMBERS THAT MANY MATERIALS READ, SENT ONCE. As uniforms they go to every shader by itself: twenty-two
// limbs, nine harmonics and the shadow of the pair went to each of the twenty-four materials of horse and
// rider in every picture. Here they lie in one buffer, written once.
//
//   const light=new Block('EqPlace',{groundSky:'vec3',skyAround:['vec3',9]},()=>({groundSky,skyAround}))
//   shader.fragmentShader=light.glsl+shader.fragmentShader   and light.ready(renderer) beside it
//   light.send(renderer)                                      before the picture, when the numbers are right
//
// Which place of the card's table a block has is said in tools/three/shared.js, by its name.
import * as T from 'three'
type Kind='float'|'vec2'|'vec3'|'vec4'
type Field=Kind|readonly [Kind,number]
type Value={value:number|{toArray(to:number[]|Float32Array,at:number):unknown}|readonly {toArray(to:number[]|Float32Array,at:number):unknown}[]}
const rounds=8
// The rules of std140: a vector of three or four begins at a multiple of four numbers, and in a row each has four.
export function layout(fields:Record<string,Field>){
 let at=0;const rows:Record<string,{at:number,count:number}>={},size={float:1,vec2:2,vec3:3,vec4:4},step={float:1,vec2:2,vec3:4,vec4:4}
 for(const [name,f] of Object.entries(fields)){
  const row=typeof f!=='string',kind=row?f[0]:f as Kind,count=row?f[1]:1,to=row?4:step[kind]
  at=Math.ceil(at/to)*to;rows[name]={at,count};at+=row?4*count:size[kind]
 }
 return {rows,size:Math.ceil(at/4)*4}
}
type Card={gl:WebGL2RenderingContext,point:number,buffers:WebGLBuffer[],turn:number}
export class Block<F extends Record<string,Field>>{
 readonly glsl:string
 private readonly rows
 private readonly now:Float32Array
 private readonly was:Float32Array
 private card?:Card
 constructor(readonly name:'EqPlace',fields:F,private readonly values:()=>Record<keyof F,Value>){
  const {rows,size}=layout(fields);this.rows=rows;this.now=new Float32Array(size);this.was=new Float32Array(size).fill(NaN)
  this.glsl=`layout(std140) uniform ${name}{${Object.entries(fields).map(([n,f])=>typeof f==='string'?`highp ${f} ${n};`:`highp ${f[0]} ${n}[${f[1]}];`).join('')}};\n`
 }
 // A shader with the block may be drawn before its numbers are known. Then it reads noughts.
 ready(r:T.WebGLRenderer){
  const gl=r.getContext() as WebGL2RenderingContext;if(this.card?.gl===gl)return this.card
  const point=(r as T.WebGLRenderer&{places?:Record<string,number>}).places?.[this.name];if(point===undefined)throw Error('three.js was not prepared, see tools/three/patch.ts')
  const buffers=Array.from({length:rounds},()=>{const b=gl.createBuffer()!;gl.bindBuffer(gl.UNIFORM_BUFFER,b);gl.bufferData(gl.UNIFORM_BUFFER,this.now.byteLength,gl.DYNAMIC_DRAW);return b})
  gl.bindBufferBase(gl.UNIFORM_BUFFER,point,buffers[0]);this.was.fill(NaN)
  return this.card={gl,point,buffers,turn:0}
 }
 send(r:T.WebGLRenderer){
  const c=this.ready(r),{now,was}=this,values=this.values()
  for(const name in this.rows){
   const {at,count}=this.rows[name],v=values[name].value
   if(typeof v==='number')now[at]=v
   else if(Array.isArray(v))for(let i=0;i<count;i++)v[i].toArray(now,at+4*i)
   else (v as {toArray(to:Float32Array,at:number):unknown}).toArray(now,at)
  }
  let same=true;for(let i=0;i<now.length;i++)if(now[i]!==was[i]){same=false;break}
  if(same)return
  // The card may still be busy with the picture before.
  was.set(now);c.turn=(c.turn+1)%rounds;c.gl.bindBufferBase(c.gl.UNIFORM_BUFFER,c.point,c.buffers[c.turn]);c.gl.bufferSubData(c.gl.UNIFORM_BUFFER,0,now)
 }
}
