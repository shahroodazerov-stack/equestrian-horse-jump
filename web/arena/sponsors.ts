// Every name on a board, a rug or a wall. All of them are invented: no firm, club
// or family of these names is meant. Five travel with the tour. The others are the
// people who pay for a board because the show is in their town: the saddler, the
// vet, the baker, the man with the hay. They write their own language, and each has
// had his board painted by somebody else.
import type {Print} from './parts'
export type Sponsor={name:string,line?:string,paper:string,ink:string,
 // The figure in front of the name, if there is one.
 mark?:number,
 // The hand: narrow capitals as written, a book face, a wide one, a slanted one.
 face?:0|1|2|3}
export const sponsors:Sponsor[]=[
 {name:'WIJNHOLT',line:'Horse Transport',paper:'#f3f1ea',ink:'#13315c',mark:2,face:2},
 {name:'Renshaw & Pell',line:'Saddlers',paper:'#20352b',ink:'#e9dcb8',face:1},
 {name:'BROCKDALE FEEDS',paper:'#e7b321',ink:'#1f1c17',mark:3},
 {name:'Vuillemot',line:'Banquiers',paper:'#f5f3ee',ink:'#5a1626',face:1},
 {name:'Arnsbeck',line:'Reitböden',paper:'#b8402a',ink:'#fbf4e6',mark:4,face:2}
]
// name | small line | paper | ink | hand | figure
const local:Record<number,string>={
 0:'Vlachos & Sons|Olive oil, Keratea|3f5a2c|f4efdc|1;TAVERNA LEFTERIS|Porto Rafti|1f6aa5|ffffff|0;Papadaki|Equine vets|f6f4ee|1c5b78|2|5;KTIMA MESOGAIA|wine since 1964|6d1f33|f0dfc0|0;Spata Hay & Straw||e8c65a|33281a|3',
 1:'Printenbäckerei Klinkens||6a2d1c|f4e3bd|1;AUTOHAUS KRAPOLL|Würselen|f4f4f2|b3202a|2;Tierklinik Lousberg||2c7fa6|ffffff|0|5;Sattlerei Esser|seit 1921|3a2a20|e5cb97|3;HÖVELER STALLBAU||2f6b3a|ffffff|0|2;Brauhaus Kessel|am Markt|f1e6c8|7a1f1c|1',
 2:'McCRAE HAY & GRAIN|Priddis|8c2a22|f6ead0|0;Dunphy Trailers|Okotoks|f5f3ec|1d4b86|2;Kowalchuk Fencing||2f4a36|f0e6cc|0|2;Hart Creek Diner|pie all day|f0d9a0|8c2a22|3;Dr. S. Lindqvist|Equine Practice|e9eef0|24506e|1',
 3:'HANLON & DAUGHTERS|Corn merchants, Naas|1c4a34|f3e6c2|0;Tuohy Horseboxes||f3f2ee|a52a2a|2;The Horse Show House|food till ten|2a2320|e3c178|1;Mulrennan Vets|Kilcullen|e7eff0|1b5e6b|0|5;Bakewell & Quirke|Solicitors|efe9da|2b2b30|3',
 4:'Forno Petrucci|dal 1938|f1e2c0|7b2a1e|3;SELLERIA BONANNI|Via Margutta|4a2a1b|ecd3a2|0;Clinica Veterinaria Cassia||f4f4f0|2a6f62|2|5;Vivai Sabatini|piante e fiori|3f6b3c|f6f1dc|1;ACQUA SANT’ELMO||cfe2ea|1f4f7a|0|7',
 5:'Maison Tessier|Sellier|2b3a35|eadfc2|1;TRANSPORTS GUIGNARD||f2f1ec|c23a22|2;Boulangerie Lacombe|rue Marbeuf|efdcb4|4d2c1c|3;Haras du Vieux Pont||40613f|f5f0dd|0|4;CLINIQUE DES MOULINETS||e8eff1|235a7d|0|5',
 6:'CHANTIER NAVAL BOSIO||f4f3ee|173f6b|0|1;Pâtisserie Rosalba||f3d5cf|8a1f33|3;Garage de la Darse|depuis 1956|b32a2c|fbf3e2|2;Fleurs Olivero||3f7a55|fbf7e8|1|7;Sellerie du Rocher||3b2a22|e3c590|0',
 7:'AL WAJBA FARM|Hay & Dates|3f5a34|f3e8c8|0;Bin Jaber Saddlery||5b1a2c|ecd6a4|1;Desert Rose Veterinary||f2f1ec|1f6a72|2|5;SOUQ LEATHER HOUSE||8a4a26|f8ead0|0;Corniche Motors||20262c|e9e6de|2|1',
 8:'BOUCHERIE JUNOD|Meyrin|f4f2ec|b1262c|0;Sellerie Favre-Blanc||34261d|e4c892|1;Garage Bochet|toutes marques|e8eaea|1e2a38|2;Fromagerie du Salève||e9b936|3b2a14|3|3;VÉTÉRINAIRES RÉUNIS||2b7a78|ffffff|0|5',
 9:'Garrod & Sons|Farriers, SW1|1b2748|ead9ac|1;THE PHEASANTRY DAIRY||f4f1e6|28543a|0;Bellamy Horseboxes||a3282e|faf3e4|2;Tite Street Framing||e6e1d2|2e2c2a|3;Plumb & Wray|Tailors|26262a|dccb9c|0',
 10:'STREETER’S HAY|Bolney|c9a23a|2a2115|0;Wealden Horseboxes||f3f2ec|1f5136|2;The Queen’s Head|Sunday roast|7a2023|f4e5c0|1;Akehurst Fencing|and gates|2f4e2f|f2ecd6|0|2;Hobden & Sharp|Vets|e6eef0|28577a|3|5',
 11:'Pépinières Lamoureux||40603a|f6f0da|1|7;SELLERIE DU MANÈGE||4b2f20|ead0a0|0;Transports Auvray||f1f0ea|1f3f7a|2;Hôtel du Vieux Tilleul||f3e7c6|6d2f25|3;CIDRE BRUNEAU||c98a2b|2c1c0e|0',
 12:'SELLERIE CONDÉAU|Gouvieux|5c2033|f0dcb0|0;Crème & Fils|glaces|f6efe0|a03a4a|3;Clinique de l’Oise||e9eff0|2b6076|2|5;Foin Marchandot||d9b54c|2f2413|0;Imprimerie Lenfant||2a2d33|ece7da|1',
 13:'CRÊPERIE LE GALL||f2dfae|22467a|3;Chantier Kervadec|voile et bois|f4f3ee|15427a|0|1;Sel de Guénand||e8edef|2f5f7c|1;HUÎTRES TANGUY||1f5a6b|fbf6e8|2;Cycles Pouliquen||c13a2a|fbf3e4|0',
 14:'KRAFTFUTTER JESSEN|Holstein|2e5f37|f6f0d8|0;Schlachterei Petersen||f5f3ee|b02a2c|1;Sattlerei Wulff|Osdorf|3a2b22|e6cd9c|3;Elbwerft Thode||173a5e|f3f1ea|2|1;Dr. Behnke|Pferdepraxis|e8eff1|2c6b86|0|5',
 15:'SADELMAKARE EKDAHL||4a2e1f|ecd4a6|0;Bageri Lindroth||f3e2b8|7a2a24|3;Hästkliniken Roslag||e9eff1|1e5c84|2|5;NORRBY FODER||d8a72e|241d12|0;Sundins Bygg|sedan 1948|1f4573|f5f0dc|1',
 16:'KÄSEREI MANSER|Gais|e8b93a|3a2912|0;Holzbau Inauen||8a5a34|f7ead0|1|2;Sattlerei Fässler||33251c|e3c793|3;Metzgerei Breitenmoser||f5f3ed|b12a2d|2;TIERARZT DR. KOLLER||2c7a63|ffffff|0|5',
 17:'STAL VERHAGE|Bergschenhoek|e2762b|fdf5e6|2;Bakkerij Noordhoek||f3e3bd|6e2b1c|3;DE LEEUW HOOI & STRO||d9b84a|2b2212|0;Smederij Ruigrok||2b3138|e6e2d8|0|4;Dierenkliniek Kralingen||e8f0ef|1f6b7c|2|5',
 18:'FISKRÖKERIET|Skanörs hamn|1f5578|f6f1e2|0;Bengtssons Hö||e0bd55|2c2313|3;Näset Smide||30363b|e8e3d6|2|4;Café Badhytten||f0c7bd|8a2a33|1;VELLINGE FODER||2f6a3c|f8f3dd|0',
 19:'SANDRIDGE HAY CO.||e3b63c|2a2212|0;Dr. Ruth Feldman|Equine Dentist|f3f3ef|1e6480|2;Pierson & Lyle|Real Estate|1e4f3c|f0e3bc|1;Sunny’s Diner|open at five|f6e3b0|b0362c|3;BIG WATER TRAILERS||f1f0ea|b32a2c|0',
 20:'MARISOL CAFÉ|Collins & 21st|f3b7b0|8a2242|3;Captain Ray’s|Boat Hire|1d6f86|fdf6e4|2|1;ALVAREZ TILE & STONE||f4f1e8|2a4a5e|0;Hialeah Feed||e9bf3e|2b2212|0;Dolores Quintana|Flowers|2f8a7a|fff6ea|1|7',
 21:'DELUCA IRON WORKS||2c2f33|e8e2d4|0|4;Buttermilk Ferry Co.||f4f2ea|1b3f6d|2|1;Schaefer & Wong|Attorneys|efe9da|2b2b30|1;Tompkins Stables||7a2a22|f4e4c0|0;Pickle Row|half sour, full sour|3e6b3a|f7f0d4|3',
 22:'TALABARTERÍA ORDÓÑEZ||5a2c1a|f1d6a0|0;Panadería La Esperanza||f0b93e|7a1f3a|3;Forrajes del Ajusco||3f6a35|f8f0d2|2;Dra. Lucía Barragán|Veterinaria|f3f3ee|b0305c|1|5;MEZCAL PENCA CHUECA||1f6a6e|fbf0d6|0',
 23:'PADARIA DO JARDIM||f2d9a0|7a3a1e|3;Selaria Meirelles||4c2c1c|eccf9c|1;Rações Boa Vista||e4b832|1f3a24|2|3;BARCOS DA LAGOA||1b5f8a|fbf6e6|0|1;Clínica Equina Leblanc||f2f3ef|1f7a56|0|5',
 24:'WUSONG SADDLERY||a3282a|f9ead0|0;Old Dock Tea House||2f4a3a|efdfb6|1;Minhang Fodder||dcae3a|2a2010|2;QIBAO DUMPLINGS||f4efe2|b02a26|3;Riverside Animal Hospital||e8eff0|24607e|0|5',
 25:'SETAGAYA BENTO||f4efe2|a3262a|0;Komazawa Saddlery||2a2a30|e4cf9e|1;Tamagawa Rice||e9e4d2|2f5a3c|3;MIYAKE FARRIERS|three generations|3a3f45|f0ead8|2|4;Baji Animal Clinic||e6eef0|2a5f86|0|5',
 26:'CAMDEN CHAFF & GRAIN||d9ab3a|2a1f10|0;Doyle’s Floats|new and used|f3f2ec|1f5f7a|2;Pam Hatzis|Equine Physio|2f6f66|fdf6e6|3;Cobbitty Pies||9c2f22|f8e8c4|1;WIRRA FENCING||4b5a34|f3ecd2|0|2',
 27:'WADI DATES|picked by hand|6d3a22|f6dfb2|0;Oasis Hay||c99a3c|2c1e0e|2;Al Jadidah Saddlers||3b2a22|e6c894|1;Hegra Road Garage||ecd9b8|7a3a20|3;AL ULA FALCON CLINIC||f2ede0|2a6470|0|5',
 28:'CANOTS PELISSERO||f4f3ee|1c4f86|0|1;Domaine des Figuières|rosé|f2c4b8|7a2440|1;Glaces Minouche||f7ecd2|c2453a|3;Tuiles Audiffret||b9532e|fbeed6|2;CHEZ TONIN|poisson du jour|1f6f8a|fdf6e4|0',
 29:'MERCEARIA DO GUINCHO||f3efe2|2350a0|3;Selaria Falcão||4b2c1c|ecd2a0|1;PASTELARIA ALVORADA||f1c648|6a2c18|0;Viveiros da Serra||3b6b40|f7f2de|2|7;Barros & Filha|Veterinários|e7eef1|1f5c86|0|5',
 30:'VENTA PINTO|lomo en manteca|f4efe2|a8442a|0;Guarnicionería Rendón||5a3018|f0d29a|1;Corcho Alcornocal||b98548|2c1a0c|2;PIENSOS BARBATE||3f6a38|f8f1d6|0|3;Panadería Tamarit||f0dcae|2a4f86|3',
 31:'FORN DE PA VALLVERDÚ||f3dfb0|7a2a1e|3;Guarnicioneria Puigdomà||47291b|ecd0a0|1;Ceràmica Sagrera||1f6f86|fdf4e0|2|3;VINS CASTELLÓ-ROIG||6d1f35|f3ddb4|0;Clínica Hípica Sarroca||e8eff0|2a6a5c|0|5'
}
const read=(s:string):Sponsor=>{const [name,line,paper,ink,face,mark]=s.split('|');return {name,...(line?{line}:{}),paper:'#'+paper,ink:'#'+ink,face:(+face||0) as 0|1|2|3,...(mark?{mark:+mark}:{})}}
// The boards of one ground, in the order in which they were put up: the town first,
// and whoever travels with the tour in between.
export function boardsAt(site:number):Sponsor[]{
 const own=(local[site]??local[10]).split(';').map(read),out:Sponsor[]=[]
 own.forEach((s,i)=>{out.push(s);if(i%2)out.push(sponsors[(site*2+i)%sponsors.length])})
 return out
}
// A small sign for some houses: eight simple figures.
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
// Narrow, book, wide and slanted: what a painter of signs has in his van.
const hands=['700 @ "Barlow Condensed",sans-serif','640 @ Besley,Georgia,serif','800 @ "Archivo Variable",Archivo,sans-serif','560 @ Besley,Georgia,serif'],size=[.62,.47,.40,.47]
export function paintBoard(c:CanvasRenderingContext2D,s:Sponsor,w:number,h:number){
 const face=s.face??0,big=h*size[face],r=h*.22,small=h*.25,mark=s.mark!==undefined,pad=mark?2*r+h*.18:0
 const name=()=>{c.fontStretch=face===2?'expanded':'normal';c.font=hands[face].replace('@',big+'px')},line=()=>{c.fontStretch='normal';c.font=(face===1||face===3?'500 @ "Barlow Condensed",sans-serif':'600 @ "Barlow Condensed",sans-serif').replace('@',small+'px')}
 c.fillStyle=s.paper;c.fillRect(0,0,w,h);c.fillStyle=s.ink;c.textBaseline='middle';c.textAlign='left'
 name();const a=c.measureText(s.name).width;line();const b=s.line?c.measureText(s.line).width+h*.26:0,all=pad+a+b,k=Math.min(1,w*.9/all),x=(w-all*k)/2
 c.save();c.translate(x,h/2);c.scale(k,k);if(mark)badge(c,s.mark!,r,0,r)
 name();if(face===3){c.save();c.transform(1,0,-.2,1,0,0);c.fillText(s.name,pad+h*.04,h*.02);c.restore()}else c.fillText(s.name,pad,h*.03)
 if(s.line){line();c.fillText(s.line,pad+a+h*.26,h*(face?.09:.12))}c.restore()
}
// The i-th board of a ground as a print of its own.
export const strip=(p:Print,site:number,i:number,w=512,h=88)=>{const all=boardsAt(site),s=all[i%all.length];return p.face('sponsor'+s.name+w,w,h,c=>paintBoard(c,s,w,h))}
