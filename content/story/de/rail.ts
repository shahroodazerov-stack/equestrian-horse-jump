import {see} from '../text'
import type {Rail} from '../rail'
// Was in der ersten Minute nach der Runde an der Bande gesagt wird. Ein
// Atemzug, und nur über die Runde, die gerade alle gesehen haben.
export const rail:Rail={
 firstwin:[
  ['hanneke',see('Hanneke klatscht nicht. Sie hält {horse} am Zügel, bis du unten bist.'),'Merk dir, wo du stehst. Ab jetzt suchen sie deinen Namen auf der Liste.'],
  ['hanneke','Das war einer. Mach den Gurt auf.'],
  ['tomek','{Er} will die Schleife fressen. Ich sage: morgen.']],
 winclose:[
  ['hanneke','{Gap}. Das ist ein Galoppsprung, den du weggelassen hast.'],
  ['hanneke','{Gap}. Von der Tribüne sieht das keiner. Ich habe es gesehen.'],
  ['tomek','Ich schaue auf die Uhr. {Horse} schaut auf den Eimer. Wir wissen es beide.'],
  ['hanneke','{Gap} vor {who}. Geh Hände schütteln, bevor {er} kalt wird.']],
 win:[
  ['hanneke','{Gap} Vorsprung. Nächstes Mal darfst du langsamer reiten und besser schlafen.'],
  ['tomek','{Er} trägt die Ohren wie einen neuen Hut.'],
  ['hanneke','Es kam keiner in die Nähe. Zur Zeit habe ich also nichts zu sagen. Zu deinen Absätzen schon, aber zu Hause.'],
  ['tomek','Ich habe die Decke, die Schleife und eine Karotte. {Er} nimmt die Karotte.'],
  ['hanneke','Erster Platz. Das Pferd weiß es schon. Jetzt Schritt, zwanzig Minuten.']],
 near:[
  ['hanneke','{Gap} hinter {who}. Es ist immer die Wendung und nie der Galopp.'],
  ['hanneke','{Gap}. Heute Abend gehst du die letzte Wendung noch einmal, zu Fuß.'],
  ['tomek','{Gap}. So lange brauche ich zum Atmen.'],
  ['hanneke','{Gap}. Du weißt, wo. Ich höre dich im Kopf noch einmal reiten.']],
 placed:[
  ['hanneke','Das ist etwas für die Wand. {Who} war um {gap} besser, und damit wissen wir, was wir diese Woche tun.'],
  ['tomek','Schleife ist Schleife. Die Farbe sieht {er} sowieso nicht.'],
  ['hanneke','Unter den ersten drei. Schau nicht so überrascht, einer muss es ja sein.']],
 againfirst:[
  ['hanneke','Deine erste Nullrunde über {tall}. Sie steht im Buch, mit Datum.','Jetzt die Wendung von der {from} zur {to}.'],
  ['tomek','Zum ersten Mal null über {tall}. {Er} weiß es nicht. Ich sage es {ihm} heute Abend.',see('Hinter ihm schreitet Hanneke schon den Weg von der {from} zur {to} ab.')]],
 again:[
  ['hanneke','Null. {Nums} bleiben stehen, den Rest tragen sie hinaus.','Von der {from} zur {to} reiten alle außen herum. Du nicht.'],
  ['hanneke','Null. Steig ab, führ {ihn}, trink etwas. Dann schau dir den Weg von der {from} zur {to} an.'],
  ['tomek','{Er} ist kaum warm. {Er} denkt, das war alles.'],
  ['hanneke',see('Zum ersten Mal heute holt sie die Stoppuhr aus der Tasche.'),'Jetzt gilt es. Von der {from} zur {to}, dort.'],
  ['hanneke','Null. Jeden Sprung, der noch steht, kennst du. Die Wendung von der {from} zur {to} kennst du nicht.']],
 onward:[
  ['hanneke','Das war die erste Hälfte. Die zweite reiten dieselben zwei.'],
  ['tomek','Wasser, Decke, zehn Minuten nichts. Dann kann {er} wieder.']],
 clearfirst:[
  ['hanneke','Die erste Nullrunde über {tall}. Ich habe mir den Tag aufgeschrieben.'],
  ['tomek','Zum ersten Mal null über {tall}. {Er} weiß es nicht. Ich sage es {ihm} heute Abend.']],
 clear:[
  ['hanneke','Null. Darum hatte ich gebeten. Um schnell hatte keiner gebeten.'],
  ['hanneke','Null, und um {gap} zu langsam. Langsam kann ich reparieren.'],
  ['tomek','Nicht eine Stange. Ein höfliches Pferd, das nichts anfasst.'],
  ['hanneke','Null ist der Boden. Darauf kann man bauen.'],
  ['tomek','Null. {Er} schaut sich nach dir um, und du sitzt noch oben.']],
 off:[
  ['hanneke','Ein Stechen ohne Risiko ist nur ein zweiter Umlauf. {Fence} war der Preis.'],
  ['hanneke','{Fence}. Du hast es versucht. Ich hätte es auch versucht.'],
  ['tomek','{Er} war schnell. Die Stange war noch nicht so weit.']],
 last:[
  ['hanneke','Der letzte. Ein Parcours ist immer einen Sprung länger, als man denkt.'],
  ['tomek','Der letzte. Da hat {er} mir schon vom Abendessen erzählt.'],
  ['hanneke','Der letzte. Dort schauen alle auf die Uhr, und das Pferd schaut, wohin du schaust.']],
 first:[
  ['hanneke','Die Eins. Dieser Sprung gehört zum Abreiten. Wir reiten zwei Minuten länger ab.'],
  ['tomek','Die Eins. {Er} hat noch die Leute angeschaut. Ich auch.']],
 combination:[
  ['hanneke','{Fence}. Eine Kombination reitet man am Einsprung. Danach bist du Fahrgast.'],
  ['tomek','Zwei Sprünge so nah beieinander. {Er} fragt, wer so etwas macht.'],
  ['hanneke','{Fence}. Der Abstand ist noch derselbe wie beim Abgehen. Der Galopp nicht.']],
 oxer:[
  ['hanneke','{Fence}. Breit will vorwärts. Du bist ihn hoch geritten.'],
  ['tomek','{Fence}. Ein Fuß von vieren. Die anderen drei waren sehr gut.']],
 upright:[
  ['hanneke','{Fence}. Ein Steilsprung will Geduld, und du hattest keine dabei.'],
  ['hanneke','{Fence}. Einer. Alles andere liegt noch da, wo sie es hingelegt haben.'],
  ['tomek','{Er} hat es auch gehört. Ein Ohr ging noch einmal zurück.']],
 wet:[
  ['tomek','Jetzt hat {er} einen sauberen Fuß.'],
  ['hanneke','Ein Fuß im Wasser. Es ist zehn Zentimeter tief und kostet so viel wie eine Mauer.']],
 rails:[
  ['hanneke','{Rails} Abwürfe. Nach dem zweiten frage ich nicht. Ich frage, was davor war.'],
  ['hanneke','{Rails} Abwürfe. Das war nicht das Pferd und nicht der Parcours. Das war Eile.'],
  ['tomek','{Rails} Stangen. {Er} zählt sie auch, auf dem Weg zurück in die Box.']],
 tired:[
  ['tomek','{Er} ist müde. {Er} sagt es nicht. Die Stangen sagen es.'],
  ['hanneke','Das war ein müdes Pferd. Es war schon müde, als du aufgestiegen bist.']],
 clock:[
  ['hanneke','Gefallen ist nichts. Nur die Zeit. Der innere Weg kostet nichts, weißt du.'],
  ['tomek','{Er} hatte es nicht eilig. Das hat {er} nie. Ich mag das.'],
  ['hanneke','Alles liegen geblieben, und zu spät. Das war ein großer Bogen zu viel.']],
 stop:[
  ['hanneke','{Fence}. Die Frage kam vom Pferd, deine Antwort kam spät. Aber sie kam.'],
  ['tomek','{Er} steht da und denkt nach. Dann geht {er}. Den zweiten Teil mag ich.'],
  ['hanneke','{Fence}. Bis dahin war es eine Runde. Danach war es eine Reparatur, und sie hat gehalten.']],
 stopwater:[
  ['hanneke','Das Wasser. Das Pferd hat hineingeschaut, und du auch. Nächstes Mal nur einer von euch.'],
  ['tomek','Aus dem Eimer trinkt {er} es. Mit Flaggen daran traut {er} ihm nicht.']],
 out:[
  ['hanneke','{Fence} war heute das Ende. Am Dienstag steht er hinter der Scheune, vierzig Zentimeter hoch.'],
  ['tomek',see('Tomek hat den Gurt schon gelockert.'),'Komm heute Abend vorbei. {Er} vergisst es schneller als du.'],
  ['hanneke','Dreimal nein. Das glaube ich. Jetzt finden wir heraus, wie die Frage war.']],
 fell:[
  ['tomek','Zeig die Hände. Beide. Gut. Jetzt {er}.'],
  ['hanneke',see('Sie schaut dir erst in das eine Auge, dann in das andere. Dann sieht sie zum Pferd.'),'Tut etwas weh? Dann reden wir am Montag darüber.'],
  ['tomek','{Er} kam gleich zu mir. Dann hat {er} sich nach dir umgeschaut.']],
 retired:[
  ['hanneke','Du hast die Hand gehoben. Auch das ist Reiten.'],
  ['tomek','Danke. {Er} sagt es auch, auf {sein}e Art.']],
 many:[
  ['hanneke','Sag mir eine Sache, die du anders machen würdest. Nur eine.'],
  ['tomek','Da drin war es laut. Zu Hause ist es still.'],
  ['hanneke','Die lassen wir hier. Gurt, Wasser, Lastwagen.']],
 land:[
  ['hanneke','Beide wieder da. Der Rest ist Rechnen.'],
  ['tomek','Schlamm bis hierher, und {er} ist stolz darauf.']],
 other:[
  ['hanneke',see('Sie klappt das Heft zu.'),'Noch einmal.'],
  ['tomek','Ich nehme {ihn}. Du nimmst einen Kaffee.']],
 overwin:[
  ['hanneke','Ein Sieg. Der Lastwagen fährt genauso schnell nach Hause.'],
  ['tomek','Ich habe gepackt. {Er} entlastet ein Bein und denkt, es war {sein}e Idee.']],
 overgood:[
  ['tomek','Alle vier Beine kühl. Das ist das Ergebnis, das ich aufschreibe.'],
  ['hanneke','{Clears} von {rides} ohne Fehler. Mit dieser Zahl kann ich arbeiten.']],
 overbad:[
  ['tomek','Beine kalt, Kopf gut, alles gefressen. Für mich war es ein gutes Turnier.'],
  ['hanneke','Nichts für die Wand. Zwei Tage frei, und dann Stangen am Boden.']]
}
