import type {Stand} from '../podium'
// Der Lautsprecher kennt Namen, Zeiten und Abstände und sonst nichts. Was man
// sieht, ist klein. Wer etwas sagt, hat einen Grund: Zweiter geworden, das
// eigene Pferd, die Liste vom ersten Tag noch in der Tasche.
export const podium:Stand={
 call:{
  maiden:[
   'Sieg {imevent}, und hier zum ersten Mal: {name} mit {horse}. {Time} Sekunden.',
   'Platz eins, in {time} Sekunden, und ein Name, der auf unserer Liste noch nie ganz oben stand: {name} mit {horse}.',
   'Und Platz eins {imevent}: {horse}, geritten von {name}. Es ist ihr erster Sieg.',
   'Für {nation}, und zum ersten Mal auf Platz eins: {name} mit {horse}.'],
  big:[
   'Meine Damen und Herren, der Sieg {imevent} geht an {name} und {horse}.',
   'Platz eins {imevent}: {horse} und {name}. Der Vorsprung: {gap}.',
   'Der Sieg {imevent}, vor {who}: {name} mit {horse}.',
   'Meine Damen und Herren, der Sieg {imevent} geht an {nation}: {name} mit {horse}.',
   'Für {nation} auf Platz eins {imevent}: {horse}, geritten von {name}. Auf Platz zwei, für {whonation}: {who}.'],
  again:[
   'Zum {nth_} Mal ein Sieg in {here}: {name}, heute mit {horse}.',
   'Platz eins, und das in {here} zum {nth_} Mal: {name} mit {horse}.',
   'Für {nation}, und zum {nth_} Mal auf Platz eins in {here}: {name} mit {horse}.'],
  only:[
   'Die einzige Runde ohne Fehler {imevent}: {name} mit {horse}.',
   'Platz eins, fehlerfrei, und das sonst niemand: {horse}, geritten von {name}.',
   'Für {nation}, die einzige Nullrunde {imevent}: {horse} mit {name}.'],
  win:[
   'Platz eins: {name} und {horse}, in {time} Sekunden. Der Vorsprung: {gap}.',
   'Der Sieg, in {time} Sekunden: {name} mit {horse}. Dahinter {who}. Der Abstand: {gap}.',
   'Platz eins {imevent}: {horse}, geritten von {name}. Der Vorsprung: {gap}.',
   'Vor {who}, in {time} Sekunden: {name} mit {horse}. Der Abstand: {gap}.',
   'Platz eins, mit {fgap} weniger als {who}: {name} mit {horse}.',
   'Der Sieg {imevent} geht an {horse} und {name}.',
   'Von {of} Startern auf Platz eins: {name} mit {horse}.',
   'Der Sieg {imevent}, für {nation}: {name} mit {horse}.',
   'Platz eins {imevent}: {name}, für {nation}, mit {horse}. Platz zwei, für {whonation}: {who}.',
   'Für {nation}, in {time} Sekunden, auf Platz eins: {horse}, geritten von {name}.'],
  second:[
   'Platz zwei, in {time} Sekunden, hinter {who}: {name} mit {horse}. Der Abstand: {gap}.',
   'Auf Platz zwei: {horse}, geritten von {name}. Der Abstand zum Sieg: {gap}.',
   'Platz zwei {imevent}: {name} mit {horse}. Gewonnen hat {who}.',
   'Platz zwei von {of}: {horse} mit {name}.',
   'Platz zwei {imevent}, für {nation}: {name} mit {horse}.',
   'Platz zwei, für {nation}, hinter {who}, für {whonation}: {name} mit {horse}. Der Abstand: {gap}.'],
  third:[
   'Platz drei, in {time} Sekunden: {name} mit {horse}.',
   'Auf Platz drei, hinter {who}: {horse}, geritten von {name}. Der Abstand: {gap}.',
   'Platz drei {imevent}: {name} mit {horse}.',
   'Platz drei von {of}: {horse} mit {name}.',
   'Platz drei {imevent}, für {nation}: {name} mit {horse}.',
   'Für {nation} auf Platz drei: {horse}, geritten von {name}.'],
  team1:['Die siegreiche Mannschaft in {here}. Darin, mit {horse}: {name}.','Platz eins, vier Reiter und eine Summe. Einer Runde davon gehört dieser Name: {name}, mit {horse}.',
   'Platz eins im Nationenpreis in {here}: die Mannschaft {ofnation}. Darin, mit {horse}: {name}.',
   'Der Nationenpreis in {here} geht an {nation}. Eine der vier Runden dafür kam von {name} und {horse}.'],
  team2:['Die Mannschaft auf Platz zwei in {here}. Darin, mit {horse}: {name}.',
   'Platz zwei im Nationenpreis in {here}: die Mannschaft {ofnation}. Darin, mit {horse}: {name}.'],
  team3:['Die Mannschaft auf Platz drei in {here}. Darin, mit {horse}: {name}.',
   'Platz drei im Nationenpreis in {here}: die Mannschaft {ofnation}. Darin, mit {horse}: {name}.']
 },
 page:{
  // --- Der allererste. Den gibt es in einer Karriere einmal. ------------------------
  maiden:[
   ['Keiner hat dir gesagt, wo du stehen sollst. Der Mann mit den Schleifen schiebt dich am Ärmel einen halben Meter nach links.','hanneke','{Count} Runden bis heute. Für diese brauche ich das Heft nicht.','Als du hinausreitest, wartet der Mann auf dem Traktor mit ausgeschaltetem Motor. Die Mütze hat er abgenommen.'],
   ['Die Decke ist für ein größeres Pferd. Sie hängt {horse} bis an die Knie, und {er} steht darin wie nach Maß.','tomek','Die lass ich drauf, bis wir zu Hause sind. Kalt ist {ihm} nicht. Das ist für die Leute an der Tankstelle.','Abends hängt die Decke über der Boxentür. {Horse} hat einen Zipfel nach innen gezogen.'],
   ['Der Lautsprecher sagt deinen Namen noch einmal, für die ganz hinten. Tomek hat aufgehört zu putzen.','hanneke','{Place}, im {month}: {was}. Die Liste habe ich aufgehoben. Diese kommt obendrauf.','Sie hat das Datum daraufgeschrieben und sonst nichts.'],
   ['Jemand macht ein Foto. Darauf siehst du die Schleife an, Hanneke die Beine, und {horse} hat die Augen zu.','tomek','{Er} glaubt, die haben geklatscht, weil {er} so lange still gestanden hat.','Tomek summt den ganzen Weg bis zum Stall. Es sind immer dieselben vier Töne.'],
   ['Der Applaus ist vorbei, bevor du den Handschuh ausgezogen hast.','hanneke','Heb die Startliste auf. Schleifen werden grau.','In der Nacht findest du sie in deiner Jackentasche, zweimal gefaltet. Du hast sie da nicht hineingesteckt.']],
  // --- Die großen -------------------------------------------------------------------
  aachen:[
   ['Auf den Rängen winken sie mit weißen Taschentüchern, wie hier jedes Jahr zum Schluss. {Horse} denkt, das ist für {ihn}.','tomek','Ich hab {ihm} gesagt, das stimmt.','Ein Taschentuch liegt noch am Einritt. Im Lastwagen hängt es dann am Spiegel.'],
   ['Hier gibt es eine Wand mit den Namen der Sieger. Ein Mann mit einem Eimer wischt die Stelle ab, an die deiner kommt.','hanneke','Vierzig Jahre bin ich an dieser Wand vorbeigegangen. Halt meine Jacke.','Sie legt die flache Hand auf den Stein, neben die nasse Stelle, und nimmt sie wieder weg.']],
  big:[
   ['Die Hymne ist länger, als du gedacht hast. {Horse} steht die ganze Zeit still und sieht eine einzige Fahne an.','hanneke','Ich hatte einen Satz vorbereitet. Er ist weg.','Um elf fällt er ihr wieder ein. Sie kommt an deine Tür und behält ihn dann doch für sich.'],
   ['Ein Pokal, Blumen, eine Decke und ein Mann mit Mikrofon. Du hast zwei Hände und sitzt auf einem Pferd.','tomek','Gib mir die Blumen. Gib mir den Pokal. Nein. Behalt den Pokal.','Die Blumen stehen in einem Eimer vor der Box. Am Morgen sind es nur noch Stiele.'],
   ['Hanneke steht, wo sie immer steht. Diesmal hat sie die Hände vor dem Bauch und weiß nicht, wohin damit.','hanneke','Steig ab. Ich will {ihn} ansehen, bevor es alle anderen tun.','Um halb elf brennt im Stall noch Licht, und jemand redet niederländisch mit {horse}.'],
   ['Zur Ehrenrunde machen sie in der {hall} das Licht aus, bis auf eines. {Horse} trabt ihm nach, als wäre das {sein}e Idee.','tomek','Zweiundzwanzig Leute haben mich gefragt, wie {er} heißt. Ich hab’s jedes Mal gesagt.','An der Boxentür steht mit Kreide „danke“. Die Schrift kennst du nicht.']],
  team1:[
   ['Der Fotograf will alle acht Ohren nach vorn. Das dauert sechs Minuten.','tomek','Von den vieren steht nur {er} still. Die anderen Pfleger haben es gemerkt.'],
   ['Vier Leute und ein Pokal. Er wandert die Reihe entlang und zurück, und keiner will ihn als Letztes halten.','hanneke','Elf davon bin ich selbst geritten. Was man mit der linken Hand macht, hat mir nie einer gesagt.']],
  team2:[['Ihr seid vier und habt drei Decken. {Horse} bekommt eine halbe.','tomek','Halb reicht. Die andere Hälfte liegt auf einer sehr netten Stute.'],['Ihr steht zu viert so eng, dass die Zügel durcheinandergeraten.','hanneke','Platz zwei, zu viert. Allein hättest du dich geärgert. Seht euch an.']],
  team3:[['Jemand hat ein Fähnchen mitgebracht. Es geht von Hand zu Hand, und {horse} sieht es sich genau an.','tomek','Die Fahne mag {er} nicht. Die drei anderen schon. So würd ich’s auch machen.'],['Ihr bekommt zu viert eine Flasche und keine Gläser.','hanneke','Platz drei. Die anderen, die da stehen wollten, sehen euch hinter dem Seil zu.']],
  // --- Gegen jemanden ---------------------------------------------------------------
  luana:[
   ['Luana stellt ihr Pferd so dicht neben deins, dass der Fotograf euch beide nehmen muss.','luana','Wenn mein Vater das Bild haben will, schneid ich die linke Hälfte ab.'],
   ['Luana steht neben dir in der Reihe, und ihr Pferd steht auf deiner Decke.','luana','Das bin nicht ich. Das ist das Pferd. Ich hätte es ordentlich gemacht.'],
   ['Luana klatscht mit einem Handschuh. Den anderen hat sie zwischen den Zähnen.','luana','{Gap}. Steht schon auf dem Handschuh, also sag’s nicht.'],
   ['Luana sieht die Schleife an {horses} Zaum an und legt den Kopf schief.','luana','{You} zu {they}. Ich hätte gern, dass jemand nachzählt. Jemand, der mich mag.']],
  halvard:[
   ['Halvard beugt sich herüber und zieht bei {horse} links die Decke gerade, wo du es nicht siehst.','halvard','So. Jetzt sieht es aus, als würdest du das jede Woche machen.'],
   ['In der Ehrenrunde könnte Halvard neben dich reiten. Er bleibt hinter dir.','halvard','Ich wollte {ihn} noch einmal von hinten sehen. Heute bin ich in Übung.'],
   ['Halvard gibt erst dir die Hand und legt sie dann {horse} auf den Hals.','halvard','{Gap}. Mein Pferd sagt, es war weniger. Es kann die Tafel nicht lesen.']],
  valentin:[
   ['Valentins Pferd hat keinen Fleck. {Horse} hat Heu im Schweif.','valentin','Heute Morgen hätte ich weniger für {ihn} geboten.'],
   ['Valentin faltet die Handschuhe ineinander, bevor er dir die Hand gibt.','valentin','Glückwunsch. Ich wüsste gern, was {er} zu fressen bekommt. Schriftlich, wenn es möglich ist.'],
   ['Valentin steht so gerade neben dir, dass der Fotograf dich bittet, es auch zu tun.','valentin','Ich bin so gut geritten, wie ich kann. Es wäre schön, wenn das irgendwo stünde.']],
  behindluana:[
   ['Luana hat eine Decke, einen Pokal und Blumen und keine Hand mehr für ihren Zopf. Er ist aufgegangen.','luana','Du hast geklatscht. Ich hab hingesehen. Bis Donnerstag bin ich nett zu dir.'],
   ['Luana sieht die Tafel an, dann dich, dann wieder die Tafel.','luana','Stimmt das? Du würdest es mir sagen. Stimmt das?']],
  behindhalvard:[
   ['Halvard hält {horse} seine Blumen hin, bis {er} eine nimmt.','halvard','Den Rest kann {er} auch haben. Meine Frau sagt, uns sind die Vasen ausgegangen.'],
   ['Halvard geht einen halben Schritt zur Seite, damit du in der Mitte des Bildes stehst.','halvard','Davon habe ich ein paar zu Hause. Schau hoch, sonst sieht man nur deinen Hut.']],
  behindvalentin:[
   ['Der Lautsprecher nennt das Pferd, dann den Besitzer, dann den Reiter. Valentin sieht auf seine Handschuhe.','valentin','Du musst nicht sagen, dass es am Pferd lag. Das sagt vor sechs Uhr schon jemand anderes.'],
   ['Valentin liest erst, was auf dem Pokal steht, und nimmt ihn dann.','valentin','Ich habe die Zeit prüfen lassen, falls sie zu freundlich zu mir war. Sie stimmt.']],
  owner:[
   ['Philippa kommt in den falschen Schuhen zu dir herüber. Sie beeilt sich nicht.','philippa','George hätte dich nach der Zeit gefragt. Ich frage, ob {er} schon etwas getrunken hat.'],
   ['Die Decke geben sie Philippa, weil das Pferd ihr gehört. Sie hält sie wie das Kind von jemand anderem.','philippa','Was macht man damit? Nein, sag es mir nicht. Ich frage Tomek.'],
   ['Philippa macht auf ihrer Liste ein Häkchen neben {horse}. Dann fährt sie es nach, bis es dick ist.','philippa','In dreißig Jahren hat George so etwas nie aufgeschrieben. Ich habe nachgesehen.'],
   ['Als das Foto gemacht wird, steht Philippa abseits. Jemand muss sie holen.','philippa','Einen Abzug, bitte. Nein, zwei. Einer ist für die Boxentür.']],
  // --- Was davor war -----------------------------------------------------------------
  back:[
   ['Tomek nimmt dem Mann die Decke ab und legt sie {horse} selbst auf.','tomek','Im {month} stand {er} in der Box und hat die Wand angeschaut. Jetzt schaut {er} wieder die Leute an.'],
   ['{Horse} trabt die Ehrenrunde am langen Zügel. Hanneke sieht nicht zur Schleife. Sie sieht auf die Beine.','hanneke','Im {month} wusste ich nicht, ob wir hier stehen würden. Gesagt habe ich es nicht.']],
  there:[
   ['In der Ehrenrunde kommst du an der Stelle vorbei, an der es letztes Mal zu Ende war.','hanneke','{When} war es in {here} {was}. Jetzt haben sie hier beides.'],
   ['Der Mann am Einritt sieht {horse} an, dann seine Liste, dann wieder {horse}.','tomek','Der war {when} auch da. Ich hab gesagt: Ja, es ist dasselbe Pferd.']],
  hisfirst:[
   ['{Horse} hat noch nie in dieser Reihe gestanden. {Er} will sehen, was die anderen da sehen.','tomek','Für {ihn} ist es das erste Mal. Ich hab’s {ihm} ins linke Ohr gesagt, das ist das gute.'],
   ['Zum ersten Mal hängt {horse} eine Siegerschleife am Zaum. {Er} schielt danach und lässt sie dann in Ruhe.','hanneke','{Count} Runden mit {ihm}. Ich hatte mit mehr gerechnet.'],
   ['{Horse} geht langsam aus dem Parcours und bleibt in der Mitte einmal stehen, um sich umzusehen.','tomek','Heute Abend kriegt {er} eine neue Seite. Eine neue Seite fang ich nicht für nichts an.']],
  firstgp:[
   ['Am Eingang hängt eine Tafel mit den Namen der Sieger. Ein Mann mit einem Pinsel fragt, wie man dich schreibt.','hanneke','Schau ihm auf die Finger. Ich hieß neun Jahre lang „Boswinckel“.'],
   ['Es ist dein erster Großer Preis, und der Pokal hat einen Deckel. Wofür der Deckel ist, kann dir keiner sagen.','tomek','Für Zucker. Wofür sonst.']],
  third_:[
   ['Die Frau mit den Schleifen sieht diesmal nicht auf ihre Karte.','hanneke','{Timeshere} in {here}. Bald bauen sie gegen dich.'],
   ['Das Tor steht schon offen. Der Mann sagt, er weiß inzwischen, wo herum du reitest.','tomek','In {here} weiß ich, welcher Wasserhahn der gute ist. Das müssen die anderen erst rausfinden.']],
  tenth:[
   ['Tomek hat einen Hammer mitgebracht.','tomek','Das ist Nummer {n}. Die linke Wand ist voll. Ich fang mit der rechten an.'],
   ['Hanneke hat einen Bleistift hinter dem Ohr und nimmt ihn für eine kurze Zeile herunter.','hanneke','Nummer {n}. Ich sage es nur, weil du nicht mitzählst.']],
  old:[
   ['Der Lautsprecher liest vor, wie alt {horse} ist. Dann liest er es noch einmal vor.','tomek','Morgens braucht {er} eine Weile, bis alle vier Beine mitmachen. Das sag ich heute keinem.'],
   ['Das Pferd auf Platz zwei tänzelt. {Horse} entlastet ein Hinterbein.','hanneke','{Years} Jahre alt, und jeden Morgen fragt {er} mich noch, ob es heute ist.']],
  close:[
   ['Auf der Tafel stehen die zwei Zeiten untereinander. Die Leute zeigen immer noch hinauf.','hanneke','{Gap}. Ich würde gern sagen, dass wir das geplant hatten.'],
   ['Die Pferde stehen nebeneinander, und keins von beiden weiß, wie knapp es war.','tomek','Der Stall von {who} war da und wollte {horses} Beine sehen. Da ist nichts zu sehen. Ich lass die Leute schauen.']],
  // --- Platz zwei und drei ------------------------------------------------------------
  firstplaced:[
   ['Du hast noch nie in dieser Reihe gestanden. Das Pferd neben dir schon, und es zeigt {horse}, wie man das macht.','hanneke','Steh gerade. Das ist das erste Foto. So etwas heben die Leute auf.'],
   ['Der Mann mit den Schleifen fragt, wie man dich schreibt. Bis jetzt kennt er dich nur vom Hören.','tomek','Ich hab einen Nagel in die Boxentür geschlagen. Da passen noch mehr hin, ich hab gemessen.']],
  bigplaced:[
   ['Jemand hat mit Kreide die Zahlen eins bis drei auf den Boden geschrieben. {Horse} stellt sich auf eure und wischt sie weg.','hanneke','Platz {posn} in {here}. Ich mache das seit einer Weile, und ich musste mich hinsetzen.'],
   ['Die Blumen für Platz {posn} sind kleiner. {Horse} stellt fest, dass sie genauso schmecken.','tomek','{Er} hat von einem Polizisten einen Apfel gekriegt. Das hatten wir noch nie.'],
   ['Die Hymne ist für {who}. {Horse} steht dabei so still, als wäre es die eigene.','hanneke','Hör sie dir bis zum Ende an. Dann weißt du, wie lang sie ist.']]
 },
 see:{
  sunday:[
   'Die Blumen sind für dich. Die erste Tulpe hat {horse} gefressen, bevor das Foto gemacht wird.',
   'Der Bürgermeister hat {horses} Namen auf einer Karte und liest ihn ab. Dann gibt er dir die Hand mit der Karte darin.',
   'Die Decke ist zwei Nummern zu groß. Wenn {horse} trabt, trabt sie ein Stück hinterher.',
   'Ein Kind darf dir den Pokal geben und will ihn nicht loslassen.',
   'Der Fotograf legt sich für das Bild auf den Boden. {Horse} geht einen Schritt zurück, um ihm Platz zu machen.',
   'Der Sponsor möchte {horse} streicheln und fragt vorher, welches Ende das freundliche ist.',
   '{Horse} steht die ganze Hymne lang still und niest am Schluss.',
   'In die Ehrenrunde lassen dich die anderen vorneweg. {Horse} hält das für einen Start und fragt, wo die Eins steht.',
   'Es gibt einen Pokal und keinen Platz dafür. Am Ende steht er auf der Haube des Autos, das du nicht gewonnen hast.'],
  win:[
   '~Der Preis ist ein Eimer mit einer Schleife darum. {Horse} schaut zweimal hinein.',
   '~Die Decke ist eine Nummer zu groß, und eine Bank steht darauf.',
   'Ein Mädchen hält die Schleife hoch, so weit es geht. {Horse} nimmt den Kopf zu ihr herunter.',
   '~Es gibt einen Fotografen. Er hat eine Wurst in der Hand und steckt sie in die Jacke.',
   'Das zweite Pferd beißt das dritte. {Horse} sieht woandershin.',
   'Die Musik fängt zu früh an, hört auf und fängt noch einmal an.',
   '~Der Pokal ist so klein, dass du die Hand darum schließen kannst.',
   'Ihr sollt euch in einer Reihe aufstellen. {Horse} stellt sich quer, damit {ihn} alle sehen.',
   'In der dritten Reihe klatscht jemand länger als die anderen und hört auf, als du hochsiehst.',
   'Die Schleife hält nicht am Zaum. Die Frau macht einen Knoten hinein, den nie wieder jemand aufbekommt.',
   'In der Ehrenrunde sucht {horse} den letzten Sprung. Sie haben ihn schon hinausgetragen.',
   '~Es gibt einen Gutschein für einen Hufschmied, zwei Länder weiter. Alle sind sehr nett deswegen.',
   'Genau bei deinem Namen knackt der Lautsprecher. An der Bande ruft ihn jemand noch einmal.',
   '^Für das Bild rollen sie einen Teppich aus. {Horse} geht außen herum.',
   '^Der Mann mit dem Mikrofon fragt {horse}, wie es war, und hält es {ihm} hin. Eine ganze Weile ist es still.',
   '^Auf dem Bild sind sechs Leute, die du noch nie gesehen hast. {Horses} Namen kennen sie alle.'],
  second:[
   'Die Decke für den zweiten Platz ist eine Nummer kleiner. Sie passt.',
   'Der Fotograf bittet dich, etwas näher heranzukommen. Dann nimmt er den ersten Platz allein auf.',
   '{Horse} probiert die Siegerblumen, während keiner hinsieht.',
   'Ihr gebt euch über zwei Pferdehälse hinweg die Hand. {Horse} nimmt dem anderen Pferd die Decke übel.',
   'In der Ehrenrunde reitest du an zweiter Stelle. {Horse} findet, das ist noch nicht entschieden.',
   'Die zweite Schleife ist so groß wie die erste. Man muss dicht davorstehen, um den Unterschied zu sehen.'],
  third:[
   '~Es ist eine Decke zu wenig da. {Horse} bekommt einen Klaps auf den Hals, von einem Mann mit Krawatte.',
   'Der Pokal für den dritten Platz ist ungefähr so groß wie ein Eierbecher.',
   'Du stehst am Ende der Reihe, neben dem Lautsprecher. {Horse} hört die Musik nur mit einem Ohr.',
   '~Für den dritten Platz gibt es einen Sack Karotten. {Horse} sieht den Siegerpokal an und würde nicht tauschen.',
   'Auf dem Bild stehst du ganz außen. Von {horse} ist die vordere Hälfte zu sehen.']
 },
 line:{
  sunday:[
   ['hanneke','In der Qualifikation Platz {qn}. Ich habe nichts gesagt. Ich wollte sehen, was du daraus machst.'],
   ['hanneke','Du darfst dich freuen, bis der Lastwagen geladen ist.'],
   ['hanneke','{Fence}. Was du da gemacht hast, machst du am Dienstag noch einmal.'],
   ['hanneke','Sag den Männern mit den Stangen guten Abend. Sie hatten bei dir nichts zu tun.'],
   ['tomek','Heute früh hat {er} alles aufgefressen, bis aufs Holz. Ich sag’s dir erst jetzt.'],
   ['tomek','Vier Beine. Ich hab nachgezählt. Alles andere zähl ich morgen.'],
   ['tomek','{Er} kriegt heute das große Heunetz. {Er} weiß genau, welches das ist.'],
   ['tomek','Ich hab durchs Tor zugeschaut. Da fehlt ein Brett, das ist mein Platz.'],
   ['hanneke','{Of} am Start. Ich habe {of} Arten gesehen, das zu reiten, und eine davon war meine.']],
  win:[
   ['hanneke','Die Runde war gut. Der Rest ist Rechnen.'],
   ['hanneke','{Fence}. Was du da gemacht hast, machst du am Dienstag noch einmal.'],
   ['hanneke','Bedank dich bei den Leuten, die die Stangen tragen. Sie hatten bei dir nichts zu tun.'],
   ['hanneke','Damit sind es {wins} mit {ihm}. Ich sage es nicht laut, davon wird man nachlässig.'],
   ['hanneke','Letztes Jahr in {here} war es {lastyear}. Ich habe die Liste dabei, wenn du sie sehen willst.'],
   ['tomek','{Er} hatte den ganzen Platz für sich und hat sich nach mir umgeschaut. Ich stand hinter dem Traktor.'],
   ['tomek','Heute Abend werden {ihm} die Leute fehlen. Ich lass {ihm} das Radio an.'],
   ['tomek','Heu, Wasser, und bis sechs fasst {ihn} keiner an. Das wollte {er} gewinnen.'],
   ['tomek','Das Pferd nebenan fragt schon. Ich hab gesagt, es war ein guter Tag, mehr nicht.'],
   ['tomek','Halt still. Du hast ein Stück Schleife im Kragen. So. Jetzt siehst du nach was aus.'],
   ['hanneke','Dein linker Stiefel ist staubig. Auf dem Bild bleibt er das für immer. Nächstes Mal vorher.'],
   ['tomek','Die Decke will {er} nicht. {Er} will wissen, was es zu fressen gibt.']],
  second:[
   ['tomek','Für den zweiten Platz gibt’s dasselbe Heu.'],
   ['tomek','{Er} glaubt, {er} hat gewonnen. Ich bin nicht der, der es {ihm} sagt.'],
   ['hanneke','Platz zwei von {of}. Viel würde ich nicht ändern. Eine Ecke.'],
   ['hanneke','Schau dir an, wie {who} da steht. Dann, wie du da stehst. Nächstes Mal tauscht ihr.'],
   ['hanneke','{Gap}. Ich muss nichts sagen. Du sagst es dir schon selbst.'],
   ['tomek','Ich hab mit dem Stall von {who} Hände geschüttelt. Nächstes Mal machen wir’s andersrum, das ist abgemacht.'],
   ['tomek','Ich hatte den falschen Haken dabei. Macht nichts. Den anderen hab ich auch mit.']],
  third:[
   ['tomek','Dritter Platz ist gut. Von da sieht {er} die beiden anderen.'],
   ['hanneke','{Behind} andere packen jetzt ein. Du nicht.'],
   ['hanneke','Platz drei. Von dort siehst du, wie man es macht, und nah genug zum Zuhören bist du auch.'],
   ['tomek','Die dritte Schleife ist immer die flache. Das mag {er}. Die anderen rascheln.'],
   ['hanneke','Letztes Jahr in {here} war es {lastyear}. Das nenne ich eine Richtung.']]
 }
}
