// What is printed on the cloth and the sheets round the ring of Baji Koen: large flat shapes in aubergine, violet and
// magenta that run on from one board to the next, and the name of the park in white.
import {Print} from './parts'

const {PI,floor}=Math
type Draw=(c:CanvasRenderingContext2D,w:number,h:number)=>void
// The name as it stands at the entrance of the park. Outlines of Noto Sans JP Bold (docs/assets.md), on a square of 1000.
const koen=[
 'M218 391H840V485H218ZM218 235H840V329H218ZM155 548H850V651H155ZM827 548H948Q948 548 948 565Q947 582 946 594Q940 699 933 766Q926 834 916 872Q906 911 892 927Q875 946 857 954Q839 963 815 966Q795 969 762 970Q730 970 693 969Q692 943 683 912Q674 881 660 858Q690 861 716 862Q742 863 755 862Q767 862 774 860Q781 858 788 851Q797 841 804 810Q811 780 816 720Q822 661 827 565ZM445 719 538 696Q558 740 576 792Q593 843 599 879L500 906Q495 869 480 816Q464 764 445 719ZM606 702 692 673Q715 705 736 744Q758 784 767 812L675 846Q666 818 646 776Q627 735 606 702ZM273 722 374 706Q390 755 400 812Q411 870 413 912L305 931Q305 902 301 866Q297 831 290 793Q282 755 273 722ZM129 676 235 705Q226 754 212 802Q198 850 176 891Q154 932 120 963L23 902Q66 862 92 802Q119 743 129 676ZM454 125H573V588H454ZM155 70H875V173H273V598H155Z',
 'M435 30H557V855Q557 899 545 921Q533 943 504 956Q475 967 432 970Q390 973 326 973Q322 952 310 924Q298 897 286 878Q311 879 336 880Q361 880 382 880Q402 880 410 880Q424 879 430 874Q435 869 435 855ZM61 96H941V190H61ZM278 307V354H719V307ZM163 231H842V430H163ZM139 475H859V866H737V556H139ZM38 599H964V690H38ZM131 736H803V823H131Z',
 'M401 396 544 431Q520 489 492 550Q463 611 433 670Q403 729 374 782Q344 836 316 879L204 844Q231 798 259 742Q287 687 314 628Q340 568 362 508Q385 449 401 396ZM89 807Q159 804 247 800Q335 797 433 792Q531 788 632 783Q734 778 833 773L829 891Q701 899 570 907Q439 915 320 922Q200 928 104 934ZM595 616 711 563Q755 617 799 679Q843 741 880 800Q918 860 942 909L817 975Q797 926 760 864Q723 801 680 736Q637 671 595 616ZM295 53 432 91Q400 170 356 246Q311 322 261 388Q211 453 160 501Q148 487 126 470Q105 454 82 438Q60 421 44 411Q96 370 144 313Q191 256 230 189Q269 122 295 53ZM698 55Q720 99 750 146Q781 193 818 238Q854 284 891 324Q928 365 962 397Q946 409 927 428Q908 446 890 466Q872 485 861 502Q825 464 787 416Q749 369 712 316Q674 264 640 210Q605 156 577 104Z',
 'M594 343H855V450H594ZM201 361H437V465H201ZM540 343H658V796Q658 828 666 836Q674 844 705 844Q712 844 728 844Q745 844 764 844Q783 844 800 844Q817 844 826 844Q843 844 852 836Q861 829 865 807Q869 785 871 743Q891 756 922 770Q954 783 979 788Q972 852 956 888Q941 925 912 940Q884 956 837 956Q829 956 814 956Q798 956 780 956Q762 956 744 956Q725 956 710 956Q695 956 688 956Q631 956 599 942Q567 928 554 894Q540 860 540 797ZM796 343H912V612Q912 651 904 674Q896 698 869 711Q844 724 810 726Q775 729 729 729Q726 705 716 675Q706 645 695 623Q722 624 747 624Q772 624 781 624Q789 624 792 621Q796 618 796 610ZM215 273 330 302Q305 373 270 440Q235 508 193 566Q151 624 106 667Q97 656 80 640Q63 625 46 610Q28 595 14 586Q80 532 132 448Q185 365 215 273ZM132 605 199 523Q227 539 259 560Q291 580 320 601Q348 622 365 639L294 731Q278 712 250 690Q223 667 192 644Q160 622 132 605ZM404 361H427L447 358L521 386Q493 537 438 652Q383 766 306 846Q229 926 135 974Q128 960 113 942Q98 924 82 907Q66 890 53 881Q144 840 215 772Q286 703 334 606Q383 510 404 384ZM57 108H947V219H57ZM266 32H385V301H266ZM617 32H736V301H617Z'
]
export function name(c:CanvasRenderingContext2D,x:number,y:number,h:number,ink='#fff'){
 c.save();c.fillStyle=ink;c.translate(x-h*2.08,y-h/2);c.scale(h/1000,h/1000);for(const d of koen){c.fill(new Path2D(d));c.translate(1050,0)}c.restore()
}
// Beside photograph 935: plum, wine and pink, with less blue in them than one remembers.
const cloth=['#957bb4','#bf6f9f','#86506c','#cda4c0','#8f6ea8','#b0648f','#784862','#bb82ab'],pale=['#d3b6cd','#d6a3c1','#b796c2']
const hash=(a:number,b=0)=>{const s=Math.sin(a*12.9898+b*78.233)*43758.5453;return s-floor(s)}
// One sheet of cloth, twelve and a half metres of it: flat shapes three to five metres wide whose edges stand upright, lean
// or bend. They come from a small set, as printers do it.
export const span=12.5
export const sheet=(i:number,text:''|'latin'|'name'='',size=.4,light=false,parts=4):Draw=>(c,w,h)=>{
 let was=-1;const pick=(k:number)=>{const soft=hash(i,k+9)<(light?.7:.08),list=soft?pale:cloth;let n=floor(hash(i,k)*97)%list.length;if(!soft&&n===was)n=(n+3)%list.length;was=soft?-1:n;return list[n]}
 c.fillStyle=pick(1);c.fillRect(0,0,w,h)
 for(let k=1;k<parts;k++){
  const x=w*(k+(hash(i,k+20)-.5)*.6)/parts,way=hash(i,k+30);c.fillStyle=pick(k+40);c.beginPath()
  if(way<.42){c.moveTo(x,0);c.lineTo(w,0);c.lineTo(w,h);c.lineTo(x,h)}
  else if(way<.74){const l=h*(.55+.6*hash(i,k+50))*(way<.6?1:-1);c.moveTo(x+l/2,0);c.lineTo(w,0);c.lineTo(w,h);c.lineTo(x-l/2,h)}
  else{c.arc(x-h*.9,h*1.25,h*1.5,-PI/2,PI/2);c.lineTo(w,h);c.lineTo(w,0);c.lineTo(x-h*.9,-h*.25)}
  c.closePath();c.fill()
  // A smaller piece in the corner of the next, half as strong.
  if(hash(i,k+60)<.5){c.globalAlpha=.55;c.fillStyle=pick(k+70);c.beginPath();c.moveTo(x+w*.03,h);c.lineTo(x+w*.03+h*.8,h*.3);c.lineTo(x+w*.03+h*1.5,h);c.closePath();c.fill();c.globalAlpha=1}
 }
 // The print runs softly from pink to violet over a few metres.
 {const g=c.createLinearGradient(0,0,w,h*.6);for(let k=0;k<5;k++)g.addColorStop(k/4,hash(i,k+140)<.5?'rgba(104,78,168,.26)':'rgba(214,120,170,.16)');c.fillStyle=g;c.fillRect(0,0,w,h)}
 // Seams where lengths are sewn, and the pull of the lacing.
 c.fillStyle='rgba(10,4,16,.3)';for(let x=w/12.5*3.1;x<w;x+=w/12.5*3.1)c.fillRect(x,0,1,h)
 for(let k=0;k<16;k++){const x=w*hash(i,80+k),l=h*(.2+.6*hash(i,k+100));c.fillStyle=k%2?'rgba(255,240,255,.055)':'rgba(10,0,20,.07)';c.beginPath();c.moveTo(x,k%3?0:h);c.lineTo(x+h*.05,k%3?l:h-l);c.lineTo(x+h*.1,k%3?0:h);c.fill()}
 if(text==='latin'){const g=c as unknown as {letterSpacing:string};c.fillStyle='#f3edf3';c.textAlign='center';c.textBaseline='middle';c.font=`600 ${h*size*1.36}px "Barlow Condensed",sans-serif`;g.letterSpacing=h*.035+'px';c.fillText('BAJI KOEN',w/2,h*.55);g.letterSpacing='0px'}
 if(text==='name')name(c,w/2,h*.52,h*size,'#f3edf3')
}
// The cloth on the rails of the raised walks: white lengths with squares and wedges the colour of raw timber, lengths in plum with a
// bow of magenta, and white ones with the name in grey, by turns.
export const walk=(i:number,text:boolean):Draw=>(c,w,h)=>{
 const v=(k:number)=>.05*hash(i,k)-.025,cuts=[0,.36+v(1),.68+v(2),1],kind=text?[1,2,0]:[0,1,0]
 for(let k=0;k<3;k++){const a=w*cuts[k],l=w*(cuts[k+1]-cuts[k]);c.save();c.beginPath();c.rect(a,0,l+1,h);c.clip()
  if(kind[k]===0){c.fillStyle=k?'#7d2f66':'#6b2b58';c.fillRect(a,0,l+1,h);c.fillStyle=k?'#5a2348':'#a6397c';c.beginPath();c.arc(a+l*(k?.12:.96),h*1.3,h*1.6,0,6.284);c.fill();c.fillStyle='rgba(255,245,250,.8)';c.fillRect(a+l*.38,h*.44,l*.26,h*.09)}
  else{c.fillStyle=kind[k]===2?'#e9e6e4':'#f0eeec';c.fillRect(a,0,l+1,h)
   if(kind[k]===2){c.fillStyle='#8c8786';c.textAlign='center';c.textBaseline='middle';c.font=`600 ${h*.66}px "Barlow Condensed",sans-serif`;c.fillText('BAJI KOEN',a+l/2,h*.54)}
   else{const q=h*(1.05+.25*hash(i,k)),x=a+l*(.16+.12*hash(k,i));c.fillStyle='#9b7f5d';c.fillRect(x,h*.24,q,h);c.fillStyle='#7f6546';c.beginPath();c.moveTo(x+q,h*.24);c.lineTo(x+q+h*1.1,h*.62);c.lineTo(x+q+h*1.5,0);c.lineTo(x+q+h*.3,0);c.closePath();c.fill();c.fillStyle='#b79a76';c.beginPath();c.moveTo(a,h);c.lineTo(a+h*.7,h*.2);c.lineTo(a+h*.9,h);c.closePath();c.fill()}}
  c.restore()}
}
// The board over a way out: cloth on a frame whose lower edge is a shallow bow, white below it.
export const lintel=(i:number):Draw=>(c,w,h)=>{
 c.fillStyle='#e9e6e8';c.fillRect(0,0,w,h);c.save();c.beginPath();c.moveTo(0,0);c.lineTo(w,0);c.lineTo(w,h*.74);c.quadraticCurveTo(w*.55,h*1.06,0,h*.9);c.closePath();c.clip();sheet(i,'latin',.23,false,2)(c,w,h);c.restore()
}
export class Cloth{
 readonly print=new Print(2048,2048)
 // Lengths of the low boards, of the walls between the tiers and of the walks, and the boards over the ways out.
 low(i:number){const k=((i%4)+4)%4;return this.print.face('low'+k,1018,208,sheet(k+3,k%2?'name':'latin',k%2?.44:.4))}
 band(i:number){const k=((i%4)+4)%4;return this.print.face('band'+k,1018,172,sheet(k+44,k%2?'name':'',.34,false,5))}
 rose(i:number){const k=((i%2)+2)%2;return this.print.face('rose'+k,1018,172,sheet(k+61,k?'name':'',.34,true,5))}
 walk(i:number){const k=((i%4)+4)%4;return this.print.face('walk'+k,1018,100,walk(k,k%2===0))}
 lintel(i:number){const k=((i%4)+4)%4;return this.print.face('lintel'+k,340,160,lintel(k+80))}
 // The number of a block on a square of magenta at the foot of its stair.
 tag(n:number){return this.print.face('tag'+n,48,48,(c,w,h)=>{c.fillStyle='#c22b7d';c.fillRect(0,0,w,h);c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.font=`700 ${h*.62}px "Barlow Condensed",sans-serif`;c.fillText(String(n),w/2,h*.54)})}
}
