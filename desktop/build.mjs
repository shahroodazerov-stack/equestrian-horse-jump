// Put the built game and the shell together and pack them for each system.
//   npm run build                     this system
//   npm run build -- win32 linux      the ones named: win32, linux, darwin
//   STEAM_APP=480 npm run build       with the achievements of that Steam app
//   SPLIT=1 npm run build -- win32   in three parts, for places that take no file of the whole size
//   GAME=/path/to/build npm run build with a build from somewhere else
//   SHADERS=/path/to/store npm run build -- win32   with the shaders compiled beforehand, see tools/windows/finished-shaders.mjs
import {spawnSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {laterParts} from './files.mjs'
import {cp,mkdir,readFile,rename,rm,writeFile} from 'node:fs/promises'
import {existsSync,statSync} from 'node:fs'
import {dirname,join,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
const here=dirname(fileURLToPath(import.meta.url)),game=process.env.GAME??join(here,'../dist'),stage=join(here,'stage'),out=join(here,'out'),split=!!process.env.SPLIT
const own=JSON.parse(await readFile(join(here,'package.json'),'utf8')),web=JSON.parse(await readFile(join(here,'../package.json'),'utf8'))
if(own.version!==web.version)throw Error('desktop/package.json says '+own.version+', the game says '+web.version)
// The package must hold exactly the files the web build signed off.
const files=JSON.parse(await readFile(join(game,'manifest.json'),'utf8'))
for(const f of files){
 const hash=createHash('sha256').update(await readFile(join(game,f.id))).digest('hex')
 if(hash!==f.sha256)throw Error(f.id+' differs from the manifest. Build the game again.')
}
await rm(stage,{recursive:true,force:true});await mkdir(stage,{recursive:true})
// The pictures lie in the package the way a graphics card reads them, so no start has to translate them (web/view/blocks.ts).
// They stay in desktop/pictures/, and the next package only makes what has changed.
const cards=join(here,'pictures')
if(spawnSync(process.execPath,['--import','tsx',join(here,'../tools/pictures.mjs'),resolve(game),cards],{cwd:join(here,'..'),stdio:'inherit'}).status)throw Error('The pictures could not be made, see above')
const put=async(f,to)=>{await mkdir(dirname(join(to,f.id)),{recursive:true});await cp(join(f.id.endsWith('.ktx2')?cards:game,f.id),join(to,f.id))},partOf=f=>laterParts.find(p=>p.holds.includes(f.id.split('/')[0]))
if(!split)for(const f of files)await put(f,join(stage,'game'))
for(const f of ['main.mjs','files.mjs','saves.mjs','window.mjs','achievements.mjs','preload.cjs','icon.png'])await cp(join(here,f),join(stage,f))
await cp(join(here,'../licenses'),join(stage,'licenses'),{recursive:true})
const app=Number(process.env.STEAM_APP),steam=Number.isInteger(app)&&app>0
if(steam){
 const from=join(here,'node_modules/steamworks.js')
 if(!existsSync(from))throw Error('Install steamworks.js in desktop/ first, see docs/steam.md')
 await writeFile(join(stage,'steam-app.txt'),String(app));await cp(from,join(stage,'node_modules/steamworks.js'),{recursive:true})
}
await writeFile(join(stage,'package.json'),JSON.stringify({name:own.name,productName:own.productName,version:own.version,description:own.description,author:own.author,license:own.license,type:own.type,main:own.main},null,1))
console.log(files.length+' game files staged, '+(files.reduce((n,f)=>n+(f.id.endsWith('.ktx2')?statSync(join(cards,f.id)).size:f.bytes),0)/1e6).toFixed(1)+' MB'+(steam?', Steam app '+app:''))
if(process.argv.includes('--stage'))process.exit()
const asked=process.argv.slice(2).filter(a=>!a.startsWith('-')),{packager}=await import('@electron/packager')
const {flipFuses,FuseVersion,FuseV1Options}=await import('@electron/fuses')
for(const platform of asked.length?asked:[process.platform]){
 const [folder]=await packager({
  dir:stage,out,overwrite:true,platform,arch:platform==='darwin'?'universal':'x64',
  electronVersion:own.devDependencies.electron,name:own.productName,executableName:platform==='linux'?'showjumper':own.productName,
  // The library of Steam is native code and has to lie outside the archive.
  asar:steam?{unpack:'**/steamworks.js/dist/**'}:true,prune:false,
  icon:existsSync(join(here,'icon.'+({win32:'ico',darwin:'icns'}[platform]??'png')))?join(here,'icon'):undefined,
  appBundleId:'game.showjumper.app',appCategoryType:'public.app-category.sports-games',appCopyright:'Showjumper'
 })
 // Close the ways in that a game has no use for.
 const program=platform==='darwin'?join(folder,own.productName+'.app'):join(folder,platform==='win32'?own.productName+'.exe':'showjumper')
 await flipFuses(program,{version:FuseVersion.V1,resetAdHocDarwinSignature:platform==='darwin',[FuseV1Options.RunAsNode]:false,[FuseV1Options.EnableNodeOptionsEnvironmentVariable]:false,[FuseV1Options.EnableNodeCliInspectArguments]:false,[FuseV1Options.OnlyLoadAppFromAsar]:true})
 // Windows draws through Direct3D, whose compiler can take minutes on some machines. This starts the
 // same game with the OpenGL of the card.
 if(platform==='win32')await writeFile(join(folder,'Showjumper with OpenGL.bat'),'@echo off\r\nstart "" "%~dp0Showjumper.exe" --use-angle=gl\r\n')
 // Without them the player's machine compiles every shader itself, and he waits for minutes.
 if(platform==='win32'){
  const ready=process.env.SHADERS&&join(process.env.SHADERS,'ready')
  if(!ready)console.warn('WITHOUT FINISHED SHADERS: this package loads very slowly on a new machine. Name them with SHADERS=')
  else{
   await rename(join(folder,'d3dcompiler_47.dll'),join(folder,'d3dcompiler_ms.dll'))
   for(const f of ['d3dcompiler_47.dll','shaders.vault'])await cp(join(ready,f),join(folder,f))
  }
 }
 if(split){
  const one=join(folder,'resources/game'),at=p=>p?join(out,p.name,'game'):one,mark=createHash('sha256').update(JSON.stringify(files)).digest('hex').slice(0,12)
  for(const p of laterParts)await rm(join(out,p.name),{recursive:true,force:true})
  for(const f of files)await put(f,at(partOf(f)))
  for(const p of [undefined,...laterParts])await writeFile(join(at(p),'part.txt'),mark)
 }
 console.log(folder)
}
