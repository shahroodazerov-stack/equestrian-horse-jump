// The part of compile.mjs that runs in the page.
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {motion,tagSubject} from '../../web/broadcast'
import {pair} from '../../web/pair'
import {headless} from '../../web/saddle-view'
import {loadModels} from '../../web/view/load'
import {picturesFor} from '../../web/view/textures'
import {schooling} from '../../content/courses'
export async function compile(canvas:HTMLCanvasElement){
 const r=new T.WebGLRenderer({canvas,antialias:false}),bad:string[]=[]
 r.debug.onShaderError=(gl,program,vertex,fragment)=>{for(const s of [vertex,fragment]){const said=gl.getShaderInfoLog(s);if(said)bad.push(said.trim())}const said=gl.getProgramInfoLog(program);if(said)bad.push(said.trim())}
 r.shadowMap.enabled=true;picturesFor(r);tagSubject()
 const actor=pair(await loadModels(new GLTFLoader()),0,0,false,schooling),scene=new T.Scene(),eye=new T.PerspectiveCamera(),sun=new T.DirectionalLight();sun.castShadow=true
 scene.add(actor.root,sun,new T.HemisphereLight())
 for(const saddle of [false,true]){headless(actor.rider,saddle);r.compile(scene,eye)}
 const limbs=motion();limbs.follow(actor.root);limbs.warm(r)
 // The renderer looks at a program when it first uses it.
 for(const p of r.info.programs??[])(p as unknown as {getUniforms():unknown}).getUniforms()
 return {programs:r.info.programs?.length,bad}
}
