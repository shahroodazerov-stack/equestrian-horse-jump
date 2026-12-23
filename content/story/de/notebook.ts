import {back,see,type Notes} from '../text'
// Tomeks Schulheft. Eine Zeile für einen Tag, über das Pferd und sonst
// niemanden. Kein Ich und kein Du. Er schreibt auf, was das Pferd macht, und
// lässt weg, was man auch so weiß. Manche Zeilen kommen auf eine ältere zurück.
// Ihretwegen führt er das Heft.
export const notebook:Notes={
 // --- Die erste Seite ----------------------------------------------------------
 'came.home':[
  '{Horse}, {stute}, {age}. Guckt zuerst hinter die Tür. Dann das Heu.',
  '{Horse}, {age}. Trinkt und kippt den Eimer um. Trinkt weiter, wenn er wieder voll ist.',
  '{Horse}. {Age} Jahre, vier gute Hufe. Das linke Ohr ist langsamer als das rechte.',
  'Neues Heft. {Horse}. Frisst das Heu von unten, dann fällt {ihm} der Rest auf den Kopf.',
  '{Horse}, {age}. Ruhig. Hört den Tauben zu, als ginge es um {ihn}.'],
 'came.market':[
  '{Horse}, {age}. Geht erst von der Rampe, wenn alle still sind.',
  'Neu. {Horse}. Jemand hat {ihn} zu fest eingeflochten. Rausgemacht. Eine Stunde lang den Hals geschüttelt.',
  '{Horse}, {stute}, {age}. Hat in der ersten Nacht getrunken. Gefressen erst, als das Licht aus war.',
  '{Horse}, {age}. Steht hinten in der Ecke und guckt, wer kommt.',
  'Neues Heft. {Horse}. Beißt in die Kette, nie in die Hand.'],
 'came.philippa':[
  '{Horse}, {age}, aus Suffolk. Bringt das eigene Halfter mit. Der Name steht mit Bleistift drauf.',
  'Von Frau Adeyemi. {Horse}. War noch nirgends. Guckt alles zweimal an.',
  '{Horse}, {age}. Steht auf der Rampe und riecht lange in die Luft. Hier gibt es keinen Fluss.'],
 // --- Die ersten Male ------------------------------------------------------------
 'start.clear':[
  '{Place}. Zum ersten Mal mit Nummer durchs Tor. Alles liegen geblieben.',
  '{Place}, erste Runde. Kein Abwurf. {Er} hat nach mehr gesucht.',
  'Erstes Turnier, {place}. Null. Gefressen wie zu Hause, auf die Minute.'],
 'start.rails':[
  '{Place}, erste Runde. {Down}. Hat gefressen, als wäre nichts.',
  'Erstes Turnier, {place}. {Down}. Die Ohren waren von eins bis zum Schluss vorn.',
  '{Place}. Zum ersten Mal mit Nummer durchs Tor. {Down}, und {er} hat es nicht gehört.'],
 'start.bad':[
  '{Place}, erste Runde. Nicht bis zum Ende. Zurück am Lkw, bevor das Heunetz leer war.',
  'Erstes Turnier, {place}. Es war laut. {Er} kam früh wieder raus.',
  '{Place}. Zum ersten Mal mit Nummer durchs Tor. Und durchs selbe Tor zurück, zu bald.'],
 'water.first.looked':[
  '{Place}. Erstes Wasser. Geguckt. Gesprungen.',
  '{Place}. Im Parcours steht Wasser. {Er} hat es von weit weg gesehen und ist von weit weg gesprungen.',
  'Erstes Wasser, {place}. {Er} hat im Drüberspringen hineingeguckt.'],
 'water.first':[
  '{Place}. Erstes Wasser. Gesprungen wie einen Feldweg.',
  'Erstes Wasser, {place}. Alle vier Füße trocken.',
  '{Place}. Wasser. {Er} hat nicht gemerkt, dass es Wasser ist.'],
 'height':[
  '{Tall}, Null, in {place}. {Low} war im {then}.',
  'Zum ersten Mal {tall} ohne Abwurf. {Er} ist nicht gewachsen. Sieht nur so aus.',
  '{Place}. {Tall}. Null. Geht danach zurück wie nach jeder anderen Runde.',
  'Null bei {tall}. Futter neu abgemessen, nach Augenmaß. Eine Handvoll mehr.',
  '{Tall} in {place}, alles liegen geblieben. Bei {low} war {ihm} schon langweilig.',
  '{Tall}, {place}. Alles liegen geblieben. Die nächste Seite bleibt mit Absicht leer.'],
 'height.big':[
  '{Place}. {Tall}. Null. Die Stangen liegen so hoch wie {sein} Rücken.',
  '{Tall}, Null. Auf der ersten Seite steht {first}.',
  '{Tall} in {place}. Null. Nachts noch mal mit der Lampe hin. {Er} hat geschlafen.'],
 'grass':[
  '{Place}. Erstes Gras seit {then}. {Er} hat ein Stück vom Rand gefressen.',
  'Rasenplatz. Nase runter, und man muss zweimal bitten.',
  '{Place}. Wieder Grün unter den Füßen. Stollen rein, Stollen raus. {Er} hebt den Fuß von allein.',
  'Das erste Gras im Jahr, {place}. Erst hat {er} drauf getanzt. Dann hat {er} es gefressen.'],
 'overseas':[
  '{Place}. Mit dem Flugzeug. {Er} steigt aus, als wäre es eine Brücke gewesen.',
  'Durch die Luft nach {place}. Über dem Meer hat {er} geschlafen, im Stehen, mit hängender Lippe.',
  '{Place}. {Er} trinkt das Wasser hier. Das war die einzige Frage.'],
 'overseas.again':[
  '{Place}, geflogen. {Er} kennt die Kiste mit den Gurten. Geht rückwärts rein, weil {er} es so will.',
  'Nach {place} geflogen. Frisst um neun Uhr abends, nach der Zeit von zu Hause. {Er} hat {sein}e eigene Uhr.',
  back('overseas#0','{Place}, geflogen. Wieder die Brücke. {Er} hat nicht runtergeguckt.'),
  back('overseas#1','Geflogen. {Er} hat geschlafen, bevor die Tür zu war.'),
  back('overseas#2','{Place}. {Er} trinkt. Gut.')],
 'aachen':[
  'Aachen. {Er} ist im Tor stehen geblieben und hat sich alles angesehen. Dann ging {er} rein.',
  'Aachen. Großes Gras. {Er} war sehr klein darin und sehr gerade.'],
 'aachen.small':[
  'Aachen, das kleine Turnier. Der große Platz war leer. {Er} hat durch den Zaun geguckt.',
  'Aachen. Auf den Tribünen saß keiner. Vor den Fahnen hat {er} trotzdem genickt.'],
 'stars':[
  '{Place}. {Stars} am Tor. Das Heu ist dasselbe.',
  'Erstes Turnier mit {stars}, {place}. Bessere Boxen. Nach zehn Minuten lag {er}.',
  '{Place}, {stars}. Die Pferde nebenan haben zwei Pfleger. {Er} hat einen.',
  '{Place}, {stars}. In der Stallgasse liegt Teppich. {Er} ist drübergestiegen.'],
 'team':[
  '{Place}. Auf der Schabracke ist jetzt eine Fahne. {Er} wollte sie fressen.',
  'Mannschaft, {place}. Vier Pferde in einer Reihe. {Er} war das, das geschlafen hat.',
  '{Place}, mit Fahne. Zweimal eingeflochten, weil das erste Mal nur gut war.',
  '{Place}. Der Tierarzt der Mannschaft hat zweimal nach den Beinen geguckt. Vier gute, sagt er, und schreibt vier auf.',
  '{Place}. Drei Lieder haben sie gespielt, eins war für {ihn}. {Er} war am Heu.'],
 'dublin':[
  back('came.philippa#0','Dublin. Null. Der Name mit Bleistift am Halfter ist noch da. Extra nachgesehen.'),
  back('came.philippa#1','Dublin. Null. {Er} hat alles nur einmal angeguckt. Das hat gereicht.'),
  back('came.philippa#2','Dublin. Null. Hinter den Ställen ist der Fluss. {Er} hat ihn gerochen, bevor der Lkw stand.'),
  'Dublin. Null, alle Sprünge. Frau Adeyemi hat es auf ihre Liste geschrieben. Hier steht es auch.'],
 'final':[
  'Finale, {place}. Viermal die Beine gewaschen. {Er} hatte Geduld damit.',
  '{Place}. Das letzte im Jahr, und es hat einen Namen. {Er} ging rein wie an einem Mittwoch.',
  '{Place}. Finale. Vor der Box geschlafen. {Er} schnarcht auch.',
  'Finale, {place}. Alles ist größer, nur die Box nicht.'],
 // --- Wasser ----------------------------------------------------------------------
 'water.stop.1':[
  '{Place}. Wasser. Stehen geblieben. {Er} hat den Boden gesucht.',
  '{Place}. Wasser. Nein.',
  'Wasser in {place}. {Er} stand davor und hat es gelesen.',
  '{Place}. Alles, nur das Wasser nicht. {Er} sagt, da war was drin.'],
 'water.stop.2':[
  '{Place}. Wieder Wasser. {Er} hatte {wasplace} im Kopf.',
  '{Place}. Wasser. Nein. Wie {wasplace}.',
  see('Eine Zeichnung von einem Wassergraben. Sie nimmt die ganze Seite ein.'),
  back('water.stop.1#0','{Place}. Wasser. {Er} sucht immer noch den Boden.'),
  back('water.stop.1#2','{Place}. Wasser. {Er} kennt den Text jetzt. Da steht immer noch nein.')],
 'water.stop.3':[
  '{Place}. Wasser, zum {nth}n Mal. Trinkt zwei Eimer davon am Tag.',
  '{Wasplace}, {place}. Zum {nth}n Mal. Warum, steht hier nicht mehr.',
  'Wasser in {place}. {Er} hat es schon vom Tor aus gesehen. Alles davor war nur Warten.',
  '{Place}. Das Wasser. Monatelang geht es, und dann fragt {er} wieder, wie tief das ist.',
  back('water.stop.1#1','{Place}. Wasser. Nein. Die Seite sieht aus wie die anderen.')],
 'puddle':[
  'Am Wasserhahn ist eine Pfütze. {Er} geht außen herum. Zwei Schritte links, jedes Mal.',
  'Regen. Die Pfütze am Hahn ist so lang wie die Schubkarre. {Er} stand davor, bis es dunkel war.',
  'Pfütze am Hahn. Einen Ziegel reingelegt. Jetzt geht {er} um den Ziegel herum.'],
 'puddle.2':[
  back('puddle#0','Die Pfütze am Hahn. {Er} ist mitten durch.'),
  back('puddle#1','Regen. Die Pfütze ist wieder da. {Er} hat draus getrunken.'),
  back('puddle#2','Ziegel weggenommen. {Er} setzt einen Fuß hin, wo er lag. Dann die anderen drei.')],
 'water.over.looked':[
  '{Place}. Wasser. Geguckt. Gesprungen.',
  'Wasser in {place}. Die Ohren haben gefragt. Die Beine sind gegangen.',
  back('water.stop.2#2',see('Noch einmal das Wasser, gezeichnet. Es passt in eine Ecke.')),
  back('water.stop.1#0','{Place}. Wasser. Kein Boden zu sehen, und {er} ist gesprungen.')],
 'water.over':[
  '{Place}. Wasser. {Wasplace} ist vorbei.',
  '{Place}. Wasser, und trockene Füße. {Er} bekam den Apfel und die andere Hälfte auch.',
  '{Place}. {Er} ist über das Wasser. In der ganzen Stallgasse weiß keiner, was das heißt. {Er} schon.',
  back('water.stop.2#2',see('Noch einmal das Wasser, gezeichnet. Es passt in eine Ecke.')),
  back('water.stop.1#1','{Place}. Wasser. Ja.'),
  back('water.stop.2#1','{Place}. Wasser. Ja. Nicht wie {wasplace}.')],
 'water.quiet':[
  'Wasser in {place}. {Er} guckt nicht mehr. Keiner sagt was dazu. Gut.',
  '{Place}. Wasser. Musste hinterher auf den Plan gucken, ob eins da war.',
  '{Place}. Das Wasser war die {n}. Mehr ist über das Wasser nicht zu sagen.'],
 // --- Zwei Sprünge hintereinander, und die anderen ------------------------------------
 'double.stop.1':[
  '{Place}. Zwei Sprünge dicht hintereinander. {Er} hat einen gemacht.',
  '{Place}. Bei A rein, und dann hat {er} nachgedacht.',
  'Kombination in {place}. {Er} hat bis eins gezählt und aufgehört.'],
 'double.stop.2':[
  '{Place}. Wieder die Kombination. In {wasplace} war es genauso.',
  'Kombination, {place}. {Er} will den zweiten sehen, bevor {er} den ersten macht.',
  back('double.stop.1#2','{Place}. Kombination. {Er} zählt immer noch bis eins.')],
 'double.stop.3':[
  '{Place}. Kombination, zum {nth}n Mal. {Er} war sehr freundlich dabei.',
  '{Wasplace}, {place}. Immer da, wo ein Sprung hinter dem anderen steht.',
  '{Place}. Die Kombination. Monatelang geht es, und dann fragt {er} wieder, ob das sein muss.',
  'Kombination in {place}. Heute nicht. Das {nth} Mal seit der ersten Seite.'],
 'twodoors':[
  'Zwei Stangen in der Stallgasse. {Er} steigt über eine und überlegt wegen der anderen.',
  'Zwei Türen auf, eine hinter der anderen. {Er} ging durch die erste und wartete auf eine Erklärung.'],
 'twodoors.2':[
  back('twodoors#0','Zwei Stangen in der Stallgasse. {Er} steigt über beide und geht zum Heu.'),
  back('twodoors#1','Zwei Türen auf. {Er} geht durch beide und steht auf dem Hof.')],
 'double.over':[
  '{Place}. Die Kombination. Rein, raus. {Er} hat sich gewundert, wie kurz das ist.',
  '{Place}. Beide Teile, ein Atemzug. {Wasplace} zählt nicht mehr.',
  back('double.stop.1#0','{Place}. Zwei Sprünge dicht hintereinander. {Er} hat zwei gemacht.'),
  back('double.stop.1#2','Kombination in {place}. {Er} hat bis zwei gezählt.')],
 'double.again':[
  '{Place}. Die Kombination. {Wasplace} war nur zu Besuch.',
  'Kombination, {place}. Rein, raus. Diesmal hat keiner die Luft angehalten.',
  '{Place}. Zwei Sprünge hintereinander, und {er} hat sie hintereinander gemacht.'],
 'water.again':[
  '{Place}. Wasser. {Wasplace} war nur zu Besuch.',
  'Wasser in {place}. {Er} ist drüber. Irgendwo steckt es noch, aber {er} ist drüber.',
  '{Place}. Wasser. Trocken. Einen Apfel gibt es dafür nicht mehr, das ist vorbei.'],
 'double.quiet':[
  'Kombination in {place}. Null, beide Teile. Die Stangen aus der Stallgasse geräumt.',
  '{Place}. Den zweiten Teil springt {er}, als hätte er schon immer da gestanden.',
  '{Place}. Die Kombination war die {n}. Dazu ist nichts zu sagen.'],
 'stop.1':[
  '{Place}. {Amfence} gestanden. Dann aus zwei Schritten gesprungen.',
  '{Amfence}, {place}. {Er} hat nein gesagt und dann ja. Beides leise.',
  '{Place}. {Amfence} geblieben. Die Füße standen falsch, alle vier.',
  'Einmal gestanden, {place}. Hat sich umgeguckt, als hätte {ihn} jemand gerufen.'],
 'stop.2':[
  '{Place}. {Amfence}. Nicht das erste Nein von der Sorte. In {wasplace} gab es auch eins.',
  '{Place}. {Amfence} gestanden. Nach den Beinen geguckt. Nichts. Nach den Zähnen. Nichts.',
  'Wieder nein, {place}, {amfence}. Den Sattler angerufen.',
  '{Place}. Nein {amfence}. {Wasplace} war im {wasmonth}. {Er} führt Kalender.',
  '{Place}. {Amfence} geblieben und sich umgeguckt, ob es jemand erklären kann.',
  'In {place} gestanden. Die Trense auf links gedreht. An der Trense lag es nicht.'],
 'stop.over':[
  '{Place}. Über alle drüber. {Wasplace} war ein Tag wie andere auch.',
  'Kein Nein in {place}. {Er} kam raus und wollte weitermachen.'],
 'out':[
  '{Place}. {Amfence} war Schluss. Mit tiefem Kopf an allen vorbei zurück. Aber gefressen.',
  'Raus {amfence}, {place}. Heim hätte {er} allein gefunden, den Weg kennt {er}.',
  '{Place}. Dreimal nein {amfence}. Beine abgespritzt. {Er} hielt eins nach dem anderen hin.',
  '{Place}. Bis {zumfence}, dann heim. Die Zöpfe waren gut.',
  '{Amfence}, {place}. Nein, nein, nein. {Er} war nass, also hat {er} es sich überlegt.'],
 // --- Gewonnen und nicht --------------------------------------------------------------
 'win.first':[
  '{Place}. Gewonnen. {Er} weiß es nicht. Beim Abendfutter gesagt.',
  see('Eine halbe Schleife, eingeklebt. Die andere Hälfte ist gefressen.'),
  'Der erste Sieg, {place}. {Er} stand den ganzen Abend vorn in der Box, falls Besuch kommt.',
  back('came.home#2','{Place}. Gewonnen. Beide Ohren gleichzeitig.'),
  back('came.home#0','{Place}. Gewonnen. Erst hinter die Tür geguckt, dann auf die Schleife.'),
  back('came.market#3','{Place}. Gewonnen. Heute Abend steht {er} vorn und nicht in der Ecke.')],
 'win':[
  '{Erster} in {place}. {Er} hat am Pokal gerochen. Nichts drin.',
  '{Place}. Keiner war schneller. Nach zwanzig Minuten trocken, wie nach dem Ausreiten.',
  '{Place}, {erster}. Die Schleife ist gold. Gefressen hat {er} die blaue daneben.',
  'Gewonnen, {place}. {Gap}. Das Heunetz war vor der Brücke leer.',
  '{Place}. {Erster}. Auf dem Heimweg geschlafen und nichts davon gehabt.',
  '{Erster}, {place}. Sie haben geklatscht. {Er} hat gewartet, bis es vorbei war.',
  '{Place}. Gewonnen. Zwei Leute wollten {ihn} anfassen. Einer durfte.',
  'Gewonnen in {place}. Spannender fand {er} die Trompete.',
  '{Place}. {Erster}. Schleife schon vor dem Lkw ab. Sie raschelt, das mag {er} nicht.',
  '{Place}. {Erster}. Alle warteten auf die Siegerehrung und {er} auf die Möhre.',
  '{Erster}, {place}, und nicht einmal warm.',
  '{Place}. Gewonnen. Neben dem Podest wächst Gras. Das hat {er} sofort gesehen.'],
 'win.close':[
  '{Place}. {Erster} mit {gap}. Das ist ein Ohr.',
  'Gewonnen in {place}. {Gap}. {Er} hat die Nase durchs Ziel gestreckt, mit Absicht.',
  '{Gap} in {place}. Ein langer Hals hilft.',
  '{Place}. {Gap}. Einmal weniger gegähnt.'],
 'win.place':[
  'Wieder {place}. Wieder gewonnen. Zur Siegerehrung ging {er}, ohne dass jemand führt.',
  'In {place} gewonnen, wie beim letzten Mal. {Er} denkt, dafür ist der Ort da.',
  '{Place}, {erster}. Die Seite vom letzten Mal klebt an dieser hier.',
  '{Erster} in {place}, wieder. Die Leute am Tor sagen jetzt {sein}en Namen.',
  '{Place}. {Er} weiß, wo hier das Podest steht. Hat ein bisschen gezogen.'],
 'win.refused':[
  'Im {wasmonth} wollten sie {ihn} kaufen. Heute {erster}, {place}. {Er} ist noch da.',
  '{Place}. Gewonnen. Im {wasmonth} nicht verkauft. Steht hier für später.',
  back('refused#0','{Place}. Gewonnen. Noch eine Möhre. Derselbe Grund.')],
 'win.big':[
  '{Place}. Der Große Preis. Sie haben die Hymne gespielt, und {er} hat gegähnt.',
  'Großer Preis, {place}. {Erster}. Die ganze Gasse kam gucken. {Er} hat ihnen das Hinterteil gezeigt.',
  '{Place}. Der große. {Er} hat jetzt eine Decke mit Buchstaben. Für die Nacht auf links gedreht.'],
 'near':[
  '{Place}. {Zweiter}, {gap}. Gefressen wie ein Erster.',
  '{Gap} zu spät, {place}. Langsamer am Heu als sonst. {Er} überlegt noch.',
  '{Place}. {Gap}. Ein Schritt. {Er} hat vier Beine, eins davon hätte schneller sein können.',
  '{Place}. {Gap}. {Er} hätte sich beeilt, wenn es jemand gesagt hätte.',
  '{Zweiter}, {place}. {Gap}. Der davor hat kürzere Ohren.',
  '{Gap}, {place}. Zwei Äpfel gibt es für den ersten Platz. {Er} hat zwei bekommen.'],
 'led':[
  '{Place}. Vorn, bis der Letzte dran war. Da stand {er} schon in der Box und weiß nichts.',
  'Eine halbe Stunde lang {erster}, {place}. Der Haken für die Schleife war schon drin. Ist auch so ein guter Haken.',
  '{Place}. Eine halbe Stunde lang war keiner besser. {Er} hat sie mit Fressen verbracht.',
  'Vorn, vorn, vorn, nicht mehr. {Place}. Die Schleife leise wieder aus der Box genommen.'],
 'last':[
  '{Place}. Null bis zum letzten. {Er} war in Gedanken schon am Tor.',
  'Der letzte Sprung, {place}. Mit dem Hinterhuf. {Er} hat sich nach der Stange umgeguckt.',
  '{Place}. Der letzte. Es war schon vorbei, und dann doch nicht.',
  back('last#0','{Place}. Wieder der letzte. {Er} ist zu früh am Tor.'),
  'Der letzte, {place}. Ein Huf. Hinten links, das ist immer der Faule.',
  '{Place}. {Er} hat sie fallen hören. Hinter dem Ziel ging {er} langsamer, als könnte man sie noch aufheben.'],
 'rival':[
  '{Place}. Vor dem von {who}, {gap}. Das ist auch ein nettes Pferd. Bekam eine Möhre.',
  '{Gap} zwischen {ihm} und dem von {who}. Am Hahn standen sie Nase an Nase, und keiner war böse.',
  '{Place}. Das von {who} dahinter, {gap}. Sie kam gucken, nach den Beinen und nach den Zöpfen.',
  '{Gap}, {place}. {Who} hat was zu {ihm} gesagt. {Er} hat das linke Ohr hingehalten.'],
 'rival.his':[
  '{Place}. Vor dem von {who}, {gap}. Der hat die weißeren Bandagen.',
  '{Gap} zwischen {ihm} und dem von {who}. Am Hahn standen sie Nase an Nase, und keiner war böse.',
  '{Place}. Das von {who} dahinter, {gap}. {Er} hat sich nicht umgeguckt. Das machen Pferde nicht.'],
 // --- Schlechte Tage ----------------------------------------------------------------------
 'fell':[
  '{Place}. {Er} kam allein zurück. Stand am Tor und wartete.',
  'Ohne Reiter in {place}, ab {demfence}. Einmal herum und dann zum Handtuch.',
  '{Place}. Der Sattel war leer. {Er} ist über die Zügel gestiegen, also ist {er} klug.',
  'Kam ohne jemanden raus, {place}. Abends alle Beine kalt. Zweimal gefühlt.'],
 'fell.2':[
  '{Place}. Wieder allein, wie in {wasplace}. Wo das Tor ist, weiß {er} jetzt.',
  'Wieder ohne Reiter, {place}. Diesmal gleich zum Handtuch.',
  '{Place}. Jemand hat {ihn} an der Hecke eingefangen. Ein Stück Hecke fehlt.',
  'Der Sattel war leer, {place}. Zwei Stück Zucker mitgebracht. Eins war für {ihn}.',
  '{Place}. Allein, zwei Runden, sehr elegant. Dann hat es {ihm} leidgetan.',
  back('fell#0','{Place}. Wieder allein am Tor. {Er} hat gewartet, wie in {wasplace}.')],
 'bucket':[
  '{Place}. {Faults} Fehler. Den halben Eimer übrig gelassen.',
  'Langer Sonntag, {place}. Den Apfel gefressen, den Hafer nicht.',
  '{Place}. Nichts ging. Heu ja, Eimer nein.',
  '{Place}. {Er} stand bis zehn mit dem Gesicht zur Wand. Dann hat {er} gefressen.',
  'Nach {place} lag Futter in der Ecke, wo {er} es hinschiebt, wenn {er} nachdenkt.',
  '{Place}. {Faults} Fehler. Eine Möhre liegen gelassen. Eine.',
  '{Place}. Schlechter Tag. {Er} hat gefressen, langsam, und zwischendurch hochgeguckt.',
  '{Place}. {Er} hat den Eimer umgekippt und sich danebengestellt. {Faults} Fehler.',
  '{Place}. Kein guter Tag. Gefressen nur aus der Hand.',
  '{Place}. Nicht hingelegt. {Er} stand an der Tür und hat den anderen beim Fressen zugehört.',
  'Um elf noch mal hin, {place}. Der Eimer war voll. Um sechs war er leer.'],
 'bucket.empty':[
  back('bucket#0','{Place}. Null. Den ganzen Eimer.'),
  back('bucket#1','{Place}. Null. Erst den Hafer, dann den Apfel.'),
  back('bucket#3','{Place}. Null. Das Gesicht war an der Tür und nicht an der Wand.'),
  back('bucket#5','{Place}. Kein Abwurf. Keine Möhre übrig.'),
  back('bucket#4','{Place}. Null. In der Ecke liegt nichts.')],
 'retired':[
  '{Place}. Mittendrin aufgehört. {Er} war trocken, bevor der Lkw offen war.',
  'Früh Schluss in {place}. Jemand war vernünftig. {Er} bekam das gute Heu.',
  '{Place}. Eine halbe Runde. Es war die richtige Hälfte.',
  '{Place}. Eine Hand ging hoch, dann war es vorbei. {Er} ging mit langem Hals raus.',
  'Nicht bis ins Ziel, {place}, und keiner war böse. Alles aufgefressen.',
  '{Place}. Genug, mittendrin. Decke, Wasser, Gras am Zaun.'],
 'tired':[
  '{Place}. {Er} hat am Einritt gegähnt. Zum dritten Mal heute.',
  '{Place}. Die Hinterhufe schreiben zwei Striche in den Sand.',
  'Müde, {place}. Mit der Nase auf dem Eimer geschlafen.',
  '{Place}. {Er} hat sich erst um eins hingelegt. Zu müde dafür.',
  '{Place}. Zum Umdrehen in der Box hat {er} eine ganze Minute gebraucht.',
  '{Place}. {Er} hat den Kopf auf die Schulter gelegt, die gerade da war, den ganzen.',
  'Mit hängender Lippe gestanden, {place}. Die Fliegen durften sitzen bleiben.'],
 'busy':[
  '{Towns} Turniere in {span} Wochen. Das Heunetz hat mehr Kilometer als der Lkw.',
  '{Place}. Wieder eine andere Stadt. {Er} sucht den Wasserhahn auf der falschen Seite.',
  'Wieder unterwegs, {place}. Auf die Rampe geht {er} allein. Das ist nicht gut.',
  '{Place}. {Towns} Turniere in {span} Wochen. Es riecht überall nach demselben Stall, das ist der Lkw.',
  'Nichts ausgepackt. Nach {place} kommt sowieso das nächste.',
  '{Place}. Jede Woche schmeckt das Wasser nach einer anderen Leitung. {Er} trinkt weniger.',
  '{Towns} Turniere, {span} Wochen. Im Lkw schläft {er} besser als in der Box.'],
 // --- Wieder am selben Ort --------------------------------------------------------------------
 'place.better':[
  '{Place}. Letztes Jahr {old}, dieses Jahr {new}.',
  'Wieder {place}. Vor einem Jahr {old}. Jetzt {new}.',
  '{Place}. {Er} kennt sich hier aus. Letztes Jahr {old}. Heute {new}.',
  'Wieder {place}, wieder dieselbe Prüfung. {Old}, und jetzt {new}. {Er} ist ein Jahr älter, das ist alles.',
  '{Place}, Seite vom letzten Jahr: {old}. Seite von diesem Jahr: {new}.',
  'In {place} nachgeschlagen. {Old}. Jetzt steht {new} darunter.',
  '{Place}. {New}. Beim letzten Mal {old}. Gefressen hat {er} dasselbe.'],
 'place.worse':[
  '{Place}. Letztes Jahr {old}, dieses Jahr {new}. {Er} hat sich das Gute gemerkt.',
  'Wieder {place}. {New}. Letztes Jahr {old}.',
  '{Place}. {New}. Auf der Seite vom letzten Jahr steht {old}. Wieder zugeschlagen.'],
 'place.same':[
  '{Place}. Letztes Jahr {old}. Dieses Jahr {old}. Auf {ihn} ist Verlass.',
  '{Place}. Dasselbe wie letztes Jahr: {old}. Man hätte es abschreiben können.',
  '{Place}. Letztes Jahr {old}, heute {old}. {Er} würde sagen: wie zu Hause.'],
 'place.fell':[
  '{Place}. Letztes Jahr kam {er} hier allein aus dem Ring. Diesmal zu zweit.',
  '{Place}. Hier lief {er} allein herum, letztes Jahr im {wasmonth}. Heute ist {er} beim Sattel geblieben.',
  '{Place}. {Er} hat hingeguckt, wo es war, letztes Jahr im {wasmonth}. Dann zum nächsten Sprung.',
  '{Place}. Das Tor, aus dem {er} allein kam, letztes Jahr im {wasmonth}. {Er} hat den Kopf nicht gedreht.',
  '{Place}. Dreimal nachgegurtet. Wegen {wasmonth}. {Er} kam mit allem drauf wieder raus.',
  '{Place}, und kein leerer Sattel. Das war anders als im {wasmonth}.'],
 'place.out':[
  '{Place}. Letztes Jahr nicht bis zum Ende. Dieses Jahr durchs Ziel und noch ein Stück.',
  '{Place}. Hier war letztes Jahr im {wasmonth} Schluss. Jetzt kennt {er} auch den Rest vom Parcours.',
  '{Place}. Im {wasmonth} letztes Jahr war es hier kurz. Heute war es so lang, wie es sein soll.',
  '{Place}. Dasselbe Tor wie letztes Jahr im {wasmonth}, nur später und verschwitzt.'],
 'place.years':[
  '{Place}. Beim ersten Mal war {er} hier {agethen}: {old}. Jetzt {age}. {New}.',
  '{Place}, {years} Jahre zurückgeblättert. Da steht: {old}. Auf die Seite hat es geregnet.',
  '{Place}, im {nth}n Jahr. {Er} trinkt am zweiten Hahn, weil der erste tropft.',
  'Vor {years} Jahren kam {er} hierher und hat alles angeguckt. Heute hat alles {ihn} angeguckt.',
  '{Place}, {years} Jahre zurück: „{quote}“',
  'Vom ersten Mal in {place} steht hier noch: „{quote}“',
  '{Place}. Vor {years} Jahren: „{quote}“ Heute {new}.',
  '{Place}. Beim ersten Mal {agethen}, heute {age}. Zum Wasserhahn ist {er} gegangen, ohne zu fragen.'],
 'hundred':[
  '{Place}. Das war Nummer {starts}. Zweimal gezählt.',
  '{Starts}mal durchs Tor, {place}. Keine Kerze. Eine Möhre.',
  '{Place}. Nummer {starts}. {Er} würde sich wundern, dass jemand zählt.',
  '{Starts} Starts, {place}. Für die Seite den Bleistift gespitzt.'],
 'smaller':[
  '{Place}. {Tall}. Früher waren es {peak}. {Er} springt es, als hätte man es für {ihn} gebaut.',
  '{Tall} in {place}. Früher ging {er} {peak}. Die Knie sind dieselben, die Eile ist weniger.',
  '{Place}. {Tall}, und die Ohren vorn wie bei {peak}. {Ihm} hat es keiner gesagt.',
  '{Place}. {Tall}. Für {ihn} ist das ein Spaziergang mit Stangen. {Er} hat sich über jede gefreut.',
  '{Tall} sind hoch genug mit {age}, {place}. Das findet {er} auch.'],
 'streak':[
  '{Run} Runden, kein Abwurf. Schabracke wird nicht gewaschen.',
  '{Place}. {Run}mal Null hintereinander. Derselbe Eimer, derselbe Fuß zuerst.',
  '{Run} Nullrunden. Nichts sagen. An die Boxentür geklopft, die ist aus Holz.',
  '{Run}mal Null. Klein geschrieben, dann sieht es keiner.',
  '{Place}. {Run} ohne Stange. Die linke Socke bleibt, wo sie ist.',
  '{Run} Nullrunden, {place}. {Er} fasst nichts an, nicht mal den Boden, so sieht es aus.'],
 'streak.end':[
  '{Place}. Eine Stange, nach {run}mal Null. Schabracke gewaschen.',
  '{Place}. Nach {run} Nullrunden eine Stange. {Er} hat sich am meisten gewundert.',
  '{Place}. Sie ist gefallen. Nach {run}mal Null. Es klingt lauter, als es ist.',
  '{Run}mal Null, dann {place}. Den Eimer wieder richtig herum gestellt. Es war nur ein Eimer.'],
 'saved':[
  '{Place}. {Amfence} viel zu dicht. {Er} hat irgendwo ein fünftes Bein gefunden.',
  '{Amfence}, {place}. Das hätte eine Stange sein müssen. {Er} hat es aufgeräumt.',
  '{Place}. {Amfence} hat die Distanz nicht gepasst. Dafür einen Apfel, für die Reparatur.',
  '{Amfence}, {place}. Das hat {er} allein gemacht. Geholfen hat keiner.',
  '{Place}. {Amfence} musste {er} klettern. Nach den Knien geguckt. Alle da.',
  '{Place}. {Zumfence} ist {er} im Nachbardorf abgesprungen. Angekommen.',
  '{Amfence}, {place}. Jemand hat sich verzählt. {Er} hat in der Luft nachgezählt.',
  '{Place}. {Amfence} war ein Bein schon woanders. Es kam mit.',
  '{Place}. {Amfence} musste {er} schnell überlegen. Das kann {er}, wenn es nicht um Wasser geht.',
  'Der Galoppsprung passte nicht {amfence}, {place}. {Er} hat aus zwei einen gemacht.',
  '{Place}. {Amfence} von ganz unten. Hat sich zusammengeklappt wie ein Stuhl.',
  '{Place}. {Amfence}, das war Reparatur. Abends den Rücken abgetastet. Weich.'],
 'best':[
  '{Place}. {Fence}. Die Knie an den Ohren.',
  '{Fence}, {place}. Am Zaun hat einer aufgehört zu kauen.',
  '{Place}. {Fence} war gut. {Er} wusste es. Schweif wie eine Fahne.',
  '{Fence}, {place}. Unten drunter so viel Luft, da hätte ein Hund durchgepasst.',
  '{Place}. {Fence}. Wenn {er} zu Hause so springt, ist kein Dach hoch genug.',
  '{Place}. {Fence}. Oben hat {er} sich noch die Leute angeguckt.',
  '{Fence}, {place}. Wie zu Hause übers Hoftor, wenn keiner was gesagt hat.',
  '{Place}. {Fence}, und am Zaun war es kurz still.',
  '{Fence}, {place}. Gelandet und noch Zeit übrig.',
  '{Place}. {Fence}, das hätte ein Foto werden sollen. Gezeichnet. Es ist nicht gut geworden.',
  '{Place}. {Fence}. Dafür gibt es das gute Heu.',
  '{Place}. {Fence}. Rund wie ein Eimerhenkel.'],
 'clear':[
  '{Place}. Null. Sonst nichts zu schreiben, und das ist gut.',
  '{Place}, Null. Beine kalt, Kopf warm, Eimer leer.',
  'Null in {place}. {Er} hat sich im frischen Stroh gewälzt, eingeflochten.',
  '{Place}. Alles liegen geblieben. {Er} hat nach der zweiten Apfelhälfte gefragt.',
  '{Place}. Kein Abwurf. {Er} war trocken, bevor der Nächste fertig war.',
  'Null, {place}. Hinterher den Eimer umgeworfen. Eins muss fallen.',
  '{Place}. Null. Der Rest vom Tag war Heu.',
  '{Place}. Von eins bis ins Ziel wie ein Brief ohne Fehler.',
  'Null in {place}. Die Ohren vorn, der Schweif ruhig.',
  '{Place}. Nichts gefallen, nichts dick, nichts übrig.'],
 'stirrup':[
  '{Place}. Ab {demfence} hing ein Bügel lose. {Er} ging herum, als wäre es Glas.',
  'Von {demfence} bis ins Ziel nur ein Bügel, {place}. Die andere Seite hat {er} mitgetragen.',
  '{Place}. Nach {demfence} war ein Bügel leer. {Er} hat bei jedem Sprung gewartet, bis es passte.'],
 'apple':[
  'Der große Norweger kam mit einem Apfel. Wegen {demfence}. {Er} hat ihn mit Stiel gefressen.',
  '{Place}. {Amfence} zwei Beine zu viel, und abends ein Apfel aus Norwegen.',
  'Halvard war da, mit einem Apfel, wegen {demfence}. Seitdem riecht {er} an jeder Jacke.'],
 'apple.2':[
  back('apple#0','{Place}. Halvard ist vorbeigegangen. {Er} hat auf die Tasche geguckt.'),
  back('apple#1','{Place}. Wieder der Norweger. Kein Apfel. {Er} hat beide Taschen durchsucht.'),
  back('apple#2','{Place}. {Er} erkennt Halvards Jacke unter vierzig anderen.')],
 // --- Zu Hause ------------------------------------------------------------------------------------
 'rest':[
  'Gras. Gewälzt, links, rechts, links.',
  'Hintere Wiese. {Er} kam nicht, als jemand rief. Gut.',
  'Eine Woche, in der nichts steht. Der Gurtabdruck ist weg.',
  'Wiese. {Er} lag ganz flach. Hingegangen. {Er} hat nur geschlafen.',
  'Über Nacht draußen gelassen. Morgens stand {er}, wo {er} abends stand.',
  'Regen, und {er} wollte drin bleiben, im Regen. Braun bis zu den Ohren.',
  'Eine Woche frei. {Er} hat das Loch in der Hecke gefunden und guckt durch auf die Straße.',
  'Gras. Die Decke hat ein neues Loch. {Er} guckt sehr unschuldig.',
  'Nichts. {Er} hat die Hecke oben abgefressen.',
  'Wiese. Zwei Stunden Sonne, zwei Stunden Stehen, zwei Stunden Sonne.',
  'Wieder Kletten in der Mähne. Neunzehn rausgeholt.',
  'Gras. Einmal herumgaloppiert wegen einem Hasen. Danach war es {ihm} peinlich.',
  'Frei. Keine Decke, keine Zöpfe, keine Uhr.'],
 'rest.tired':[
  'Gras, nach {wasplace}. {Er} stand eine Stunde drin, bevor {er} gefressen hat.',
  'Am ersten Tag auf der Wiese hat {er} nur geschlafen. Am zweiten war {er} wieder ein Pferd.',
  'Wiese. Einmal der Länge nach durch, langsam, wie einer, der heimkommt.'],
 'rest.kept':[
  'Das Gras, das in {wasplace} versprochen war. {Er} hat es bekommen.',
  'Nach {wasplace} Gras. Es stand da, und es kam.'],
 'grass.word':[
  see('Ein Wort, zweimal unterstrichen: Gras.')],
 'promise':[
  'Nach {next}: Gras. Steht hier, also stimmt es.',
  see('Ein Kästchen, mit dem Lineal gezeichnet. Daneben: Gras, nach {next}. Das Kästchen ist leer.')],
 'promise.kept':[
  back('promise#0','Gras. Es stand hier, und es stimmt.'),
  back('promise#1',see('In dem Kästchen auf der Seite davor ist jetzt ein Haken.')),
  'Nach dem Turnier war Gras. Drei Tage, bis {er} es geglaubt hat.'],
 'promise.broke':[
  back('promise#1','{Place}. Das Kästchen ist immer noch leer.'),
  back('promise#0','{Place}. Es stand hier. Es hat nicht gestimmt.'),
  '{Place}, und kein Gras. {Er} kann nicht lesen. Das ist ein Glück.'],
 'home':[
  '{Weeks} ohne Turnier. {Er} horcht nicht mehr auf den Lkw.',
  '{Weeks} zu Hause. {Er} kennt jetzt das Fahrrad vom Postboten.',
  'Zu Hause seit {then}. Die Mähne wächst auf die falsche Seite.',
  '{Weeks}. Im Stroh ist jetzt eine Kuhle, so lang wie {er}.',
  '{Weeks} ohne Rampe. {Er} schläft bis halb sieben.',
  '{Weeks} zu Hause. Die Farbe ist von der Tür gefressen, so weit {er} reicht.'],
 'raised':[
  'Hinten kräftiger. Sie wollen {tall} versuchen. Der Gurt geht ein Loch weiter, das sind Muskeln.',
  '{Tall}, sagt Hanneke. {Er} sagt nichts und schiebt die Karre um.',
  'Neue Eisen, und demnächst {tall}. Beim Schmied stand {er} still, auf drei Beinen.',
  '{Er} bekommt jetzt {tall}. Der Sprung ist fertig, das Pferd ist fertig, die Eisen kommen am Dienstag.',
  '{Tall}. Das ist am Türrahmen bis über den alten Strich.'],
 'refused':[
  'Jemand wollte {ihn} kaufen. {Er} bleibt. Eine Möhre, ohne Grund.',
  'Heute gab es eine Zahl für {ihn}. Jetzt gibt es keine mehr. Frisches Stroh.',
  'Nicht verkauft. Während sie geredet haben, hat {er} gefressen.'],
 'refused.2':[
  back('refused#0','Sie haben wieder nach {ihm} gefragt. {Er} bleibt wieder. Möhre.'),
  'Zum zweiten Mal gefragt, und mehr geboten. {Er} bleibt. Obere Tür zugemacht, es zieht.',
  'Der mit den weißen Handschuhen war wieder da. {Er} hat die Handschuhe angeguckt und nicht den Mann.'],
 'hurt':[
  'Ein Bein ist warm. {Weeks}. {Er} steht im Bach und denkt, das war {sein}e Idee.',
  'Lahm. {Weeks}. Schritt an der Hand, zweimal am Tag, bis zum Tor und zurück.'],
 'warm':[
  'Vorne links warm. Gemeldet. Dublin trotzdem.',
  'Vorne links viermal kaltes Wasser. Die anderen drei Beine wollen auch welches.'],
 'sound':[
  'Auf der Straße vorgetrabt. Klar. {Er} wollte, dass die Straße länger ist.',
  'Alle vier Beine kalt. Vorgetrabt, eins, zwei, eins, zwei. Gut.'],
 'shoe':[
  'Ein Eisen verloren. Gefunden im Stroh, {er} stand drauf.'],
 'mate':[
  '{Other} ist weg. {Er} hat morgens zweimal gerufen und mittags noch einmal.',
  'Die Box nebenan ist leer. {Er} guckt hinein, bevor {er} trinkt.'],
 'neighbour':[
  'Nebenan ist jemand Neues: {other}. Ohren zurück, Ohren vor. Abends fressen sie vom selben Heu.',
  '{Other} ist eingezogen. {Er} hat {sein} Heu auf die andere Seite geräumt.',
  'Eine neue Nachbarbox, {other}. {Er} hat über die Wand geguckt, bis es langweilig war.'],
 'winter':[
  'Eisen runter. {Starts} Starts im Jahr, {wins} davon gewonnen. {Er} wird ein Bär.',
  'Ende vom Jahr. {Starts}mal durchs Tor, {clear}mal ohne Stange.',
  'Winterfell. {Starts} Starts. Nichts geschoren, das Fell ist verdient.',
  '{Er} ist jetzt {age}. {Starts} Starts dieses Jahr. Die Beine sind jünger.',
  'Letzte Seite vom Jahr. Auf der ersten steht {first}. Auf der höchsten {top}.',
  '{Starts} Starts, {wins} gewonnen. Schnee auf dem Hof. {Er} frisst ihn.',
  'Die Seiten gezählt. {Starts}mal draußen, {clear}mal Null. Der Rest ist Gras.',
  'Nichts geschoren, nichts geflochten. {Starts} Starts. {Er} hat einen Bart.',
  'Das ganze Jahr noch einmal gelesen. Hängen geblieben bei: „{quote}“',
  '{Starts} Starts, und eine Seite mit Eselsohr: „{quote}“',
  '{Starts} Starts. {Er} ist {age}. Die Hufe waren den ganzen Herbst nass und sind trotzdem gut.'],
 'winter.quiet':[
  'Winter. Wenig Seiten dieses Jahr. {Out} unterwegs. Die Mähne ist gut.',
  'Dieses Jahr {out} unterwegs. {Er} fragt sich, wofür der Lkw da ist.',
  'Ein dünnes Jahr, {out} unterwegs. {Er} ist dick und zufrieden und guckt über die Tür.'],
 'old':[
  '{Age}. Steht morgens erst eine Weile, bevor {er} zur Tür kommt. Keine Eile.',
  '{Age} Jahre. Grau über den Augen. Frisst mit demselben Geräusch.',
  'Weiße Haare in der Bürste, {er} ist {age}. Ein paar liegen hier drin.'],
 'old.2':[
  '{Age}, und wenn die Rampe runtergeht, gehen die Ohren vor.',
  '{Age}. An der Wand liegt jetzt ein Kissen aus Stroh, für die linke Hüfte.',
  '{Age} Jahre. Die Jungen lassen {ihn} am Tor vor.'],
 // --- Die letzte Seite ------------------------------------------------------------------------------
 'sold':[
  back('came.home#0','Um sieben ging {er}. Guckte zuerst hinter die Tür.'),
  back('came.home#1','{Er} ist weg. Der Eimer liegt umgekippt da.'),
  back('came.home#2','Weg. Beide Ohren zurück zum Hof, das linke später.'),
  back('came.home#3','Weg. Auf dem Boden liegt ein Haufen Heu, so hoch, wie {sein} Kopf war.'),
  back('came.home#4','Sieben Uhr, der Lkw. Die Tauben reden immer noch.'),
  back('came.market#0','{Er} ging allein die Rampe hoch. Keiner hat geredet.'),
  back('came.market#1','Für den Lkw eingeflochten. Locker.'),
  back('came.market#2','{Er} ist weg. Auf den Futtersack geschrieben: erste Nacht Licht aus.'),
  back('came.market#3','{Er} ist weg. Die hintere Ecke ist gefegt. Da stand {er} schon lange nicht mehr.'),
  back('came.market#4','Dem Fahrer das mit der Kette gesagt. {Er} ist weg.'),
  '{Starts}mal draußen, {clear}mal ohne Stange. Die übrigen Seiten sind leer.'],
 'left':[
  back('came.philippa#0','{Er} ist jetzt woanders. Das Halfter ist mitgegangen. Den Bleistift kann man noch lesen.'),
  back('came.philippa#1','{Er} ist weg. Hat den Hof zweimal angeguckt.'),
  back('came.philippa#2','{Er} ist weg. Stand lange auf der Rampe. Es riecht jetzt nach hier.'),
  '{Er} ist weg. {Starts}mal draußen, {clear}mal ohne Stange.'],
 'retired.home':[
  'Keine Turniere mehr. Das Tor zur Wiese bleibt offen. {Er} geht raus und rein und zählt nichts.',
  'Eisen runter, für immer. {Er} geht wie auf Teppich.',
  'Der Name ist noch an der Tür. Die Nummer ist von der Trense ab.'],
 'letter.pages':[
  'Vier Seiten aus diesem Heft hängen dort hinter Glas. Die Schrift hätte besser sein können.'],
 'letter.barrow':[
  'Den neuen Leuten wegen der Schubkarre geschrieben. Steht auf Seite eins, aber die haben sie ja nicht.'],
 'letter.six':[
  see('Ein Brief, klein gefaltet. Um sechs guckt {er} über die Tür, steht darin.')],
 'letter.eats':[
  see('Ein Brief, klein gefaltet. {Er} frisst nur, wenn keiner zusieht, steht darin. Rot daneben: ja.')],
 'letter.ditch':[
  see('Ein Brief, klein gefaltet. Sie haben {ihm} einen Graben gegraben, mit Möhren.')],
 'letter.box':[
  see('Ein Brief, klein gefaltet. {Er} ist nicht zu verkaufen, steht darin.')],
 'seen':[
  '{Ihn} gesehen, {place}. {Er} hat lange am Handtuch gerochen.',
  see('Eine Startliste aus {place}, gefaltet. Hinter einer Zeile ist ein Strich.')]
}
