// What the camera does with a bright sky, and what is left of a town at night.
import assert from 'node:assert/strict'
import * as T from 'three'
import {stops,tracks,visit} from '../../content/circuit'
import {visit} from '../../content/circuit'
import {plan,towers} from '../../web/arena/joinery'
import {knee} from '../../web/broadcast'
import {bankShade,show} from '../../web/light/nightfall'

// The knee is the one of the grade shader, in stops over the middle. It must never turn
// round, must leave everything alone that is not bright, and has to keep the stops of a
// cloud below the six where the film is white.
const pressed=(e:number)=>{const over=Math.max(0,e-knee[0]);return e-knee[1]*over*over/(over+.5)}
for(let e=-6;e<12;e+=.05)assert.ok(pressed(e+.05)>pressed(e),'the knee rises')
assert.equal(pressed(2),2)
assert.ok(pressed(7)<5&&pressed(7)-pressed(5)>.6,'two stops of cloud stay apart')

// The towers of a skyline have dark windows by day. At night some are lit, and the dark
// that lies over everything behind the ring leaves them alone.
const sc=new T.Scene(),c=visit(tracks[0],2,0,true,true)
towers(sc,[{p:plan(0,-400,10,10,4),b:0,h:60,glass:0x445566,wall:0x887766,way:3}],{murk:1,k:2,name:'Town'})
sc.userData.lampShadows=[]
show(sc,c,false)
const m=(sc.getObjectByName('Town') as T.Mesh).material as T.MeshStandardMaterial
const s={uniforms:{},vertexShader:T.ShaderLib.standard.vertexShader,fragmentShader:T.ShaderLib.standard.fragmentShader} as unknown as T.WebGLProgramParametersWithUniforms
m.onBeforeCompile(s,undefined as unknown as T.WebGLRenderer)
assert.ok(s.fragmentShader.includes('mix(.24,step(.62,r),fade)')&&s.fragmentShader.includes('lamp_*.30;'),'windows are lit')
assert.ok(!s.fragmentShader.includes('step(1.-0.00,r)'))
assert.ok(/max\(gl_FragColor\.rgb-totalEmissiveRadiance,0\.\)\*dark_\+totalEmissiveRadiance/.test(s.fragmentShader),'and stay lit in the dark')
// Four shadows that cross under a horse take less light than one sun would.
assert.ok(bankShade.takes<.75)
console.log('Bright and dark: the knee keeps clouds apart, a town has lit windows at night')
