// The skin of your own hands.
import * as T from 'three'
export async function loadOwnSkin(){}
export function ownSkin(_side:-1|1,_glove?:string){
 const material=new T.MeshPhysicalMaterial({color:new T.Color(.60,.36,.26),roughness:.52})
 return {material:material as T.Material,state(_:{now:number[],press:number,seconds:number}){},drop(){material.dispose()}}
}
