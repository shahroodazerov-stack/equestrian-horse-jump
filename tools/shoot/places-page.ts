// The part of places.mjs that runs in the page.
import * as T from 'three'
import {gameView} from '../../web/scene'
import {travel} from '../../web/travel'
import {coursesAt,stops,visit} from '../../content/circuit'
import {trails} from '../../content/country'
import {groundAt,type Course} from '../../content/courses'
type View=Awaited<ReturnType<typeof gameView>>
let view:View
export const open=async(canvas:HTMLCanvasElement)=>{view=await gameView(canvas);return {arenas:stops.length,trails:trails.map(t=>t.land!)}}
const size=48,none=[255,0,255]
export async function look(kind:'arena'|'trail',n:number,low:boolean){
 const place:Course=kind==='trail'?trails[n]:visit(coursesAt(n)[0],n,0,stops[n].sand),bad:string[]=[],r=view.r as T.WebGLRenderer
 r.debug.onShaderError=(gl,program,vertex,fragment)=>{for(const s of [vertex,fragment]){const said=gl.getShaderInfoLog(s);if(said)bad.push(said.trim())}const said=gl.getProgramInfoLog(program);if(said)bad.push(said.trim())}
 await travel(place);view.prepare(place,0,low,!low);view.resize(1)
 const sc=view.scene,eye=new T.PerspectiveCamera(40,1,.1,300),target=new T.WebGLRenderTarget(size,size),dots=new Uint8Array(size*size*4)
 // Straight down along the way, over a colour that is nowhere in the game. Where it shows, there is no ground.
 // What lies around everything, as a sky does, is taken away, or it would stand in for the ground.
 const away:T.Object3D[]=[],{background}=sc,clear=r.getClearColor(new T.Color()),alpha=r.getClearAlpha(),was=r.getRenderTarget()
 sc.traverse(o=>{if(o instanceof T.Mesh&&[o.material].flat().some((m:T.Material)=>m.side===T.BackSide||!m.depthTest)&&o.visible){o.visible=false;away.push(o)}})
 sc.background=null;const tone=r.toneMapping;r.toneMapping=T.NoToneMapping;r.setRenderTarget(target)
 let worst=0,where=''
 const way=place.route.length>30?place.route:place.g.map(g=>g.p),step=Math.max(1,Math.floor(way.length/6))
 for(let i=0;i<way.length;i+=step){
  const [x,v]=way[i],y=place.mode===2?groundAt(place,x,v):0
  eye.position.set(x,y+9,-v);eye.rotation.set(-Math.PI/2,0,0);eye.updateMatrixWorld()
  r.setClearColor(new T.Color(1,0,1),1);r.clear();r.render(sc,eye);r.readRenderTargetPixels(target,0,0,size,size,dots)
  let open=0;for(let k=0;k<dots.length;k+=4)if(none.every((c,j)=>Math.abs(dots[k+j]-c)<3))open++
  if(open/size/size>worst){worst=open/size/size;where=x.toFixed(0)+', '+v.toFixed(0)}
 }
 for(const p of r.info.programs??[])(p as unknown as {getUniforms():unknown}).getUniforms()
 r.setRenderTarget(was);r.setClearColor(clear,alpha);r.toneMapping=tone;sc.background=background;for(const o of away)o.visible=true;target.dispose()
 if(worst>.02)bad.push(`no ground on ${Math.round(100*worst)} % of the picture at ${where}`)
 return {name:kind==='trail'?place.land:stops[n].city??String(n),programs:r.info.programs?.length,bad:[...new Set(bad)]}
}
