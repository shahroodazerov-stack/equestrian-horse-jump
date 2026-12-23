// A sheet of twelve pictures over one stride or one jump, seen from the side by
// a camera that travels with the horse, as Muybridge had it.
//   npx tsx tools/shoot/stride.mjs OUT.png canter        trot, canter, gallop, jump (the
//                                                      ride of shoot.mjs walks for less than a stride)
//   FILM=1 npx tsx tools/shoot/stride.mjs OUT.png canter  writes OUT.mp4 as well, at half speed
// VIEW=behind or quarter looks from where the player does (viewpoints 9 and 10),
// VIEW=hocks follows low behind the hind feet.
// AT=-.1,0,.3 takes these seconds, from the take-off on in a jump, from the first
// foot on otherwise. FORM=deep, long, tired or over draws a jump that went wrong.
// STYLE=0 to 5 moves this horse as one of the six moves, see web/horse/style-table.ts.
// KEEP=dir leaves the single pictures there.
// N=12 pictures, SIDE=left looks from the other side, W and H size of one picture,
// LENS=metres,height,field of view, BASE as in shoot.mjs, LOW=1 the lightest picture. Every picture takes three
// seconds after a start of half a minute. Run it through flock /tmp/render.lock.
import {execFileSync,spawnSync} from 'node:child_process'
import {mkdtempSync,readFileSync,writeFileSync,mkdirSync,rmSync} from 'node:fs'
import {dirname,join} from 'node:path'
import {tmpdir} from 'node:os'
import {chromium} from 'playwright'
import {Run} from '../../web/run.ts'
import {empty} from '../../web/sim.ts'
import {schooling} from '../../content/courses.ts'
import {trails} from '../../content/country.ts'
import {styles} from '../../web/horse/style-table.ts'

const [out='stride.png',what='canter']=process.argv.slice(2),n=Number(process.env.N||12),W=Number(process.env.W||480),H=Number(process.env.H||360),film=process.env.FILM==='1'
const [far,high,fov]=(process.env.LENS||(what==='jump'?'9,1.35,27':'8.5,1.2,21.5')).split(',').map(Number),side=process.env.SIDE==='left'?-1:1
const eye={behind:'-4.6,2.1,.25,1,1.25,0,30',quarter:'-3.4,1.9,2.3,-.2,1.2,0,34',hocks:'-6.2,1.5,.2,0,.85,0,23'}[process.env.VIEW]??`.12,${high},${side*far},.12,${high},0,${fov}`
const wasm=new WebAssembly.Module(readFileSync('public/ride.wasm'))
// The same rides that shoot.mjs shows, so that a tick means the same moment.
let site=0,run
if(what==='gallop'){
 site=202;const c=trails[2];run=new Run(wasm,c,0,0)
}else{
 const ride=JSON.parse(readFileSync('public/rounds.json','utf8')).find(r=>r.id==='balanced');ride.c=schooling;ride.version=14
 run=new Run(wasm,schooling,0,ride.help,0,0,ride)
}
// Find the first steady, straight stride of the gait, from the first foot that
// lands after the moment in the air, or the first jump from its last stride on.
const want={walk:1,trot:2,canter:3,gallop:4}[what],states=[],at=k=>states[Math.round(k)-1];let from=0,to=0
const limit=site?120*20:run.rec.ticks
while(!run.finished&&run.s[0]<limit&&(!to||states.length<to)){
 const m=empty();if(site){m[6]=0;if(run.s[0]<4)m[5]=1;m[1]=.12}
 run.step(m);const s=run.s.slice(),last=states.at(-1);states.push(s)
 if(!last||to)continue
 if(what==='jump'){
  if(s[19]>=0&&last[19]<0)from=s[0]-20
  if(from&&s[19]<0&&last[19]>=0)to=s[0]+52
  continue
 }
 const foot=want>2&&s[8]<0?4:1,strike=(s[15]&foot)&&!(last[15]&foot)
 const calm=s[6]===want&&s[19]<0&&Math.abs(s[32])<.12&&(want<3||s[21]>7)&&(!from||Math.abs(s[4]-at(from)[4])<.08)
 if(!calm){from=0;continue}
 if(strike){if(from)to=s[0];else from=s[0]}
}
if(!to)throw Error('No steady '+what+' in this ride')
const length=to-from
console.log(what,'ticks',from,'to',to,(length/120).toFixed(2)+' s',at(from)[4].toFixed(2)+' m/s')
const dir=mkdtempSync(join(tmpdir(),'stride-')),feet=['LH','LF','RH','RF']
const step=film?4:length/n,count=film?Math.round(length*(what==='jump'?1:2)/step):n
const given=process.env.AT?.split(',').map(t=>Math.round(from+(what==='jump'?20:0)+120*t))
const ticks=given??Array.from({length:count},(_,i)=>Math.round(from+i*step))
// The pair keeps how a jump went and how its horse moves in userData.way of its root.
const set={...(process.env.FORM?{form:{deep:0,long:0,tired:0,over:0,[process.env.FORM]:1}}:{}),...(process.env.STYLE?{manner:styles[Number(process.env.STYLE)]}:{})}
const first=process.env.FORM||process.env.STYLE?[`first@${site}:${ticks[0]}:0`]:[],ask=first.length?{ASK:`(()=>{let n=0;view.scene.traverse(o=>{if(o.userData.way){Object.assign(o.userData.way,${JSON.stringify(set)});n++}});return n})()`}:{}
execFileSync('node',['tools/shoot/shoot.mjs',dir,...first,...ticks.map((t,i)=>`${String(i).padStart(3,'0')}@${site}:${t}:0:eye=${eye},.001`)],
 {stdio:['ignore','ignore','inherit'],env:{...process.env,...ask,W:String(W),H:String(H),FRAMES:'1'}})
mkdirSync(dirname(out),{recursive:true})
if(film)spawnSync('ffmpeg',['-y','-loglevel','error','-framerate','15','-i',join(dir,'%03d.png'),'-vf','scale=trunc(iw/2)*2:trunc(ih/2)*2','-pix_fmt','yuv420p','-crf','18',out.replace(/\.png$/,'.mp4')],{stdio:'inherit'})
const pick=film&&!given?Array.from({length:n},(_,i)=>Math.round(i*length/n/step)).filter(i=>i<count):ticks.map((_,i)=>i)
const cells=pick.map(i=>{
 const t=ticks[i],s=at(t),down=feet.filter((_,k)=>s[15]>>k&1)
 return `<figure><img src="data:image/png;base64,${readFileSync(join(dir,String(i).padStart(3,'0')+'.png'),'base64')}"><figcaption>${what==='jump'?((t-from-20)/120).toFixed(2)+' s':Math.round((t-from)/length*100)+' %'} <b>${down.join(' ')||'in the air'}</b></figcaption></figure>`
})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/opt/pw-browsers/chromium',args:['--no-sandbox']}),cols=4
const page=await browser.newPage({viewport:{width:W*cols,height:(H+22)*Math.ceil(cells.length/cols)}})
await page.setContent(`<style>body{margin:0;display:flex;flex-wrap:wrap;background:#111;color:#ddd;font:15px/22px sans-serif}figure{margin:0;width:${W}px}img{display:block;width:${W}px;height:${H}px}figcaption{padding-left:8px}</style>`+cells.join(''))
writeFileSync(out,await page.screenshot());await browser.close()
if(process.env.KEEP){mkdirSync(process.env.KEEP,{recursive:true});for(const i of pick)writeFileSync(join(process.env.KEEP,String(i).padStart(2,'0')+'.png'),readFileSync(join(dir,String(i).padStart(3,'0')+'.png')))}
rmSync(dir,{recursive:true})
console.log(out)
