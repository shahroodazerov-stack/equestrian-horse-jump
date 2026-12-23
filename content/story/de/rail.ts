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
  ['hanneke','{Gap} Vorsprung. Du hättest die letzte Wendung außen reiten können, und es hätte gereicht.'],
  ['tomek','{Er} will noch mal rein. Ich sage, es ist vorbei. Das sieht {er} nicht ein.'],
  ['hanneke','Es kam keiner in die Nähe. Zur Zeit sage ich also nichts. Zu deinen Absätzen schon, aber zu Hause.'],
  ['tomek','Ich habe die Decke, die Schleife und eine Karotte. {Er} nimmt die Karotte.'],
  ['hanneke','Erster Platz. Das Pferd weiß es schon. Jetzt Schritt, zwanzig Minuten.']],
 near:[
  ['hanneke','{Gap} hinter {who}. Es ist immer die Wendung und nie der Galopp.'],
  ['hanneke','{Gap}. Heute Abend gehst du die letzte Wendung noch einmal, zu Fuß.'],
  ['tomek','{Gap}. So lange brauche ich zum Atmen.'],
  ['hanneke','{Gap}. Du weißt, wo. Ich höre dich im Kopf noch einmal reiten.']],
 placed:[
  ['hanneke','Etwas für die Wand. {Who} war um {gap} besser. Das ist unsere Arbeit für diese Woche.'],
  ['tomek','Die hänge ich an die Box. Bis morgen hat {er} ein Ende gefressen.'],
  ['hanneke','Unter den ersten drei. Schau nicht so überrascht, einer muss es ja sein.']],
 againfirst:[
  ['hanneke','Deine erste Nullrunde über {tall}. Sie steht im Buch, mit Datum.','Jetzt die Wendung von der {from} zur {to}.'],
  ['tomek','Zum ersten Mal null über {tall}. {Er} weiß es nicht. Ich sage es {ihm} heute Abend.',see('Hinter ihm schreitet Hanneke schon den Weg von der {from} zur {to} ab.')]],
 again:[
  ['hanneke','Null. {Nums} bleiben stehen, den Rest tragen sie hinaus.','Von der {from} zur {to} reiten alle außen herum. Du nicht.'],
  ['hanneke','Null. Steig ab, führ {ihn}, trink etwas. Dann schau dir den Weg von der {from} zur {to} an.'],
  ['tomek','{Er} ist kaum warm. {Er} denkt, das war alles.'],
  ['hanneke',see('Zum ersten Mal heute holt sie die Stoppuhr aus der Tasche.'),'Jetzt gilt es. Von der {from} zur {to}, dort.'],
  ['hanneke','Null. Jeden Sprung, der noch steht, kennst du. Die Wendung von der {from} zur {to} kennst du nicht.'],
  ['tomek','{Er} hat zwei Schluck Wasser gekriegt. Mehr nicht. {Er} weiß, warum.'],
  ['tomek','Steig nicht ab. {Er} wird kalt, und du fängst an zu denken.'],
  ['hanneke',see('Sie zieht mit dem Stiefel den Weg von der {from} zur {to} in den Sand.'),'Innen. Das ist nicht mutig. Das ist kürzer.'],
  ['hanneke','Es stehen nur noch {nums}. Reite es einmal mit den Augen, bevor du kalt wirst.'],
  ['tomek','Ich habe {ihm} die Nase abgewischt und dir den linken Stiefel. Mehr kann ich jetzt nicht tun.'],
  ['hanneke','Null, und {left} übrig. Die brauchst du jetzt.']],
 onward:[
  ['hanneke','Das war die erste Hälfte. Steig ab, setz dich hin, schau fünf Minuten nichts an.'],
  ['tomek','Wasser, Decke, zehn Minuten nichts. Dann kann {er} wieder.']],
 clearfirst:[
  ['hanneke','Die erste Nullrunde über {tall}. Ich habe mir den Tag aufgeschrieben.'],
  ['tomek','Zum ersten Mal null über {tall}. {Er} weiß es nicht. Ich sage es {ihm} heute Abend.']],
 clear:[
  ['hanneke','Null. Darum hatte ich gebeten. Um schnell hatte keiner gebeten.'],
  ['hanneke','Null, und um {gap} zu langsam. Langsam kann ich reparieren.'],
  ['tomek','Nicht eine Stange. Ein höfliches Pferd, das nichts anfasst.'],
  ['hanneke','Null. {Count} Sprünge, und du hast jeden rechtzeitig angesehen.'],
  ['tomek','Null. {Er} schaut sich nach dir um, und du sitzt noch oben.'],
  ['hanneke','Null, und {left} übrig. Die darfst du liegen lassen.'],
  ['hanneke','Die {row} Nullrunde hintereinander. Ich sage es einmal.'],
  ['hanneke','Null. Letztes Jahr in {here} war es {lastyear}.'],
  ['tomek','{Er} schnaubt, zweimal. Das heißt gut.'],
  ['tomek','Am Boden ist nichts, nur der Mann mit dem Rechen.'],
  ['tomek','Gib mir den Zügel. {Er} geht besser, wenn keiner redet.'],
  ['tomek','{Count} Mal hoch und {count} Mal runter. Für eine Karotte macht {er} es noch mal.']],
 off:[
  ['hanneke','{Fence}, und davor war alles richtig. Ich würde es wieder so reiten.'],
  ['hanneke','{Fence}. Du hast es versucht. Ich hätte es auch versucht.'],
  ['tomek','{Er} war so schnell, dass ich nur die Stange gesehen habe und nicht das Bein.']],
 last:[
  ['hanneke','Der letzte. Morgen reiten wir zehn Meter darüber hinaus, jedes Mal, bis du es mir glaubst.'],
  ['tomek','Der letzte. Da hat {er} mir schon vom Abendessen erzählt.'],
  ['hanneke','Der letzte. Dort schauen alle auf die Uhr, und das Pferd schaut, wohin du schaust.']],
 first:[
  ['hanneke','Die Eins. Dieser Sprung gehört zum Abreiten. Wir reiten zwei Minuten länger ab.'],
  ['tomek','Die Eins. {Er} hat noch die Leute angeschaut. Ich auch.']],
 combination:[
  ['hanneke','{Fence}. Morgen legen wir zu Hause zwei Stangen hin, und du zählst laut.'],
  ['tomek','Zwei Sprünge so nah beieinander. {Er} fragt, wer so etwas macht.'],
  ['hanneke','{Fence}. Heute früh bist du es abgegangen. Sag mir, was du gezählt hast, und dann, was du geritten bist.']],
 oxer:[
  ['hanneke','{Fence}. Breit will vorwärts. Du bist ihn hoch geritten.'],
  ['tomek','{Fence}. Ein Fuß von vieren. Die anderen drei waren sehr gut.'],
  ['hanneke','{Fence}. Dahin kamst du von der {prev}. Also sehen wir uns die {prev} an.'],
  ['hanneke','{Fence}. Einer von {count}. Die anderen würde ich wieder so reiten.'],
  ['tomek','{Er} dachte, nach der ersten Stange ist Schluss. Da kommt aber noch eine.'],
  ['tomek','Es ist nur Holz. Ich habe die Beine angesehen, alle vier sind gut.'],
  ['hanneke','{Fence}. Letztes Jahr in {here} war es {lastyear}. Heute war es einer, und er war breit.']],
 upright:[
  ['hanneke','{Fence}. Ein Steilsprung will Geduld, und du hattest keine dabei.'],
  ['hanneke','{Fence}. Einer. Alles andere liegt noch da, wo sie es hingelegt haben.'],
  ['tomek','{Er} hat es auch gehört. Ein Ohr ging noch einmal zurück.'],
  ['hanneke','{Fence}. Zu Hause stelle ich zehn davon auf. Den Morgen suchst du aus.'],
  ['hanneke','{Fence}. Zeig mir mit der Hand, wo ihr abgesprungen seid.'],
  ['hanneke','{Fence}. Heute Abend siehst du ihn dir von der Seite an, wenn keiner da ist.'],
  ['tomek','Die lag in der Auflage wie ein Löffel. {Er} hat sie nur angehaucht.'],
  ['tomek','Eine Stange. Der Mann hat sie schon wieder hingelegt, und {er} denkt an Heu.'],
  ['hanneke','{Fence}. Dahin kamst du von der {prev}, und du hast schon den danach angesehen.']],
 wet:[
  ['tomek','Jetzt hat {er} einen sauberen Fuß.'],
  ['hanneke','Ein Fuß im Wasser. Es ist zehn Zentimeter tief und kostet so viel wie eine Mauer.']],
 rails:[
  ['hanneke','{Rails} Abwürfe. Nach dem zweiten frage ich nicht. Ich frage, was davor war.'],
  ['hanneke','{Rails} Abwürfe. Der erste war {fence}. Da fangen wir an.'],
  ['tomek','{Rails} Stangen. {Er} zählt sie auch, auf dem Weg zurück in die Box.'],
  ['hanneke','{Rails} Abwürfe von {count}. Mach den Gurt auf, und dann sag mir, welchen du gehört hast.'],
  ['hanneke','{Rails} Abwürfe. Letztes Jahr in {here} war es {lastyear}.'],
  ['tomek','Ich habe alle vier Beine angefasst. Nichts. Also nur Stangen.'],
  ['tomek','{Er} klappert heute wie eine Küche. Jetzt hat {er} Hunger.'],
  ['hanneke','{Rails} Abwürfe. Am Donnerstag springen wir einen Meter, und nur einen Meter.'],
  ['tomek','Keiner hat gefragt, ob {er} zu verkaufen ist. Dabei helfen {rails} Stangen.']],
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
  ['hanneke','{Fence}. Ein Nein, und danach seid ihr beide weitergeritten. Das Weiterreiten habe ich gesehen.']],
 stopwater:[
  ['hanneke','Das Wasser. Das Pferd hat hineingeschaut, und du auch. Nächstes Mal nur einer von euch.'],
  ['tomek','Aus dem Eimer trinkt {er} es. Mit Flaggen daran traut {er} ihm nicht.']],
 out:[
  ['hanneke','{Fence}. Das war es für heute. Am Dienstag steht so etwas hinter der Scheune, vierzig Zentimeter hoch.'],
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
  ['hanneke','Beide wieder da. Führ {ihn}, bis {er} trocken ist, dann rechnen wir.'],
  ['tomek','Schlamm bis hierher, und {er} ist stolz darauf.']],
 other:[
  ['hanneke',see('Sie klappt das Heft zu.'),'Noch einmal.'],
  ['tomek','Ich nehme {ihn}. Du nimmst einen Kaffee.']],
 // Die drei, wenn es knapp war und sie in der Prüfung waren.
 luanayou:[
  ['luana','{Gap}. Ich geh jetzt eine Hecke anschreien.'],
  ['luana','{Gap}. Bei deinem letzten Sprung hab ich gedacht: bitte, eine Stange. Entschuldigung.'],
  ['luana','Sag nichts Nettes. {Gap}. Ich kann zählen.'],
  ['luana',see('Luana hebt die Hand zum Abklatschen und nimmt sie wieder herunter.'),'{Gap}. Frag mich morgen.']],
 luanathey:[
  ['luana','{Gap}. Schau nicht so, du wärst auch innen gegangen.'],
  ['luana','Ich war {gap} schneller. Ich sag’s nicht laut. Haben es alle gehört?'],
  ['luana','{Gap}. Ich würd gern sagen, es war leicht. Ich hab einen Handschuh verloren.']],
 halvardyou:[
  ['halvard','{Gap}. Du hast vor dem letzten nicht mehr angenommen. Ich schon.'],
  ['halvard',see('Halvard tippt mit zwei Fingern an die Mütze.'),'{Gap}. Ich habe mich umgesehen, da warst du schon durch.'],
  ['halvard','Ich hätte da gewartet. Du nicht. {Gap}.']],
 halvardthey:[
  ['halvard','{Gap}. Das ist nichts. Nächste Woche gehört es dir.'],
  ['halvard','{Gap}. Ich bin die Wendung ein paar Mal öfter geritten als du.'],
  ['halvard',see('Halvard zeigt dir einen Spalt zwischen zwei Fingern.'),'{Gap}. Du findest es noch.']],
 valentinyou:[
  ['valentin','{Gap}. Ich habe gesehen, wo. Danke.'],
  ['valentin','{Gap}. Mein Pferd hat mehr gekostet als das.'],
  ['valentin','Mit deiner Zeit hatte ich gerechnet. Mit {gap} hatte ich nicht gerechnet.']],
 valentinthey:[
  ['valentin','{Gap}. Ich erwähne es der Vollständigkeit halber.'],
  ['valentin','{Gap} vor dir. Andersherum hätte ich es zu Hause erklären müssen.'],
  ['valentin','Nur {gap}. Bei dem Preis hatte ich mehr erwartet.']],
 overwin:[
  ['hanneke','Ein Sieg. Morgen hat {er} frei. Du nicht.'],
  ['tomek','Ich habe gepackt. {Er} entlastet ein Bein und denkt, es war {sein}e Idee.']],
 overgood:[
  ['tomek','Alle vier Beine kühl. Das ist das Ergebnis, das ich aufschreibe.'],
  ['hanneke','{Clears} von {rides} ohne Fehler. Mit dieser Zahl kann ich arbeiten.']],
 overbad:[
  ['tomek','Beine kalt, Kopf gut, alles gefressen. Für mich war es ein gutes Turnier.'],
  ['hanneke','Nichts für die Wand. Zwei Tage frei, und dann Stangen am Boden.']]
}
