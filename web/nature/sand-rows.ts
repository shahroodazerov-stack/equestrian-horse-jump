// The furrows that the teeth of a drag leave, made of the crumbs they turn up. The heights are worked out once in
// tools/assets/rows.py. The card reads from them slope, hollow and how far each point can see over its neighbours, and
// the floor lays that along the lines of web/nature/comb.ts: straight passes, loops and the oval along the rail.
// Only where horses have not trodden it yet. What they leave is the tile of web/nature/arena-sand.ts.
import * as T from 'three'
const wide=2048,long=1024,texel=.0025,teeth=32,far=1.6
// How far one tooth is from the next, in metres.
export const gap=.08
const at_=`(textureLod(raw_,to+d/vec2(${wide}.,${long}.),0.).r*255.-128.)*(.03/127.)`
const bake=`
 uniform sampler2D raw_;uniform float layer;varying vec2 to;
 float at(vec2 d){return ${at_};}
 float over(vec2 way,float h){float top=0.;for(int i=1;i<19;i++){float t=float(i)*(.9+.06*float(i));top=max(top,(at(way*t)-h-.0007)/(t*${texel}));}return top/${far.toFixed(2)};}
 void main(){
  float h=at(vec2(0.));
  if(layer>.5){gl_FragColor=vec4(over(vec2(1.,0.),h),over(vec2(-1.,0.),h),over(vec2(0.,1.),h),over(vec2(0.,-1.),h));return;}
  vec2 s=vec2(at(vec2(1.,0.))-at(vec2(-1.,0.)),at(vec2(0.,1.))-at(vec2(0.,-1.)))/${(2*texel).toFixed(4)};
  float near=0.,broad=0.;for(int i=0;i<8;i++){float a=float(i)*.7854+.2;vec2 d=vec2(cos(a),sin(a));near+=at(d*3.5);broad+=at(d*11.);}
  gl_FragColor=vec4(clamp(s*.42+.5,0.,1.),clamp(.88+48.*(h-near*.125)+20.*(h-broad*.125),.14,1.),texture2D(raw_,to).r);
 }`
export function rowsOf(height:T.Texture,fine:boolean){
 const target=new T.WebGLArrayRenderTarget(fine?wide:wide/2,fine?long:long/2,2,{depthBuffer:false,wrapS:T.RepeatWrapping,wrapT:T.RepeatWrapping,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,anisotropy:fine?8:2})
 target.texture.name='Furrows of the drag'
 let done=false
 return {texture:target.texture,again(){done=false},dispose(){target.dispose()},
  make(r:T.WebGLRenderer){
   if(done)return;done=true
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3))
   const m=new T.Mesh(g,new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{raw_:{value:height},layer:{value:0}},vertexShader:'varying vec2 to;void main(){to=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:bake})),s=new T.Scene();m.frustumCulled=false;s.add(m)
   const was=r.getRenderTarget(),cube=r.getActiveCubeFace(),level=r.getActiveMipmapLevel(),shadows=r.shadowMap.autoUpdate;r.shadowMap.autoUpdate=false
   try{for(let k=0;k<2;k++){m.material.uniforms.layer.value=k;r.setRenderTarget(target,k);r.render(s,new T.Camera())}}finally{r.shadowMap.autoUpdate=shadows;r.setRenderTarget(was,cube,level);g.dispose();m.material.dispose()}
  }}
}
const f=(v:number,d=4)=>v.toFixed(d)
// Where a point of the ring lies on the sheet, and how much of the furrows is left there. Comes before the look into the relief.
export const rowsPlace=(width:number,much:number)=>`
 vec2 across_=comb_.zw,along_=vec2(comb_.w,-comb_.z);float pass_=floor(comb_.x/${f(width)}+.5);
 float trod_=clamp(.10+1.25*lay.b+.34*(a3_-.5)+.62*(groundNoise(q*.37+60.)-.45)+.22*(groundNoise(q*5.3+8.)-.5)+.12*(groundNoise(q*17.)-.5),0.,1.),rows_=(1.-smoothstep(.24,.44,trod_))*${f(Math.min(1,much*1.25))};
 vec2 furrow_=vec2(comb_.y/${f(wide*texel)}+groundHash(vec2(pass_,3.)),comb_.x/${f(teeth*gap)}+floor(groundHash(vec2(pass_,9.))*${teeth}.)/${teeth}.);
 mat2 lead_=mat2(along_.x/${f(wide*texel)},across_.x/${f(teeth*gap)},along_.y/${f(wide*texel)},across_.y/${f(teeth*gap)});vec2 fx_=lead_*qx_,fy_=lead_*qy_;`
// Slope, hollow and shade of the furrows laid over those of the trodden sand. `sun`: the way to it, or none under many lamps.
// `broken`: how much of the trodden sand lies in lumps, as it does where horses have gone through furrows: two older passes that
// cross each other, and of both only what stands higher.
export const rowsRead=(sun:T.Vector3|undefined)=>{
 const flat=sun?Math.hypot(sun.x,sun.z)||1e-4:1,to=sun?`vec2(${f(sun.x/flat)},${f(sun.z/flat)})`:''
 return `
 // x and y the slope in the ring, z the hollow, w the height; what the sun leaves in \`lit_\`.
 vec4 rowsAt(vec2 at,vec2 along,vec2 across,vec2 gx,vec2 gy,out float lit_){
  vec4 r_=textureGrad(sandRows,vec3(at,0.),gx,gy),e_=textureGrad(sandRows,vec3(at,1.),gx,gy)*${far.toFixed(2)};vec2 s_=(r_.xy-.5)*2.667;
  ${sun?`vec2 sun_=vec2(dot(${to},along),dot(${to},across));
  lit_=1.-smoothstep(-.14,.20,dot(sun_*sun_,vec2(sun_.x>0.?e_.x:e_.y,sun_.y>0.?e_.z:e_.w))-${f(sun.y/flat)});`
  :'lit_=1.-.62*dot(smoothstep(.25,1.05,e_),vec4(.32,.18,.30,.20));'}
  return vec4(along*s_.x+across*s_.y,r_.zw);}
`}
export const rowsLight=(sun:boolean,pits:number,broken:number)=>{
 const turned=(degrees:number,size:number)=>{const a=degrees*Math.PI/180,c=Math.cos(a),s=Math.sin(a),u=1/(wide*texel*size),v=1/(teeth*gap*size)
  return {along:`vec2(${f(c)},${f(s)})`,across:`vec2(${f(-s)},${f(c)})`,lead:`mat2(${f(c*u,6)},${f(-s*v,6)},${f(s*u,6)},${f(c*v,6)})`}}
 const a=turned(23,1.07),b=turned(-41,.86),lay=(k:string)=>`groundCavity=mix(groundCavity,mix(1.,l_.z,${f(Math.min(1,.95*pits))})${sun?'':'*lit_'},${k});${sun?`sandShade=mix(sandShade,lit_,${k});`:''}`
 return `
 float wane_=1.-.55*smoothstep(.012,.05,px),lit_=1.;
 ${broken?`{float more_=(1.-rows_)*wane_*d_w_*${f(broken)}*(.40+.60*smoothstep(.28,.62,groundNoise(q*1.7+21.)*.6+groundNoise(q*.6+2.)*.4))*(.16+.84*smoothstep(.36,.60,groundNoise(q*8.3+5.)*.62+groundNoise(q*19.)*.38));
  if(more_>.02&&px<.09){float lit2_;vec2 wander_=.22*vec2(groundNoise(q*1.9+4.)-.5,groundNoise(q*1.9+44.)-.5)+.05*vec2(groundNoise(q*6.1)-.5,groundNoise(q*6.1+31.)-.5);
   mat2 a_=${a.lead},b_=${b.lead};vec4 l_=rowsAt(a_*(at_+wander_),${a.along},${a.across},a_*qx_,a_*qy_,lit_),m_=rowsAt(b_*(at_-wander_)+.37,${b.along},${b.across},b_*qx_,b_*qy_,lit2_);
   float up_=smoothstep(-.05,.05,m_.w-l_.w+.16*(groundNoise(q*13.)-.5));l_=mix(l_,m_,up_);lit_=mix(lit_,lit2_,up_);
   groundSlope+=l_.xy*more_*.85;${lay('more_*.8')}}}`:''}
 if(rows_>.01){vec4 l_=rowsAt(furrow_,along_,across_,fx_,fy_,lit_);groundSlope=mix(groundSlope,l_.xy,rows_*wane_);${lay('rows_*wane_')}}
 `}
