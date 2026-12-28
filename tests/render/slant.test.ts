// The limit of sharpness along the slant, for pictures on the card already and for those that come later.
import assert from 'node:assert/strict'
import {limitSlant,watchSlant} from '../../web/engine/render/slant'
const name=0x84FE,set=new Map<object,number>(),bound=new Map<number,object|null>()
const gl={TEXTURE_2D:1,TEXTURE_BINDING_2D:11,TEXTURE_2D_ARRAY:2,TEXTURE_BINDING_2D_ARRAY:12,TEXTURE_CUBE_MAP:3,TEXTURE_BINDING_CUBE_MAP:13,TEXTURE_3D:4,TEXTURE_BINDING_3D:14,gone:new Set<object>(),others:0,
 getExtension:()=>({TEXTURE_MAX_ANISOTROPY_EXT:name}),getParameter:(b:number)=>bound.get(b-10)??null,isTexture:(t:object)=>!gl.gone.has(t),
 texParameterf(type:number,what:number,v:number){if(what===name)set.set(bound.get(type)!,v);else gl.others++}}
const r={getContext:()=>gl,state:{bindTexture:(type:number,t:object)=>bound.set(type,t)}} as never
const send=(type:number,t:object,v:number)=>{bound.set(type,t);gl.texParameterf(type,name,v)}
watchSlant(r);watchSlant(r)
const sand={},seats={},plain={},late={},lost={}
send(1,sand,8);send(2,seats,4);send(1,plain,1);send(1,lost,8)
assert.deepEqual([sand,seats,plain].map(t=>set.get(t)),[8,4,1])
gl.gone.add(lost);limitSlant(r,2)
assert.deepEqual([sand,seats,plain,lost].map(t=>set.get(t)),[2,2,1,8])
send(1,late,8);assert.equal(set.get(late),2)
// Back to the richest picture: each gets what it asked for and no more.
limitSlant(r,8);assert.deepEqual([sand,seats,plain,late].map(t=>set.get(t)),[8,4,1,8])
gl.texParameterf(1,5,1);assert.equal(gl.others,1)
