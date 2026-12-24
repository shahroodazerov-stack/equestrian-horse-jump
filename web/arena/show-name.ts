// What the show calls itself on its own boards, as people there would write it: the name
// of the place and what goes on, never the same line and never the same layout for two
// neighbours. No name of a real show is used. Letters that the painted faces lack come
// from the system of the player, which has them for his own language.
type C2=CanvasRenderingContext2D
// How the board is laid out: 0 the place over the show, 1 both in one line, 2 the show
// large with the place small before it, 3 the place at the left and the show at the
// right end, 4 the place alone.
type Name={place:string,show:string,way:0|1|2|3|4,hand:0|1|2|3}
const n=(place:string,show:string,way:Name['way'],hand:Name['hand']=0):Name=>({place,show,way,hand})
const names:Name[]=[
 n('ΑΘΗΝΑ','Ιππικοί Αγώνες',1),n('Aachen','Preis der Stadt',2,1),n('CALGARY','Summer Show Jumping',0),n('Dublin','Show Jumping, Main Ring',1,1),n('Roma','Concorso Ippico',0,1),
 n('PARIS','Concours de saut d’obstacles',3),n('MONACO','Concours Hippique du Port',1,2),n('DOHA','قفز الحواجز',3,2),n('Genève','Concours hippique de décembre',2),n('LONDON','Summer Horse Show',2,1),
 n('Hickstead','',4,1),n('Versailles','Concours du Parc',2,3),n('CHANTILLY','Semaine du Cheval',1),n('La Baule','Concours Hippique de la Plage',0,3),n('HAMBURG','Reit- und Springturnier',3),
 n('Stockholm','Ryttartävlingar',1,1),n('ST. GALLEN','Pferdesporttage',2,2),n('ROTTERDAM','Springconcours',0,2),n('Falsterbo','Hoppveckan',2,3),n('WELLINGTON','Winter Circuit, Week 8',1),
 n('Miami Beach','',4,3),n('NEW YORK','Fall Horse Show',3,1),n('CIUDAD DE MÉXICO','Concurso de Salto',0),n('RIO','Concurso de Saltos',1,2),n('上海','马术障碍赛',1),
 n('東京','馬術大会 障害飛越',3),n('SYDNEY','Autumn Show Jumping',1),n('العلا','ALULA',3),n('Saint-Tropez','Concours Hippique',2,1),n('CASCAIS','Semana do Cavalo',3,2),
 n('Vejer','Feria y Concurso Hípico',2,1),n('BARCELONA','Concurs de Salts',0)
]
export const showName=(site:number)=>names[site]??names[0]
// As in sponsors.ts: narrow, book, wide, slanted.
const big=['700 @ "Barlow Condensed",sans-serif','640 @ Besley,Georgia,serif','800 @ "Archivo Variable",Archivo,sans-serif','italic 560 @ Besley,Georgia,serif'],thin=['500 @ "Barlow Condensed",sans-serif','500 @ Besley,Georgia,serif','500 @ "Archivo Variable",Archivo,sans-serif','500 @ "Barlow Condensed",sans-serif'],size=[1,.80,.68,.80]
export function paintShow(c:C2,site:number,w:number,h:number,ink:string,mid=.5){
 const q=showName(site),f=(set:string[],px:number)=>{c.font=set[q.hand].replace('@',Math.round(px*size[q.hand])+'px')},put=(s:string,x:number,y:number,px:number,set:string[],align:CanvasTextAlign,room:number)=>{f(set,px);c.textAlign=align;c.fillText(s,x,y,room)}
 c.fillStyle=ink;c.textBaseline='middle';const y=h*mid
 if(q.way===4)put(q.place,w/2,y,h*.62,big,'center',w*.86)
 else if(q.way===0){put(q.place,w/2,y-h*.09,h*.58,big,'center',w*.86);put(q.show,w/2,y+h*.31,h*.22,thin,'center',w*.86)}
 else if(q.way===3){put(q.place,w*.05,y,h*.58,big,'left',w*.4);put(q.show,w*.95,y+h*.02,h*.32,thin,'right',w*.46)}
 else{
  const a=q.way===1?h*.58:h*.27,b=q.way===1?h*.31:h*.50,A=q.way===1?big:thin,B=q.way===1?thin:big;f(A,a);const u=c.measureText(q.place).width;f(B,b);const v=c.measureText(q.show).width,gap=h*.24,k=Math.min(1,w*.92/(u+v+gap)),x=(w-(u+v+gap)*k)/2
  put(q.place,x,y+(q.way===2?h*.07:0),a,A,'left',u*k);put(q.show,x+(u+gap)*k,y+(q.way===1?h*.07:0),b,B,'left',v*k)
 }
}
