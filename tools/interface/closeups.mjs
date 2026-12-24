// The close pictures of assists, tack and controls (public/closeups), taken by the game itself.
//   node tools/interface/closeups.mjs [OUT_DIR] [name …]     DRAFT=1 small and quick
// No name: all of them. When horse, rider or light change, take them again and look at each.
// A picture is a view of tools/shoot/views.mjs: arena, tick, rider, and the lens as
// eye=ahead,up,side of the horse, the same for what it looks at, angle, depth of field.
// `line` draws the line of the course on the sand, `marks` the marks of the approach with
// the board at the fence.
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {plainPage,root,serve,start} from '../shoot/host.mjs'
import {parse} from '../shoot/views.mjs'
import {take} from '../shoot/lock.mjs'
const good=(tick,eye,site=8)=>`${site}:${tick}:0:calm:rider=good,1:eye=${eye}`,near=(left,eye,rider='1')=>`8:0:0:calm:ring=2:rider=near,${rider}:near=4,${left}:eye=${eye}`
const approach=near(7,'-4.6,3.2,2.2,3.4,.4,-2.0,40,0'),bend=good(1760,'-6,3.4,3.6,2.6,.55,-2.4,38,0'),over='3.4,.8,6,-1.35,1.9,-.3,25,.02'
export const pictures={
 // Assists
 set:{view:good(1900,'5.2,.8,2.6,0,1.35,.9,32,.02')},line0:{view:bend},line1:{view:bend,line:{to:60}},eye:{view:near(9,'.3,2.72,0,6,1,-1,42,0')},
 leg:{view:good(1262,'-1.5,.72,1.9,-.02,1.05,.27,13.5,.03')},hands:{view:good(1250,'-.3,2.25,1.8,.25,1.92,.05,12.6,.02')},turn:{view:good(2050,'-3.2,3.6,-2.4,.6,1.15,-.1,30,.02')},
 seat0:{view:near(.5,over)},seat1:{view:near(.5,over,'1,22')},marks0:{view:approach},marks1:{view:approach,marks:true},
 // Tack
 bit:{view:good(1250,'2.1,1.75,1.35,1.12,1.555,.10,15.5,.02')},leathers:{view:good(1262,'-.2,1,2.2,-.12,1.2,.15,26,.015')},spurs:{view:good(1255,'-1.25,.95,.95,-.03,1.09,.37,9.5,.014')},studs:{view:good(1238,'-1.2,.3,1.6,.14,.13,.035,13,.02',0)},
 // Controls
 reins:{view:good(1230,'2.3,2.12,1.1,-.13,1.98,.15,15.4,.03')},legleft:{view:good(1262,'-1.5,.72,-1.9,.42,1.05,-.27,15,.03')},lead:{view:good(1900,'4.2,.35,1.3,.2,.72,.52,24,.02')},
 gaits:{view:good(1900,'1.8,.7,5.8,-1.05,1.3,0,31,.02')},gate:{view:good(20,'4.6,1.3,3.6,.1,1.35,1.2,30,.02')},camera:{view:near(.5,'9,1.1,-3.6,.4,1.7,2.7,25,.02')},above:{view:near(1,'-14,7,9,3,.6,-6,32,0')}
}
const draft=process.env.DRAFT==='1',W=draft?960:2560,H=draft?540:1440,[out=root+'/public/closeups',...only]=process.argv.slice(2),names=only.length?only:Object.keys(pictures)
// In the page: the last picture's arguments and its lens, so that line and marks can be laid into it.
const listen=()=>{
 const draw=view.draw,lend=view.lend
 view.draw=(...a)=>{window.last=a;return draw(...a)};view.lend=(e,...r)=>{if(e)window.lens=e;return lend(e,...r)}
 window.lay=async({ring,line,marks})=>{
  const s=last[0],{tracks}=await import('/content/circuit.ts'),c=ring===undefined?(await import('/content/courses.ts')).schooling:tracks[ring];let drawn,board
  if(line){
   const L=await import('/web/interface/before-line.ts'),e=lens.matrixWorld.elements,q=lens.position,stand={at:[q.x,q.y,q.z],to:[q.x-e[8]*9,q.y-e[9]*9,q.z-e[10]*9],fov:lens.fov}
   let i=0;c.route.forEach((w,k)=>{if(Math.hypot(w[0]-s[1],w[1]-s[2])<Math.hypot(c.route[i][0]-s[1],c.route[i][1]-s[2]))i=k})
   drawn=L.courseLine(c,c.route.slice(i+2,i+line.to),stand,{w:innerWidth,h:innerHeight},(view.scene.userData.white??1)*2.2);view.scene.add(drawn.mesh);drawn.draw(1)
  }
  if(marks){
   const {approach}=await import('/web/stride.ts'),near=approach(c,s);for(let i=0;i<30;i++)view.takeOff(c,s,near,.05)
   const g=c.g[s[20]],[du,dv]=g.d,side=g.w/2+.62,u=g.p[0]+dv*side,v=g.p[1]-du*side,wing=Math.max(1.32,g.h+.06),V=lens.position.constructor,on=h=>{const q=new V(u,h,-v).project(lens);return [(q.x*.5+.5)*innerWidth,(.5-q.y*.5)*innerHeight]}
   board={foot:on(wing),top:on(wing+.62),num:g.num}
  }
  const e=lens.matrixWorld.elements,q=lens.position;lend(lens,{focus:Math.hypot(q.x-s[1],q.z+s[2]),aperture:.004});for(let i=0;i<6;i++)again()
  const url=document.querySelector('canvas').toDataURL('image/jpeg',.97)
  if(marks)for(let i=0;i<30;i++)view.takeOff(c,s,undefined,.2)
  drawn?.dispose();lend();return {url,board}
 }
}
const quiet=t=>{if(!/feature\.ts|font|OTS|WebSocket|websocket/.test(t))console.log(t)}
mkdirSync(out,{recursive:true})
const free=await take(()=>console.log('waiting for the render lock')),browser=await start(),{vite,base}=await serve(quiet,Number(process.env.PORT||5198))
try{
 const p=await plainPage(browser,base,{width:W,height:H},quiet),dark=await browser.newPage({viewport:{width:W,height:H}});await p.evaluate(listen)
 const font=readFileSync(root+'/node_modules/@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2').toString('base64')
 for(const name of names){
  const q=pictures[name],t=Date.now();if(!q)throw Error('No picture is called '+name)
  const {o}=parse(name+'@'+q.view),r=await p.evaluate(([o,way])=>window.shoot(o,way),[o,{W,H,rich:true,low:false,draft:false,frames:draft?1:6,pace:2,times:0}])
  const more=q.line||q.marks?await p.evaluate(a=>window.lay(a),{ring:o.ring,line:q.line,marks:q.marks}):undefined,b=more?.board,k=W/2560
  // The number board on its stick, as marker.ts sets it over the fence.
  const plate=b?`<div style="position:absolute;left:${b.foot[0]}px;top:${Math.min(b.top[1],b.foot[1]-H*.034)}px"><i style="position:absolute;left:${-2*k}px;width:${4*k}px;height:${b.foot[1]-Math.min(b.top[1],b.foot[1]-H*.034)}px;background:#fff"></i><b style="position:absolute;left:${-2*k}px;background:#fff;color:#0b0c0d;font:760 ${56*k}px/1 A;font-stretch:80%;padding:${10*k}px ${22*k}px ${9*k}px;min-width:${44*k}px;text-align:center;border-right:${11*k}px solid #c8102e">${b.num}</b></div>`:''
  await dark.setContent(`<style>@font-face{font-family:A;src:url(data:font/woff2;base64,${font});font-weight:100 900;font-stretch:62% 125%}body{margin:0}img{position:absolute;width:${W}px}</style><img src="${more?.url??'data:image/png;base64,'+r.png}">${plate}`)
  await dark.evaluate(()=>Promise.all([document.fonts.ready,document.images[0].decode()]))
  const png=(await dark.screenshot()).toString('base64')
  const webp=await dark.evaluate(async png=>{const i=new Image();i.src='data:image/png;base64,'+png;await i.decode();const c=document.createElement('canvas');c.width=i.width;c.height=i.height;c.getContext('2d').drawImage(i,0,0);return c.toDataURL('image/webp',.82).split(',')[1]},png)
  writeFileSync(`${out}/${name}.webp`,Buffer.from(webp,'base64'));console.log(name,((Date.now()-t)/1000).toFixed(0)+' s',Math.round(webp.length*.75/1024)+' KB')
 }
}finally{await browser.close();await vite.close();await free()}
process.exit(0)
