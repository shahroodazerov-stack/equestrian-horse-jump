// Transparent high-bitrate Opus/WebM transcoding for shipped sound packs in dist/sound/.
// Keeps public/sound/ masters untouched (so tests/sound/packs.mjs, music.test.ts and
// tools/audit.mjs stay bit-exact) while shrinking shipped sound packs by ~60-70% with full
// credit compliance (tools/credits/sound.mjs strips file extensions automatically).
//
// Usage:
//   node tools/assets/audio-opus.mjs [distDir] [--keep-fallback] [--music]
//   import {encodeAudioOpus} from './assets/audio-opus.mjs'
//   await encodeAudioOpus(dist)
import {spawn,spawnSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {copyFileSync,existsSync,mkdirSync,readdirSync,readFileSync,rmSync,statSync,writeFileSync} from 'node:fs'
import {availableParallelism} from 'node:os'
import {join,resolve} from 'node:path'

// Mono transparent bitrates matched to each pack's native sample rate and transient content:
// 44.1 kHz SFX -> 96k mono (~192k stereo equiv), 32 kHz SFX -> 80k mono,
// 32 kHz ambient -> 48k mono, 24 kHz ambient -> 44k mono (cleaner than 56-80k mono MP3).
const PACK_BITRATE={
 menu:'96k',
 rail:'96k',
 hooves:'96k',
 crowd:'80k',
 horse:'80k',
 moments:'80k',
 stand:'44k',
 nature:'48k',
 world:'44k',
 sights:'44k',
 flight:'44k'
}

const PACKS=Object.keys(PACK_BITRATE)
const CACHE_DIR='node_modules/.cache/audio-opus'
const ENCODER_VER='opus-webm-v2'

// Python PyAV fallback script: decodes FLAC/MP3/WAV, resamples to 48 kHz mono (Opus native),
// appends 20 ms silence tail so 48 kHz -> index.rate resampling never clips the final take,
// and muxes libopus into WebM with standard CodecDelay / pre-skip metadata.
const PY_ENCODE=`
import sys, av
src, dst, kbps, channels = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
layout = 'stereo' if channels == 2 else 'mono'
with av.open(src) as inp:
    in_stream = inp.streams.audio[0]
    resampler = av.AudioResampler(format='flt', layout=layout, rate=48000)
    with av.open(dst, 'w', format='webm') as out:
        out_stream = out.add_stream('libopus', rate=48000)
        out_stream.layout = layout
        out_stream.bit_rate = kbps * 1000
        out_stream.options = {'application': 'audio', 'vbr': 'on', 'compression_level': '10'}
        pts = 0
        for frame in inp.decode(in_stream):
            for r in resampler.resample(frame):
                r.pts = pts
                pts += r.samples
                for pkt in out_stream.encode(r):
                    out.mux(pkt)
        for r in resampler.resample(None):
            r.pts = pts
            pts += r.samples
            for pkt in out_stream.encode(r):
                out.mux(pkt)
        # 20 ms silence tail (960 samples @ 48 kHz) protects last take from resample rounding.
        tail = av.AudioFrame(format='flt', layout=layout, samples=960)
        tail.sample_rate = 48000
        for p in tail.planes:
            p.update(bytes(p.buffer_size))
        tail.pts = pts
        for pkt in out_stream.encode(tail):
            out.mux(pkt)
        for pkt in out_stream.encode(None):
            out.mux(pkt)
`

let cachedBackend
function detectBackend(){
 if(cachedBackend!==undefined)return cachedBackend
 // 1. Prefer ffmpeg with libopus if present on PATH or via FFMPEG env var.
 const candidates=[process.env.FFMPEG,'ffmpeg'].filter(Boolean)
 for(const bin of candidates){
  const probe=spawnSync(bin,['-hide_banner','-encoders'],{encoding:'utf8',timeout:5000})
  if(probe.status===0&&/\blibopus\b/.test(probe.stdout))return cachedBackend={kind:'ffmpeg',bin}
 }
 // 2. Fall back to Python3 PyAV (av) with libopus (pre-installed in CI/dev VMs).
 const py=spawnSync('python3',['-c','import av; av.Codec("libopus","w")'],{encoding:'utf8',timeout:5000})
 if(py.status===0)return cachedBackend={kind:'pyav',bin:'python3'}
 return cachedBackend=null
}

function runProcess(bin,args){
 return new Promise((ok,no)=>{
  const child=spawn(bin,args,{stdio:['ignore','ignore','pipe']})
  let err=''
  child.stderr.on('data',d=>err+=d)
  child.on('error',no)
  child.on('close',code=>code===0?ok():no(new Error(`${bin} exited ${code}: ${err.trim().slice(-400)}`)))
 })
}

async function transcodeOne(backend,src,dst,bitrate,channels=1){
 const kbps=parseInt(bitrate,10)
 if(backend.kind==='ffmpeg'){
  await runProcess(backend.bin,[
   '-v','error','-y','-i',src,
   '-af','apad=pad_dur=0.02',
   '-ac',String(channels),'-ar','48000',
   '-c:a','libopus','-b:a',`${kbps}k`,'-vbr','on','-compression_level','10','-application','audio',
   '-f','webm',dst
  ])
  return
 }
 await runProcess(backend.bin,['-c',PY_ENCODE,src,dst,String(kbps),String(channels)])
}

function cachePath(srcBuf,bitrate,channels){
 const digest=createHash('sha256').update(ENCODER_VER).update(bitrate).update(String(channels)).update(srcBuf).digest('hex').slice(0,24)
 return join(CACHE_DIR,`${digest}.webm`)
}

async function encodeCached(backend,src,dst,bitrate,channels=1){
 const raw=readFileSync(src),cached=cachePath(raw,bitrate,channels)
 if(existsSync(cached)){copyFileSync(cached,dst);return true}
 mkdirSync(CACHE_DIR,{recursive:true})
 const tmp=`${cached}.${process.pid}.${Math.random().toString(36).slice(2,8)}.tmp`
 try{
  await transcodeOne(backend,src,tmp,bitrate,channels)
  copyFileSync(tmp,cached)
  copyFileSync(cached,dst)
 }finally{
  if(existsSync(tmp))rmSync(tmp,{force:true})
 }
 return false
}

// Encodes sound packs in `dist/sound/` to transparent WebM/Opus.
// - replace=true (default): updates `<pack>.json` (`file: "<pack>.webm"`) and removes the
//   larger `.flac`/`.mp3` copy in `dist/sound/`, keeping `tools/credits/sound.mjs` & `manifest.json` 100% valid.
// - replace=false (--keep-fallback): keeps `.flac`/`.mp3` alongside `.webm` and sets `opus: "<pack>.webm"`
//   in `<pack>.json` so `web/sound/pack.ts` picks WebM/Opus with automatic legacy fallback.
export async function encodeAudioOpus(dist='dist',opts={}){
 const {replace=true,music=false,quiet=false}=opts
 const soundDir=join(dist,'sound')
 if(!existsSync(soundDir))return {encoded:0,cached:0,beforeBytes:0,afterBytes:0,savedBytes:0,skipped:true}
 const backend=detectBackend()
 if(!backend){
  if(!quiet)console.log('[audio-opus] No libopus encoder (ffmpeg/pyav) available; keeping original audio formats.')
  return {encoded:0,cached:0,beforeBytes:0,afterBytes:0,savedBytes:0,skipped:true}
 }

 const jobs=[]
 for(const name of PACKS){
  const jsonPath=join(soundDir,`${name}.json`)
  if(!existsSync(jsonPath))continue
  const index=JSON.parse(readFileSync(jsonPath,'utf8'))
  if(!index.file||/\.webm$/i.test(index.file))continue
  const srcPath=join(soundDir,index.file)
  if(!existsSync(srcPath))continue
  jobs.push({kind:'pack',name,jsonPath,index,srcPath,dstPath:join(soundDir,`${name}.webm`),bitrate:PACK_BITRATE[name],channels:1})
 }

 // Optional music/freestyle conversion (only when --music is explicitly requested, since
 // tools/music/credits.mjs currently credits .mp3 files strictly).
 if(music){
  for(const sub of ['music','freestyle']){
   const dir=join(soundDir,sub)
   if(!existsSync(dir))continue
   for(const f of readdirSync(dir).filter(x=>x.endsWith('.mp3')).sort()){
    jobs.push({kind:'music',name:`${sub}/${f}`,srcPath:join(dir,f),dstPath:join(dir,f.replace(/\.mp3$/,'.webm')),bitrate:'128k',channels:2})
   }
  }
 }

 let encoded=0,cached=0,beforeBytes=0,afterBytes=0
 const queue=[...jobs],workers=Math.max(1,Math.min(queue.length,availableParallelism()))
 await Promise.all(Array.from({length:workers},async()=>{
  while(queue.length){
   const job=queue.shift()
   const srcSize=statSync(job.srcPath).size
   const wasCached=await encodeCached(backend,job.srcPath,job.dstPath,job.bitrate,job.channels)
   const dstSize=statSync(job.dstPath).size
   if(dstSize>=srcSize){
    rmSync(job.dstPath,{force:true})
    beforeBytes+=srcSize;afterBytes+=srcSize
    continue
   }
   encoded++
   if(wasCached)cached++
   beforeBytes+=srcSize
   if(job.kind==='pack'){
    if(replace){
     job.index.file=`${job.name}.webm`
     delete job.index.opus
     writeFileSync(job.jsonPath,JSON.stringify(job.index))
     rmSync(job.srcPath,{force:true})
     afterBytes+=dstSize
    }else{
     job.index.opus=`${job.name}.webm`
     writeFileSync(job.jsonPath,JSON.stringify(job.index))
     afterBytes+=srcSize+dstSize
    }
   }else{
    if(replace){rmSync(job.srcPath,{force:true});afterBytes+=dstSize}
    else afterBytes+=srcSize+dstSize
   }
  }
 }))

 const savedBytes=Math.max(0,beforeBytes-afterBytes)
 if(!quiet)console.log(`[audio-opus] ${backend.kind}: ${encoded}/${jobs.length} packs (${cached} cached), ${(beforeBytes/1e6).toFixed(2)} MB -> ${(afterBytes/1e6).toFixed(2)} MB (saved ${(savedBytes/1e6).toFixed(2)} MB)`)
 return {encoded,cached,beforeBytes,afterBytes,savedBytes,skipped:false,backend:backend.kind}
}

if(process.argv[1]&&resolve(process.argv[1])===resolve(new URL(import.meta.url).pathname)){
 const args=process.argv.slice(2)
 const dist=args.find(a=>!a.startsWith('--'))||'dist'
 const replace=!args.includes('--keep-fallback')
 const music=args.includes('--music')
 await encodeAudioOpus(dist,{replace,music})
}
