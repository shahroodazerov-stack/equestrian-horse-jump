// Every name on a board, a rug or a tower. All of them are invented: no
// company, club or watch of these names is meant. One row, one look.
import type {Print} from './parts'
export type Sponsor={name:string,line?:string,paper:string,ink:string,mark:number}
export const sponsors:Sponsor[]=[
 {name:'Aldermeer',line:'Uhrwerke',paper:'#17503f',ink:'#f1e3b4',mark:0},{name:'Korvalin',line:'Versicherung',paper:'#f2f0e8',ink:'#1b3f7c',mark:1},{name:'Istrella',paper:'#1d2f63',ink:'#f5f3ec',mark:2},{name:'Hafergold',line:'seit 1887',paper:'#e3b53c',ink:'#3a2a16',mark:3},
 {name:'Jorvund',line:'Sattlerei',paper:'#5a2c20',ink:'#f0dfc0',mark:4},{name:'Maravelle',paper:'#f4f1ea',ink:'#7a1f35',mark:5},{name:'Tessmora',line:'Energie',paper:'#2b7a5b',ink:'#f6f5ee',mark:6},{name:'Quellinde',line:'Mineralwasser',paper:'#cfe3ec',ink:'#1c5d85',mark:7},
 {name:'Brannhof',line:'Privatbrauerei',paper:'#b0282d',ink:'#fbf3df',mark:0},{name:'Orvessa',paper:'#20262b',ink:'#e6e3da',mark:1},{name:'Lindwarth',line:'Stallbau',paper:'#f2efe4',ink:'#2f5d34',mark:2},{name:'Velmond',line:'Automobile',paper:'#e9e9e6',ink:'#23282d',mark:3},
 {name:'Sankt Orrin',line:'Klinik für Pferde',paper:'#1f6f97',ink:'#f7f6f0',mark:4},{name:'Tharau & Finke',line:'Reitstiefel',paper:'#33261d',ink:'#e2c48c',mark:5}
]
// A small sign for each house: eight simple figures.
function badge(c:CanvasRenderingContext2D,k:number,x:number,y:number,r:number){
 c.beginPath()
 if(k===0){c.arc(x,y,r,0,7);c.moveTo(x+r*.62,y);c.arc(x,y,r*.62,0,7,true)}
 else if(k===1){c.moveTo(x-r,y+r*.8);c.lineTo(x,y-r);c.lineTo(x+r,y+r*.8);c.lineTo(x,y+r*.25)}
 else if(k===2){for(let i=0;i<3;i++)c.rect(x-r+i*r*.76,y-r*(.3+.35*i),r*.5,r*(1.3+.35*i))}
 else if(k===3){for(let i=0;i<8;i++){const a=i*Math.PI/4;c.moveTo(x,y);c.lineTo(x+r*Math.cos(a-.2),y+r*Math.sin(a-.2));c.lineTo(x+r*Math.cos(a+.2),y+r*Math.sin(a+.2))}}
 else if(k===4){c.moveTo(x-r*.8,y-r);c.lineTo(x+r*.8,y-r);c.lineTo(x+r*.8,y+r*.1);c.quadraticCurveTo(x+r*.7,y+r*.8,x,y+r);c.quadraticCurveTo(x-r*.7,y+r*.8,x-r*.8,y+r*.1)}
 else if(k===5){c.moveTo(x,y-r);c.lineTo(x+r*.8,y);c.lineTo(x,y+r);c.lineTo(x-r*.8,y)}
 else if(k===6){c.moveTo(x+r*.3,y-r);c.lineTo(x-r*.7,y+r*.2);c.lineTo(x-r*.05,y+r*.2);c.lineTo(x-r*.3,y+r);c.lineTo(x+r*.7,y-r*.2);c.lineTo(x+r*.05,y-r*.2)}
 else{c.moveTo(x,y-r);c.bezierCurveTo(x+r*1.3,y+r*.2,x+r*.7,y+r,x,y+r);c.bezierCurveTo(x-r*.7,y+r,x-r*1.3,y+r*.2,x,y-r)}
 c.fill()
}
export function paintBoard(c:CanvasRenderingContext2D,s:Sponsor,w:number,h:number){
 c.fillStyle=s.paper;c.fillRect(0,0,w,h);c.fillStyle=s.ink;c.textBaseline='middle';c.textAlign='left'
 const big=h*.6,r=h*.24;c.font=`700 ${big}px "Barlow Condensed",sans-serif`;const a=c.measureText(s.name).width,small=h*.27;c.font=`500 ${small}px "Barlow Condensed",sans-serif`
 const b=s.line?c.measureText(s.line).width+h*.22:0,all=2*r+h*.18+a+b,k=Math.min(1,w*.9/all),x=(w-all*k)/2
 c.save();c.translate(x,h/2);c.scale(k,k);badge(c,s.mark,r,0,r);c.font=`700 ${big}px "Barlow Condensed",sans-serif`;c.fillText(s.name,2*r+h*.18,h*.03);if(s.line){c.font=`500 ${small}px "Barlow Condensed",sans-serif`;c.fillText(s.line,2*r+h*.18+a+h*.22,h*.12)}c.restore()
}
export const strip=(p:Print,i:number,w=512,h=88)=>{const s=sponsors[i%sponsors.length];return p.face('sponsor'+s.name+w,w,h,c=>paintBoard(c,s,w,h))}
