// A number or a word that stands in the ring behind the pair, as on the television of a great final:
// the rider's head is before it, the stands are behind it. It is a real thing in the picture, so
// nothing is cut out, and it has the letters of the pages. It goes along with the lens. The word after
// the finish, web/show/finish/word.ts, is made of the same kind of thing, so the card has its shader.
import * as T from 'three'
const px=720
// Metres behind the rider: behind the croup of a horse that comes towards the lens.
const behind=2
export type Room={x:number,y:number,high:number,wide:number}
export function numeral(sc:T.Scene,text:string){
 const c=document.createElement('canvas'),g=c.getContext('2d')!,font=()=>{g.font=`900 expanded ${px}px 'Saira Variable'`};font()
 // Cut to the ink, so that its height is the height of the capitals.
 const m=g.measureText(text),edge=6,l=m.actualBoundingBoxLeft,up=m.actualBoundingBoxAscent
 c.width=Math.ceil(l+m.actualBoundingBoxRight+2*edge);c.height=Math.ceil(up+m.actualBoundingBoxDescent+2*edge);font();g.fillStyle='#fff';g.fillText(text,l+edge,up+edge)
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 const white=(sc.userData.white as number|undefined)??1,mat=new T.MeshBasicMaterial({map,alphaTest:.5,fog:false,color:new T.Color().setScalar(white)}),mesh=new T.Mesh(new T.PlaneGeometry(1,1),mat)
 mesh.name='Rank behind the pair';mesh.castShadow=mesh.receiveShadow=false;mesh.frustumCulled=false;sc.add(mesh)
 const at=new T.Vector3(),ray=new T.Vector3(),eye=new T.Vector3(),ahead=new T.Vector3()
 return {
  text,
  // `away` is how far the rider is from the lens. The room is a part of the picture, 0 to 1.
  stand(lens:T.PerspectiveCamera,away:number,room:Room){
   lens.updateMatrixWorld();eye.setFromMatrixPosition(lens.matrixWorld);lens.getWorldDirection(ahead)
   const d=away+behind,frame=2*d*Math.tan(lens.fov*Math.PI/360),ratio=c.width/c.height,h=Math.min(room.high*frame,room.wide*frame*lens.aspect/ratio)
   ray.set(2*room.x-1,1-2*room.y,.5).unproject(lens).sub(eye);at.copy(eye).addScaledVector(ray,d/ray.dot(ahead))
   mesh.position.copy(at);mesh.quaternion.setFromRotationMatrix(lens.matrixWorld);mesh.scale.set(h*ratio,h,1);mesh.updateMatrixWorld()
  },
  off(){mesh.removeFromParent();mesh.geometry.dispose();map.dispose();mat.dispose()}
 }
}
