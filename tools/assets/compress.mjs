// PICTURES THAT STAY COMPRESSED ON THE GRAPHICS CARD. A WebP is small on the
// disk, but the card gets four bytes for each pixel of it. These files (KTX2,
// Basis Universal) take one byte there and are ready to use.
//
//   node tools/assets/compress.mjs                  every picture of the table that has changed
//   node tools/assets/compress.mjs crowd horse/form only a folder or one picture
//   node tools/assets/compress.mjs crowd --again    also those that are up to date
//   node tools/assets/compress.mjs --check          loss of each file, in decibels (above 40 nobody sees it)
//   node tools/assets/compress.mjs --list           write web/view/packed.ts again from what is in public/
//
// public/crowd/rail.webp becomes public/crowd/rail.ktx2. The WebP stays the
// master and stays in Git. The packed game carries only the KTX2 of the pair,
// see tools/pack.mjs. Change a picture, then run the command. A test
// compares the two, so a forgotten one does not reach the players.
// The encoder is ktx of the Khronos Group. It is fetched once for Linux. On
// another system install it and say where it is: KTX=/path/to/ktx
import {execFile,execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {existsSync,mkdirSync,mkdtempSync,readFileSync,readdirSync,rmSync,statSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {dirname,join,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {promisify} from 'node:util'
import {bodies,master,mastersIn,sets} from './compress-sets.mjs'
const root=resolve(dirname(fileURLToPath(import.meta.url)),'../..'),run=promisify(execFile)
const args=process.argv.slice(2),flag=n=>args.includes('--'+n),wanted=args.filter(a=>!a.startsWith('--'))
const sum=name=>createHash('sha256').update(master(root+'/public/',name)).digest('hex').slice(0,16)

const release='https://github.com/KhronosGroup/KTX-Software/releases/download/v4.4.2/KTX-Software-4.4.2-Linux-x86_64.tar.bz2',seal='a8781bad05f9624edbf910b7f258cd0a4ba7d3e63b49ecc0a0ab440bf6a0a245'
function encoder(){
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
// Cut and turn the master. Pictures that three draws from the bottom up are
// turned here, because a card cannot turn compressed ones. A sheet of squares
// becomes one file for each layer.
const cut=`
import sys
from PIL import Image
src,out,up,layers=sys.argv[1],sys.argv[2],sys.argv[3]=='1',int(sys.argv[4])
im=Image.open(src);im=im if im.mode in('RGB','RGBA') else im.convert('RGBA' if 'A' in im.getbands() else 'RGB')
if layers:
 n=im.width//4
 for i in range(layers):im.crop((i%4*n,i//4*n,i%4*n+n,i//4*n+n)).save(out+'%03d.png'%i,compress_level=1)
else:
 w,h=im.width//4*4,im.height//4*4
 if (w,h)!=im.size:im=im.resize((w,h),Image.LANCZOS)
 (im.transpose(Image.FLIP_TOP_BOTTOM) if up else im).save(out+'000.png',compress_level=1)
print(im.mode,im.width,im.height)
`
const loss=`
import sys
from PIL import Image
import numpy as np
bad=[]
for a,b in zip(sys.argv[1::2],sys.argv[2::2]):
 a,b=[np.asarray(Image.open(f).convert('RGBA')).astype(np.float32) for f in(a,b)]
 o=b[...,3:]>8;bad.append((((a-b)[...,:3]**2*o).sum()/max(1,3*o.sum()),((a-b)[...,3]**2).mean()))
c,t=np.mean(bad,0);print('%.1f %.1f'%(10*np.log10(65025/max(c,1e-3)),10*np.log10(65025/max(t,1e-3))))
`
const all=[]
for(const [names,how] of Object.entries(sets)){
 const at=names.lastIndexOf('/'),folder=names.slice(0,at),test=new RegExp('^('+names.slice(at+1)+')$')
 for(const f of readdirSync(root+'/public/'+folder).sort())if(f.endsWith('.webp')&&test.test(f.slice(0,-5))&&!all.some(q=>q.name===folder+'/'+f.slice(0,-5)))all.push({name:folder+'/'+f.slice(0,-5),...how})
}
for(const [file,folder] of Object.entries(bodies))for(const who of Object.keys(mastersIn(root+'/public/'+file)))all.push({name:folder+'/'+who,...(who.endsWith('-slope')?{}:{srgb:1})})
const mine=wanted.length?all.filter(q=>wanted.some(w=>q.name===w||q.name.startsWith(w.replace(/\/?$/,'/')))):all
const register=root+'/web/view/packed.ts'
const known=()=>existsSync(register)?Object.fromEntries([...readFileSync(register,'utf8').matchAll(/^ '([^']+)':\[(.*)\],?$/gm)].map(([,n,v])=>[n,JSON.parse('['+v.replaceAll("'",'"')+']')])):{}
const done=known()
function write(){
 const rows=all.filter(q=>existsSync(root+'/public/'+q.name+'.ktx2')&&done[q.name]).sort((a,b)=>a.name<b.name?-1:1)
 writeFileSync(register,`// Written by tools/assets/compress.mjs, not by hand. After a merge conflict run
// it again with --list. Width, height, layers, 1 if it is turned over, 1 if it
// holds colour for the eye, and the seal of the WebP that it was made from.
export const packed:Record<string,readonly [number,number,number,0|1,0|1,string]>={
${rows.map(q=>` '${q.name}':[${done[q.name].map(v=>typeof v==='string'?`'${v}'`:v).join(',')}]`).join(',\n')}
}
`)
}
const path=n=>root+'/public/'+n
if(flag('list')){
 const only=all.filter(q=>existsSync(path(q.name)+'.ktx2')),ktx=encoder()
 for(const q of only){
  const h=readFileSync(path(q.name)+'.ktx2').subarray(0,48)
  done[q.name]=[h.readUInt32LE(20),h.readUInt32LE(24),h.readUInt32LE(32),q.up?1:0,q.srgb?1:0,done[q.name]?.[5]??sum(q.name)]
 }
 write();console.log(only.length+' pictures')
}else{
 const ktx=encoder(),env={...process.env,LD_LIBRARY_PATH:join(dirname(ktx),'../lib')+':'+(process.env.LD_LIBRARY_PATH??'')}
 let before=0,after=0,made=0
 for(const q of mine){
  const to=path(q.name)+'.ktx2',seal=sum(q.name)
  if(!flag('check')&&!flag('again')&&existsSync(to)&&done[q.name]?.[5]===seal)continue
  const dir=mkdtempSync(tmpdir()+'/ktx-')
  try{
   const picture=master(root+'/public/',q.name),from=dir+'-master.webp';writeFileSync(from,picture);mkdirSync(dirname(to),{recursive:true})
   const [mode,w,h]=(await run('python3',['-I','-c',cut,from,dir+'/',q.up?'1':'0',String(q.layers??0)])).stdout.trim().split(' ')
   const parts=readdirSync(dir).sort().map(f=>dir+'/'+f)
   if(flag('check')){
    if(!existsSync(to))continue
    const pairs=[]
    for(const [i,p] of parts.entries()){const out=dir+'/back'+i+'.png';await run(ktx,['extract','--transcode','rgba8',...(q.layers?['--layer',String(i)]:[]),to,out],{env});pairs.push(out,p)}
    const [c,a]=(await run('python3',['-I','-c',loss,...pairs])).stdout.trim().split(' ')
    console.log(q.name.padEnd(28),'colour '+c+' dB'+(mode==='RGBA'?', cover '+a+' dB':''));continue
   }
   const fine=q.how!=='small'
   await run('nice',[ktx,'create','--format',(mode==='RGBA'?'R8G8B8A8_':'R8G8B8_')+(q.srgb?'SRGB':'UNORM'),'--assign-tf',q.srgb?'srgb':'linear','--generate-mipmap','--mipmap-filter','box','--mipmap-wrap',q.repeat?'wrap':'clamp',
    ...(q.layers?['--layers',String(q.layers)]:[]),
    // The first way is four times as true and a third larger on the disk. The second is for what is only seen in a crowd.
    ...(fine?['--encode','uastc','--uastc-quality','2','--uastc-rdo','--uastc-rdo-l',String(q.loss??.5),'--zstd','18']:['--encode','basis-lz','--clevel','2','--qlevel','255']),...parts,to],{env,maxBuffer:1e8})
   const head=readFileSync(to).subarray(0,48)
   Object.assign(done,known(),{[q.name]:[head.readUInt32LE(20),head.readUInt32LE(24),head.readUInt32LE(32),q.up?1:0,q.srgb?1:0,seal]});write()
   const a=picture.length,b=statSync(to).size;before+=a;after+=b;made++
   console.log(q.name.padEnd(28),(a/1048576).toFixed(2)+' to '+(b/1048576).toFixed(2)+' MB')
  }finally{rmSync(dir,{recursive:true,force:true});rmSync(dir+'-master.webp',{force:true})}
 }
 if(!flag('check'))console.log(made+' pictures, '+(before/1048576).toFixed(1)+' to '+(after/1048576).toFixed(1)+' MB on the disk')
}
