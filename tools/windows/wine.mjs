// The program for Windows, for the tools beside this file: as it is on Windows, in Wine on Linux. WINE names the
// folder of a Wine 10 or newer (/opt/wine-devel as WineHQ packs it); the one of Ubuntu 24.04 is too old for
// Electron. Every walk has a Windows of its own under `home`, so several can go side by side.
import {execFile,spawn} from 'node:child_process'
import {existsSync,mkdirSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {promisify} from 'node:util'
const run=promisify(execFile),at=process.env.WINE??['/opt/wine-devel','/opt/wine-staging','/opt/wine-stable'].find(p=>existsSync(p+'/bin/wine'))??'/usr'
const real=process.platform==='win32'
const wine=join(at,'bin/wine')
// How Windows writes a path of this machine.
export const z=p=>real?resolve(p):'Z:'+resolve(p).replaceAll('/','\\')
export const start=(program,words,options)=>real?spawn(program,words,options):spawn(wine,[program,...words],options)
const screen=process.env.DISPLAY??':77'
// Node's own words for this machine mean nothing to the Node in Electron.
export function env(home){
 const {NODE_OPTIONS:_,...rest}=process.env,own=join(home,'run')
 if(real)return rest
 mkdirSync(own,{recursive:true,mode:0o700})
 return {...rest,DISPLAY:screen,WINEPREFIX:join(home,'windows'),WINEARCH:'win64',WINEDEBUG:'-all',XDG_RUNTIME_DIR:own}
}
// `card`: maker, model and name of the graphics card that Windows is to see.
export async function begin(home,card){
 mkdirSync(home,{recursive:true});if(real)return
 await end(home)
 if(!process.env.DISPLAY&&!existsSync('/tmp/.X11-unix/X'+screen.slice(1)))spawn('Xvfb',[screen,'-screen','0','1280x800x24'],{detached:true,stdio:'ignore'}).unref()
 if(!existsSync(join(home,'windows/system.reg')))await run(wine,['wineboot','-i'],{env:{...env(home),WINEDLLOVERRIDES:'mscoree,mshtml='},timeout:240000})
 const key='HKCU\\Software\\Wine\\Direct3D',say=(name,value)=>run(wine,['reg','add',key,'/v',name,'/t','REG_DWORD','/d',String(value),'/f'],{env:env(home)})
 if(card){await say('VideoPciVendorID',card[0]);await say('VideoPciDeviceID',card[1])}
}
// Closes that Windows, or it stays in memory.
export async function end(home){if(!real)await run(join(at,'bin/wineserver'),['-k'],{env:env(home)}).catch(()=>{})}
