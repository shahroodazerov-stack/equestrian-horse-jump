// What is printed and lit round the ring in Shanghai: dark boards with the name of the centre as it stands at its door, waves in
// ink blue on the guest side, tall cloths between the glass of the walk.
import * as T from 'three'
import {picture} from '../view/textures'
import type {P3} from './body'
import {Print} from './parts'
import {inside} from './real/inside'
import type {Tiers} from './real/tiers'

const {PI,floor,max,sin,min,round}=Math
type Draw=(c:CanvasRenderingContext2D,w:number,h:number)=>void
// The name of the centre in Chinese. Outlines of Noto Sans SC Bold (docs/assets.md), on a square of 1000.
const centre=[
 'M471 331H887V452H471ZM43 799H958V920H43ZM403 43H532V866H403Z',
 'M413 304H525Q518 368 510 438Q502 508 493 577Q484 646 475 708Q466 770 458 819H342Q353 769 363 706Q373 643 382 574Q392 505 400 436Q408 366 413 304ZM565 429 626 389Q652 409 680 436Q708 463 723 483L658 527Q644 507 617 479Q590 451 565 429ZM538 635 603 593Q631 615 663 644Q695 672 713 695L645 742Q628 719 598 689Q567 659 538 635ZM430 131H946V239H430ZM460 304H832V407H460ZM288 502H973V610H288ZM402 717H948V819H402ZM430 29 546 59Q526 121 498 183Q469 245 438 299Q406 353 373 394Q361 384 342 372Q323 359 304 347Q284 335 270 328Q303 292 334 244Q364 195 388 140Q413 85 430 29ZM799 304H910Q910 304 910 314Q909 324 909 336Q909 347 908 355Q902 496 896 596Q890 695 882 759Q875 823 866 859Q856 895 843 912Q825 936 806 945Q786 954 761 958Q739 962 705 962Q671 962 635 960Q634 939 626 911Q618 883 605 862Q638 865 666 866Q693 866 708 866Q721 866 729 863Q737 860 745 850Q754 839 762 806Q770 773 777 712Q784 651 789 556Q794 461 799 327ZM92 127 158 46Q188 59 221 78Q254 96 285 114Q316 133 336 149L266 240Q247 223 218 202Q188 182 154 162Q121 143 92 127ZM35 412 100 331Q129 344 160 362Q192 379 220 398Q249 416 267 432L198 523Q182 505 154 485Q126 465 94 446Q63 427 35 412ZM62 888Q82 849 106 796Q131 744 156 684Q180 624 201 566L293 631Q275 684 254 740Q232 795 210 850Q188 904 167 953Z',
 'M248 234H742V338H248ZM275 433H720V534H275ZM238 653H759V751H238ZM439 267H550V705H439ZM582 566 658 527Q680 548 704 576Q728 603 740 624L660 669Q648 648 626 619Q603 590 582 566ZM76 70H921V968H793V180H198V968H76ZM143 808H852V919H143Z',
 'M66 71H318V178H181V968H66ZM291 71H313L331 66L418 111Q396 174 372 244Q347 315 324 373Q372 433 387 486Q402 538 402 583Q402 631 391 664Q380 697 353 715Q340 724 324 729Q309 734 291 737Q277 739 258 740Q240 740 221 739Q221 718 214 688Q206 658 192 636Q206 637 218 638Q230 638 239 637Q257 637 268 630Q277 623 282 607Q286 591 286 569Q286 533 272 486Q259 439 212 386Q224 353 235 314Q246 274 257 235Q268 196 277 162Q286 127 291 104ZM466 92H907V204H466ZM420 331H963V443H420ZM616 387H738V832Q738 876 730 904Q721 931 692 946Q664 961 626 964Q589 968 538 968Q535 942 525 906Q515 871 504 844Q534 845 562 845Q589 845 599 845Q609 845 612 842Q616 839 616 830ZM771 565 871 531Q894 581 914 638Q935 696 951 750Q967 803 973 845L865 884Q860 842 846 788Q832 733 813 674Q794 616 771 565ZM464 535 571 560Q557 619 536 677Q515 735 491 787Q467 839 441 879Q430 870 413 858Q396 846 378 835Q360 824 347 817Q385 765 416 689Q446 613 464 535Z',
 'M814 465H937Q937 465 936 474Q936 484 936 496Q935 508 933 515Q922 645 910 728Q897 811 882 858Q867 904 846 925Q826 947 802 956Q779 965 747 968Q721 971 679 971Q637 971 591 970Q590 944 579 911Q568 878 552 855Q597 859 638 860Q678 861 698 861Q713 861 724 858Q734 856 743 848Q759 835 772 794Q784 752 794 676Q805 600 814 484ZM124 82H703V199H124ZM209 246 330 254Q326 307 320 366Q314 426 308 480Q302 535 295 577H174Q182 533 188 476Q194 420 200 360Q206 300 209 246ZM210 465H850V577H210ZM53 668H715V783H53ZM679 82H692L712 78L801 85Q798 137 792 194Q787 251 781 310Q775 370 768 428Q761 486 755 539L635 530Q643 477 650 416Q656 356 662 296Q668 237 672 185Q677 133 679 95Z',
 'M597 355Q628 411 672 467Q715 523 766 576Q817 629 871 675Q925 721 979 754Q964 766 946 785Q927 804 910 824Q894 844 882 861Q829 821 776 768Q722 716 672 654Q622 593 578 527Q533 461 498 395ZM422 359 531 398Q495 471 450 540Q405 609 352 670Q298 730 238 781Q177 832 113 869Q103 853 86 834Q70 814 54 795Q37 776 22 763Q84 733 143 688Q202 644 254 590Q307 537 350 478Q393 419 422 359ZM61 276H936V395H61ZM437 31H569V970H437ZM606 113 694 40Q722 60 754 86Q786 111 816 136Q846 161 865 181L771 264Q754 243 726 216Q697 190 665 162Q633 135 606 113Z',
 'M88 204H914V706H788V322H208V711H88ZM150 538H858V656H150ZM434 30H561V969H434Z',
 'M294 317H420V782Q420 819 430 828Q440 838 476 838Q485 838 504 838Q524 838 546 838Q569 838 589 838Q609 838 619 838Q645 838 658 824Q671 809 677 768Q683 728 686 649Q700 659 720 670Q740 680 762 688Q783 696 799 700Q792 795 776 850Q759 904 725 927Q691 950 629 950Q620 950 603 950Q586 950 565 950Q544 950 524 950Q503 950 486 950Q469 950 461 950Q396 950 360 934Q323 919 308 882Q294 846 294 782ZM113 375 231 398Q224 463 214 538Q203 614 189 686Q175 759 158 816L36 766Q54 713 70 648Q85 583 96 512Q108 442 113 375ZM737 389 849 343Q877 402 903 470Q929 537 949 602Q969 666 979 718L857 768Q849 717 830 651Q812 585 788 516Q764 448 737 389ZM329 127 410 46Q456 74 509 111Q562 148 610 186Q659 223 689 254L601 348Q573 317 527 278Q481 238 428 198Q376 158 329 127Z'
]
export const luck='M100 78 214 28Q237 62 260 102Q283 143 296 172L179 230Q167 200 144 156Q121 113 100 78ZM611 579H740V908H611ZM585 319V368H774V319ZM457 211H908V476H457ZM408 508H950V973H810V623H541V973H408ZM484 669H885V775H484ZM485 822H886V937H485ZM402 63H952V184H402ZM46 209H344V339H46ZM311 446Q322 453 340 468Q359 483 380 500Q402 518 420 533Q437 548 444 555L359 671Q347 654 330 633Q314 612 296 590Q278 568 261 548Q244 529 230 515ZM290 209H318L342 204L422 255Q388 355 333 446Q278 538 212 612Q145 685 74 733Q69 713 57 686Q45 658 32 632Q19 606 8 593Q71 557 126 500Q182 443 225 374Q268 305 290 234ZM157 574 299 404V976H157Z'
export function name(c:CanvasRenderingContext2D,x:number,y:number,h:number,ink='#fff',n=centre.length){
 c.save();c.fillStyle=ink;c.translate(x-h*n*.525,y-h/2);c.scale(h/1000,h/1000);for(const d of centre.slice(0,n)){c.fill(new Path2D(d));c.translate(1050,0)}c.restore()
}
const hash=(a:number,b=0)=>{const s=sin(a*12.9898+b*78.233)*43758.5453;return s-floor(s)}
const type=(c:CanvasRenderingContext2D,text:string,x:number,y:number,h:number,ink:string,gap=.04,face=600)=>{const g=c as unknown as {letterSpacing:string};c.fillStyle=ink;c.textAlign='center';c.textBaseline='middle';c.font=`${face} ${h}px "Barlow Condensed",sans-serif`;g.letterSpacing=h*gap+'px';c.fillText(text,x,y);g.letterSpacing='0px'}
// The building from above, as the artist of the show drew it: a ribbon that winds round the sand.
function ribbon(c:CanvasRenderingContext2D,x:number,y:number,s:number){
 c.save();c.translate(x,y);c.scale(s,s*.56);c.lineCap='round'
 for(const [r,w,ink] of [[1.18,.34,'#2f6f8f'],[1.02,.2,'#8fc3d2'],[.84,.16,'#c9674a'],[.7,.09,'#e2b08c']] as const){c.strokeStyle=ink;c.lineWidth=w;c.beginPath();c.ellipse(0,0,r,r,0,-PI*.42,PI*1.12);c.stroke();c.beginPath();c.moveTo(r*Math.cos(-PI*.42),r*Math.sin(-PI*.42));c.bezierCurveTo(r*1.2,-r*1.3,r*1.7,-r*.9,r*2.1,-r*1.05);c.stroke()}
 c.fillStyle='#d9bd90';c.beginPath();c.ellipse(0,0,.52,.52,0,0,2*PI);c.fill();c.restore()
}
// Eight metres of the lit board. By day it is nearly black, a little blue, with one thing in each stretch. In the evening it runs in red,
// white and ink blue, one after the other (505 and 974).
const papers={dark:['#333a4a','#3a4152','#e9edf2','#aeb9c6'],blue:['#22315f','#2a3874','#e9edf2','#aeb9c6'],red:['#b3141c','#c21a21','#ffffff','#f6d6d2'],white:['#eef0f2','#e3e7ec','#1d2f63','#5a6c98'],ink:['#1a2142','#232b55','#f3f5f8','#b9c4dc']} as const
type Paper=keyof typeof papers
const led=(k:number,paper:Paper):Draw=>(c,w,h)=>{
 const [a,b,ink,soft]=papers[paper],g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fillRect(0,0,w,h)
 if(k===0){type(c,'SHANGHAI',w*.5,h*.40,h*.46,ink,.10);type(c,'GRAND PRIX',w*.5,h*.76,h*.2,soft,.32)}
 else if(k===1){ribbon(c,w*.36,h*.56,h*.34);type(c,'EXPO CULTURE PARK',w*.7,h*.54,h*.24,ink,.08)}
 else if(k===2)name(c,w/2,h*.5,h*.46,ink)
 else{type(c,'INTERNATIONAL',w*.5,h*.36,h*.27,ink,.06);type(c,'EQUESTRIAN CENTRE',w*.5,h*.68,h*.27,ink,.06)}
 // Cabinets of half a metre: a hair between them, and one that is a little too bright.
 c.fillStyle='rgba(0,0,0,.3)';for(let x=w/16;x<w;x+=w/16)c.fillRect(x,0,1,h);c.fillStyle='rgba(160,190,255,.05)';c.fillRect(w*floor(hash(k,3)*16)/16,0,w/16,h)
 // Sand that horses have thrown against it lies on the lowest hand of the glass, more of it in one place than in the next.
 for(let i=0;i<w/2;i++){const x=w*hash(i,k+3),thick=.35+.65*(.5+.5*sin(x*.021+k*2)*sin(x*.007+1)),y=h*(1-(.02+.34*hash(i,k+7)**3)*thick),d=.5+1.3*hash(i,k+9)**2;c.fillStyle=`rgba(196,178,148,${.20+.45*hash(i,k+11)})`;c.fillRect(x,y,d*1.7,d*1.4)}
 for(let i=0;i<w/6;i++){const x=6*i,t=h*(.05+.11*hash(i,k+13)),g=c.createLinearGradient(0,h-t,0,h);g.addColorStop(0,'rgba(196,178,148,0)');g.addColorStop(1,`rgba(196,178,148,${.22+.3*hash(i,k+15)})`);c.fillStyle=g;c.fillRect(x,h-t,6,t)}
}
// Ink that runs over grey: hills, one behind the other, each dark at its crest.
const hills=(k:number,paper:string,inks:readonly string[]):Draw=>(c,w,h)=>{
 c.fillStyle=paper;c.fillRect(0,0,w,h)
 for(let i=0;i<5;i++){const x=w*(hash(k,i)*1.1-.2),l=w*(.44+.46*hash(k,i+9)),y=h*(.05+.10*i+.24*hash(k,i+20)),g=c.createLinearGradient(0,y,0,h);g.addColorStop(0,inks[i%inks.length]);g.addColorStop(.35,inks[i%inks.length]+'b0');g.addColorStop(.92,paper+'00');c.fillStyle=g;c.beginPath();c.moveTo(x,h);c.bezierCurveTo(x+l*.22,h*.95,x+l*.3,y,x+l*.52,y);c.bezierCurveTo(x+l*.7,y,x+l*.8,h*.8,x+l,h);c.fill()}
}
// The long waves of the show, metre by metre as they run along the guests' side: from, to, where the crest is, how high, whether
// the wave stands on the lower edge or hangs from the upper one, and which end is the dark one. After 33 metres they begin again.
export const run=33
const waves:readonly (readonly [number,number,number,number,1|-1,1|-1])[]=[
 [-1.9,1.5,.2,.44,1,1],[1.2,4.6,2.7,.80,1,1],[4.2,7.4,5.2,.50,-1,1],[7.1,10.4,8.6,.50,1,-1],[10.5,15.6,12.4,.62,-1,-1],[13.2,17.4,15.6,.70,1,1],[16.6,19.0,17.6,.38,-1,1],[18.6,24.2,20.6,.84,1,-1],[23.0,27.6,25.8,.55,-1,1],[26.4,30.2,28.7,.72,1,1],[29.8,33.2,31.2,.46,-1,-1],[31.1,34.5,33.2,.44,1,1]]
const swell=(paper:string,ink:string,lilac:string,deep:number):Draw=>(c,w,h)=>{
 const X=(m:number)=>m*w/run,edge=(d:number)=>d>0?h*.97:h*.03
 for(const [a,b,m,y,d,e] of waves){
  const base=edge(d),top=base-d*y*h*.93,line=(o:number)=>{c.moveTo(X(a),base+o);c.bezierCurveTo(X(a+(m-a)*.45),base-d*h*.03+o,X(a+(m-a)*.55),top+o,X(m),top+o);c.bezierCurveTo(X(m+(b-m)*.38),top+o,X(m+(b-m)*.62),base-d*h*.16+o,X(b),base+o)}
  const g=c.createLinearGradient(X(a),0,X(b),0),at=(t:number)=>e>0?t:1-t;g.addColorStop(at(0),lilac+'00');g.addColorStop(at(.30),lilac+'66');g.addColorStop(at(.62),ink+(deep>.9?'c8':'98'));g.addColorStop(at(1),ink+(deep>.9?'f6':'d0'))
  c.save();c.beginPath();line(0);c.closePath();c.fillStyle=g;c.fill();c.clip()
  // Fine lines follow the crest and lose themselves in the paper.
  c.strokeStyle=paper;c.lineWidth=max(1,h*.012);for(let q=1;q<13;q++){c.globalAlpha=.20*(1-q/14);c.beginPath();line(d*q*h*.058);c.stroke()}
  c.restore()
 }
}
const band:Draw=(c,w,h)=>{c.fillStyle='#b9bcc3';c.fillRect(0,0,w,h);swell('#b9bcc3','#2a3454','#77738c',1)(c,w,h);c.fillStyle='rgba(40,46,60,.34)';for(let i=1;i<13;i++)c.fillRect(floor(i*w/13),0,1,h)}
// The film on the glass before every terrace: long dunes of ink that run over three and four panes, and between them the white cloths of
// the tables shine through, each hung in its own folds and no two as wide (974 and 605). Thin steel joints, and no frame.
const film:Draw=(c,w,h)=>{
 const m=w/run,g0=c.createLinearGradient(0,0,0,h);g0.addColorStop(0,'#727f95');g0.addColorStop(1,'#56627a');c.fillStyle=g0;c.fillRect(0,0,w,h)
 for(let x=.2,i=0;x<run-1.2;i++){const l=1.3+1.9*hash(i,5),a=x*m,b=min(run-.1,x+l)*m,low_=h*(.80+.26*hash(i,2)),dip=h*(.10+.22*hash(i,9)),g=c.createLinearGradient(a,0,b,0),k=hash(i,8)
  g.addColorStop(0,'#aab0bb');g.addColorStop(.18+.2*k,'#d9dadd');g.addColorStop(.62,'#c9ccd2');g.addColorStop(.8,'#dcdddf');g.addColorStop(1,'#a3aab6');c.fillStyle=g
  c.beginPath();c.moveTo(a,0);c.lineTo(b,0);c.lineTo(b-(b-a)*.10*k,low_);c.quadraticCurveTo(a+(b-a)*.5,low_+(hash(i,4)<.5?dip:-dip),a+(b-a)*.12*(1-k),low_*(.86+.2*hash(i,6)));c.closePath();c.fill()
  x+=l+.12+.9*hash(i,3)**2}
 // A dune rises slowly from one side, is darkest under its crest, breaks off steeply and is pale at its foot. Some hang from above.
 for(const [a,b,y,e,d] of [[-1.2,4.1,.06,1,1],[3.2,6.9,.40,-1,-1],[5.6,11.8,.10,1,1],[11.0,14.2,.52,-1,1],[12.6,18.9,.02,-1,-1],[17.6,21.4,.34,1,1],[20.2,26.6,.08,1,1],[25.4,28.3,.46,-1,-1],[27.4,33.9,.14,-1,1]] as const){
  const X=(t:number)=>(e>0?a+(b-a)*t:b-(b-a)*t)*m,Y=(v:number)=>d>0?h*v:h*(1-v),g=c.createLinearGradient(X(0),0,X(1),0);g.addColorStop(0,'rgba(84,98,132,0)');g.addColorStop(.32,'rgba(76,90,126,.42)');g.addColorStop(.74,'rgba(38,50,86,.94)');g.addColorStop(1,'rgba(58,72,108,.70)')
  c.save();c.beginPath();c.moveTo(X(0),Y(1));c.bezierCurveTo(X(.30),Y(.90),X(.50),Y(y),X(.74),Y(y));c.bezierCurveTo(X(.86),Y(y),X(.90),Y(.78),X(1),Y(1));c.fillStyle=g;c.fill();c.clip();const q=c.createLinearGradient(0,Y(y),0,Y(1));q.addColorStop(.35,'rgba(196,202,212,0)');q.addColorStop(1,'rgba(196,202,212,.50)');c.fillStyle=q;c.fillRect(0,0,w,h);c.restore()}
 for(let i=0;i<26;i++){c.fillStyle=i%2?'rgba(214,224,232,.30)':'rgba(30,38,52,.42)';c.fillRect(floor(i*1.27*m),0,1,h)}
 c.fillStyle='rgba(225,232,238,.40)';c.fillRect(0,0,w,1)
}
// The cloths between the pictures: plain, ink blue in one row and violet in the next, darker under the roof, the mark and the name small in the middle (974).
const tall=(k:number):Draw=>(c,w,h)=>{
 const g=c.createLinearGradient(0,0,w*.2,h),[a,m,e]=k%3===1?['#3a3360','#5a4a84','#6a5590']:k%3?['#17264e','#24407a','#27447c']:['#182a57','#21396f','#2a4580'];g.addColorStop(0,a);g.addColorStop(.4,m);g.addColorStop(1,e);c.fillStyle=g;c.fillRect(0,0,w,h)
 ribbon(c,w*.47,h*.47,w*.11);type(c,'SHANGHAI',w*.5,h*.585,w*.082,'#e4e6ee',.08);type(c,'GRAND PRIX',w*.5,h*.632,w*.046,'#cfd3e0',.2);name(c,w*.5,h*.735,w*.086,'#eceef4');c.fillStyle='rgba(228,230,240,.7)';c.fillRect(w*.14,h*.785,w*.72,max(1,h*.004))
}
export const strip=(k:number):Draw=>(c,w,h)=>{const g=c.createLinearGradient(0,0,w,0);g.addColorStop(0,'#1b2f68');g.addColorStop(1,'#28448a');c.fillStyle=g;c.fillRect(0,0,w,h);name(c,w*.68,h*.38,h*.34,'#f2f4f7');type(c,'SHANGHAI INTERNATIONAL EQUESTRIAN CENTRE',w*.68,h*.76,h*.15,'#d4dcec',.02);type(c,k?'EXPO CULTURE PARK':'GRAND PRIX',w*.2,h*.5,h*.26,'#dfe6f4',.12)}
// The cloth under the glass of the lounge: ink blue, the name three times.
export const long:Draw=(c,w,h)=>{const g=c.createLinearGradient(0,0,w,0);g.addColorStop(0,'#1c2550');g.addColorStop(.6,'#232c60');g.addColorStop(1,'#1d2653');c.fillStyle=g;c.fillRect(0,0,w,h);type(c,'SHANGHAI GRAND PRIX',w*.16,h*.5,h*.30,'#e6eaf2',.10);name(c,w*.5,h*.42,h*.34,'#eef0f5');type(c,'SHANGHAI INTERNATIONAL EQUESTRIAN CENTRE',w*.5,h*.76,h*.13,'#c6cede',.04);type(c,'EXPO CULTURE PARK',w*.85,h*.5,h*.28,'#e6eaf2',.10)}
// The gate of lit panels the riders come through: the name over the way, the ribbon on both posts.
export const lintel:Draw=(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#1b3f94');g.addColorStop(1,'#1d4aa8');c.fillStyle=g;c.fillRect(0,0,w,h);name(c,w/2,h*.40,h*.36,'#ffffff');type(c,'SHANGHAI GRAND PRIX',w/2,h*.76,h*.17,'#dfe8fa',.14)}
export const post_:Draw=(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#1d4aa8');g.addColorStop(1,'#1a3c8c');c.fillStyle=g;c.fillRect(0,0,w,h);for(const y of [.16,.46,.76]){ribbon(c,w*.46,h*y,w*.2);c.fillStyle='rgba(235,242,255,.85)';c.fillRect(w*.22,h*(y+.085),w*.56,max(1,h*.012))}}
// The backdrop of the prize-giving: two broad arcs before a pale disc, white and ink blue.
export const podium:Draw=(c,w,h)=>{
 c.fillStyle='#1b2a52';c.fillRect(0,0,w,h);c.fillStyle='#e7ebf2';c.beginPath();c.roundRect(0,h*.06,w,h*.8,h*.34);c.fill()
 for(const s of [-1,1]){c.fillStyle='#22366c';c.beginPath();c.ellipse(w/2+s*w*.27,h*.46,w*.1,h*.44,0,0,2*PI);c.fill();c.fillStyle='#e7ebf2';c.beginPath();c.ellipse(w/2+s*w*.21,h*.46,w*.105,h*.42,0,0,2*PI);c.fill()}
 type(c,'SHANGHAI',w/2,h*.22,h*.13,'#22366c',.1);ribbon(c,w/2-w*.02,h*.5,h*.17);type(c,'GRAND PRIX',w/2,h*.76,h*.08,'#5a6c98',.3)
}
export class Boards{
 readonly print=new Print(2048,2048);readonly lit=new Print(2048,1024)
 readonly shots:[ReturnType<typeof four>,number][]=[]
 // What burns behind the glass once it is dark.
 readonly glow=inside()
 constructor(readonly evening=false){}
 led(k:number,paper:Paper){return this.lit.face('led'+k+paper,1018,140,led(k,paper))}
 band(){return this.print.face('band',2040,62,band)}
 film(){return this.print.face('film',2040,96,film)}
 cloth(k:number,wide:boolean){return this.print.face('cloth'+k+wide,wide?600:300,wide?250:300,tall(k))}
 tag(n:number){return this.print.face('tag'+n,76,34,(c,w,h)=>{c.fillStyle='#e4e6e6';c.fillRect(0,0,w,h);type(c,String(n).padStart(2,'0'),w/2,h*.54,h*.8,'#2a2e33',.04,700)})}
 one(key:string,w:number,h:number,draw:Draw){return this.print.face(key,w,h,draw)}
}
export const four=(t:Tiers,x0:number,x1:number,y0:number,y1:number,z:number)=>([[x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z]] as P3[]).map(p=>t.world(p)) as [P3,P3,P3,P3]
// Lit boards stand on the sand along the whole front. On the guest side a printed wave hides the wall above them.
export function front(t:Tiers,q:Boards,x0:number,x1:number,side:number,wave:boolean){
 const span=8.2,h=1.08,n=Math.max(1,Math.round((x1-x0)/span)),w=(x1-x0)/n
 for(let i=0;i<n;i++){const a=x0+i*w,e=a+w,k=(i*3+side)%4;q.lit.quad(...four(t,a,e,.06,h,.2),q.led(k,q.evening?(['white','red','ink','white','ink','red','white'] as const)[(i+3*side)%7]:(i+side)%5===2?'blue':'dark'));if(wave){const u=((a-x0)%run)/run,v=u+w/run;if(v<=1)q.print.quad(...four(t,a,e,h+.03,2.06,.12),q.band(),[u,v]);else{const m=a+(1-u)*run;q.print.quad(...four(t,a,m,h+.03,2.06,.12),q.band(),[u,1]);q.print.quad(...four(t,m,e,h+.03,2.06,.12),q.band(),[0,v-1])}}}
}
// The bare walls between the glass carry the show: pictures of horses over a fence and cloths by turns, two to three metres wide (974). At the
// gate end one picture as wide as the block (505).
export function rear(t:Tiers,q:Boards,x0:number,x1:number,y0:number,y1:number,z:number,wide=false){
 const w=x1-x0,h=y1-y0;if(wide){q.shots.push([four(t,x0+.06,x1-.06,y0,y1,z),3]);return}
 const n=2*max(0,round((w/(h*.68)-1)/2))+1,k=round(Math.abs(x0));for(let i=0;i<n;i++){const lean=.05*h,at=(j:number,o:number)=>x0+w*j/n+(j&&j<n?o:0),A=at(i,-lean),B=at(i+1,-lean),C=at(i+1,lean),D=at(i,lean),f=([[A,y0,z],[B,y0,z],[C,y1,z],[D,y1,z]] as P3[]).map(p=>t.world(p)) as [P3,P3,P3,P3]
  // A picture at both ends, cloths between them, their seams leaning.
  if(i%2===0)q.shots.push([f,((i>>1)+k)%3]);else q.print.quad(...f,q.cloth(k%3,false))}
}
// The pictures of the show are pictures of this game: three upright ones over a long one on one sheet.
export function pictures(q:Boards,root:T.Object3D){
 if(!q.shots.length)return
 const p:number[]=[],u:number[]=[];for(const [[a,b,c,d],k] of q.shots){const [l,r,o,e]=k<3?[k/3,(k+1)/3,.4,1]:[0,1,0,.4],m=.004;p.push(...a,...b,...c,...a,...c,...d);u.push(l+m,o+m,r-m,o+m,r-m,e-m,l+m,o+m,r-m,e-m,l+m,e-m)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.computeVertexNormals()
 const grey=new T.DataTexture(new Uint8Array([96,100,118,255]),1,1);grey.colorSpace=T.SRGBColorSpace;grey.needsUpdate=true
 const m=new T.MeshStandardMaterial({map:grey,roughness:.62,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-6}),o=new T.Mesh(g,m);o.name='Pictures of the show';o.receiveShadow=true;root.add(o)
 if(typeof document!=='undefined')void picture('arena/show-pictures',{srgb:true}).then(t=>{m.map=t;if(q.evening){m.emissiveMap=t;m.emissive.setScalar(.10);m.needsUpdate=true}grey.dispose()},e=>console.warn('No pictures on the walls',e))
}
