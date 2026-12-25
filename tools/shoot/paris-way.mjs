// Paris from walking in to the prize-giving, without the pages of the career.
//   node tools/shoot/paris-way.mjs OUT_DIR [NAME ...]     all of them, or the ones named
// CODE is run in the page before the ring is built, e.g. 'places.spots.glass.sun=[-50,44]'. CONDITIONS is a weather record in JSON.
// It uses the browser of quick.mjs and holds the render lock through it.
import {closeSync,mkdirSync,openSync,readFileSync,rmSync,writeFileSync} from 'node:fs'
import {spawnSync} from 'node:child_process'
import {join} from 'node:path'
import {root} from './host.mjs'
export const steps=[
 {name:'01-hall',scene:'arrival',at:1.7,turn:0},{name:'02-walk-in',scene:'arrival',at:5.2},{name:'03-head',scene:'arrival',at:9.6},
 {name:'04-lane',scene:'gate',at:1.2},{name:'05-gate',scene:'gate',at:4.2},{name:'06-ring',scene:'gate',at:6.4},
 {name:'10-follow',scene:'follow',at:1},{name:'11-follow',scene:'follow',at:4},{name:'12-follow',scene:'follow',at:8},
 {name:'20-line',scene:'honour',shot:'line',at:0},{name:'21-you',scene:'honour',shot:'you',at:0},{name:'22-salute',scene:'honour',shot:'salute',at:0},
 {name:'23-post',scene:'honour',shot:'post',at:2.2},{name:'24-lead',scene:'honour',shot:'lead',at:3},{name:'25-shoulder',scene:'honour',shot:'shoulder',at:3}]
const [out,...names]=process.argv.slice(2),list=names.length?steps.filter(s=>names.some(n=>s.name.includes(n))):steps
mkdirSync(out,{recursive:true})
const ask=`(async()=>{const m=await import('/tools/shoot/paris-way.ts');window.wayFrames=${Number(process.env.FRAMES||3)};const steps=${JSON.stringify(list)};return m.way(steps,{${process.env.CONDITIONS?`conditions:${process.env.CONDITIONS},`:''}${process.env.CODE?`code:places=>{${process.env.CODE}}`:''}})})()`
// A view that nobody else asks for, because the ring that it leaves behind is not its own.
// Into a file: a pipe is cut off when quick.mjs ends, and these answers are long.
const log=join(out,'log.txt'),into=openSync(log,'w')
spawnSync('node',[join(root,'tools/shoot/quick.mjs'),out,'first@5:0:0:ring=3:m5'],{cwd:root,env:{W:'640',H:'360',...process.env,FRAMES:'1',PRESET:'cinematic',ASK:ask},stdio:['ignore',into,into],timeout:Number(process.env.MOST||1500)*1000})
closeSync(into)
for(const l of readFileSync(log,'utf8').split('\n')){
 if(l.startsWith('{'))for(const [k,v] of Object.entries(JSON.parse(l)))writeFileSync(join(out,k+'.jpg'),Buffer.from(v,'base64'))
 else if(l&&!/missing in this|besley|OTS/.test(l))console.log(l.slice(0,700))
}
for(const f of ['first.png','log.txt'])rmSync(join(out,f),{force:true})
