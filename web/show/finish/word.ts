// CLEAR: one word in letters as high as a man, in the arena itself, behind the pair. The long lens after the finish has
// them in front of it, and they cover it because they are really nearer. One plane, one draw. It is made with the
// ring and drawn once while the bars of the opening are still closed, so that the finish has nothing to make.
import {CanvasTexture,Color,Mesh,MeshBasicMaterial,PlaneGeometry,SRGBColorSpace,type PerspectiveCamera,type Scene} from 'three'
import {tr} from '../../../content/text'
import {onRide} from '../../app/ride/listen'
import {app} from '../../app/state'
import {onVenue} from '../../venue/parts'
import {awaited} from '../../view/awaited'
const wide=2048,high=430,face="'Saira Variable',Arial"
// Metres behind the pair, the share of the width of the picture, and how far over its middle it stands, as a share of the height.
const behind=3.2,share=.86,over=.155
let mesh:Mesh<PlaneGeometry,MeshBasicMaterial>|undefined,drawn='',ratio=1
// The letters fill the canvas, whatever the language has for it.
function letter(text:string){
 const canvas=document.createElement('canvas'),x=canvas.getContext('2d')!;canvas.width=wide;canvas.height=high
 x.font=`900 400px ${face}`;x.fontStretch='expanded';x.letterSpacing='-8px';x.fillStyle='#fff'
 const m=x.measureText(text),w=m.actualBoundingBoxLeft+m.actualBoundingBoxRight,h=m.actualBoundingBoxAscent+m.actualBoundingBoxDescent,k=Math.min((wide-8)/w,(high-8)/h)
 x.setTransform(k,0,0,k,4,4);x.fillText(text,m.actualBoundingBoxLeft,m.actualBoundingBoxAscent)
 const map=new CanvasTexture(canvas),u=(w*k+8)/wide,v=(h*k+8)/high
 map.colorSpace=SRGBColorSpace;map.anisotropy=8;map.repeat.set(u,v);map.offset.set(0,1-v);ratio=u*wide/(v*high);return map
}
async function make(scene:Scene,stands:()=>boolean){
 const text=tr`Clear`.toUpperCase();if(mesh?.parent===scene&&drawn===text)return
 await document.fonts.load(`900 40px ${face}`,text).catch(()=>[])
 if(!stands())return
 if(!mesh||drawn!==text){mesh?.material.map?.dispose();mesh??=new Mesh(new PlaneGeometry(1,1),new MeshBasicMaterial({alphaTest:.5,fog:false}));mesh.material.map=letter(text);mesh.material.needsUpdate=true;drawn=text}
 mesh.material.color=new Color(1,1,1).multiplyScalar((scene.userData.white as number|undefined)??1)
 // Too small to be seen, and gone after the first picture.
 mesh.name='Clear';mesh.frustumCulled=false;mesh.castShadow=mesh.receiveShadow=false;mesh.scale.setScalar(1e-4);mesh.visible=true
 mesh.onAfterRender=()=>{mesh!.visible=false;mesh!.onAfterRender=()=>{}}
 scene.add(mesh)
}
const wanted=(c=app.course)=>!!c.circuit&&!app.cfg.reduced&&!app.view?.software
// With the ring, behind the loading screen. Once more at the start for whoever has changed the language or the picture since.
onVenue('the word at the end',({scene,course})=>{
 if(typeof document==='undefined'||!wanted(course))return
 let here=true;awaited(make(scene as Scene,()=>here));return {update(){},dispose(){here=false}}
})
onRide({begin(run){const scene=app.view.scene as Scene|undefined;if(!run.replaying&&wanted()&&scene)void make(scene,()=>app.view.scene===scene)}})
// Puts it behind the pair for this picture. `away` is how far the lens is from them.
export function word(eye:PerspectiveCamera,away:number){
 if(!mesh?.parent)return
 const d=away+behind,h=2*d*Math.tan(eye.fov*Math.PI/360),w=h*eye.aspect*share
 mesh.position.set(0,h*over,-d).applyQuaternion(eye.quaternion).add(eye.position);mesh.quaternion.copy(eye.quaternion);mesh.scale.set(w,w/ratio,1);mesh.visible=true
}
export const wordless=()=>{if(mesh)mesh.visible=false}
