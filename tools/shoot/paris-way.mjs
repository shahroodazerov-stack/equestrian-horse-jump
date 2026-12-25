// Paris from walking in to the prize-giving, without the pages of the career.
//   node tools/shoot/paris-way.mjs OUT_DIR [NAME ...]     all of them, or the ones named
// CODE is run in the page before the ring is built, e.g. 'places.spots.glass.sun=[-50,44]'. CONDITIONS is a weather record in JSON.
// TRIES is a file with one line for each light to try in the same page: name | code with looks, scene, sun, mood.
// YARD holds the wardrobe of a save as JSON, MOUNT is the horse, 0 to 2.
// It uses the browser of quick.mjs and holds the render lock through it.
import {closeSync,mkdirSync,openSync,readFileSync,rmSync,writeFileSync} from 'node:fs'
import {spawnSync} from 'node:child_process'
import {join} from 'node:path'
import {root} from './host.mjs'
export const steps=[
 {name:'01-hall',scene:'arrival',at:1.7,turn:0},{name:'02-walk-in',scene:'arrival',at:5.2},{name:'03-head',scene:'arrival',at:9.6},
 {name:'04-lane',scene:'gate',at:1.2},{name:'05-gate',scene:'gate',at:4.2},{name:'06-ring',scene:'gate',at:6.4},
 {name:'10-follow',scene:'follow',at:1},{name:'11-follow',scene:'follow',at:4},{name:'12-follow',scene:'follow',at:8},
 {name:'30-west',scene:'hall',at:8,eye:[[-24,3.2,46],[12,10.5,-60],62]},{name:'31-tv',scene:'hall',at:4,eye:[[21.5,3.4,-14],[-12,4.6,16],44]},{name:'32-low',scene:'hall',at:1,near:1,eye:[[-20,1.6,12],[24,7,-16],52]},
 {name:'20-line',scene:'honour',shot:'line',at:0},{name:'21-you',scene:'honour',shot:'you',at:0},{name:'22-salute',scene:'honour',shot:'salute',at:0},
 {name:'23-post',scene:'honour',shot:'post',at:2.2},{name:'24-lead',scene:'honour',shot:'lead',at:3},{name:'25-shoulder',scene:'honour',shot:'shoulder',at:3},
 // The player comes second: from the front, over his shoulder, and a quarter and half of the way round.
 {name:'40-second-post',scene:'honour',shot:'post',at:2.2,mine:1},{name:'41-second-lead',scene:'honour',shot:'lead',at:3,mine:1},{name:'42-second-ride',scene:'honour',shot:'ride',at:9,mine:1},{name:'43-second-far',scene:'honour',shot:'ride',at:17,mine:1},
 // After the finish, the long lens of the television has his face: straight from the front, and a little later from the side.
 {name:'50-finish',scene:'finish',metres:7},{name:'51-finish',scene:'finish',metres:15}]
const [out,...names]=process.argv.slice(2),list=names.length?steps.flatMap(s=>{const own=names.map(n=>n.split(':').reverse()).filter(([n])=>s.name.includes(n));return own.length?[{...s,...(own.every(([,h])=>h)?{hours:own.map(([,h])=>h+'-')}:{})}]:[]}):steps
mkdirSync(out,{recursive:true})
// HOURS=15,18.5 draws all of it at each of these hours in one page. The prize-giving is at eight every time.
const at=process.env.HOURS?.split(',')??[''],dry=h=>`{seed:0,hour:${h},cloud:0,rain:0,wet:0,mist:0,wind:[0,0]}`
const code=process.env.CODE?`code:places=>{${process.env.CODE}},`:'',tries=process.env.TRIES?`tries:[${readFileSync(process.env.TRIES,'utf8').split('\n').filter(l=>l.trim()).map(l=>{const [name,...code]=l.split('|');return `['${name.trim()}',k=>{const {looks,scene,sun,mood,T}=k;${code.join('|')}}]`})}],`:''
const ask=`(async()=>{const m=await import('/tools/shoot/paris-way.ts');window.wayFrames=${Number(process.env.FRAMES||3)};const steps=${JSON.stringify(list)},out={};
 for(const [h,w] of [${at.map(h=>`['${h&&h+'-'}',${h?dry(h):process.env.CONDITIONS??'undefined'}]`)}])for(const [k,v] of Object.entries(await m.way(steps.filter(s=>!s.hours||!h||s.hours.includes(h)),{...(w?{conditions:w}:{}),${process.env.YARD?`yard:${process.env.YARD},`:''}${process.env.MOUNT?`mount:${process.env.MOUNT},`:''}${code}${tries}})))out[h+k]=v
 return out})()`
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
