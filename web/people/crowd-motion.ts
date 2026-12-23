// What moves by itself outside the pair, and can say how far each point of it
// has moved across the picture since the last frame. The camera reads this
// list, draws the meshes into its field of movement and then gathers their
// frames where they were instead of smearing faces that hop for joy.
import type * as T from 'three'
export type Mover={mesh:T.Mesh,clipNow:{value:T.Matrix4},clipThen:{value:T.Matrix4}}
export const movers:Mover[]=[]
