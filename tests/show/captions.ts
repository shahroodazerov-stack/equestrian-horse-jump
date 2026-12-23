// The captions over a still of the game, with every sign of the HUD lit at once
// and a clock that is only a number. ?t= stops it at a second, ?play runs it,
// ?case= picks a line below, ?bar shows the bar of a replay.
import '../../web/style.css'
import {Captions} from '../../web/show/captions'
import {seconds,type Said,type Voice} from '../../web/show/commentary'
import {en} from '../../web/show/lines/en'
const q=new URLSearchParams(location.search),rate=120
const talk:[Voice,string,Said['group']][]=[
 ['caller','Silver Heron and Mackenzie Vandeveer, the pair for the United States.','who'],
 ['expert','Tell a gelding, ask a mare, discuss it with a stallion. This one is for discussing.','pair'],
 ['caller','Down.','rail'],
 ['expert','She came round on the inside shoulder. You will not get the hind legs out of the way like that.','why'],
 ['caller','And 9, was that the horse or the rider?','later'],
 ['expert','The rider, that one. She asked before he was there.','later'],
 ['caller','Clear, and into the lead. 42.34.','end']
]
let at=0;const said:Said[]=talk.map(([voice,text,group],i)=>{const s:Said={id:'t'+i,voice,text,at,until:at+Math.round(seconds(text)*rate),group,on:'clear',gate:1};at=s.until+(i===4?30:150);return s})
const bar=q.has('bar')?'<div class="ride-ui"><div class="inline"><b>Clear</b><span class="push">1.00×</span></div><div class="track"><input type="range"></div><div class="inline"><button class="iconbtn">II</button></div></div>':''
document.querySelector('#ui')!.innerHTML=bar+`<div class="hud" id="hud">${q.has('card')?'<div id="card" style="animation:none"><b>Hamburg</b><span>Hanseatic Derby</span></div>':''}
 <div id="note">${q.has('note')?'Hold the canter to the first fence.':''}</div><div id="rating" style="opacity:1"><b>Deep</b><span>31 cm</span></div>
 <div id="prompt"><div id="cue" class="ready"><kbd>Space</kbd>Jump</div><div id="bar"><i style="--v:62%"></i></div></div>
 <div class="strap"><span class="who"><b>Mackenzie Vandeveer</b><small>Silver Heron</small></span><span class="pens"><b>4</b></span><span class="time" style="--spent:.6"><b>58.31</b></span><span class="tagline"><small>To beat</small><b>42.34</b></span></div>
 <div id="caption">${q.has('sound')?'Rail falls':''}</div><canvas id="radar" width="258" height="323" style="background:#0b100d8c"></canvas></div>
 <div class="touch"><div><button>◀</button><button>▶</button></div><div><button>Slow</button><button>Go</button></div><div><button data-held="jump">Jump</button><button>Collect</button></div></div>`
if(q.has('hc'))document.body.classList.add('hc')
const captions=new Captions(en.voices);captions.attach(document.querySelector('#hud')!)
const mid=(s:Said)=>s.at+(s.until-s.at)*(Number(q.get('in')??.4)),fixed=q.has('case')?mid(said[+q.get('case')!]):Number(q.get('t')??1)*rate
const began=performance.now();const frame=()=>{captions.step(said,q.has('play')?(performance.now()-began)/1000*rate%at:fixed);requestAnimationFrame(frame)};frame()
document.fonts.ready.then(()=>document.body.dataset.ready='1')
Object.assign(window,{captions,said,Captions})
