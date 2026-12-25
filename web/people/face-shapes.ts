// The movements a face can make, from public/rider/NAME-face.bin (made by
// tools/assets/people/face.py). A picture holds for every shape where each point of the
// head goes and how it turns. The vertex shader adds up what is wanted.
import * as T from 'three'

export const shapes=['browDownL','browDownR','browIn','browOut','cheekL','cheekR','wide','smileL','smileR','jaw','press','down','noseL','noseR','blow','grin'] as const
export type Shape=typeof shapes[number]
// fold: where a laugh lays the skin in a fold, beside the wing of the nose (out, up) and beside the corner of the mouth, metres from the middle between the eyes.
export type Moves={map:T.DataTexture,rows:number,fold:readonly number[]}
// The weights of one rider, four to a vector.
export type Felt={value:T.Vector4[]}
export const still=():Felt=>({value:Array.from({length:4},()=>new T.Vector4())})
const WIDE=2048
export function readMoves(file:ArrayBuffer,skin:T.BufferGeometry,strand:T.BufferGeometry):Moves{
 const size=new DataView(file).getUint32(0,true),head=JSON.parse(new TextDecoder().decode(new Uint8Array(file,4,size))) as {rows:number,skin:number,strand:number,fold:number[],shapes:{name:Shape,count:number,scale:number}[]}
 let at=4+size
 const row=(n:number)=>{const a=new Uint16Array(file.slice(at,at+2*n));at+=2*n;return a}
 for(const [g,n] of [[skin,head.skin],[strand,head.strand]] as const){
  if(g.attributes.position.count!==n)throw Error('The movements of the face belong to another model')
  g.setAttribute('faceRow',new T.BufferAttribute(row(n),1))
 }
 const {rows}=head,data=new Uint16Array(4*WIDE*Math.ceil(2*rows*shapes.length/WIDE)),half=T.DataUtils.toHalfFloat
 for(const s of head.shapes){
  const k=shapes.indexOf(s.name),on=row(s.count),way=new Int16Array(file.slice(at,at+=6*s.count)),turn=new Int8Array(file.slice(at,at+=3*s.count));at+=at%2
  // Millimetres, because half numbers are finest around one.
  on.forEach((r,i)=>{const o=8*(k*rows+r);for(let c=0;c<3;c++){data[o+c]=half(way[3*i+c]*s.scale*1000);data[o+4+c]=half(turn[3*i+c]/127)}})
 }
 const map=new T.DataTexture(data,WIDE,data.length/4/WIDE,T.RGBAFormat,T.HalfFloatType);map.needsUpdate=true
 return {map,rows,fold:head.fold}
}
export const uniformsOf=(moves:Moves,felt:Felt)=>({faceMap:{value:moves.map},faceRows:{value:moves.rows},faceNow:felt})
export const movesPars=`
 attribute float faceRow;uniform highp sampler2D faceMap;uniform int faceRows;uniform vec4 faceNow[4];
 vec3 faceWay=vec3(0.),faceTurn=vec3(0.);
 void feel(){
  if(faceRow<.5)return;
  for(int i=0;i<${shapes.length};i++){
   float w=faceNow[i/4][i%4];if(w==0.)continue;
   int k=2*(i*faceRows+int(faceRow+.5));ivec2 t=ivec2(k%${WIDE},k/${WIDE});
   faceWay+=.001*w*texelFetch(faceMap,t,0).xyz;faceTurn+=w*texelFetch(faceMap,t+ivec2(1,0),0).xyz;
  }
 }
`
