// A scripted round takes six seconds to ride. Whoever looks at the same one again and again gets it from a
// file in the folder for passing things. The name of the file knows the core, the words of the ride, who
// rides it, and what makes the ground under it.
import {createHash} from 'node:crypto'
import {existsSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {Run} from '../../web/run'
import {coreFile,newest} from '../../web/riding-core'
import {ridden,type Ask} from '../shoot/scripted'
const makes=['tools/riding/players.ts','tools/riding/horseman.ts','tools/riding/sample.ts','web/run.ts','web/sim.ts','web/ride/ground.ts']
const box=join(tmpdir(),'jump-rides')
export function kept(ask:Ask):Run{
 const {rider,seed,ring,land,before,most,version=newest(0),horse,grip,site,tall,rails}=ask as Ask&{rails?:number},words={rider,seed,ring,land,before,most,version,horse,grip,site,tall,rails}
 const core=readFileSync('public/'+coreFile(version)),file=join(box,createHash('md5').update(JSON.stringify(words)).update(core).update(makes.map(f=>readFileSync(f,'utf8')).join()).digest('hex')+'.json')
 if(existsSync(file)){const d=JSON.parse(readFileSync(file,'utf8'));return new Run(new WebAssembly.Module(core),d.c,0,d.help,0,3,d)}
 const run=ridden(words as Ask);mkdirSync(box,{recursive:true});writeFileSync(file,JSON.stringify(run.rec));return run
}
