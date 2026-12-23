// Puts the packed game and the launchers into one zip for the speed test:
//   npm run build && node tools/speed/pack.mjs /path/to/speed-test.zip
import {execFileSync} from 'node:child_process'
import {copyFileSync,cpSync,mkdirSync,mkdtempSync,readFileSync,rmSync,existsSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {resolve} from 'node:path'
if(!process.argv[2])throw Error('Name the zip to write')
const target=resolve(process.argv[2]),from='tools/speed/',top=mkdtempSync(tmpdir()+'/speed-'),name='Last Stride speed test',box=top+'/'+name
if(!existsSync('dist/index.html'))throw Error('Run npm run build first')
if(!readFileSync('dist/index.html','utf8').includes('assets/'))throw Error('dist is not a packed game')
mkdirSync(box+'/files',{recursive:true})
for(const f of ['Speed test (Windows).bat','Speed test (Mac and Linux).command','Read me.txt'])copyFileSync(from+f,box+'/'+f)
for(const f of ['serve.ps1','serve.py'])copyFileSync(from+f,box+'/files/'+f)
cpSync('dist',box+'/files/game',{recursive:true})
rmSync(target,{force:true})
execFileSync('zip',['-q','-r','-1',target,name],{cwd:top})
rmSync(top,{recursive:true})
console.log(target)
