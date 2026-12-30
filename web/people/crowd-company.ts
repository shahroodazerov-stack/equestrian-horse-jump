// A mesh that hands its own lists to one draw with many pieces. Each piece reads its row of the stage by the number
// that stands for it in the list of rows.
import * as T from 'three'
export class Company extends T.Mesh{
 isBatchedMesh=true;_multiDrawInstances=null;_colorsTexture=null;colorTexture=null
 _multiDrawStarts:Int32Array;_multiDrawCounts:Int32Array;_multiDrawCount=0;_matricesTexture=new T.DataTexture(new Float32Array(64),4,4,T.RGBAFormat,T.FloatType);_indirectTexture:T.DataTexture
 constructor(g:T.BufferGeometry,m:T.Material,public slots:number){
  super(g,m);this._multiDrawStarts=new Int32Array(slots);this._multiDrawCounts=new Int32Array(slots);this._indirectTexture=order(slots);this._matricesTexture.needsUpdate=true
 }
}
export const order=(n:number)=>{const w=Math.max(1,Math.ceil(Math.sqrt(n))),t=new T.DataTexture(new Uint32Array(w*w),w,w,T.RedIntegerFormat,T.UnsignedIntType);t.needsUpdate=true;return t}
export const crowdMesh=(g:T.BufferGeometry,m:T.Material)=>new T.Mesh(g,m)
