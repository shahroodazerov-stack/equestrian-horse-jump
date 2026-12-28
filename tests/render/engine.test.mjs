// The tests of engine/render in C++, with the compiler that is there.
import {execFileSync} from 'node:child_process'
import {mkdtempSync,readdirSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
const out=mkdtempSync(tmpdir()+'/render-'),of=d=>readdirSync(d).filter(f=>f.endsWith('.cpp')).map(f=>d+'/'+f)
try{
 execFileSync('g++',['-std=c++20','-O2','-march=x86-64-v2','-ffp-contract=off','-fno-exceptions','-fno-rtti','-Wall','-Iengine',...of('engine/render/src'),...of('engine/render/tests'),'-o',out+'/tests'],{stdio:'inherit'})
 execFileSync(out+'/tests',{stdio:'inherit'})
}catch{process.exitCode=1}finally{rmSync(out,{recursive:true,force:true})}
