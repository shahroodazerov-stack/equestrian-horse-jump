// Die drei Ziele auf Deutsch. Jedes nennt ein Pferd, einen Ort oder einen Menschen.
import type {Aim} from '../../../web/career/aims'
import type {Memory} from '../../../web/career/facts'
import {ago,fence,month,number,place,seconds} from './words'
import {levels} from '../../season-plan'

const people={halvard:'Halvard',luana:'Luana',valentin:'Valentin'}
const metres=(cm:number)=>(cm/100).toFixed(2).replace('.',',')
const over={water:'über das Wasser',combination:'durch die Kombination',oxer:'über die Oxer',upright:'über die Steilsprünge',timber:'über das Holz',brush:'über die Hecke',bank:'über den Wall',ford:'durch die Furt'}
const big=(s:string)=>s[0].toUpperCase()+s.slice(1)
export function aimsDe(m:Memory,a:Aim,now:number):string{
 const h='h' in a&&a.h!==undefined?m.horses[a.h]?.name??'':'',in_='place' in a&&a.place?'in '+place(a.place):'',mare='h' in a&&a.h!==undefined&&m.horses[a.h]?.sex===0
 switch(a.k){
  case 'over':return `Mit ${h} ${in_} fehlerfrei ${over[a.kind]}.`
  case 'finish':return `${h} ${in_} bis ins Ziel reiten und nicht nur bis zum letzten Sprung.`
  case 'back':return `Diesmal ${in_} mit ${h} ins Ziel kommen.`
  case 'ahead':return a.s!==undefined?`${big(seconds(a.s))} schneller als letztes Mal, dann bist du ${in_} vor ${people[a.who]}.`:`${big(in_)} vor ${people[a.who]} sein.`
  case 'height':return `Die erste Nullrunde über ${metres(a.tall)} mit ${h}, ${in_}.`
  case 'leave':return `Mit ${h} ${in_} ${{combination:'die Kombination',oxer:'die Oxer',upright:'die Steilsprünge'}[a.kind as 'oxer']} liegen lassen.`
  case 'new':return `Zum ersten Mal nach ${place(a.place)}, mit ${h}.`
  case 'home':return `Eine Woche Wiese für ${h}.`
  case 'start':{
   if(a.was)return a.was.place===a.place?`${big(in_)} fiel ${ago(a.was.at,now)} ${fence(a.was.spot)[0]}. Diesmal bleibt er liegen, mit ${h}.`:`In ${place(a.was.place)} fiel ${fence(a.was.spot)[0]}. ${big(in_)} bleibt alles liegen, mit ${h}.`
   return a.row?`${big(number(a.row))} Nullrunden hintereinander mit ${h}. Die nächste ist ${in_}.`:`Mit ${h} nach ${place(a.place)} und zurück, und Tomek hat nichts aufzuschreiben als das Heu.`
  }
  case 'dublin':if(a.tall)return `Mit ${h} in Dublin null über ${(a.tall/100).toFixed(2).replace('.',',')}, bis Ende August. In Klammern steht noch ein Name.`;return `Mit ${h} null in Dublin, bis ${month(a.at)}. Philippa hat es mit Bleistift aufgeschrieben.`
  case 'even':return `Bis ${month(a.at)} aus den roten Zahlen. Philippa möchte eine Null sehen.`
  case 'licence':return `Drei gute Runden über 1,30 mit ${h}, dann stehen dir die Turniere im Ausland offen.`
  case 'level':return `Mit ${h} im ${month(a.at)} nach ${place(a.place)}, zum ersten Mal ${levels[a.level]}.`
  case 'summer':return `${h} vor dem Winter über ${metres(a.tall)}, ohne Eile.`
  case 'duel':return a.you===a.they?`Die Sache mit ${people[a.who]} klären. Es steht ${number(a.you)} zu ${number(a.they)}.`:a.you<a.they?`${people[a.who]} einholen. Es steht ${number(a.they)} zu ${number(a.you)}.`:`Vor ${people[a.who]} bleiben. Es steht ${number(a.you)} zu ${number(a.they)}${a.who==='luana'?', egal, was sie erzählt':''}.`
  case 'aachen':return a.left>0?`Das große Stadion in Aachen. In Hannekes Kalender ${a.left===1?'steht noch ein Sommer':'stehen noch '+number(a.left)+' Sommer'}.`:'Das große Stadion in Aachen. Hanneke hat den Juli wieder eingekringelt.'
  case 'aachendone':return 'Noch einmal Aachen. Das erste Mal war zum Schauen da.'
  case 'own':return `${h}${a.years?`, ${number(a.years)} Jahre alt,`:''} fehlerfrei über ${metres(a.tall)}, und ausgebildet hat ${mare?'sie':'ihn'} niemand außer dir.`
  case 'owndone':return `Noch eins, von ganz unten an. ${h} ist fertig ausgebildet.`
  case 'bestdone':return a.you+a.they?`Wieder vor Halvard sein. Dieses Jahr steht es ${number(a.you)} zu ${number(a.they)}, und er kennt die Zahl auch.`:'Wieder vor Halvard sein. Das erste Mal hat er nicht vergessen.'
  case 'best':return a.you+a.they?`In einem Jahr dreimal vor Halvard sein. Bisher ${number(a.you)} zu ${number(a.they)}.`:'In einem Jahr dreimal vor Halvard Nesset sein. Dafür müsste er dich erst einmal kennen.'
  case 'none':if(h)return `Kein Turnier im Kalender. Hanneke hat hinter der Scheune eine Kombination für ${h} aufgebaut.`;return now?'Noch kein Plan. Hanneke hat den Kalender auf den Tisch gelegt.':''
 }
}
