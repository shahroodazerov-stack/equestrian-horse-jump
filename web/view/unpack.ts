// The packed game carries its models in fewer bytes (tools/speed/models.mjs).
// Every loader of the game reads them, also one that knows nothing of it.
import {MeshoptDecoder} from 'meshoptimizer'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
const own=GLTFLoader.prototype,parse=own.parse
own.parse=function(...all){
 if(!(this as unknown as {meshoptDecoder:unknown}).meshoptDecoder)this.setMeshoptDecoder(MeshoptDecoder)
 return parse.apply(this,all)
}
