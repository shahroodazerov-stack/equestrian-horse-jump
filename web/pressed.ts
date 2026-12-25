// What a help on the ground is made of: a strip that the crew has raked darker in the sand, or grass
// that many horses have pressed flat. It has no light of its own. It takes what lies there and makes
// it darker or brighter, so it has the light, the shade and the grain of the place, and nobody
// takes it for paint. Whoever needs it plainer turns on the high contrast, and then the white marks
// are back (`chalk`).
import * as T from 'three'
import {canvasTexture} from './mesh'
export const chalk={on:false}
export type Earth='sand'|'grass'
// The canvas says how much darker or brighter, with the middle grey as nothing, and its alpha how
// much of that. `fade` is a number for each point of the mesh.
export function pressed(map:T.Texture,offset=-1){
 map.colorSpace=T.NoColorSpace
 return new T.ShaderMaterial({
  uniforms:{map:{value:map},much:{value:1}},
  vertexShader:'attribute float fade;varying vec2 at;varying float seen;void main(){at=uv;seen=fade;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform sampler2D map;uniform float much;varying vec2 at;varying float seen;void main(){vec4 t=texture2D(map,at);gl_FragColor=vec4(mix(vec3(.5),t.rgb,t.a*seen*much),1.);}',
  transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:offset,polygonOffsetUnits:offset,
  // Twice what is there times what the canvas says. The mark that tells the pair from the ground stays.
  blending:T.CustomBlending,blendSrc:T.DstColorFactor,blendDst:T.SrcColorFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor
 })
}
const dice=(seed:number)=>()=>(seed=seed*48271%2147483647)/2147483647
const grey=(v:number,a=1)=>`rgba(${v},${v},${v},${a})`
// Along the way, across it and again after each length: the lines of the rake, or the blades that lie down.
export const strip=(earth:Earth)=>canvasTexture(256,512,c=>{
 const r=dice(11),W=256,H=512
 c.fillStyle=earth==='sand'?grey(84):grey(166);c.fillRect(0,0,W,H)
 if(earth==='sand')for(let k=0;k<13;k++){
  // One tine: a furrow, and beside it the sand that it has thrown up.
  const x=14+k*19;for(const [off,v,w] of [[0,52,5],[6,118,4]]){c.strokeStyle=grey(v,.8);c.lineWidth=w;c.beginPath();for(let y=-8;y<=H+8;y+=8){const q=x+off+1.6*Math.sin(2*Math.PI*(y/H*2+k*.37));y<0?c.moveTo(q,y):c.lineTo(q,y)}c.stroke()}
 }else for(let k=0;k<2600;k++){
  const x=r()*W,y=r()*H,l=10+r()*26,v=120+r()*104;c.strokeStyle=grey(v,.5);c.lineWidth=.8+r()*1.3
  for(const up of [0,-H]){c.beginPath();c.moveTo(x,y+up);c.lineTo(x+(r()-.5)*7,y+up+l);c.stroke()}
 }
 // Hoofs have been here.
 for(let k=0;k<(earth==='sand'?26:15);k++){
  const x=50+r()*(W-100),y=r()*H,a=(r()-.5)*.7,dark=earth==='sand'?44:96
  for(const up of [0,-H,H]){c.save();c.translate(x,y+up);c.rotate(a);c.strokeStyle=grey(dark,.62);c.lineWidth=5;c.beginPath();c.ellipse(0,0,10,13,0,.75*Math.PI,2.25*Math.PI);c.stroke();c.fillStyle=grey(dark,.22);c.fill();c.restore()}
 }
 // No edge is straight.
 c.globalCompositeOperation='destination-out'
 for(const side of [0,1])for(let y=0;y<H;y+=4)for(let k=0;k<5;k++){const w=(1-k/5)*(26+9*Math.sin(2*Math.PI*(y/H*3+side*.4))+r()*12);c.fillStyle='rgba(0,0,0,.36)';c.fillRect(side?W-w:0,y,w,4)}
})
// Where many have taken off: churned and dark, and darkest at its near edge, where the hind feet push.
export const patch=(earth:Earth)=>canvasTexture(256,256,c=>{
 const r=dice(5),S=256,tone=(v:number,a:number)=>earth==='sand'?grey(v,a):`rgba(${v*1.18|0},${v*.94|0},${v*.62|0},${a})`
 for(let k=0;k<900;k++){
  // Denser towards the fence, which is at the bottom, and thin at every edge.
  const x=.5+(r()+r()-1)*.47,y=1-(r()*r())*.86-.05,s=5+r()*13,much=Math.sin(Math.PI*x)**.5*(.25+.75*y)
  c.fillStyle=tone(46+r()*40,.2*much);c.beginPath();c.ellipse(x*S,y*S,s*1.25,s*.7,(r()-.5)*.8,0,7);c.fill()
 }
 for(let k=0;k<70;k++){
  const x=S*(.12+r()*.76),y=S*(1-r()*r()*.8-.06);c.save();c.translate(x,y);c.rotate((r()-.5)*.6)
  c.strokeStyle=tone(30,.6);c.lineWidth=4;c.beginPath();c.ellipse(0,0,8,10,0,.75*Math.PI,2.25*Math.PI);c.stroke();c.strokeStyle=grey(150,.35);c.lineWidth=2.5;c.beginPath();c.ellipse(1,3,10,12,0,.2*Math.PI,.8*Math.PI);c.stroke();c.restore()
 }
 // The edge from which they go. The hind feet dig it out, deepest in the middle, and throw the sand back over it.
 const edge=(x:number)=>S-26-15*Math.abs(2*x/S-1)**2.2+5*Math.sin(x*.043+1)+3.4*Math.sin(x*.117)+1.8*Math.sin(x*.31+2)
 for(let x=10;x<S-10;x+=2){const h=9+4*Math.sin(x*.09)+r()*6;c.fillStyle=tone(34,.5*Math.min(1,Math.min(x-10,S-10-x)/40)*(.65+.35*r()));c.fillRect(x,edge(x)-h,2.6,h+r()*3)}
 c.globalCompositeOperation='destination-out'
 for(let x=0;x<S;x+=2)for(let k=0;k<6;k++){c.fillStyle='rgba(0,0,0,.42)';c.fillRect(x,edge(x)+k*2.6+r()*4-3,2,S)}
 c.globalCompositeOperation='source-over'
 // Crumbs that flew on.
 for(let k=0;k<90;k++){const x=S*(.12+r()*.76),y=edge(x)+2+r()*r()*20;c.fillStyle=tone(k%3?44:140,.5);c.beginPath();c.ellipse(x,y,.8+r()*2.2,.7+r()*1.5,0,0,7);c.fill()}
})
