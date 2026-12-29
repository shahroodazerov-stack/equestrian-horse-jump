// The light edge round cloth and coat is light from behind that goes through the ends of the fibres.
// A critic saw it as a white line along the belly, round the sleeve before the dark jacket and in the
// creases of the back: it did not ask what stands behind, and it was strongest on black cloth.
import assert from 'node:assert/strict'
import * as T from 'three'
import {litByPlace,past} from '../../web/light/bounce'

const m=new T.MeshPhysicalMaterial();m.customProgramCacheKey=()=>'tack-sleeve-wool';litByPlace(m,new T.Texture(),false)
const shader={uniforms:{} as Record<string,unknown>,vertexShader:'',fragmentShader:T.ShaderLib.physical.fragmentShader};m.onBeforeCompile(shader as never,undefined as never)
const line=shader.fragmentShader.split('\n').find(l=>l.includes('edge_*fuzz_'))??''
assert.match(line,/freeBehind\(/,'nothing of his own stands between him and the light')
assert.match(line,/sqrt\(diffuseColor\.rgb\)/,'the light has the colour of the cloth')
assert.match(shader.fragmentShader,/float edge_=1\.-max\(.*normalize\(vNormal\)/,'a crease is no outline')
assert.match(shader.fragmentShader,/uniform EqPlace\s*\{[^}]*\brimA\b[^}]*\brimB\b/,'the shader knows his body')

const on=[0,0,-1],chest=[[0,1.1,-.25],[0,1.6,-.25],.15] as const,barrel=[[-.7,1.2,-.3],[.6,1.25,-.3],.29] as const
const look=(x:number,y:number,c:readonly [readonly number[],readonly number[],number])=>past([x,y,0],on,...c)
console.log('sleeve before the jacket',look(.02,1.35,chest),'beside it',look(.4,1.35,chest),'thigh before the horse',look(.1,1.25,barrel),'shoulder over him',look(.1,1.75,barrel))
assert.equal(look(.02,1.35,chest),0);assert.equal(look(.4,1.35,chest),1)
assert.equal(look(.1,1.25,barrel),0);assert.equal(look(.1,1.75,barrel),1)
// What lies on the near side of him, towards the lens, hides nothing. Neither does the limb whose own outline it is.
assert.equal(past([0,1.35,-.6],on,...chest),1)
assert.equal(past([.05,1.2,0],on,[0,1.0,0],[0,1.4,0],.048),1)
