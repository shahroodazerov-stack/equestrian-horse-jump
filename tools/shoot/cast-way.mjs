// The people in the lane behind the gate of one ring.
//   node tools/shoot/cast-way.mjs OUT_DIR SITE 'JSON list of shots, see cast-way.ts'      RAIN=.5 for rain, W and H for the size
import {closeSync,mkdirSync,openSync,readFileSync,rmSync,writeFileSync} from 'node:fs'
import {spawnSync} from 'node:child_process'
import {join} from 'node:path'
import {root} from './host.mjs'
const [out,site,shots]=process.argv.slice(2);mkdirSync(out,{recursive:true})
const ask=`(async()=>{const m=await import('/tools/shoot/cast-way.ts');window.wayFrames=${Number(process.env.FRAMES||3)};return m.lane(${Number(site)},${shots},${Number(process.env.RAIN||0)})})()`
const log=join(out,`log-${site}.txt`),into=openSync(log,'w')
spawnSync('node',[join(root,'tools/shoot/quick.mjs'),out,`first@${site}:0:0:ring=3:m5`],{cwd:root,env:{W:'960',H:'540',...process.env,FRAMES:'1',PRESET:'cinematic',ASK:ask},stdio:['ignore',into,into],timeout:Number(process.env.MOST||600)*1000})
closeSync(into)
for(const l of readFileSync(log,'utf8').split('\n')){if(l.startsWith('{'))for(const [k,v] of Object.entries(JSON.parse(l)))writeFileSync(join(out,`${site}-${k}.jpg`),Buffer.from(v,'base64'));else if(l&&!/missing in this|besley|OTS/.test(l))console.log(l.slice(0,400))}
for(const f of ['first.png',`log-${site}.txt`])rmSync(join(out,f),{force:true})
