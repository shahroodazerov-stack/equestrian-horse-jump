// For cost-script.mjs and cost-start.mjs: the real game with a card that draws
// nothing, and the names of what a profile of it holds.
// Runs before the game. Shaders and pictures are real, drawing is not.
export function quiet(){
 const P=WebGL2RenderingContext.prototype,ask=P.getParameter
 for(const n of ['drawArrays','drawElements','drawRangeElements','drawArraysInstanced','drawElementsInstanced','clear','clearBufferfv','clearBufferiv','clearBufferuiv','clearBufferfi','blitFramebuffer','generateMipmap'])P[n]=()=>{}
 P.getParameter=function(k){return k===0x9246?'ANGLE (Counting card)':ask.call(this,k)}
 // How many shaders the driver has been asked for.
 const link=P.linkProgram;window.shaders_=0;P.linkProgram=function(p){window.shaders_++;return link.call(this,p)}
 const ext=P.getExtension;P.getExtension=function(n){const e=ext.call(this,n);if(e&&/multi_draw/.test(n))for(const k in e)if(typeof e[k]==='function')e[k]=()=>{};return e}
 const real=requestAnimationFrame.bind(window),frames=window.frames_=[]
 window.requestAnimationFrame=f=>real(t=>{const a=performance.now();try{f(t)}finally{frames.push([a,performance.now()-a,t])}})
}
// Runs in the page: into the saddle at a place, past the entrance.
export const ride=async([place,quality])=>{
  const [{app},{begin},{goHome},{stops,coursesAt,visit},{trails,landOf}]=await Promise.all(['/web/app/state.ts','/web/app/ride/ride.ts','/web/app/pages/home.ts','/content/circuit.ts','/content/country.ts'].map(f=>import(f)))
  // "Paris night" is Paris under its lamps, "Dublin rain" a wet day there, "Burghley" one of the landscapes.
  const night=/ night$/i.test(place),rain=/ rain$/i.test(place),want=place.replace(/ (night|rain)$/i,'').toLowerCase(),site=stops.findIndex(s=>s.city.toLowerCase().includes(want)),trail=site<0?trails.find(t=>landOf(t)?.name.toLowerCase().includes(want)):undefined;if(site<0&&!trail)throw Error('No place is called '+place)
  Object.assign(app.cfg,{quality,help:0,render:1,fps:0,reduced:false,mute:false,hud:0});app.audio.set(app.cfg)
  Object.assign(app,{lessonAt:-1,round:undefined,rehearsal:true,withGhost:false,wide:false,planned:undefined,rideStart:0,horse:0,course:trail??visit(coursesAt(site)[0],site,0,stops[site].sand,night,false,rain?{seed:1,hour:14,rain:.7,wet:.9,cloud:1,mist:.2,wind:[5,.6]}:undefined)})
  goHome();const old=app.run,from=performance.now();begin();window.app_=app
  const until=performance.now()+120000,next=()=>new Promise(r=>setTimeout(r,30))
  while(app.run===old||app.screen!=='riding'||app.startWait||app.presentation||app.opening){
   // The first picture of the place, before anybody walks in.
  if(app.run!==old&&!window.seen_&&window.frames_.at(-1)?.[0]>from&&app.screen==='riding')window.seen_=performance.now()-from
  if(performance.now()>until)throw Error('The ride does not begin: '+app.screen)
   if(app.screen==='pause')(await import('/web/app/flow.ts')).action('continue')
   await next()
  }
  return trail?landOf(trail).name:stops[site].city+(night?' at night':'')
 }
export const nameOf=k=>{const f=k.callFrame,u=f.url.replace(/^.*?127\.0\.0\.1:\d+\//,'').replace(/\?.*/,'').replace(/^node_modules\/\.vite[^/]*\/deps\//,'');return u?u+' '+(f.functionName||'(no name)')+':'+(f.lineNumber+1):f.functionName}
// Milliseconds by function: its own, and with all that it calls.
export function named(profile){
 const node=new Map(profile.nodes.map(k=>[k.id,k])),up=new Map();for(const k of profile.nodes)for(const j of k.children??[])up.set(j,k.id)
 const own=new Map(),all=new Map(),add=(m,k,t)=>m.set(k,(m.get(k)??0)+t)
 profile.samples.forEach((id,i)=>{const t=(profile.timeDeltas[i+1]??0)/1000;add(own,nameOf(node.get(id)),t);const seen=new Set();for(let j=id;j;j=up.get(j)){const w=nameOf(node.get(j));if(!seen.has(w)){seen.add(w);add(all,w,t)}}})
 return {own,all}
}
