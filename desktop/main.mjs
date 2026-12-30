// Showjumper on the desktop: one window, the packed game under its own
// scheme, saves in the player's folder.
import {app,BrowserWindow,dialog,ipcMain,Menu,powerSaveBlocker,protocol,screen,session,shell} from 'electron'
import {appendFileSync,existsSync,mkdirSync,readFileSync,renameSync,writeFileSync} from 'node:fs'
import {mkdir,writeFile} from 'node:fs/promises'
import {dirname,extname,join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {achievements} from './achievements.mjs'
import {answer,home,laterParts,others,scheme} from './files.mjs'
import {saves} from './saves.mjs'
import {place,smallest} from './window.mjs'
const here=dirname(fileURLToPath(import.meta.url))
// In a package the game lies beside this file. From the repository it is the
// built game, or the folder named on the command line.
const chosen=process.argv.find(a=>a.startsWith('--game='))?.slice(7)
// In several parts the first lies beside the archive.
const beside=process.resourcesPath&&join(process.resourcesPath,'game'),split=!chosen&&app.isPackaged&&!existsSync(join(here,'game'))
const root=chosen??(split?beside:join(here,app.isPackaged?'game':'../dist'))
app.setName('Showjumper')
// Tests may point the data folder somewhere else. Saves from the time when the
// game had another name move along with their folder, or are used where they lie.
app.setPath('userData',process.env.STRIDE_DATA??own(app.getPath('appData')))
function own(all){
 const now=join(all,'Showjumper'),before=join(all,'The Last Stride')
 if(existsSync(now)||!existsSync(before))return now
 try{renameSync(before,now);return now}catch{return before}
}
const data=app.getPath('userData'),stateFile=join(data,'window.json'),logFile=join(data,'last-run.log')
if(!app.requestSingleInstanceLock())app.quit()
else await start()
function log(text){try{appendFileSync(logFile,new Date().toISOString()+' '+text+'\n')}catch{}}
async function start(){
 mkdirSync(data,{recursive:true});try{writeFileSync(logFile,'')}catch{}
 protocol.registerSchemesAsPrivileged([{scheme,privileges:{standard:true,secure:true,supportFetchAPI:true,stream:true,codeCache:true}}])
 app.commandLine.appendSwitch('autoplay-policy','no-user-gesture-required')
 // The game says itself when to clear up what loading has left, before the ride and not in it (web/app/tidy.ts).
 app.commandLine.appendSwitch('js-flags','--expose-gc')
 // On a laptop with two graphics cards, take the fast one.
 app.commandLine.appendSwitch('force_high_performance_gpu')
 // The very first start builds every shader. A slow driver takes longer for that than the watchdog waits,
 // and then the graphics would be taken away in the middle of it.
 app.commandLine.appendSwitch('disable-gpu-watchdog')
 // Finished shaders are kept for the next start. The browser has room for 6 MB of them, the game makes several
 // times that, and what did not fit was built again at every start, minutes of it with the compiler of Windows.
 app.commandLine.appendSwitch('gpu-program-cache-size-kb',String(256*1024))
 app.commandLine.appendSwitch('gpu-disk-cache-size-kb',String(256*1024))
 // ANGLE writes some shaders differently for each maker of graphics cards, to go round faults of their drivers:
 // an empty first number and a base level asked for apart for NVIDIA, offsets added beforehand for Intel. These ways
 // are right on every card, so all take them, and one set of finished shaders fits everywhere
 // (tools/windows/finished-shaders.mjs).
 app.commandLine.appendSwitch('enable-angle-features','skipVSConstantRegisterZero,getDimensionsIgnoresBaseLevel,preAddTexelFetchOffsets')
 const store=saves(join(data,'saves'))
 let window,leaving=false,awake=-1,crashes=0
 app.on('second-instance',()=>{if(window){if(window.isMinimized())window.restore();window.focus()}})
 app.on('window-all-closed',()=>app.quit())
 // Wait for the last save before the program ends.
 app.on('before-quit',e=>{
  if(leaving)return
  e.preventDefault();leaving=true
  Promise.race([store.settled(),new Promise(done=>setTimeout(done,3000))]).finally(()=>app.quit())
 })
 process.on('uncaughtException',error=>{log('main '+(error.stack??error));if(app.isReady())dialog.showErrorBox('Showjumper','The game has to close. Details are in '+logFile);app.exit(1)})
 // Electron waits for this file to finish before it is ready, so the overlay
 // of Steam still gets its switches in time.
 const awards=await achievements(here,store)
 log('achievements '+awards.provider.name);awards.provider.overlay?.()
 void app.whenReady().then(open)
 function open(){
  const rest=split?others(dirname(process.execPath)):[],missing=laterParts.filter((_,i)=>split&&!rest[i]).map(p=>'"'+p.name+'"')
  if(missing.length){dialog.showErrorBox('Showjumper','A part of the game is missing, or it is of another day: '+missing.join(', ')+'. Download and unpack all '+(laterParts.length+1)+' parts into the same place, so that their folders lie beside this one, and start the game again.');app.quit();return}
  Menu.setApplicationMenu(null)
  protocol.handle(scheme,request=>answer([root,...rest],request))
  // The page needs full screen and nothing else.
  const allowed=new Set(['fullscreen','pointerLock'])
  session.defaultSession.setPermissionRequestHandler((_,what,reply)=>reply(allowed.has(what)))
  session.defaultSession.setPermissionCheckHandler((_,what)=>allowed.has(what))
  let state
  try{state=JSON.parse(readFileSync(stateFile,'utf8'))}catch{}
  const {maximised,...at}=place(state,[screen.getPrimaryDisplay(),...screen.getAllDisplays()])
  window=new BrowserWindow({...at,minWidth:smallest[0],minHeight:smallest[1],title:'Showjumper',icon:process.platform==='linux'?join(here,'icon.png'):undefined,backgroundColor:'#0b100d',show:false,autoHideMenuBar:true,
   webPreferences:{preload:join(here,'preload.cjs'),contextIsolation:true,sandbox:true,nodeIntegration:false,backgroundThrottling:true,spellcheck:false,devTools:!app.isPackaged,additionalArguments:['--stride-version='+app.getVersion()]}})
  if(maximised&&!at.fullscreen)window.maximize()
  window.once('ready-to-show',()=>window.show())
  const remember=()=>{
   if(window.isDestroyed())return
   try{writeFileSync(stateFile,JSON.stringify({...window.getNormalBounds(),fullscreen:window.isFullScreen(),maximised:window.isMaximized()}))}catch{}
  }
  window.on('close',remember)
  // A controller does not count as activity, so the screen would go dark in
  // the middle of a round.
  window.on('focus',()=>{if(awake<0)awake=powerSaveBlocker.start('prevent-display-sleep')})
  window.on('blur',()=>{if(awake>=0){powerSaveBlocker.stop(awake);awake=-1}})
  const page=window.webContents
  page.on('before-input-event',(e,key)=>{
   if(key.type!=='keyDown'||key.isAutoRepeat)return
   if(key.key==='F11'||key.key==='Enter'&&key.alt){e.preventDefault();window.setFullScreen(!window.isFullScreen())}
   else if(key.key==='F12'&&!app.isPackaged)page.toggleDevTools()
  })
  // Links in the credits open in the player's browser.
  page.setWindowOpenHandler(({url})=>{if(/^https:\/\//.test(url))void shell.openExternal(url);return {action:'deny'}})
  page.on('will-navigate',(e,url)=>{if(!url.startsWith(scheme+'://game/'))e.preventDefault()})
  page.on('console-message',e=>{if(e.level==='error')log('page '+e.message)})
  page.on('render-process-gone',(_,why)=>{
   log('page stopped: '+why.reason+' '+why.exitCode)
   if(why.reason==='clean-exit')return
   if(++crashes<3)void page.loadURL(home)
   else{dialog.showErrorBox('Showjumper','The graphics driver keeps failing. Update it and start the game again. Details are in '+logFile);app.quit()}
  })
  // Only the game's own page may speak to this side.
  const ours=e=>e.senderFrame?.url.startsWith(scheme+'://game/')
  ipcMain.on('unlock',(e,id)=>{if(ours(e))awards.unlock(id)})
  ipcMain.on('quit',e=>{if(ours(e)){remember();app.quit()}})
  ipcMain.on('fullscreen',(e,on)=>{if(ours(e))window.setFullScreen(typeof on==='boolean'?on:!window.isFullScreen())})
  ipcMain.handle('store',(e,key,text)=>{if(ours(e))return store.write(key,text)})
  ipcMain.handle('load',(e,key)=>ours(e)?store.read(key):null)
  ipcMain.handle('picture',async(e,name,bytes)=>{
   if(!ours(e))throw Error('Not allowed')
   const clean=String(name).replace(/[^\w .-]/g,'').replace(/^\.+/,'').slice(0,90),kind=extname(clean)
   if(!['.png','.mp4','.webm'].includes(kind))throw Error('Not a picture')
   const folder=join(app.getPath(kind==='.png'?'pictures':'videos'),'Showjumper')
   await mkdir(folder,{recursive:true})
   await writeFile(join(folder,clean),Buffer.from(bytes))
   return join(folder,clean)
  })
  void page.loadURL(home)
 }
}
