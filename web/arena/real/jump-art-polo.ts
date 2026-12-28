// The prints of the fences in Barcelona: the crest on the boards of the club, the pavement tile of the city, broken tiles,
// and the marks of a baker, a brewer, a cellar, a newspaper and the timekeeper. All firms are of this game.
import {disc,horse,poly,ring,sans,say,tour,type Cell,type Firm,type Pen} from './jump-art'
const {PI,sin,cos}=Math
type Shards=(c:Pen,r:()=>number,n:number,ink:(x:number,y:number)=>string)=>void
const serif='700 SIZE Besley,Georgia,serif'
// Four petals round a disc, in relief: the tile that lies on the pavements of the city.
const flower=(c:Pen,x:number,y:number,s:number,ground:string,leaf:string)=>{
 c.fillStyle=ground;c.fillRect(x,y,s,s);for(let i=0;i<4;i++){const a=PI/4+i*PI/2,X=x+s*(.5+.255*cos(a)),Y=y+s*(.5+.255*sin(a));disc(c,leaf,X,Y,s*.185)}disc(c,ground,x+s/2,y+s/2,s*.17);disc(c,leaf,x+s/2,y+s/2,s*.095)
}
export function polo(o:Firm,shards:Shards):Record<string,Cell>{
 const {town,accent}=o,{dial,ring:mark_,name:plate,band,bandTown}=tour(o)
 return {
  dial,ring:mark_,band:[0,1,3,1,band[4]],bandTown:[0,0,3,1,bandTown[4]],name:[6,7,1,1,plate[4]],
  // The arms that a club of 1897 would have: a shield in two halves, two mallets across it, a ball at their foot.
  club:[0,2,2,4,c=>{
   c.fillStyle='#131416';c.fillRect(0,0,1,2);const g='#b99a62',R=.29,y=1.36;disc(c,'#f1ead8',.5,y,R+.035);disc(c,'#7c1f36',.5,y,R);c.save();c.beginPath();c.rect(.5,0,.5,2);c.clip();disc(c,'#1d2c55',.5,y,R);c.restore();ring(c,g,.014,.5,y,R)
   for(const e of [-1,1]){c.strokeStyle='#f1ead8';c.lineWidth=.026;c.lineCap='round';c.beginPath();c.moveTo(.5-e*.22,y+.24);c.lineTo(.5+e*.20,y-.17);c.stroke();c.lineWidth=.058;c.beginPath();c.moveTo(.5+e*.125,y-.215);c.lineTo(.5+e*.245,y-.135);c.stroke()}disc(c,'#f1ead8',.5,y-.13,.036);say(c,'P',.5,y+.16,.15,'#f1ead8',serif,.2)
   c.fillStyle=g;c.fillRect(.36,y+R+.075,.28,.012);say(c,'REIAL CLUB',.5,y+R+.16,.074,g,serif,.6);say(c,'1897',.5,.86,.110,'#f1ead8',sans,.5);say(c,town,.5,.68,.095,g,serif,.74);say(c,'Copa de les Nacions',.5,.52,.062,'#f1ead8',serif,.74)}],
  titles:[2,2,2,4,c=>{c.fillStyle='#1c2fa6';c.fillRect(0,0,1,2);for(let i=0;i<4;i++){const y=1.74-.49*i;say(c,'EL MIGDIA',.5,y,.185,'#f4f4f0',serif,.86);c.fillStyle='rgba(244,244,240,.55)';c.fillRect(.09,y-.125,.82,.007)}}],
  cube:[4,6,2,2,c=>{c.fillStyle='#f2c91c';c.fillRect(0,0,1,1);for(let i=0;i<4;i++){c.save();c.translate(.5+(i-1.5)*.13,.64);c.rotate(-.30);c.fillStyle='#c8281e';c.fillRect(-.030,-.14,.060,.28);c.restore()}say(c,'CATALUNYA',.5,.30,.155,'#c8281e',sans,.84)}],
  star:[4,4,2,2,c=>{c.fillStyle='#d2411c';c.fillRect(0,0,1,1);poly(c,'#f3c02a',Array.from({length:10},(_,i)=>{const a=PI/2+i*PI/5,q=i%2?.088:.215;return [.5+q*cos(a),.70+q*sin(a)] as const}));say(c,'VILAMALA',.5,.35,.175,'#f6f1e4',sans,.86);say(c,'CERVESA',.5,.19,.095,'#f3c02a',sans,.5)}],
  // A long loaf with five cuts, set aslant, and one ear of wheat under it.
  loaf:[6,4,2,2,(c,r)=>{c.fillStyle='#f4e9c6';c.fillRect(0,0,1,1);disc(c,'#e8a33a',.5,.5,.46);c.save();c.translate(.47,.57);c.rotate(.52);disc(c,'#8f4717',0,-.018,.37,.135);disc(c,'#c77a2c',0,0,.355,.118);for(let i=0;i<5;i++){const x=-.235+i*.112;c.strokeStyle='#f0d49a';c.lineWidth=.024;c.lineCap='round';c.beginPath();c.moveTo(x-.022,-.062);c.quadraticCurveTo(x+.028,0,x+.022,.066);c.stroke()}for(let i=0;i<60;i++){const a=r()*2*PI,q=Math.sqrt(r());disc(c,'rgba(250,236,206,.35)',.32*q*cos(a),.10*q*sin(a),.006)}c.restore()
   c.save();c.translate(.60,.27);c.rotate(.52);c.strokeStyle='#7a4d16';c.lineWidth=.012;c.beginPath();c.moveTo(-.27,0);c.lineTo(.12,0);c.stroke();for(let i=0;i<5;i++)for(const e of [-1,1])poly(c,'#7a4d16',[[-.10+i*.052,0],[-.075+i*.052,e*.040],[-.025+i*.052,e*.030],[-.045+i*.052,0]]);poly(c,'#7a4d16',[[.15,.016],[.21,0],[.15,-.016]]);c.restore()}],
  shards:[4,2,3,2,(c,r)=>shards(c,r,15,(x,y)=>{const warm=['#c9401f','#d9572a','#b23318','#e2772f','#d94a28','#efb23c','#f6f1e2'],cool=['#1f6fa3','#2a559c','#3c93b4','#e9e4d2','#f0b63c'],n=sin(x*5.1+1.3*sin(y*6.2))+.6*sin(y*4.4+2.1);return n>.62?cool[r()*5|0]:warm[r()*7|0]})],
  panots:[7,1,1,3,c=>{c.fillStyle='#8f959c';c.fillRect(0,0,1,3);const n=3,s=1/n;for(let j=0;j<n*3;j++)for(let i=0;i<n;i++)flower(c,i*s+.02,j*s+.02,s-.04,'#949aa1','#4a4f55')}],
  panot:[6,6,1,1,c=>{c.fillStyle='#7e848b';c.fillRect(0,0,1,1);flower(c,.10,.10,.80,'#eceae4','#7e848b')}],
  title:[3,1,3,1,c=>{c.fillStyle='#1c2fa6';c.fillRect(0,0,1,1);say(c,'EL MIGDIA',.5,.5,.72,'#f4f4f0',serif,.92,1/3)}],
  brew:[3,0,3,1,c=>{c.fillStyle='#d2411c';c.fillRect(0,0,1,1);say(c,'VILAMALA',.54,.5,.62,'#f6f1e4',sans,.72,1/3);c.save();c.translate(.10,.5);c.scale(1/3,1);poly(c,'#f3c02a',Array.from({length:10},(_,i)=>{const a=PI/2+i*PI/5,q=i%2?.13:.32;return [q*cos(a),q*sin(a)] as const}));c.restore()}],
  baker:[6,1,1,1,c=>{c.fillStyle='#f5f4ef';c.fillRect(0,0,1,1);say(c,'VALLVERDÚ',.5,.55,.19,'#1c1a17',sans,.9);say(c,'forn de pa',.5,.35,.12,'#a5571c',serif,.7)}],
  cellar:[6,0,2,1,c=>{c.fillStyle='#e6e0c0';c.fillRect(0,0,1,1);say(c,'Castelló-Roig',.5,.52,.42,'#4c4a34','italic 560 SIZE Besley,Georgia,serif',.88,.5)}],
  crest:[7,6,1,1,c=>{c.fillStyle='#141517';c.fillRect(0,0,1,1);disc(c,'#7c1f36',.5,.5,.38);c.save();c.beginPath();c.rect(.5,0,.5,1);c.clip();disc(c,'#1d2c55',.5,.5,.38);c.restore();ring(c,'#b99a62',.03,.5,.5,.38);for(const e of [-1,1]){c.strokeStyle='#f1ead8';c.lineWidth=.04;c.beginPath();c.moveTo(.5-e*.27,.76);c.lineTo(.5+e*.25,.28);c.stroke()}}],
  horse:[7,7,1,1,c=>{c.fillStyle='#141517';c.fillRect(0,0,1,1);horse(c,'#f1ead8',.5,.52,.46);void accent}]
 }
}
