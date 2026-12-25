// Edges of leaves. A leaf at sixty metres is smaller than a pixel, so a pixel at the rim of a crown is partly leaf
// and partly sky. Cutting it out at one threshold makes paper. Where the picture is taken with several samples for a
// pixel, a leaf covers as many of them as it hides. Where it is not, the cut stays.
//
// The picture pipeline knows horse and rider by an alpha below .97 (web/broadcast.ts), and the card reads the cover
// from the same number. So the cover is never written down: the blending keeps the alpha that stands there, and
// `first` lays a one under everything before the first tree is drawn.
import * as T from 'three'

export const crisp={value:0}
export const edges=`
 uniform float crisp;
 // cover: how much of the pixel the leaves hide. key: where to cut if there is only one sample. own: a number of the
 // leaf itself between 0 and 1. It gives steps between the four of the samples and does not swim on the screen.
 float rimOwn(vec2 texel,float level){return fract(sin(dot(floor(texel*exp2(-floor(level))),vec2(12.9898,78.233)))*43758.5453);}
 float rim(float cover,float key,float own){return crisp>.5?clamp(cover+(own-.5)*.20*step(.02,cover)*step(cover,.98),0.,1.):step(key,cover);}
`
const look=(r:T.WebGLRenderer)=>{crisp.value=(r.getRenderTarget()?.samples??0)>1?1:0}
// Give the material the uniform `crisp` and let its shader write rim() into diffuseColor.a.
export function dissolve(m:T.Mesh,mat:T.Material){
 mat.alphaToCoverage=true;mat.blending=T.CustomBlending
 mat.blendSrc=T.OneFactor;mat.blendDst=T.ZeroFactor;mat.blendSrcAlpha=T.ZeroFactor;mat.blendDstAlpha=T.OneFactor
 const before=m.onBeforeRender;m.onBeforeRender=function(r,...rest){look(r);before.call(this,r,...rest)}
}
export function first(root:T.Object3D){
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3))
 const m=new T.Mesh(g,new T.ShaderMaterial({name:'Under the leaves',vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'void main(){gl_FragColor=vec4(0.,0.,0.,1.);}',
  depthTest:false,depthWrite:false,blending:T.CustomBlending,blendSrc:T.ZeroFactor,blendDst:T.OneFactor,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.ZeroFactor}))
 m.name='Under the leaves';m.frustumCulled=false;m.renderOrder=-1e4;m.castShadow=m.receiveShadow=false;m.userData.noShadow=true
 // A mirror or a map has one sample and an alpha of its own. There it draws nothing.
 m.onBeforeRender=r=>{look(r);g.setDrawRange(0,crisp.value?3:0)};root.add(m);return m
}
