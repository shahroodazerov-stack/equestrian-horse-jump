// The engine's own tests, built for this machine: every tests/*.cpp in engine/.
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {readFileSync,readdirSync} from 'node:fs'
// Read here as well, because a test runs again only when a file that Node has read is another one (tools/passed.mjs).
const read=at=>{for(const f of readdirSync(at,{withFileTypes:true}))if(f.name!=='out')f.isDirectory()?read(at+'/'+f.name):readFileSync(at+'/'+f.name)}
read('engine')
const has=name=>spawnSync('which',[name]).status===0,missing=['cmake','ninja','clang++'].filter(n=>!has(n))
if(missing.length&&!process.env.CI)console.log('Left out, because this machine has no '+missing.join(', '))
else{
 assert.deepEqual(missing,[],'the machine of the checks needs these')
 const r=spawnSync('bash',['engine/build.sh','native'],{encoding:'utf8'})
 assert.equal(r.status,0,r.stdout+r.stderr);console.log(r.stdout.trim())
}
