// The album as it is shown and saved: a black page, one large picture to a page, a date, a place and
// one figure in small type beside it. It is drawn on a canvas, on the page of the game and
// in the file that is saved by the same hand, so what is posted is what was seen.
//
//   paint(g,w,h,page,least)   draws one page into w by h. `least` is the smallest type
//
// All measures are those of a page of 1920 by 1080 and shrink with it. In a tall window
// the picture stands above the words.
import type {Words} from './words'

export type Picture={image:CanvasImageSource,w:number,h:number,
 // Where the horse is, as a share of the width. A print has it in the middle.
 at:number,print:boolean}
export type Page={key:string,i:number,n:number,words:Words,foot:string,picture?:Picture,strip?:Picture[]}
type Box=[x:number,y:number,w:number,h:number]
const ink='#ffffff',soft='#b9bdc2',hair='#ffffff2e',red='#d61f2c',paper='#0a0c12'
const face="'Saira Variable',Arial,sans-serif"
type Type={size:number,weight?:number,width?:'normal'|'expanded'|'condensed'|'semi-condensed',colour?:string,right?:boolean,close?:number}
type G=CanvasRenderingContext2D
// A new font forgets how wide the last one was, and the browser does not look again if it is
// told the same width twice. So it is told twice, and differently.
const set=(g:G,t:Type,size=t.size)=>{const k=g as G&{fontStretch:string,letterSpacing:string};g.font=`${t.weight??470} ${size.toFixed(2)}px ${face}`;k.fontStretch='normal';k.fontStretch=t.width??'normal';k.letterSpacing=((t.close??0)*size).toFixed(2)+'px';g.fillStyle=t.colour??ink;g.textAlign=t.right?'right':'left';g.textBaseline='alphabetic'}
const wide=(g:G,s:string,t:Type,size=t.size)=>{set(g,t,size);return g.measureText(s).width}
// The largest size up to the one that is asked for in which the words fit into `room`.
const fit=(g:G,s:string,t:Type,room:number)=>{const n=wide(g,s,t);return n>room?t.size*room/n:t.size}
function put(g:G,s:string,x:number,y:number,t:Type,room=Infinity):number{const size=room<Infinity?fit(g,s,t,room):t.size;set(g,t,size);g.fillText(s,x,y);return size}
// A figure as a printer sets it: the ending of a place small and raised, a unit small on the
// line. `measure` only asks how wide it is.
function figured(g:G,s:string,x:number,y:number,t:Type,size:number,measure=false):number{
 const [,main,end,unit]=/^(.*?\d)(st|nd|rd|th)?([\s\u00a0][ms])?$/.exec(s)??['',s],tail=end??unit?.trim(),less=size*(end?.4:.46),n=wide(g,main,t,size)
 if(!measure){set(g,t,size);g.fillText(main,x,y)}
 if(!tail)return n
 const small={...t,close:-.01,weight:760},gap=size*(end?.01:.09),up=end?size*.42:0,w=wide(g,tail,small,less)
 if(!measure){set(g,small,less);g.fillText(tail,x+n+gap,y-up)}
 return n+gap+w
}
const fitFigure=(g:G,s:string,t:Type,room:number)=>{const n=figured(g,s,0,0,t,t.size,true);return n>room?t.size*room/n:t.size}
// Lines that break between words. Gives back where the next one would stand.
function lines(g:G,s:string,x:number,y:number,t:Type,room:number,step=1.32):number{
 const words=s.split(' ');let line=''
 for(const w of words){const next=line?line+' '+w:w;if(line&&wide(g,next,t)>room){set(g,t);g.fillText(line,x,y);y+=t.size*step;line=w}else line=next}
 if(line){set(g,t);g.fillText(line,x,y);y+=t.size*step}
 return y
}
// If a print has to be cut in height it loses more of the rails than of the sky over the helmet.
function lay(g:G,p:Picture|undefined,[x,y,w,h]:Box){
 if(!p)return
 const k=Math.max(w/p.w,h/p.h),sw=w/k,sh=h/k,sx=Math.max(0,Math.min(p.w-sw,p.w*p.at-sw/2)),sy=(p.h-sh)*(p.print?.3:.62)
 g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(p.image,sx,sy,sw,sh,x,y,w,h)
}
const rule=(g:G,x:number,y:number,w:number)=>{g.fillStyle=hair;g.fillRect(x,Math.round(y),w,1)}

// Along the foot of the last page lie his own pictures, and those of the places only where
// there are hardly any.
const picked=(l:readonly Picture[])=>{const own=l.filter(p=>p.print);return own.length>2?own:[...l]}
// How far the words stand from the edge. The keys under the page stand on the same line.
export const marginOf=(w:number,h:number)=>w<h?w*.062:Math.max(56*Math.min(w/1920,h/1080),18)
export function paint(g:G,w:number,h:number,q:Page,least=0){
 const tall=w<h,k=tall?w/780:Math.min(w/1920,h/1080),px=(n:number)=>Math.max(n*k,Math.min(least,n)),d=q.words
 g.fillStyle=paper;g.fillRect(0,0,w,h)
 const name:Type={size:px(44),weight:840,width:'expanded',close:-.02},date:Type={size:px(26)},small:Type={size:px(25),width:'semi-condensed'},unit:Type={size:px(31),weight:640,width:'semi-condensed'},note:Type={size:px(19),width:'semi-condensed',colour:soft}
 // The figure is red where something fell or somebody stopped.
 const figure:Type={size:px(tall?170:168),weight:800,close:-.035,colour:['cost','out','fell'].includes(q.key)?red:ink}
 const m=marginOf(w,h),bottom=h-Math.max(44*k,16)
 // What stands under every page: whose book it is, and its number.
 const foot=(x:number,room:number)=>{put(g,q.foot,x,bottom,note,room*.8);put(g,String(q.i+1),x+room,bottom,{...note,right:true,colour:ink})}
 const head=(x:number,y:number,room:number)=>{let at=y+date.size*.8;if(d.when){put(g,d.when,x,at,date,room);at+=name.size*1.12}if(d.where)put(g,d.where.toLocaleUpperCase('en'),x,at,name,room);return at}
 const story=(x:number,y:number,room:number,to:number)=>{
  let at=y
  if(d.big){const size=fitFigure(g,d.big,figure,room);figured(g,d.big,x-size*.035,at,figure,size);at+=unit.size*1.5}
  if(d.unit)at=lines(g,d.unit,x,at,unit,room,1.16)+small.size*.42
  for(const l of d.lines)at=lines(g,l,x,at,small,room)+small.size*.3
  if(d.credit&&at+note.size<to){put(g,d.credit,x,at+=note.size*1.2,note,room);if(d.fence&&(at+=note.size*1.4)<to){
   // One word on a line of its own looks like a mistake, so a little too long is set smaller.
   if(fit(g,d.fence,note,room)>note.size*.85)put(g,d.fence,x,at,note,room);else lines(g,d.fence,x,at,note,room)}}
 }
 if(q.key==='sum'||q.key==='count'){numbers();return}
 if(q.key==='cover'||q.key==='horse'){front();return}
 if(tall){
  const low=h*.76,room=w-2*m,ph=Math.min(w*.88,h*.48),over=q.i%2===0,top=over?0:m+date.size+name.size*1.9
  if(over){lay(g,q.picture,[0,0,w,ph]);const y=head(m,ph+m,room);story(m,Math.max(y+figure.size*1.02,low),room,bottom-note.size*2.2)}
  else{head(m,m,room);lay(g,q.picture,[0,top,w,ph]);story(m,Math.max(top+ph+figure.size*.98,low),room,bottom-note.size*2.2)}
  foot(m,room);return
 }
 const col=Math.max(420*w/1920,Math.min(236,w*.32)),room=col-m-Math.max(40*k,16)
 if(q.picture&&!q.picture.print&&q.i%2){
  // The photograph of a place is wide: it goes from edge to edge, and the words under it.
  const ph=h-Math.max(232*k,118),y=ph+(h-ph)*.42,a=m,b=w*.29,c=w*.5
  lay(g,q.picture,[0,0,w,ph]);put(g,d.when,a,y,date);put(g,d.where.toLocaleUpperCase('en'),a,y+name.size*1.12,name,b-a-m*.5)
  if(d.big){const size=Math.min(fitFigure(g,d.big,figure,c-b-m*.6),(h-ph)*.55);figured(g,d.big,b,ph+(h-ph)*.5+size*.36,figure,size)}
  let at=y;if(d.unit){put(g,d.unit,c,at,unit,w*.26);at+=small.size*1.5}for(const l of d.lines){put(g,l,c,at,small,w-c-m-w*.12);at+=small.size*1.34}
  if(d.credit)put(g,d.credit,w-m,bottom-note.size*1.4,{...note,right:true},w*.2)
  put(g,q.foot,w-m-note.size*2,bottom,{...note,right:true},w*.2);put(g,String(q.i+1),w-m,bottom,{...note,right:true,colour:ink});return
 }
 // A day that went wrong has white all round its picture. The others go over three edges,
 // once at the right and once at the left.
 const inset=['cost','out','fell'].includes(q.key),left=inset||q.i%2===0,x=left?m:w-col+Math.max(40*k,16)
 lay(g,q.picture,inset?[col,m*1.3,w-col-m*1.3,h-m*2.6]:left?[col,0,w-col,h]:[0,0,w-col,h])
 head(x,m*.9,room);story(x,h*.56,room,bottom-note.size*2);foot(x,room)

 // The front: the name over the whole width and the picture under it. In a tall window the
 // name breaks, so that it is as large as the page is wide.
 function front(){
  const cap:Type={size:tall?px(300):h*.2,weight:840,width:'expanded',close:-.035},text=d.big.toLocaleUpperCase('en'),cut=tall?text.lastIndexOf(' '):-1,parts=cut>0?[text.slice(0,cut),text.slice(cut+1)]:[text]
  const size=Math.min(...parts.map(s=>fit(g,s,cap,w-2*m)),tall?h*.13:cap.size);let y=m*1.05+size*.72
  for(const [n,s] of parts.entries()){set(g,cap,size);if(n)y+=size*.86;g.fillText(s,m-size*.07,y)}
  const season={...unit,size:px(q.key==='cover'?tall?52:44:tall?40:31)}
  if(tall){
   const top=y+m*.9,room=w-2*m,ph=Math.min(w*.84,h*.46);lay(g,q.picture,[0,top,w,ph]);let at=top+ph+m*1.5
   if(d.when){put(g,d.when,m,at,date,room);at+=unit.size*1.5}
   if(d.unit)at=lines(g,d.unit,m,at+season.size*.3,season,room)+small.size*.2
   for(const l of d.lines)at=lines(g,l,m,at,small,room)
   if(d.list)shows(m,at+small.size*.6,room,bottom-note.size*2.4);if(d.credit)put(g,d.credit,m,bottom,note,room);return
  }
  const top=y+Math.max(52*k,16),ph=h-top,pw=Math.min(w-m-Math.max(420*w/1920,150),ph*1.62),x=w-pw,room=x-2*m
  lay(g,q.picture,[x,top,pw,ph]);let at=top+date.size*.75
  if(d.when){put(g,d.when,m,at,date,room);at+=unit.size*1.5}
  if(d.unit)at=lines(g,d.unit,m,at+(d.when?0:unit.size*.35),season,room)+small.size*.3
  for(const l of d.lines)at=lines(g,l,m,at,small,room)+small.size*.3
  if(d.list)shows(m,at+small.size,room,bottom-note.size*3)
  if(d.credit)lines(g,d.credit,m,bottom,note,room)
 }
 // Where he rode that year, as the back of a programme has it: the day and the place. It ends
 // at `to`, in one column if there is room and otherwise in two.
 function shows(x:number,from:number,room:number,to:number){
  const l=d.list!,type={...small,size:Math.max(px(21),Math.min(least,21))},step=type.size*1.36,cols=l.length*step>to-from?2:1,rows=Math.ceil(l.length/cols),each=room/cols
  if(rows*step>to-from+step)return
  const wideOf=Math.max(...l.map(([when])=>wide(g,when,type)))+type.size*.9
  for(const [i,[when,where]] of l.entries()){const a=x+Math.floor(i/rows)*each,y=to-(rows-1-i%rows)*step;put(g,when,a,y,{...type,colour:soft});put(g,where,a+wideOf,y,type,each-wideOf-type.size*.4)}
 }
 // The last page: five numbers, those of the year before beside them, and all the pictures
 // of the book small along the lower edge. A horse has too few of them for that: beside its
 // numbers stands the last one of it, over half of the page.
 function numbers(){
  const rows=d.rows??[],title:Type={size:tall?px(74):px(92),weight:840,width:'expanded',close:-.03},half=q.key==='count'&&!tall&&!!q.picture,wt=half?w*.54:w,strip=half?[]:picked(q.strip??[]).slice(0,tall?6:7),each=strip.length?tall?w/3:w/strip.length:0,deep=strip.length?tall?Math.ceil(strip.length/3)*each/1.5:Math.min(each/1.5,h*.24):0,foot_=h-deep
  const y=m*(tall?1.3:1.1)+title.size*.74;put(g,d.unit.toLocaleUpperCase('en'),m,y,title,wt-2*m)
  const two=rows.some(r=>r[2]),a=tall?w*.44:half?wt*.5:w*.335,b=tall?w*.79:w*.66,top=y+(tall?m*1.2:44*k),end=foot_-(tall?m*2.4:Math.max(118*k,40)),step=(end-top-(two?note.size*1.6:0))/rows.length
  let at=top;if(two&&d.before){put(g,d.before,b,at+note.size,note);at+=note.size*1.6}
  const big:Type={size:Math.min(step*.74,px(tall?58:84)),weight:800,close:-.03},then:Type={size:Math.min(step*.42,px(tall?34:46)),width:'semi-condensed',colour:soft},what:Type={size:px(tall?25:29),width:'semi-condensed'}
  for(const [t,now,was] of rows){rule(g,m,at,wt-2*m);const base=at+step*.5+big.size*.35;put(g,t,m,base,what,a-m*1.4);figured(g,now,a,base,big,Math.min(big.size,fitFigure(g,now,big,(two?b:wt-m)-a-m*.5)));if(was)put(g,was,b,base,then,w-m-b);at+=step}
  rule(g,m,at,wt-2*m)
  if(half)lay(g,q.picture,[wt,0,w-wt,h])
  const x=foot_-(tall?m*.9:Math.max(44*k,14)),end_=d.lines[0]??'';if(end_)put(g,end_,m,x,{...unit,size:px(tall?28:31)},wt-2*m-note.size*2.5);put(g,String(q.i+1),wt-m,x,{...note,right:true,colour:ink})
  strip.forEach((p,i)=>lay(g,p,tall?[(i%3)*each,foot_+Math.floor(i/3)*each/1.5,each,each/1.5]:[i*each,foot_,each,deep]))
 }
}
