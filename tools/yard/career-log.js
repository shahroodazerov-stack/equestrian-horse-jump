// For the pictures: a career of N rosettes over some seasons, with classes and
// times as the game writes them. Run as a step of evening.mjs:
//   "eval=$(sed s/MANY/40/ tools/yard/career-log.js)"
(()=>{
 const y=c.state,many=MANY,out=[];let at=0
 const kinds=['speed','clock','jumpoff','grandprix','phases'],rnd=n=>{const x=Math.sin(n*127.1+7.3)*43758.5453;return x-Math.floor(x)}
 for(let s=1;s<=9&&out.length<many;s++)for(const q of P.calendar(s).filter(q=>!P.places[q.place].land)){
  if(rnd(++at)<.35||out.length>=many)continue
  const k=kinds[Math.floor(rnd(at+50)*5)],n=[1,1,2,2,3,3,4,5,6,8][Math.floor(rnd(at+90)*10)],h=100+5*Math.floor(rnd(at+30)*8)+q.level*8-(q.level*8)%5
  out.push({s,w:q.week,p:q.place,l:q.level,k,h,o:rnd(at+11)<.7?y.horses[0].name:'Orion',n,of:42,f:n<4?0:4,t:Math.round(100*(k==='grandprix'||k==='jumpoff'?34+8*rnd(at):58+14*rnd(at)))/100,e:900,q:10,...(k==='grandprix'||k==='jumpoff'?{j:1}:{}),...(n<4?{c:1}:{})})
 }
 const last=out.length?out[out.length-1].s:1;c.season=Math.max(c.season,last+1);y.log=[...out,...y.log];return [out.length,last,y.log.length]
})()
