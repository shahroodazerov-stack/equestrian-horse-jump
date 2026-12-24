import type {Extra,Spine} from '../spine'
import {number,times} from './words'
// Der lange Faden einer Saison. Links, wo er steht, rechts der eine Satz, der
// an ihn erinnert. Er wird erzählt und nicht gesprochen, und es steht nichts
// darin, was nicht in den Tatsachen steht.
const at:Record<string,[string,string,string]>={water:['am Wasser','das Wasser','über das Wasser'],combination:['in der Kombination','die Kombination','durch die Kombination'],oxer:['an einem Oxer','einen Oxer','über einen Oxer'],upright:['an einem Steilsprung','einen Steilsprung','über einen Steilsprung'],
 timber:['am festen Sprung','den festen Sprung','über den festen Sprung'],brush:['an der Hecke','die Hecke','durch die Hecke'],bank:['am Wall','den Wall','über den Wall'],ford:['an der Furt','die Furt','durch die Furt']}
const forms:Record<string,[string,string]>={years:['ein Jahr','Jahre'],starts:['ein Start','Starts'],won:['ein Sieg','Siege'],rails:['eine Stange','Stangen'],towns:['ein Turnier','Turniere']}
const many=(n:number,[one,more]:[string,string])=>n===1?one:number(n)+' '+more
export const extra:Extra=(about,num)=>({
 ...(at[about]?{at:at[about][0],it:at[about][1],over:at[about][2]}:{}),
 ...Object.fromEntries(Object.entries(forms).flatMap(([k,w])=>num[k]===undefined?[]:[[k==='years'?k:k+'_',many(num[k],w)]])),
 // Mit Dativ: nach drei Jahren, nach zwölf Starts.
 ...(num.years===undefined?{}:{nachyears:num.years===1?'einem Jahr':number(num.years)+' Jahren'}),...(num.starts===undefined?{}:{nachstarts:num.starts===1?'einem Start':number(num.starts)+' Starts'}),...(num.won===undefined?{}:{mitwon:num.won===1?'einem Sieg':number(num.won)+' Siegen'}),
 ...(num.stops===undefined?{}:{stopped:times(num.stops)}),...(num.tired===undefined?{}:{flat:num.tired?number(num.tired):'keinen'})})
export const spine:Spine={
 'title.fear.water':[['{Horse} und das Wasser'],['Die andere Seite']],
 'title.fear.combination':[['Zwischen A und B'],['{Horse}, A bis B']],
 'title.fear.oxer':[['{Horse} und der Oxer'],['Die hintere Stange']],
 'title.fear.upright':[['{Horse} und der Steilsprung'],['{Horse} sagt nein']],
 'title.fear':[['{Horse} sagt nein'],['Was {er} nicht springt']],
 'title.young':[['Keiner hetzt {horse}'],['{Horse} hat Zeit'],['Noch nicht, {horse}']],
 'title.old':[['{Horse}, {age}'],['Noch eins mit {horse}'],['Die letzte Startliste']],
 'title.natter':[['Halvards richtiger Tag'],['Nattergal, {age}']],
 // --- Ein Pferd mit einer Angst ------------------------------------------------------------
 'fear.water.begin':[
  ['Zweimal nein','In {first} ist {horse} am Wasser stehen geblieben und in {second} wieder. In den meisten Großen Preisen steht eins.'],
  ['Zweimal nein','In {second} war das Wasser die {n}, und {horse} wollte nicht. In {first} war es genauso.'],
  ['Das zweite Nein','Wasser in {first}, Wasser in {second}. Umwerfen kann man da nichts, und {horse} geht trotzdem nicht.']],
 'fear.combination.begin':[
  ['Zweimal nein','{Horse} ist in {first} in der Kombination stehen geblieben und in {second} wieder. Parcours ohne Kombination gibt es fast keine.'],
  ['Das zweite Nein','Bei A geht es noch, bei B hat {horse} es sich anders überlegt. Erst in {first}, dann in {second}.'],
  ['Zweimal nein','Eine Kombination, das sind zwei Sprünge und keine Zeit zum Fragen. {Horse} hat trotzdem gefragt, in {first} und in {second}.']],
 'fear.begin':[
  ['Zweimal nein','{Horse} ist in {first} {at} stehen geblieben und in {second} wieder. Im nächsten Parcours steht auch so einer.'],
  ['Das zweite Nein','In {first} konnte es noch am Licht liegen. In {second} blieb {horse} wieder {at} stehen.'],
  ['Zweimal nein','In {first} hat {horse} {at} nein gesagt. In {second} hat {er} es wiederholt, und damit ist es eine Frage.']],
 'fear.begin.same':[
  ['Zweimal nein, ein Ort','{Horse} ist zweimal {at} stehen geblieben, beide Male in {second}. Noch weiß keiner, ob es am Sprung liegt oder an der Stadt.'],
  ['Das zweite Nein','{Horse} blieb {at} stehen, {when}, wo {er} schon einmal stehen geblieben war. Beide Male {second}, beide Male nein.']],
 'fear.again':[
  ['{Stops} Turniere, eine Antwort','{When} war es {place}, und {horse} blieb {at} stehen. Das sind jetzt {stops} Turniere.'],
  ['{Stopped} nein','Anderer Parcours, andere Stadt, und {horse} blieb {at} stehen. {Place} war das Turnier Nummer {stops}.'],
  ['Immer noch nein','Du hast {horse} auf {stops} Turnieren dasselbe gefragt. In {place} war auch die Antwort dieselbe.'],
  ['Wieder nein','{Place} kommt mit auf die Liste. {Horse} blieb {at} stehen, und diesmal war es die {n}.']],
 'fear.back':[
  ['Wieder von vorn','In {clean} ging {horse} {over}. In {place} blieb {er} stehen. Beides ist {horse}.'],
  ['Einen Schritt zurück','In {place} blieb {er} wieder {at} stehen. {Clean} war kein Zufall, und das hier auch nicht.'],
  ['Zurück auf null','In {clean} war es gut, in {place} war es ein Nein {at}. Drei hintereinander müssen es sein, und du hast wieder keins.'],
  ['Es war nur kurz weg','{When} ist {horse} noch einmal {at} stehen geblieben. Nach {clean} hatte es ausgesehen, als wäre es vorbei.']],
 'fear.hand':[
  ['Selbst hinausgeritten','In {place} blieb {horse} {at} stehen, und du hast die Hand gehoben, bevor jemand geläutet hat.'],
  ['Ein Nein und eine Hand','{Horse} hat in {place} {at} nein gesagt. Du hast es auch gesagt, mit der Hand, und bist im Schritt hinaus.']],
 'fear.water.once':[
  ['Einmal drüber. Drei braucht es.','In {place} war das Wasser die {n}, und {horse} ist gesprungen. Eins ist ein guter Tag. Drei sind eine Antwort.'],
  ['Einmal trockene Füße','In {place} ist {horse} drüben gelandet, {gap} Wochen nach dem letzten Nein. Versprochen hat {er} damit nichts.']],
 'fear.once':[
  ['Einmal gut. Drei braucht es.','In {place} ging {horse} {over}. Eins ist ein guter Tag. Drei sind eine Antwort.'],
  ['Ein Ja','{Horse} ging in {place} {over}, {gap} Wochen nach dem letzten Nein. Versprochen hat {er} damit nichts.']],
 'fear.onceagain':[
  ['Wieder eins','In {place} ging {er} wieder {over}. Das ist eins. Eins war es schon einmal.'],
  ['Ein Ja nach {stops} Nein','{Horse} ging in {place} {over}. Es ist ein Ja, und Jas gab es vorher auch.'],
  ['Eins. Noch mal.','{Place}, und {horse} ging {over}. Es wird wieder von vorn gezählt.'],
  ['Zurück bei eins','{When} ging {er} in {place} {over}. Das letzte Nein war im {since}.']],
 'fear.twice':[
  ['Zwei. Eins fehlt.','Erst {second}, jetzt {place}. {Horse} zählt nicht mit. Du schon.'],
  ['Zwei hintereinander','{Horse} ging {over}, in {second} und in {place}. Der dritte ist derselbe Sprung, nur mit mehr Leuten dahinter.'],
  ['Zweimal ja','{Second} war eins, {place} war zwei. Der nächste macht drei daraus oder null.'],
  ['Eins vor drei','In {place} ging {horse} {over}, zum zweiten Mal hintereinander. Das letzte Nein war im {since}.']],
 'fear.water.touched':[
  ['Ein nasser Fuß','In {place} trat {horse} ins Wasser und lief weiter. Vier Fehler, und kein einziger davon war ein Nein.'],
  ['Drin und nicht davor','{Horse} sprang in {place} zu kurz und wurde nass. Das kostet so viel wie eine Verweigerung und ist mehr wert.']],
 'fear.touched':[
  ['Gegangen, mit Stange','In {place} ging {horse} {over}, und eine Stange kam mit. Das kostet so viel wie eine Verweigerung und ist mehr wert.'],
  ['Vier Fehler, kein Nein','In {place} fiel eine Stange, ausgerechnet da. Gegangen war {horse} trotzdem.']],
 'fear.around':[
  ['{Count} Turniere ohne Wasser','Seit {place} bist du {count} Turniere geritten, und auf keinem stand Wasser. {Horse} hat nicht gefragt, warum.'],
  ['Außen herum','Seit {place} suchst du die Turniere aus, und Wasser war auf keinem dabei.']],
 'fear.home':[
  ['{Gap} Wochen zu Hause','Seit {place} ist {horse} nicht gestartet. In {gap} Wochen ist {er} vor nichts stehen geblieben, und es stand auch nichts da.'],
  ['Wiese','Der letzte Sprung, den {horse} sich angesehen hat, stand in {place}. Das ist {gap} Wochen her, und auf der Wiese hat nichts eine Nummer.'],
  ['{Gap} Wochen kein Turnier','{Horse} ist zu Hause. {Place} steht noch da, wo du es gelassen hast.']],
 'fear.water.promise':[
  ['Bis {until} kleines Wasser','Du hast {horse} versprochen: bis {until} kein Wasser über 1,20. {Er} kann den Kalender nicht lesen. Du schon.']],
 'fear.combination.promise':[
  ['Achtzig Zentimeter, jeden Morgen','Zu Hause ist die Kombination achtzig Zentimeter hoch, jeden Morgen. Die nächste auf einem Turnier ist es nicht.']],
 'fear.water.lesson':[
  ['Du hast gesagt: ich','Du hast Hanneke gesagt, dass du es bist, der Blick, der nach unten geht. Also wird nicht {horse} geübt.']],
 'fear.combination.lesson':[
  ['Du hast gesagt: ich','Du hast Hanneke gesagt, dass es dein Bein war. Seitdem hast du die Stunden, und {horse} kommt nur mit.']],
 'fear.straight':[
  ['Geradeaus','Hanneke hatte dir zwei Wege außen herum angeboten. Du hast gesagt, ihr macht weiter. {Horse} hat keiner gefragt.']],
 'fear.broke':[
  ['Versprochen bis {until}','In {place} bist du mit {horse} auf Wasser über 1,20 zugeritten. Das Versprechen ging bis {until}.']],
 'fear.water.end.over':[
  ['Vorbei','{Clean}, {second}, {place}. In {place} war das Wasser die {n}, und danach kam die nächste Nummer.'],
  ['Und noch einmal','In {place} ist {horse} übers Wasser gegangen, zum {nth}n Mal hintereinander. Das letzte Nein war im {since}.']],
 'fear.end.over':[
  ['Vorbei','In {place} ging {horse} {over}, zum {nth}n Mal hintereinander. Es ist wieder ein Sprung mit einer Nummer.'],
  ['Und noch einmal','{Clean}, {second}, {place}. Jedes Mal ging {horse} {over}, und das letzte Nein war im {since}.'],
  ['Keine Frage mehr','In {place} ging {horse} {over}. Keiner hat die Luft angehalten, und daran hat man es gemerkt.'],
  ['{Gap} Wochen später','{Gap} Wochen nach dem letzten Nein ging {horse} in {place} {over}, als wäre es nie anders gewesen.']],
 'fear.end.won':[
  ['Vorbei, und gewonnen','{Stopped} wollte {horse} nicht. Dann kamen {clean}, {second} und {place}, und irgendwo dazwischen hast du eine Prüfung gewonnen, in der es stand.'],
  ['Ja, und gewonnen','Das letzte Nein war im {since}. In {place} war es vorbei, und eine Prüfung mit so einem Sprung hast du unterwegs gewonnen.'],
  ['Derselbe Sprung, und gewonnen','Im {since} wollte {horse} nicht. Jetzt geht {er} {over}, und du hast eine Schleife aus einem Parcours, in dem genau das stand.'],
  ['{Gap} Wochen, und ein Sieg','Vom letzten Nein bis {place} waren es {gap} Wochen. Unterwegs kam ein Sieg, und auch da stand es im Parcours.']],
 'fear.end.sold':[
  ['Jetzt fragt jemand anders','{Horse} ist verkauft, mit {stops} Verweigerungen in Tomeks Heft. Wer {ihn} jetzt hat, kommt irgendwann an denselben Sprung.'],
  ['Verkauft, ohne Antwort','Das Letzte zwischen dir und {horse} war ein Sprung in {place}. Bevor du es wusstest, war {er} weg.']],
 'fear.end.told':[['Verkauft, und gesagt','Valentin hat gefragt, und du hast es ihm gesagt. Er hat weniger bezahlt, und er wird darauf vorbereitet sein.']],
 'fear.end.hid':[['Verkauft, und verschwiegen','{Horse} steht jetzt bei Valentin. Er hatte gefragt, ob etwas ist. Es waren {stops} Turniere, und du hast keins genannt.']],
 'fear.end.field':[
  ['Keine Sprünge mehr','{Horse} ist auf {stops} Turnieren {at} stehen geblieben. Jetzt steht {er} auf der Wiese, und keiner fragt {ihn} mehr.'],
  ['Die Frage ging mit','{Horse} ist zum letzten Mal gesprungen. Ob {er} noch einmal {over} gegangen wäre, behält {er} für sich.']],
 'fear.end.still':[
  ['Zwei Saisons, keine Antwort','Das letzte Wort hatte {horse}: {place}, im {month}, nein. Der Winter ist lang genug für eine bessere Frage.'],
  ['{Stops} Turniere. Nein.','Zwei Saisons, und {horse} bleibt immer noch {at} stehen. Ihr kennt euch gut, und genau das wisst ihr voneinander.']],
 'fear.end.half':[
  ['Nicht vorbei, nicht wie vorher','Seit {place} ging {horse} schon wieder {over}, nur keine drei Mal. Das nehmt ihr mit in den Winter.'],
  ['Eine halbe Antwort','Zwei Saisons. Manchmal sagt {horse} {at} nein, manchmal nicht. In Tomeks Heft steht beides.']],
 'fear.end.round':[
  ['Du fragst nicht mehr','Seit {place} stand nichts dergleichen in deinen Parcours. {Horse} hatte nichts, wozu {er} nein sagen konnte.'],
  ['Der lange Weg außen herum','Seit {month} findest du Turniere ohne {it}. Auf denen ist {horse} ein gutes Pferd.']],
 // --- Das junge Pferd ----------------------------------------------------------------------------
 'young.begin':[
  ['{Age} Jahre alt','{Horse} ist {age}. Noch hat keiner etwas an {ihm} falsch gemacht. Ab jetzt wärst du das.'],
  ['Noch kein Start','Du hast ein {age}jähriges Pferd im Stall. Was {horse} von Turnieren hält, entscheidet sich auf den ersten fünf.'],
  ['{Age}, und neu hier','{Horse} ist {age}. Fertig ist ein Pferd mit acht. Bis dahin sagt dir jeder, was {er} jetzt schon springen könnte.']],
 'young.begin.first':[
  ['{Age}, ein Turnier','{Horse} ist {age} und hat in {place} zum ersten Mal einen Platz gesehen. Was {er} davon hält, ist noch offen.']],
 'young.first':[
  ['Ein Turnier','In {place} hat {horse} zum ersten Mal Fahnen und Blumen gesehen, bei {tall}, und nichts berührt. {Er} ist {age}.'],
  ['Ein Turnier, null Fehler','Das erste Turnier war {place}. {Horse} blieb ohne Fehler und weiß nicht, dass es auch anders geht.']],
 'young.first.rails':[
  ['Ein Turnier','Das erste Turnier war {place}, bei {tall}, {rails_} unten. {Horse} ist {age}. Das hängt sich keiner an die Wand, und das muss auch keiner.'],
  ['Das erste ist geritten','{Horse} war in {place}. {Rails_} unten, einmal ganz herum und wieder heim.']],
 'young.first.bad':[
  ['Ein Turnier, nicht bis ins Ziel','Das erste Turnier war {place}, und das Ziel hat {horse} nicht gesehen. {Er} ist {age}. Wichtiger ist das zweite.']],
 'young.soon':[
  ['{Towns} Turniere in {gap} Wochen','{Horse} ist {age} und war in {gap} Wochen auf {towns} Turnieren. {Er} springt alles. So fängt es an.'],
  ['Schon wieder der Lkw','{Horse} ist {age}, und {place} war Nummer {towns} in {gap} Wochen. Am besten kennt {er} inzwischen die Rampe.']],
 'young.tired':[
  ['Müde gestartet','In {place} ging {horse} müde hinein, mit {age}. {Er} hat es für dich getan, und wenn du fragst, tut {er} es wieder.'],
  ['Noch einmal müde','{Place} war nicht {sein} freier Tag. {Horse} ist {age}, und es war die falsche Woche.'],
  ['Nicht ausgeruht','In {place} ging {horse} an den Start, bevor das letzte Turnier ausgeschlafen war. In der Liste steht nur der Start.']],
 'young.no':[
  ['Das erste Nein','In {place} ist {horse} zum ersten Mal in {sein}em Leben stehen geblieben. Mit {age} ist das eine Frage. Mit zehn ist es eine Meinung.'],
  ['Eine Verweigerung','{Horse} hat in {place} nein gesagt. {Er} ist {age}, und merken wird {er} sich, was danach kommt.']],
 'young.hand':[
  ['Früher hinausgeritten','In {place} hast du die Hand gehoben und bist im Schritt hinaus. {Horse} ist {age}, und gelernt hat {er} den Schritt.'],
  ['Ein halber Parcours reicht','{Horse} ist in {place} einen halben Parcours gegangen. Den Rest hast du {ihm} erlassen.']],
 'young.height':[
  ['Null bei {tall}','In {place} blieb {horse} bei {tall} ohne Fehler. Bis dahin waren es {starts_}. {Er} ist {age}.'],
  ['{Tall}, alles liegen geblieben','{Horse} ist {age} und war bei {tall} ohne Fehler. Ab hier rufen die Leute an.'],
  ['{Tall}','{Place}, null Fehler, {tall}. {Horse} weiß nicht, dass die Stangen höher lagen als beim letzten Mal. Du hast nichts gesagt.']],
 'young.won':[
  ['Gewonnen, mit {age}','{Horse} hat in {place} gewonnen, mit {age}. Schwierig wird die nächste Woche, wenn du {ihn} zu Hause lässt. Oder nicht.'],
  ['Eine Schleife mit {age}','{Horse} war in {place} ganz vorn. Wer mit {age} gewinnt, wird genannt. Das ist die Gefahr daran.'],
  ['{Place}, gewonnen','{Horse} hat in {place} gewonnen. Bisher {starts_}, und jetzt wissen die Leute, wie man den Namen schreibt.']],
 'young.grass':[
  ['{Gap} Wochen ohne Turnier','Seit {place} ist {horse} zu Hause. {Ihm} fehlt nichts. Genau darum geht es.'],
  ['Auf der Wiese','Seit {gap} Wochen kein Start. Mit {age} wächst ein Pferd am besten, wenn es nirgends genannt ist.'],
  ['Es wartet keiner','{Gap} Wochen zu Hause. Was aus {horse} wird, das wird {er} gerade im Liegen.']],
 'young.return':[
  ['Wieder draußen','In {place} ging {horse} zum ersten Mal seit {gap} Wochen auf einen Platz. {Er} ist {age} und hat sich alles zweimal angesehen.'],
  ['{Gap} Wochen später','Zwischen {since} und {place} lagen {gap} Wochen. {Horse} hat nichts verpasst. Vom Plan kann man das nicht sagen.'],
  ['Wieder auf der Rampe','{Horse} war in {place}, nach {gap} Wochen zu Hause. {Er} kam breiter zurück, als {er} gegangen war.']],
 'young.said.under':[
  ['Nichts über {limit}','Du hast gesagt, wie hoch {horse} bis {until} springt: {limit}. Sagen kostet nichts. Das kommt noch.'],
  ['{Limit}, bis {until}','{Horse} ist {age}. {Limit} und nicht höher, hast du gesagt. Wer jetzt anruft, ruft umsonst an.']],
 'young.said.few':[
  ['{Count} Turniere, dann Schluss','Du hast die Turniere von {horse} gezählt, bevor du sie geritten bist. {Count}, bis {until}. Das Zählen war der leichte Teil.'],
  ['{Count} bis {until}','{Horse} ist {age} und hat bis {until} noch {count} Turniere. Im Kalender stehen mehr.']],
 'young.kept.under':[
  ['Es blieb bei {limit}','{Limit} hattest du für {horse} gesagt, und dabei blieb es bis zum letzten Tag. Danach fragen wird dich keiner.']],
 'young.kept.few':[
  ['Nicht mehr als {count}','{Count} Turniere hattest du gesagt, und mehr sind es nicht geworden. Was {er} verpasst hat, weiß {horse} nicht. So war es gedacht.']],
 'young.broke.under':[
  ['{Tall} statt {limit}','{Limit} hattest du gesagt. In {place} waren es {tall}. {Horse} ist {age}, und gesagt hatte {er} das nicht.']],
 'young.broke.few':[
  ['Eins mehr als {count}','{Place} war ein Turnier mehr, als du für {horse} gesagt hattest. Es ist nur eine Zahl. Das war sie vorher auch.']],
 'young.refused':[
  ['Nicht zu verkaufen','Jemand hat {money} für {horse} geboten, mit {age}. Du hast nein gesagt. Jetzt musst du recht behalten.'],
  ['{Money}, und nein','{Money} war das Angebot. {Horse} ist {age} und steht, wo {er} vorher stand.']],
 'young.hurt':[
  ['{Gap} Wochen Box','{Horse} ist {age} und lahmt, {gap} Wochen lang. Ein junges Pferd hat vom Stehen noch etwas. Du nicht.'],
  ['Lahm','{Gap} Wochen. {Horse} ist {age}, also ist Zeit dafür. Es muss welche sein.']],
 'young.end.ready':[
  ['{Age}, und heil geblieben','{Starts_} in zwei Saisons, und kaum einer zu viel. {Horse} springt {tall} ohne Fehler und hat nicht gemerkt, dass das hoch ist.'],
  ['Erwachsen','{Horse} ist {age} und bleibt bei {tall} ohne Fehler. Das hat zwei Saisons gedauert. So war es gedacht.']],
 'young.end.slow':[
  ['{Age}, und immer noch Lehrling','{Starts_}, und noch keine Nullrunde bei 1,20. Entweder ist {horse} spät dran, oder du hattest keine Eile. Von außen sieht beides gleich aus.']],
 'young.end.early':[
  ['Früh, und müde','{Starts_}, bevor {er} {age} war, {flat} davon müde. {Horse} kann schon alles. Für wie lange, weiß keiner.'],
  ['Zu viel, zu früh','{Towns_} in zwei Saisons. {Horse} ist {age} und geht wie ein Zwölfjähriger, im Guten und im Schlechten.']],
 'young.end.broken':[
  ['{Gap} Wochen Pause, mit {age}','{Towns_}, und danach {gap} Wochen Box. Springen konnte {horse} jeden dieser Parcours.']],
 'young.end.unknown':[
  ['Noch weiß es keiner','Zwei Saisons, {starts_}. Aus {horse} kann alles werden. {Er} ist jetzt {age}, und es wird eben etwas später.']],
 'young.end.sold':[
  ['Weg, mit {age}','{Horse} ging nach {nachstarts}, mit {age}. Was bei dir aus {ihm} geworden wäre, steht ab jetzt in fremden Ergebnislisten.'],
  ['Jung verkauft','Du hattest {horse}, bis {er} {age} war. Die guten Jahre stehen jetzt in einem anderen Stall.']],
 'young.end.field':[
  ['Keine Turniere mehr','{Horse} ist {age} und startet nicht mehr. {Starts_}. Mehr Zeit war nicht.']],
 // --- Das alte Pferd --------------------------------------------------------------------------------
 'old.begin':[
  ['{Age}, und auf der Liste','{Horse} ist {age} und hat {won_} hinter sich. Einer muss sagen, welches Turnier das letzte ist, und {horse} wird es nicht sein.'],
  ['Noch eine Saison','{Horse} ist {age}. {Starts_}, und einer von denen, die jetzt kommen, ist der letzte. Im Plan ist er nicht markiert.'],
  ['{Place}, mit {age}','In {place} hat für {horse} die Saison angefangen, mit {age}. {Er} hält sie für eine wie jede andere.']],
 'old.smaller':[
  ['{Tall} statt {peak}','In {place} hast du {horse} bei {tall} genannt. {Er} ist schon {peak} gesprungen, und hier blieb auch alles liegen.'],
  ['Niedriger','{Horse} war in {place} ohne Fehler, bei {tall}. {Peak} verlangst du nicht mehr von {ihm}.']],
 'old.high':[
  ['Noch einmal {tall}','In {place} waren es wieder {tall}, mit {age}, und null Fehler. Das ist ja das Schwierige an {horse}.']],
 'old.high.rails':[
  ['Noch einmal {tall}','In {place} waren es wieder {tall}, mit {age}, und {rails_} fielen. Früher ließ {horse} sie liegen, wo sie lagen.']],
 'old.tired':[
  ['Müde in {place}','In {place} ging {horse} müde hinein. Mit acht hat {er} das ausgeschlafen. {Er} ist {age}.'],
  ['Ein Turnier zu viel','Für ein Pferd von {age} kam {place} eine Woche zu früh. {Horse} ging trotzdem hinein. Das hat {er} immer getan.']],
 'old.won':[
  ['Gewonnen, mit {age}','{Horse} hat in {place} gewonnen, {years} nach dem ersten Mal. Es wäre ein guter letzter gewesen.'],
  ['{Won_}','{Place}, gewonnen, mit {age}. Jedes Mal, wenn du ans Aufhören denkst, macht {horse} so etwas.'],
  ['Noch einmal ganz vorn','{Horse} hat in {place} gewonnen. Auf der Startliste ist der Jahrgang klein gedruckt.']],
 'old.place':[
  ['{Place}, {years} später','In {place} hat {horse} zum ersten Mal mit dir gewonnen. {Years} später seid ihr durch dasselbe Tor geritten.']],
 'old.grass':[
  ['{Gap} Wochen kein Start','Seit {place} ist {horse} nicht mehr gestartet. Falls das der letzte war, hat es keiner gesagt.'],
  ['Auf der Wiese, vorerst','{Gap} Wochen seit {place}. {Horse} hat {starts_} hinter sich und eine Wiese vor sich.']],
 'old.hurt':[
  ['Lahm, {gap} Wochen','{Horse} ist {age} und fällt {gap} Wochen aus. In dem Alter zählt man eine Saison von hinten.'],
  ['{Gap} Wochen, mit {age}','{Horse} lahmt. {Gap} Wochen wären nichts für ein Pferd, das noch zehn Saisons vor sich hat.']],
 'old.return':[
  ['Zurück nach {gap} Wochen','Zwischen {since} und {place} lagen {gap} Wochen. {Horse} ist {age} und ging die Rampe hoch, bevor jemand etwas gesagt hatte.'],
  ['Also noch nicht','{Gap} Wochen kein Start, und dann {place}. Du hattest schon gedacht, {since} wäre der letzte gewesen.'],
  ['Noch einmal die Rampe hinunter','Für {place} kam {horse} von der Wiese, mit {age}, nach {gap} Wochen. Wofür die Glocke ist, wusste {er} noch.']],
 'old.named':[
  ['{Second} ist das letzte','Du hast es gesagt: {second}, im {until}, und dann die Wiese. {Horse} ist {age}. Nur {er} weiß es noch nicht.'],
  ['Bis {second}','Tomek wollte wissen, welches Turnier für {horse} das letzte ist. {Second}, hast du gesagt. Alle davor sind jetzt davor.']],
 'old.named.autumn':[
  ['Vor dem Winter','Das letzte Turnier in diesem Jahr ist für {horse} das letzte überhaupt. Das hast du gesagt. Welches es ist, hat noch keiner nachgesehen.']],
 'old.more':[
  ['{Second} war das letzte','{Second} hattest du gesagt. In {place} stand {horse} wieder auf der Liste, mit {age}. Man kann so etwas auch zweimal sagen.']],
 'old.more.autumn':[
  ['Doch noch ein Jahr','Vor dem Winter sollte Schluss sein. In {place} ging {horse} wieder hinein, mit {age}. {Er} hatte nichts dagegen.']],
 'old.end.named':[
  ['Es war {place}','{Place} hattest du gesagt, und {place} war es: {brief}, bei {tall}. {Horse} hat {won_} und eine Wiese, und du kennst das Datum.'],
  ['Der letzte hatte einen Namen','{Place} war der letzte Start von {horse}, und du hattest es vorher gesagt. {Starts_}. Wer kann schon sagen, welcher es war.']],
 'old.end.autumn':[
  ['Vor dem Winter','Mit dem Jahr sollte Schluss sein, hattest du gesagt. Der letzte Start von {horse} war {place}, mit {age}: {brief}.']],
 'old.end.before':[
  ['{Place}, und nicht {second}','{Second} hattest du als das letzte genannt. So weit kam {horse} nicht. Also war es {place}, und an dem Tag wusste das keiner.']],
 'old.end.first':[['Aufgehört mit einem Sieg','{Horse} hat in {place} gewonnen und musste es nie wieder tun. {Won_}, und das war der letzte.']],
 'old.end.clear':[['Der letzte war null','{Place}, {tall}, alles liegen geblieben. Das war der letzte Start von {horse}, mit {age}, und daran wirft keiner mehr etwas um.']],
 'old.end.field':[['Auf der Wiese','Der letzte Start war {place}: {brief}. {Starts_}, {won_}. {Horse} zählt nicht mehr, und angefangen hatte {er} damit nie.']],
 'old.end.sold':[['Verkauft, mit {age}','{Horse} ist mit {age} verkauft worden, nach {mitwon}. Das letzte Turnier muss jetzt jemand anders finden.']],
 'old.end.silent':[['Es war {place}','Seit {month} ist {horse} nicht mehr gestartet. Also war {place} der letzte, bei {tall}. An dem Tag hat das keiner gesagt.']],
 'old.end.goes':[['{Age}, und immer noch genannt','Zwei Saisons und {count} Starts, und keiner davon war der letzte. {Horse} ist {age}, und die nächste Liste gibt es im Januar.']],
 // --- Nattergal ------------------------------------------------------------------------------------------
 'natter.begin.true':[['Du hast es ihm gesagt','Halvard hat dich gefragt, was du an Nattergal siehst, der {age} ist. Du hast es gesagt. Jetzt sucht er den richtigen Tag zum Aufhören.']],
 'natter.begin.kind':[['Du hast gesagt, gut','Halvard hat dich gefragt, was du an Nattergal siehst, der {age} ist. Du warst nett. Er sucht noch jemanden, der es sagt.']],
 'natter.won':[
  ['Nattergal, ganz vorn','Nattergal hat in {place} gewonnen, mit {age}. Halvard wird darauf gehofft haben, und es hilft ihm nicht.'],
  ['Noch einmal','{Place}, und Nattergal vorn. Leichter wird das Aufhören davon nicht.']],
 'natter.ahead':[
  ['Du warst vor ihm','In {place} war {horse} vor Halvard. Das ist noch etwas, wonach er sich fragen kann.'],
  ['{Place}, vor Halvard','In {place} hast du Halvard geschlagen. Herausfinden wollte das von euch beiden keiner.'],
  ['Wieder vorn','{Place}, und Halvard hinter dir. Mit einem jüngeren Pferd würde er mit den Schultern zucken.']],
 'natter.behind':[
  ['Noch nicht fertig','In {place} war Halvard vor dir. Also ist es noch nicht so weit, oder er ist auf dem älteren Pferd besser geritten.'],
  ['Er war besser','Zwischen euch beiden ging {place} an Halvard. Mit {age} ist auch das eine Antwort.']],
 'natter.end.right':[['Der richtige Tag','Nattergals letzter Start war {place}, Platz {pos}. Seitdem hat Halvard ihn nicht mehr genannt, und angekündigt hat es keiner.']],
 'natter.end.true':[['Nach {place}','Seit {place} ist Nattergal nicht mehr gestartet. Du hattest Halvard gesagt, was du siehst, und er hatte dich gefragt, weil du es sagst.']],
 'natter.end.kind':[['Er hat es selbst gemerkt','Seit {place} ist Nattergal nicht mehr gestartet. Du hattest gesagt, er sehe gut aus. Also musste er es allein sehen.']],
 'natter.end.goes':[['Nattergal, noch immer','Nattergal ist {age} und steht noch auf den Listen. Der richtige Tag liegt noch vor ihnen. Oder nicht.']]
}
