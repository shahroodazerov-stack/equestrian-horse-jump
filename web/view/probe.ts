// HOW FAST IS THIS CARD REALLY? Its name says what was sold: not whether the laptop is on its battery, whether the fans
// keep it cool, or what a card that nobody has heard of can do. So the first start asks it for a quarter of a second,
// before anything is drawn: once for plain sums, once for how fast it writes to its memory. Those two are
// what a picture of ours waits for. Never again on this computer until two weeks have gone.
export type Speed={sums:number,memory:number} // a thousand million sums a millisecond, that is teraflops; gigabytes a second
const vertex=`#version 300 es
void main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.;gl_Position=vec4(p,0.,1.);}`
// Each sum needs the one before, so no compiler can leave one out. Two for each of four numbers.
const loops=128
const sumsShader=`#version 300 es
precision highp float;uniform vec4 a;out vec4 c;
void main(){vec4 v=gl_FragCoord.xyxy*.001;for(int i=0;i<${loops/4};i++){v=v*a+a.yzwx;v=v*a.wzyx+a;v=v*a+a.zwxy;v=v*a.yxwz+a;}c=v*1e-3;}`
const memoryShader=`#version 300 es
precision highp float;uniform vec4 a;out vec4 c;
void main(){c=vec4(fract(gl_FragCoord.xy*a.xy+a.z),fract(gl_FragCoord.x*gl_FragCoord.y*a.w),.5);}`
const side=1024
export function probe(limit=280):Speed|undefined{
 if(typeof document==='undefined')return
 const canvas=document.createElement('canvas');canvas.width=canvas.height=1
 const gl=canvas.getContext('webgl2',{powerPreference:'high-performance',antialias:false,depth:false});if(!gl)return
 const until=performance.now()+limit
 try{
  if(!gl.getExtension('EXT_color_buffer_float'))return
  const make=(text:string)=>{const p=gl.createProgram()!;for(const [kind,t] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,text]] as const){const s=gl.createShader(kind)!;gl.shaderSource(s,t);gl.compileShader(s);gl.attachShader(p,s)}gl.linkProgram(p);return p}
  const both=[sumsShader,memoryShader].map(make);if(both.some(p=>!gl.getProgramParameter(p,gl.LINK_STATUS)))return
  const to=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,to);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA16F,side,side)
  gl.bindFramebuffer(gl.FRAMEBUFFER,gl.createFramebuffer());gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,to,0)
  gl.viewport(0,0,side,side);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA)
  const point=new Float32Array(4)
  // Reading one point back waits until the card is done with all of it.
  const took=(n:number)=>{const from=performance.now();for(let i=0;i<n;i++)gl.drawArrays(gl.TRIANGLES,0,3);gl.readPixels(0,0,1,1,gl.RGBA,gl.FLOAT,point);return performance.now()-from}
  const rate=(program:WebGLProgram,blend:boolean,most:number)=>{
   gl.useProgram(program);gl.uniform4f(gl.getUniformLocation(program,'a'),.731,.913,.577,.0137);blend?gl.enable(gl.BLEND):gl.disable(gl.BLEND)
   // A card at rest runs slowly. It is woken with more and more until one go takes a while.
   let n=1,ms=took(1);while(ms<9&&n<4096&&performance.now()<most){n*=ms<2?4:2;ms=took(n)}
   if(ms<3)return // nobody is that fast: it draws nothing
   let best=ms/n
   // The difference of two goes, so that the way there and back does not count.
   while(performance.now()<most){const a=took(n),b=took(2*n);best=Math.min(best,Math.max(b-a,b*.3)/n)}
   return best
  }
  const sums=rate(both[0],false,until-limit*.45),memory=sums&&rate(both[1],true,until);if(!sums||!memory)return
  const points=side*side
  return {sums:points*loops*8/sums/1e9,memory:points*16/memory/1e6}
 }catch{return}finally{gl.getExtension('WEBGL_lose_context')?.loseContext()}
}
