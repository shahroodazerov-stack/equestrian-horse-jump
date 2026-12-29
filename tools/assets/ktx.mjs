// The encoder for pictures that stay compressed on the card: ktx of the Khronos Group. It is fetched once
// for Linux. On another system install it and say where it is: KTX=/path/to/ktx
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {existsSync,mkdirSync,readFileSync,rmSync} from 'node:fs'
import {dirname,join,resolve} from 'node:path'
const root=resolve(import.meta.dirname,'../..')
const release='https://github.com/KhronosGroup/KTX-Software/releases/download/v4.4.2/KTX-Software-4.4.2-Linux-x86_64.tar.bz2',seal='a8781bad05f9624edbf910b7f258cd0a4ba7d3e63b49ecc0a0ab440bf6a0a245'
function fetched(){
 if(process.env.KTX)return process.env.KTX
 const home=root+'/node_modules/.cache/ktx',bin=home+'/bin/ktx'
 if(!existsSync(bin)){
  if(process.platform!=='linux'||process.arch!=='x64')throw Error('Install KTX-Software 4.4 and say KTX=/path/to/ktx')
  mkdirSync(home,{recursive:true});const file=home+'/ktx.tar.bz2'
  execFileSync('curl',['-fsSL','-o',file,release])
  if(createHash('sha256').update(readFileSync(file)).digest('hex')!==seal){rmSync(file);throw Error('The encoder that came is not the one we know')}
  execFileSync('tar',['xjf',file,'-C',home,'--strip-components=1']);rmSync(file)
 }
 return bin
}
// The program, and what has to be around it.
export function encoder(){const ktx=fetched();return {ktx,env:{...process.env,LD_LIBRARY_PATH:join(dirname(ktx),'../lib')+':'+(process.env.LD_LIBRARY_PATH??'')}}}
