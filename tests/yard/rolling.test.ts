// The roll on the skin of the real body: nothing of him goes into the ground, his back and his neck lie on it,
// the head sweeps from one side to the other while he rubs, and the shake runs from the ears to the tail.
// Before, the head went 18 cm into the sand, the back 15 and the legs 23 as he fell on his side.
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {mare} from '../rig-canvas'
const {carriage,loose}=await import('../../web/yard/loose'),{lookOf}=await import('../../web/wardrobe'),{long,roll,rolls,shakes,shaking}=await import('../../web/yard/homecoming/rolling')
const who={seed:3,lively:.5},h=loose(await mare(true),{look:{...lookOf(0).horse,mane:'long',bonnet:'none',marks:'none'} as never,who,low:true}),mesh=h.horse,{position:p,skinIndex:I,skinWeight:W}=mesh.geometry.attributes,v=new Vector3(),o=new Vector3()
const part=(n:string)=>/Ear/.test(n)?'ears':/Poll|Jaw|Nostril|Lid/.test(n)?'head':/Cerv|Neck|Nape/.test(n)?'neck':/^[LR][HF]/.test(n)&&!/Blade|Hip|Upper/.test(n)?'legs':'trunk'
const of=Array.from({length:p.count},(_,i)=>{let b=0,w=-1;for(let k=0;k<4;k++)if(W.getComponent(i,k)>w){w=W.getComponent(i,k);b=I.getComponent(i,k)}return part(mesh.skeleton.bones[b].name)})
// The light body keeps a few points that no triangle uses, and they lie at nought.
const drawn=new Set(mesh.geometry.index!.array)
const wish=(t:number)=>{const k=rolls(t);return {place:o,heading:0,body:k.body,bend:k.neck,own:k.own,level:-.2}}
const low:Record<string,[number,number]>={};let floats=0
for(let t=2.65;t<9.1;t+=.13){
 h.pose(t,wish(t));h.root.updateMatrixWorld(true);mesh.skeleton.update();const now:Record<string,number>={}
 for(let i=0;i<p.count;i+=4){if(!drawn.has(i))continue;v.fromBufferAttribute(p as never,i);mesh.applyBoneTransform(i,v);v.applyMatrix4(mesh.matrixWorld);if(!(now[of[i]]<=v.y))now[of[i]]=v.y}
 for(const k in now)if(!(low[k]?.[0]<=now[k]))low[k]=[now[k],t]
 floats=Math.max(floats,now.trunk)
}
// Ears fold, and the sand gives by an inch.
for(const [k,most] of Object.entries({head:.035,neck:.03,trunk:.045,legs:.07,ears:.10}))assert(low[k][0]>-most,`${k}: ${(-100*low[k][0]).toFixed(0)} cm in the ground after ${low[k][1].toFixed(2)} s`)
assert(floats<.06,`He hovers ${(100*floats).toFixed(0)} cm over the ground`)
// The head goes to and fro across him while he rubs.
const nose=(t:number)=>new Vector3(1.46,1.5,0).applyMatrix4(carriage(t,who,wish(t)).face),across:number[]=[];for(let t=roll.over+1.2;t<roll.over+.8+roll.rubs*roll.rub-.3;t+=1/30)across.push(nose(t).z)
const sweep=Math.max(...across)-Math.min(...across);assert(sweep>.45&&sweep<1.6,`the nose sweeps ${sweep.toFixed(2)} m`)
// The shake: about four a second, first the head, then the trunk, last the tail, and over when it says so.
const first=(f:(s:ReturnType<typeof shakes>)=>number)=>{for(let u=0;u<3;u+=1/240)if(Math.abs(f(shakes(u)))>.02)return u;return 9}
const head=first(s=>s.bend[2]),body=first(s=>s.sway[3]),tail=first(s=>s.wag[0]);assert(head<body&&body<tail,'the shake does not run from the ears to the tail')
let turns=0,was=0;for(let u=.3;u<1;u+=1/480){const x=Math.sign(shakes(u).bend[2]);if(was&&x!==was)turns++;was=x}assert(turns/2/.7>3&&turns/2/.7<5.2,`${(turns/1.4).toFixed(1)} shakes a second`)
assert([shakes(-.01),shakes(shaking.long+.01)].every(s=>[...s.bend,...s.sway,...s.wag].every(x=>Math.abs(x)<1e-9)));assert(rolls(long).own===0)
console.log(`the roll: head ${(100*low.head[0]).toFixed(0)} cm, neck ${(100*low.neck[0]).toFixed(0)}, back ${(100*low.trunk[0]).toFixed(0)}, legs ${(100*low.legs[0]).toFixed(0)} over the ground at the lowest, the nose sweeps ${sweep.toFixed(2)} m`)
process.exit()
