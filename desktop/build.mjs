// Put the built game and the shell together and pack them for each system.
//   npm run build                     this system
//   npm run build -- win32 linux      the ones named: win32, linux, darwin
//   STEAM_APP=480 npm run build       with the achievements of that Steam app
//   GAME=/path/to/build npm run build with a build from somewhere else
import {createHash} from 'node:crypto'
import {cp,mkdir,readFile,rm,writeFile} from 'node:fs/promises'
import {existsSync} from 'node:fs'
import {dirname,join} from 'node:path'
import {fileURLToPath} from 'node:url'
const here=dirname(fileURLToPath(import.meta.url)),game=process.env.GAME??join(here,'../dist'),stage=join(here,'stage'),out=join(here,'out')
const own=JSON.parse(await readFile(join(here,'package.json'),'utf8')),web=JSON.parse(await readFile(join(here,'../package.json'),'utf8'))
if(own.version!==web.version)throw Error('desktop/package.json says '+own.version+', the game says '+web.version)
// The package must hold exactly the files the web build signed off.
const files=JSON.parse(await readFile(join(game,'manifest.json'),'utf8'))
for(const f of files){
 const hash=createHash('sha256').update(await readFile(join(game,f.id))).digest('hex')
 if(hash!==f.sha256)throw Error(f.id+' differs from the manifest. Build the game again.')
}
await rm(stage,{recursive:true,force:true});await mkdir(join(stage,'game'),{recursive:true})
for(const f of files){await mkdir(dirname(join(stage,'game',f.id)),{recursive:true});await cp(join(game,f.id),join(stage,'game',f.id))}
for(const f of ['main.mjs','files.mjs','saves.mjs','window.mjs','achievements.mjs','preload.cjs','icon.png'])await cp(join(here,f),join(stage,f))
await cp(join(here,'../licenses'),join(stage,'licenses'),{recursive:true})
const app=Number(process.env.STEAM_APP),steam=Number.isInteger(app)&&app>0
if(steam){
 const from=join(here,'node_modules/steamworks.js')
 if(!existsSync(from))throw Error('Install steamworks.js in desktop/ first, see docs/steam.md')
 await writeFile(join(stage,'steam-app.txt'),String(app));await cp(from,join(stage,'node_modules/steamworks.js'),{recursive:true})
}
await writeFile(join(stage,'package.json'),JSON.stringify({name:own.name,productName:own.productName,version:own.version,description:own.description,author:own.author,license:own.license,type:own.type,main:own.main},null,1))
console.log(files.length+' game files staged, '+(files.reduce((n,f)=>n+f.bytes,0)/1e6).toFixed(1)+' MB'+(steam?', Steam app '+app:''))
if(process.argv.includes('--stage'))process.exit()
const asked=process.argv.slice(2).filter(a=>!a.startsWith('-')),{packager}=await import('@electron/packager')
const {flipFuses,FuseVersion,FuseV1Options}=await import('@electron/fuses')
for(const platform of asked.length?asked:[process.platform]){
 const [folder]=await packager({
  dir:stage,out,overwrite:true,platform,arch:platform==='darwin'?'universal':'x64',
  electronVersion:own.devDependencies.electron,name:own.productName,executableName:platform==='linux'?'the-last-stride':own.productName,
  // The library of Steam is native code and has to lie outside the archive.
  asar:steam?{unpack:'**/steamworks.js/dist/**'}:true,prune:false,
  icon:existsSync(join(here,'icon.'+({win32:'ico',darwin:'icns'}[platform]??'png')))?join(here,'icon'):undefined,
  appBundleId:'game.thelaststride.app',appCategoryType:'public.app-category.sports-games',appCopyright:'The Last Stride'
 })
 // Close the ways in that a game has no use for.
 const program=platform==='darwin'?join(folder,own.productName+'.app'):join(folder,platform==='win32'?own.productName+'.exe':'the-last-stride')
 await flipFuses(program,{version:FuseVersion.V1,resetAdHocDarwinSignature:platform==='darwin',[FuseV1Options.RunAsNode]:false,[FuseV1Options.EnableNodeOptionsEnvironmentVariable]:false,[FuseV1Options.EnableNodeCliInspectArguments]:false,[FuseV1Options.OnlyLoadAppFromAsar]:true})
 console.log(folder)
}
