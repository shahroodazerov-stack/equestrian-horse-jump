// Every name on a board or a wall. All of them are invented: no firm, club or family of
// these names is meant. A show sells its ring once: one house has its name all the way
// round, on one colour. Four small firms of the town stand together at the far end, in the
// colours of the show and not in their own, because the show has its boards painted.
import type {Print} from './parts'
import {hallName} from '../../content/hall-name'
export type Sponsor={name:string,line?:string,paper:string,ink:string,
 // The figure in front of the name, if there is one.
 mark?:number,
 // The hand: narrow capitals, a book face, a wide one, a slanted one.
 face?:0|1|2|3}
// What the boards are made of. lacquer: many thin coats, lined by hand. paint: board with a
// coat from the roller. cloth: pulled over a frame. oak: planed. enamel: fired on steel.
// planks and wall as they stand at the place all year (ring-boards.ts).
export type Skin='lacquer'|'paint'|'cloth'|'oak'|'enamel'|'plank'|'wall'
export type House=Sponsor&{skin:Skin}
// name | small line | board | ink | hand | made of. In the order of `stops`.
const houses=[
 // The gulf in the evening, sailcloth.
 'PORTHMOS MARITIME||175468|f3eedf|2|cloth',
 // The green of the old stadium.
 'ARNSBECK|Reitböden|17402d|efe7cf|2|paint',
 // Barns are painted with this red from here to Montana.
 'DUNMORE & PIKE||561f1b|efe0c2|0|plank',
 // Porter, and the cream on it.
 'QUILLINAN|Dublin|1f1a18|ead7ac|1|plank',
 // Travertine, the letters laid out in red.
 'BANCA ORSATTI||cdbf9f|6b221d|1|paint',
 // The hall at dusk: a carriage builder's blue, lined in brass.
 'Maison Tessier||101c2c|e6d3a4|1|lacquer',
 // A hull with nine coats on it.
 'RIVAROLA YACHTS||14233c|f0ede4|2|enamel',
 // Limestone, and the wine red of the flag.
 'DAR AL NAJIM||ddd0b4|5b1830|1|paint',
 // The grey of the hall. A bank does not raise its voice.
 'VUILLEMOT|Banquiers|a9adac|1d3a33|1|paint',
 // Claret.
 'RENSHAW & PELL||47151d|e7d6ab|1|enamel',
 // White since the first show, lettered in the green of the gates.
 'BROCKDALE FEEDS||ede7d6|24492f|0|plank',
 // Grey of the panelling in the small palace.
 'MAISON D’AUBRY||c3c6ba|24406e|1|paint',
 // The forest behind the castle, in October.
 'CHAPUIS & VERNE||26362b|ece3cf|1|paint',
 // Slate roofs behind the beach.
 'TRÉMAZAN||3b4b56|efeade|2|cloth',
 // Clinker of the warehouses.
 'HANSEN BROCKMANN|Reederei|653a2b|f3e6cd|0|paint',
 // The blue half of the flag, a shade nearer to night.
 'NORDANSKOG||1d3d5f|efe3bd|2|plank',
 // Oak, and an iron that was hot.
 'SCHLÄPFER HOLZBAU||b48a58|2e1a10|1|oak',
 // Steel of the quay.
 'WIJNHOLT|Transport|33393d|ece8dd|2|enamel',
 // Lyme grass on the dunes.
 'STRANDGÅRDEN||a5b2a4|28402f|3|plank',
 // Under the palms.
 'LOXLEY & WEIR||1b4a37|f3eddb|1|paint',
 // The plaster of the hotels on the avenue, lettering of the pool.
 'THE LANTANA||ead7c4|1f5358|3|enamel',
 // The river before a storm.
 'HOLLOWAY & STERN||1a3258|f1eee4|2|paint',
 // Cochineal.
 'CASA VILLASEÑOR||65202b|f0ddb4|1|wall',
 // The lagoon under the trees.
 'JATOBÁ||124044|efe5cb|2|paint',
 // Black lacquer, gold leaf.
 'NANSHI LACQUER||1c1312|d2ad66|1|enamel',
 // Indigo, dyed eleven times.
 'SOMEYA INDIGO||232c49|ece6d6|0|cloth',
 // Leaves of a gum tree in January.
 'WIRRA CREEK||535f4c|f1ead7|0|paint',
 // The rock itself.
 'RAWDAH HOUSE||b98a60|2c1609|3|wall',
 // The last glass on the harbour wall.
 'DOMAINE MAURANNE||43243a|efdfcb|1|cloth',
 // Glazed blue.
 'AZEVEDO & FILHA||1f4676|f3f0e4|1|enamel',
 // Whitewash, and nothing louder than olive green on it.
 'YEGUADA ALMARCHA||f1ecdf|3d4a2a|1|wall',
 // Old shutters of the Eixample, tobacco brown.
 'CASA FONTSERÈ||57472f|efe3c6|3|paint',
 // The name of the show itself, as on the boards of the hall (bercy-signs.ts).
 `GP PARIS|${hallName}|131417|f4f3ef|1|paint`
].map((s):House=>{const [name,line,paper,ink,face,skin]=s.split('|');return {name,...(line?{line}:{}),paper:'#'+paper,ink:'#'+ink,face:+face as 0|1|2|3,skin:skin as Skin}})
export const houseOf=(site:number)=>houses[site]??houses[10]
// name | small line | hand | figure
const local:Record<number,string>={
 0:'Vlachos & Sons|Olive oil, Keratea|1;TAVERNA LEFTERIS|Porto Rafti|0;Papadaki|Equine vets|2|5;KTIMA MESOGAIA|wine since 1964|0',
 1:'Printenbäckerei Klinkens||1;AUTOHAUS KRAPOLL|Würselen|2;Tierklinik Lousberg||0|5;Sattlerei Esser|seit 1921|3',
 2:'McCRAE HAY & GRAIN|Priddis|0;Dunphy Trailers|Okotoks|2;Kowalchuk Fencing||0|2;Hart Creek Diner|pie all day|3',
 3:'HANLON & DAUGHTERS|Corn merchants, Naas|0;Tuohy Horseboxes||2;The Horse Show House|food till ten|1;Mulrennan Vets|Kilcullen|0|5',
 4:'Forno Petrucci|dal 1938|3;SELLERIA BONANNI|Via Margutta|0;Clinica Veterinaria Cassia||2|5;Vivai Sabatini|piante e fiori|1',
 5:'TRANSPORTS GUIGNARD||2;Boulangerie Lacombe|rue Marbeuf|3;Haras du Vieux Pont||0|4;CLINIQUE DES MOULINETS||0|5',
 6:'CHANTIER NAVAL BOSIO||0|1;Pâtisserie Rosalba||3;Garage de la Darse|depuis 1956|2;Fleurs Olivero||1|7',
 7:'AL WAJBA FARM|Hay & Dates|0;Bin Jaber Saddlery||1;Desert Rose Veterinary||2|5;SOUQ LEATHER HOUSE||0',
 8:'BOUCHERIE JUNOD|Meyrin|0;Sellerie Favre-Blanc||1;Garage Bochet|toutes marques|2;Fromagerie du Salève||3|3',
 9:'Garrod & Sons|Farriers, SW1|1;FLOOD STREET DAIRY||0;Bellamy Horseboxes||2;Tite Street Framing||3',
 10:'STREETER’S HAY|Bolney|0;Wealden Horseboxes||2;The Queen’s Head|Sunday roast|1;Akehurst Fencing|and gates|0|2',
 11:'Pépinières Lamoureux||1|7;SELLERIE DU MANÈGE||0;Transports Auvray||2;Hôtel du Vieux Tilleul||3',
 12:'SELLERIE CONDÉAU|Gouvieux|0;Crème & Fils|glaces|3;Clinique de l’Oise||2|5;Foin Marchandot||0',
 13:'CRÊPERIE LE GALL||3;Chantier Kervadec|voile et bois|0|1;Sel de Guénand||1;HUÎTRES TANGUY||2',
 14:'KRAFTFUTTER JESSEN|Holstein|0;Schlachterei Petersen||1;Sattlerei Wulff|Osdorf|3;Elbwerft Thode||2|1',
 15:'SADELMAKARE EKDAHL||0;Bageri Lindroth||3;Hästkliniken Roslag||2|5;NORRBY FODER||0',
 16:'KÄSEREI MANSER|Gais|0;Holzbau Inauen||1|2;Sattlerei Fässler||3;Metzgerei Breitenmoser||2',
 17:'STAL VERHAGE|Bergschenhoek|2;Bakkerij Noordhoek||3;DE LEEUW HOOI & STRO||0;Smederij Ruigrok||0|4',
 18:'FISKRÖKERIET|Skanörs hamn|0;Bengtssons Hö||3;Näset Smide||2|4;Café Badhytten||1',
 19:'SANDRIDGE HAY CO.||0;Dr. Ruth Feldman|Equine Dentist|2;Pierson & Lyle|Real Estate|1;Sunny’s Diner|open at five|3',
 20:'MARISOL CAFÉ|Collins & 21st|3;Captain Ray’s|Boat Hire|2|1;ALVAREZ TILE & STONE||0;Hialeah Feed||0',
 21:'DELUCA IRON WORKS||0|4;Buttermilk Ferry Co.||2|1;Schaefer & Wong|Attorneys|1;Tompkins Stables||0',
 22:'TALABARTERÍA ORDÓÑEZ||0;Panadería La Esperanza||3;Forrajes del Ajusco||2;Dra. Lucía Barragán|Veterinaria|1|5',
 23:'PADARIA DO JARDIM||3;Selaria Meirelles||1;Rações Boa Vista||2|3;BARCOS DA LAGOA||0|1',
 24:'WUSONG SADDLERY||0;Old Dock Tea House||1;Minhang Fodder||2;QIBAO DUMPLINGS||3',
 25:'SETAGAYA BENTO||0;Komazawa Saddlery||1;Tamagawa Rice||3;MIYAKE FARRIERS|three generations|2|4',
 26:'CAMDEN CHAFF & GRAIN||0;Doyle’s Floats|new and used|2;Pam Hatzis|Equine Physio|3;Cobbitty Pies||1',
 27:'WADI DATES|picked by hand|0;Oasis Hay||2;Al Jadidah Saddlers||1;Hegra Road Garage||3',
 28:'CANOTS PELISSERO||0|1;Domaine des Figuières|rosé|1;Glaces Minouche||3;Tuiles Audiffret||2',
 29:'MERCEARIA DO GUINCHO||3;Selaria Falcão||1;PASTELARIA ALVORADA||0;Viveiros da Serra||2|7',
 30:'VENTA ACEBUCHE|lomo en manteca|0;Guarnicionería Rendón||1;Corcho Alcornocal||2;PIENSOS BARBATE||0|3',
 31:'FORN DE PA VALLVERDÚ||3;Guarnicioneria Puigdomà||1;Ceràmica Sagrera||2|3;VINS CASTELLÓ-ROIG||0',
 32:'TRANSPORTS GUIGNARD||2;Boulangerie Lacombe|rue Marbeuf|3;Haras du Vieux Pont||0|4;CLINIQUE DES MOULINETS||0|5'
}
const read=(s:string,{paper,ink}:House):Sponsor=>{const [name,line,face,mark]=s.split('|');return {name,...(line?{line}:{}),paper,ink,face:(+face||0) as 0|1|2|3,...(mark?{mark:+mark}:{})}}
// The house of the show, and after it the firms of the town.
export const boardsAt=(site:number):Sponsor[]=>{const h=houseOf(site);return [h,...(local[site]??local[10]).split(';').map(s=>read(s,h))]}
// A small sign for some houses: eight simple figures.
export function badge(c:CanvasRenderingContext2D,k:number,x:number,y:number,r:number){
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
const hands=['700 @ "Barlow Condensed",sans-serif','640 @ Besley,Georgia,serif','700 @ "Archivo Variable",Archivo,sans-serif','italic 560 @ Besley,Georgia,serif'],size=[.62,.47,.40,.47]
const put=(c:CanvasRenderingContext2D,s:Sponsor,big:number,air=0)=>{const face=s.face??0;c.fontStretch=face===2?'expanded':'normal';c.font=hands[face].replace('@',big+'px');c.letterSpacing=(air*big).toFixed(1)+'px'}
// The name of the house on its board: capitals with room between them, set by a designer.
// at: where its middle lies, 0 to 1.
export function letter(c:CanvasRenderingContext2D,s:Sponsor,w:number,h:number,at:number,scale=1){
 const face=s.face??0,air=[.13,.12,.10,.05][face],big=h*[.56,.45,.37,.50][face]*scale
 put(c,s,big,air);c.fillStyle=s.ink;c.textBaseline='middle';c.textAlign='left'
 const a=c.measureText(s.name).width-air*big,k=Math.min(1,w*.62/a);c.save();c.translate(Math.min(w-a*k-w*.05,Math.max(w*.05,w*at-a*k/2)),h*.515);c.scale(k,k);c.fillText(s.name,0,0);c.restore();c.letterSpacing='0px'
}
export function paintBoard(c:CanvasRenderingContext2D,s:Sponsor,w:number,h:number,bare=false){
 const face=s.face??0,big=h*size[face],r=h*.22,small=h*.25,mark=s.mark!==undefined,pad=mark?2*r+h*.18:0,air=.04
 const line=()=>{c.letterSpacing='0px';c.fontStretch='normal';c.font=(face===1||face===3?'500 @ "Barlow Condensed",sans-serif':'600 @ "Barlow Condensed",sans-serif').replace('@',small+'px')}
 if(!bare){c.fillStyle=s.paper;c.fillRect(0,0,w,h)}c.fillStyle=s.ink;c.textBaseline='middle';c.textAlign='left'
 put(c,s,big,air);const a=c.measureText(s.name).width;line();const b=s.line?c.measureText(s.line).width+h*.26:0,all=pad+a+b,k=Math.min(1,w*.9/all),x=(w-all*k)/2
 c.save();c.translate(x,h/2);c.scale(k,k);if(mark)badge(c,s.mark!,r,0,r)
 put(c,s,big,air);c.fillText(s.name,pad,h*.03)
 if(s.line){line();c.fillText(s.line,pad+a+h*.26,h*(face?.09:.12))}c.restore();c.letterSpacing='0px'
}
// A row of boards along a stand: the name of the house, and a plain one between two of them.
export const strip=(p:Print,site:number,i:number,w=512,h=88)=>{const s=houseOf(site),plain=i%2>0;return p.face('sponsor'+site+plain+w,w,h,c=>{c.fillStyle=s.paper;c.fillRect(0,0,w,h);if(!plain)letter(c,s,w,h,.5)})}
