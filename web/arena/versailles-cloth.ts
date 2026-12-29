// The printed cloth of the Etoile Royale: one picture for all boards along the ring, the walls below the seats, the
// big sheets that close the ends of the stands, the foot of the screens and the gable of the glass house. Teal,
// petrol and a little pink in quarter circles, stripes and dots, as the summer of 2024 had it, with the name of the
// place where the name of the Games was.
import {rand} from '../mesh'
import {Cloths as Sheet,word,type Pen} from './real/cloth'

const teal='#1ba3a9',petrol='#157690',navy='#1a4872',royal='#285fa6',aqua='#8adbdc',pale='#cfe9ea',pink='#e7a9dc',lilac='#b9a5e2',white='#f4f7f7'
const W=4096,H=1024
// Where each picture lies: x, y, width, height in dots, and how many metres a strip is long before it begins again.
const at:Record<string,readonly [number,number,number,number,number]>={
 ring:[0,0,4096,248,32.2],wall:[0,252,4096,160,36.3],blue:[0,416,4096,56,38.4],plain:[0,416,4096,56,38.4],
 big:[0,480,1500,540,0],gable:[1510,480,720,300,0],name:[2240,480,1180,420,0],pink:[3430,480,200,150,0],aqua:[3640,480,200,150,0],desk:[3430,650,640,90,0],desks:[3430,744,640,90,0]}
// One square field of the pattern.
function motif(c:Pen,k:number,s:number,a:string,b:string,r:()=>number){
 c.fillStyle=a;c.fillRect(0,0,s,s);c.fillStyle=b
 const q=Math.floor(r()*4)*Math.PI/2;c.save();c.translate(s/2,s/2);c.rotate(q);c.translate(-s/2,-s/2);c.beginPath()
 if(k===0){c.moveTo(0,0);c.arc(0,0,s,0,Math.PI/2);c.fill()}
 else if(k===1){c.moveTo(0,0);c.arc(0,0,s,0,Math.PI/2);c.fill();c.fillStyle=a;c.beginPath();c.moveTo(0,0);c.arc(0,0,s*.5,0,Math.PI/2);c.fill()}
 else if(k===2)for(let i=0;i<5;i++)c.fillRect(0,s*(i+.25)/5,s,s*.1)
 else if(k===3)for(let i=0;i<5;i++)for(let j=0;j<5;j++){c.beginPath();c.arc(s*(i+.5)/5,s*(j+.5)/5,s*.045,0,7);c.fill()}
 else if(k===4){c.moveTo(0,s);c.lineTo(s*.5,0);c.lineTo(s,s);c.fill()}
 else if(k===5){c.arc(s*.5,s*.5,s*.34,0,7);c.fill();c.fillStyle=a;c.beginPath();c.arc(s*.5,s*.5,s*.17,0,7);c.fill()}
 else if(k===6){c.moveTo(0,0);c.lineTo(s,0);c.lineTo(0,s);c.fill()}
 c.restore()
}
function strip(c:Pen,h:number,ground:readonly string[],ink:readonly string[],every:number,r:()=>number){
 for(let x=0,i=0;x<W;i++){
  // Runs of pattern, a quiet field with the name between them.
  if(i%every===every-1){const w=h*4.6,g=ground[i%2];c.fillStyle=g;c.fillRect(x,0,w,h);word(c,'VERSAILLES',x+h*.45,h*.66,h*.33,white);x+=w}
  // Small squares, two one above the other, and now and then a big one among them.
  else{const n=3+Math.floor(r()*4);for(let k=0;k<n;k++){const big=r()<.22,s=big?h:h/2,A=ground[Math.floor(r()*ground.length)];for(let i=0;i<(big?1:4);i++){const b=ink[Math.floor(r()*ink.length)];c.save();c.translate(x+(i%2)*s,Math.floor(i/2)*s);motif(c,Math.floor(r()*7),s+.5,A,b===A?pale:b,r);c.restore()}x+=h}}
 }
}
// Cloth before the desks of the reporters: a dark blue hem with white kerchiefs, and under it one long run from aqua to lilac.
function hem(c:Pen,w:number,h:number,from:string,to:string,r:()=>number){
 const g=c.createLinearGradient(0,0,w,0);g.addColorStop(0,from);g.addColorStop(1,to);c.fillStyle=g;c.fillRect(0,0,w,h);c.fillStyle='#123f66';c.fillRect(0,0,w,h*.38)
 for(let x=w*.03;x<w;x+=w*(.09+.12*r())){const q=w*(.02+.03*r());c.fillStyle='rgba(236,240,246,.85)';c.beginPath();c.moveTo(x,h*.20);c.lineTo(x+q,h*(.38+.10*r()));c.lineTo(x+q*2.2,h*.22);c.lineTo(x+q,h*.30);c.fill()}
}
const art:Record<string,(c:Pen,w:number,h:number)=>void>={
 ring:(c,_,h)=>strip(c,h,[petrol,teal,royal,navy],[aqua,petrol,teal,royal,navy,teal,aqua,pale],2,rand(5)),
 wall:(c,_,h)=>strip(c,h,[navy,royal,petrol],[teal,aqua,royal,petrol,teal,lilac],3,rand(9)),
 blue:(c,w,h)=>{const r=rand(3);c.fillStyle='#0f5b88';c.fillRect(0,0,w,h);for(let i=0;i<16;i++){c.fillStyle=`rgba(${r()<.5?'255,255,255':'0,20,50'},${.05*r()})`;c.fillRect(i*w/16,0,w/16,h);c.fillStyle='rgba(220,240,250,.30)';c.fillRect(i*w/16,0,5,h);c.fillStyle='rgba(0,20,40,.30)';c.fillRect(i*w/16+5,0,4,h)}},
 big:(c,w,h)=>{
  c.fillStyle='#0f5b88';c.fillRect(0,0,w,h);c.fillStyle=aqua;c.beginPath();c.moveTo(0,h);c.arc(0,h,w*.44,-Math.PI/2,0);c.fill();c.fillStyle=pale;c.beginPath();c.moveTo(0,h);c.arc(0,h,w*.27,-Math.PI/2,0);c.fill();c.fillStyle=lilac;c.beginPath();c.moveTo(0,h);c.arc(0,h,w*.13,-Math.PI/2,0);c.fill()
  c.fillStyle='rgba(18,58,94,.55)';for(let i=0;i<7;i++)c.fillRect(w*.44,h*(.50+i*.075),w*.2,h*.034);word(c,'VERSAILLES',w*.955,h*.46,h*.125,white,.12,'right');word(c,'ÉTOILE ROYALE',w*.955,h*.60,h*.062,pale,.12,'right')
  for(let x=0;x<w;x+=w/7){c.fillStyle='rgba(225,240,250,.22)';c.fillRect(x,0,4,h);c.fillStyle='rgba(0,20,40,.22)';c.fillRect(x+4,0,3,h)}},
 gable:(c,w,h)=>{const g=c.createLinearGradient(0,0,w,0);g.addColorStop(0,'#1597a0');g.addColorStop(1,'#1c7fa6');c.fillStyle=g;c.fillRect(0,0,w,h);for(const s of [0,1])for(let i=0;i<4;i++){const q=c.createLinearGradient(s*w,0,s?w*.6:w*.4,0);q.addColorStop(0,'rgba(120,205,210,.85)');q.addColorStop(1,'rgba(60,170,190,0)');c.fillStyle=q;c.fillRect(s?w*.6:0,h*(.62+.095*i),w*.4,h*.045)}word(c,'VERSAILLES',w/2,h*.62,h*.17,white,.14,'center');word(c,'ÉTOILE ROYALE',w/2,h*.82,h*.09,pale,.14,'center')},
 name:(c,w,h)=>{c.fillStyle='#147c86';c.fillRect(0,0,w,h);c.fillStyle='#116a76';for(let i=0;i<14;i++)c.fillRect(0,h*i/14,w,h/28);c.fillStyle='rgba(124,207,212,.8)';c.fillRect(0,0,w,h*.035);word(c,'VERSAILLES',w/2,h*.60,h*.21,white,.16,'center')},
 pink:(c,w,h)=>{c.fillStyle=pink;c.fillRect(0,0,w,h);c.fillStyle='#fff';c.beginPath();c.arc(w*.5,h*.5,h*.30,0,7);c.fill();c.fillStyle=navy;c.beginPath();c.moveTo(w*.40,h*.36);c.lineTo(w*.64,h*.5);c.lineTo(w*.40,h*.64);c.fill()},
 desk:(c,w,h)=>hem(c,w,h,'#6fd0d2','#58bcc4',rand(11)),
 desks:(c,w,h)=>hem(c,w,h,'#8fd3dc','#d3a3d8',rand(12)),
 aqua:(c,w,h)=>{c.fillStyle=aqua;c.fillRect(0,0,w,h);c.save();motif(c,1,h,aqua,teal,rand(2));c.translate(h,0);motif(c,6,w-h,aqua,petrol,rand(4));c.restore()}
}
export class Cloths extends Sheet{constructor(low:boolean){super({wide:W,high:H,at,art,cut:['big','gable']},low)}}
