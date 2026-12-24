import {see,type Texts,type Answer} from '../text'
// Das vierte bis zehnte Jahr. Niemand sagt hier, dass die Zeit vergeht. Man hält
// den Plan weiter weg, zählt in Pferden oder stellt einen Stuhl an den Platz und
// behauptet, er sei für einen selbst.
const wants:Answer[]=[
 {say:'Ich warte.',reply:[see('„Wie lange?“, fragt Ida. Sie hat einen Stift dabei.')]},
 {say:'Ich frage noch einmal, einen Galoppsprung früher.',reply:[see('Ida schreibt es sich auf den Handrücken. Es reicht bis zum Handgelenk.')]},
 {say:'Das finde ich noch heraus.',reply:[see('„Nach {years} Jahren?“ Ida schaut Tomek an. Tomek schaut ins Heu.')]}]
export const later:Texts={
 seventy:[
  {lines:[
   'Am Donnerstag werde ich siebzig. Ich sage es, damit niemand etwas macht.',
   see('Tomek stellt gerade etwas Großes, Rundes hinter die Futterkiste.'),
   'Das habe ich gesehen.']},
  {lines:[
   'Als du kamst, war ich siebenundsechzig und wollte das noch ein einziges Mal machen.',
   'Heute fragt mich niemand mehr, ob ich aufgehört habe. Sie fragen, wie es dir geht.',
   'Am Donnerstag werde ich siebzig. Um sieben Uhr, wie immer.']},
  {lines:[
   'Fünfundsiebzig. Der Arzt sagt, ich soll nicht mehr so viel stehen.',
   see('Sie sagt es im Stehen.'),
   'Ich habe ihn gefragt, was er von Pferden versteht. Er hat geschwiegen, und das war richtig.']},
  {lines:[
   'Am Donnerstag werde ich fünfundsiebzig. Tomek hat hinter der Futterkiste einen Kuchen versteckt.',
   'Genau da, wo er vor fünf Jahren stand. Dort habe ich zuerst nachgesehen.']}],
 glasses:[
  {lines:[
   see('Hanneke hält den Parcoursplan auf Armlänge und dann noch ein Stück weiter weg.'),
   'Was steht da zwischen vier und fünf? Lies vor.',
   'Ich weiß, was da steht. Ich will hören, ob du es weißt.']},
  {lines:[
   see('Hannekes Brille hängt jetzt an einer Schnur.'),
   'Die ist von Tomek. Er hat dieselbe am Hufkratzer.',
   'Von eins nach zwei, wie viele? Ich zähle sechs. Jetzt du.']},
  {lines:[
   'Für einen Galoppsprung brauche ich jetzt viereinhalb Schritte. Als du anfingst, waren es vier.',
   'Die Galoppsprünge sind nicht länger geworden.',
   'Also gehst du ab, und ich halte den Plan.']}],
 samering:[
  {lines:[
   'Vor {years} Jahren ist {horse} hier stehen geblieben. Zeig mir, wo.',
   see('Du zeigst es ihr. An der Stelle steht ein Kübel mit Blumen.'),
   'Aha. Sie haben Blumen daraufgestellt.']},
  {lines:[
   'An diesem Platz hatte ich einmal Angst um dich. Das war mit {horse}, vor {years} Jahren.',
   'Ich stand da drüben an dem Pfosten und habe mich festgehalten.',
   see('Sie schaut den Pfosten an. Dann packt sie ein Brot aus.')]},
  {lines:[
   see('Hanneke hat einen alten Parcoursplan dabei. Um die {n} ist ein Kringel gemalt, doppelt.'),
   'Das war {horse}. Vor {years} Jahren hatte ich diesen Mantel an, und er steckte noch in der Tasche.',
   'Mit Absicht habe ich ihn nicht mitgebracht.']}],
 watch:[
  {lines:[
   see('Hanneke legt ihre Stoppuhr auf den Tisch. Das Glas hat bei der Neun einen Sprung.'),
   'Sie geht nach. Zwei Zehntel in der Minute, solange wir uns kennen.',
   'Du warst nie so schnell, wie ich gesagt habe. Das solltest du von mir hören.']},
  {lines:[
   'Die gehört jetzt dir. Sie geht zwei Zehntel nach, die musst du dazurechnen.',
   see('Es ist ihre Stoppuhr. Die Schnur ist neu.'),
   'Ich habe sie nie dazugerechnet. Du sahst aus, als könntest du sie brauchen.']}],
 thedrawers:[
  {lines:[
   'Platz {old}. Das warst du, vor {years} Jahren. In diesem Jahr ist es {new}.',
   'Dazwischen liegen {diff} Leute. Ein paar davon kenne ich. Sie stehen auch früh auf.']},
  {lines:[
   see('Hanneke hat zwei Blätter nebeneinandergelegt. Auf dem einen steht {old}, auf dem anderen {new}.'),
   'Das linke habe ich aufgehoben, weil ich mich über dich geärgert hatte.',
   'Worüber, weiß ich nicht mehr.']},
  {lines:[
   'Platz {old}, vor {years} Jahren. Jetzt Platz {new}.',
   'Die anderen sind auch früh aufgestanden.',
   'Morgen um sieben.']},
  {lines:[
   'Ich hatte die alte Liste in der Hand. Platz {old}.',
   'Weißt du, wie du in dem Jahr geritten bist? Wie jemand, der Listen liest.',
   see('Sie legt das Blatt in die Schublade zurück und schiebt sie mit dem Knie zu.')]}],
 high:[
  {lines:[
   '{Tall}. Das erste Mal war in {place}, vor {years} Jahren.',
   'An dem Abend bist du den Parcours noch einmal allein abgegangen, mit einer Taschenlampe.',
   'Heute hast du gefragt, was es zu essen gibt.']},
  {lines:[
   'Vor {years} Jahren wolltest du von mir wissen, ob {tall} hoch ist.',
   'Ich habe gesagt: frag {horse}.',
   'Das hast du mich schon lange nicht mehr gefragt.']},
  {lines:[
   'Es ist nichts gefallen, und niemand ist angerannt gekommen.',
   'Beim ersten Mal über {tall}, in {place}, hat Tomek seine Mütze verloren. Die haben wir nie gefunden.']}],
 notmentioned:[
  {lines:[
   'Heute war Wasser drin. Bei der Parcoursbesichtigung hast du nichts davon gesagt.',
   'Vor {years} Jahren, in {place}, haben wir über nichts anderes geredet.',
   'Mir ist es erst auf dem Rückweg aufgefallen.']},
  {lines:[
   'Am Wassergraben bist du vorbeigegangen und hast auf die Uhr geschaut.',
   'Mit {horse} haben wir da einmal zehn Minuten gestanden.',
   'Ich wollte etwas dazu sagen. Dann dachte ich: nein.']}],
 forme:[
  {lines:[
   'Ich habe einen Stuhl an den Platz gestellt. Ich habe gesagt, der ist für mich.',
   see('Hanneke sitzt darauf.')]},
  {lines:[
   'Sie kommt jetzt langsamer vom Parkplatz herauf. Also trage ich etwas, dann bin ich noch langsamer.',
   see('Er trägt einen leeren Eimer.')]},
  {lines:[
   'Hanneke hat mich gefragt, ob das Geländer früher niedriger war.',
   'Ich habe Ja gesagt.']}],
 fourteen:[
  {lines:[
   see('Tomek hat mit Kreide eine 14 an die Tür von {horse} geschrieben und wieder weggewischt.'),
   '{Er} hat es gelesen.']},
  {lines:[
   'Als ich {ihn} das erste Mal hinausgeführt habe, hat {er} mich über den ganzen Hof gezogen.',
   '{Er} ist vierzehn. Jetzt wartet {er} am Tor auf mich.',
   'Ich gehe ein bisschen schneller, damit {er} es nicht merkt.']},
  {lines:[
   '{Call} ist vierzehn. Mit vierzehn wissen sie alles.',
   'Heute früh hat {er} mir gezeigt, wie der Riegel geht. Ich wusste es schon. Ich habe {ihn} gelassen.']}],
 firstpage:[
  {lines:[
   'Ich habe {ihm} die erste Seite vorgelesen. {Place}, {tall}, vor {years} Jahren.',
   '„Gut gefressen. Alles angeschaut.“ Mehr steht da nicht.',
   see('{Horse} ist darüber eingeschlafen.')]},
  {lines:[
   'Im Heft liegt bei {place} ein Haar aus dem Schweif. Seit {years} Jahren.',
   'Warum ich es hineingelegt habe, weiß ich nicht mehr. Irgendetwas muss gut gewesen sein.']}],
 askedafter:[
  {lines:[
   'Der Mann am Tor hat nach {horse} gefragt. Es ist immer noch derselbe.',
   'Ich habe gesagt, es geht {ihm} gut. Er sagt, {er} ist hier immer wegen des Hundes stehen geblieben.',
   'Von einem Hund wusste ich nichts.']},
  {lines:[
   '{Horse} steht hier noch auf dem Boxenplan, mit Bleistift. Seit {years} Jahren.',
   'Ich habe es nicht ausradiert.']},
  {lines:[
   'Die Frau vom Pommeswagen hat sich an {horse} erinnert. Nach {years} Jahren, sogar an den Namen.',
   'An uns beide nicht.']}],
 thread:[
  {lines:[
   '{Count} Starts. Für jeden davon habe ich eingeflochten.',
   'Das ist viel Garn. Die Schere ist noch die erste.']},
  {lines:[
   see('Tomek hat unter etwas einen Strich gezogen.'),
   '{Count} Starts, seit dem ersten.',
   'Was man dann macht, weiß ich nicht. {Horse} hat eine Möhre bekommen.']},
  {lines:[
   'Ich habe {count} Mal da am Einritt gestanden, und du bist {count} Mal wieder herausgekommen.',
   'Ab und zu kam das Pferd zuerst.']}],
 caught:[
  {lines:[
   'Hier habe ich {horse} eingefangen, vor {years} Jahren. Hinter dem dritten Lkw.',
   'Ich hatte ein Brot in der Hand. Als ich {ihn} hatte, hatte {er} das Brot.']},
  {lines:[
   see('Tomek schaut auf eine Stelle im Parcours, als hätte er dort etwas verloren.'),
   'Da bist du gelandet. Vor {years} Jahren, von {horse} herunter.',
   'Ich wollte nur sehen, ob es die Stelle noch gibt.']}],
 underpaint:[
  {lines:[
   'Wenn die Sonne tief steht, sieht man unter der Farbe noch den Namen {horse}.',
   'Ich habe zweimal darübergestrichen.']},
  {lines:[
   '{Other} hat die Tür bis auf die alte Farbe durchgenagt. Darunter steht {horse}.',
   'Jetzt kennen sie sich also.']}],
 thebicycle:[
  {lines:[
   see('Am Tor steht ein Mädchen mit einem Fahrrad. Gestern stand es auch schon da.'),
   'Sie hat dich in {place} gesehen. Sie weiß noch, was {horse} an jedem Sprung gemacht hat.',
   'Ich habe gefragt, ob sie etwas möchte. Einen Besen, hat sie gesagt.',
   'Sie heißt Ida.']},
  {lines:[
   'Da ist jemand am Tor. Dreizehn, würde ich sagen. Elf Kilometer mit dem Fahrrad.',
   'Sie heißt Ida und will wissen, warum {horse} den Kopf nach links hält.',
   'Mir ist das nie aufgefallen. Ich habe nachgesehen. Es stimmt.']}],
 herquestion:[
  {lines:[
   see('Ida putzt eine Trense, die sauber ist. „Was machst du, wenn {er} nicht will?“'),
   'Ich habe gesagt, sie soll dich fragen. Ich füttere nur.'],answers:wants},
  {lines:[
   see('Ida hat eine Liste. Punkt eins: „Was machst du, wenn {er} nicht will?“'),
   'Punkt zwei ist, wann es Mittagessen gibt. Den habe ich schon erledigt.'],answers:wants}],
 onherhand:[
  {lines:[
   'Das Pony wollte gestern nicht auf die Rampe. Ida stand vierzig Minuten daneben.',
   'Ich habe gefragt, was sie da macht. „Ich warte“, hat sie gesagt. „Das macht man so.“']},
  {lines:[
   'Ida hat es gestern dem neuen Jungen erklärt. „Noch einmal fragen, einen Galoppsprung früher.“',
   'Er schob gerade eine Schubkarre.']},
  {lines:[
   'In der Schule haben sie Ida gefragt, was sie werden will. Das findet sie noch heraus, hat sie gesagt.',
   'Der Lehrer fand die Antwort gut. Die ist nicht von mir, hat Ida gesagt.']}],
 idarides:[
  {lines:[
   'Ida reitet heute. Drüben auf dem kleinen Platz, fünfundneunzig Zentimeter.',
   'Sie ist den Parcours dreimal abgegangen. Das hast du auch gemacht, in {place}, vor {years} Jahren.',
   see('Er hat das Pony eingeflochten. Darum gebeten hat ihn niemand.')]},
  {lines:[
   'Acht Fehler, und sie kam lachend heraus.',
   'Sie will wissen, ob du die letzte Linie gesehen hast. Ich habe gesagt, du hast alles gesehen.',
   see('Du hast alles gesehen.')]},
  {lines:[
   'Ida ist jetzt {age}. Sie hat gefragt, ob {horse} später einmal etwas für sie wäre.',
   'Ich habe gesagt, {er} arbeitet noch.',
   see('{Horse} schläft.')]}],
 lasttime:[
  {lines:[
   see('„Woran merkt man, dass es das letzte Mal ist?“, fragt Ida. Sie meint, mit einem Pferd.'),
   'Ich habe gesagt: {horse}, {place}. Wir haben es nicht gemerkt.'],answers:[
   {say:'Gar nicht. Man rechnet es sich später aus.',reply:[see('Ida nickt und geht zu den Boxen. Sie bleibt länger, als man zum Eimerfüllen braucht.')]},
   {say:'Das Pferd weiß es. Man muss nur hinsehen.',reply:[see('Ida sieht das nächste so lange an, bis es sich umdreht.')]}]},
  {lines:[
   'Ida hat das Heft von {horse} gelesen. Ganz, sie hat vorher gefragt.',
   see('„Die letzte Seite ist wie alle anderen“, sagt sie. „Hat das keiner gewusst?“')],answers:[
   {say:'Nein. Das ist immer so.',reply:[see('Sie macht das Gummi wieder darum. Sie macht es genau wie Tomek.')]},
   {say:'Ich glaube, {er} schon.',reply:[see('Ida schlägt nach. „{Place}“, sagt sie. „Da steht: gut gefressen.“')]}]}],
 counthorses:[
  {lines:[
   'Ich bin {age}. In Jahren zähle ich nicht mehr, ich zähle in Pferden.',
   'Eineinhalb kommen noch, glaube ich.',
   see('Er sieht das halbe an. Es kaut an seinem Ärmel.')]},
  {lines:[
   'Man hat mich gefragt, ob ich Parcours bauen will. Ich bin mit dem Abräumen noch nicht fertig, habe ich gesagt.',
   'Sie waren sehr höflich. Sie werden wieder fragen.']},
  {lines:[
   'Mein Physiotherapeut hat eine neue Liege. Nach meiner Rechnung gehört die Hälfte davon mir.',
   'Er meint, ich soll es ruhiger angehen. Ich reite um sieben, habe ich gesagt, da ist es ruhig.']}],
 hurryup:[
  {lines:[
   'Wenn der hier so weit ist, bin ich fast sechzig. Ich habe ihn gebeten, sich zu beeilen.',
   see('Das junge Pferd gähnt.')]},
  {lines:[
   'Das ist der vierte junge, den ich hierherbringe, seit wir uns kennen.',
   'Die anderen sind heute besser als ich. Sie gehören anderen Leuten.',
   'Daran merkt man, dass sie gut geworden sind.']}],
 village:[
  {lines:[
   'Am Samstag haben sie im Dorf den Lautsprecher ausprobiert, für das Sommerfest.',
   'Nattergal ist {age}. Er stand mit gespitzten Ohren am Gatter und hat auf seine Nummer gewartet.']},
  {lines:[
   'Nattergal hat den Hufschmied hinausgeworfen, den neuen. Er ist {age}.',
   'Ich habe mich entschuldigt und ihm einen Apfel gegeben. Nattergal, meine ich.']},
  {lines:[
   'Ich war drei Wochen weg. Nattergal hat zwei Tage lang an mir vorbeigeschaut, wie immer.',
   'Am dritten wusste er nicht mehr, warum. Er ist {age}. Das war neu.']}],
 thebarn:[
  {lines:[
   'Am Dienstag hat sich Nattergal hinter die Scheune gelegt, wo er nicht hindarf. Er war {age}.',
   'Ich habe drei Leuten geschrieben. Du hast einmal gesagt, du siehst ein Pferd, das {seen} ist.',
   'Alle anderen haben gesagt, er sieht gut aus.']},
  {lines:[
   'Am Dienstag hat sich Nattergal hinter die Scheune gelegt, wo er nicht hindarf. Er war {age}.',
   'Das Pony hat bis zum Abend danebengestanden.',
   'Ich trage immer noch zwei Eimer. Das muss ich mir abgewöhnen.']}],
 thewind:[
  {lines:[
   'Vor {years} Jahren, in {place}, warst du zum ersten Mal vor mir.',
   'Ich habe allen gesagt, es lag am Wind.',
   'Es war windstill.']},
  {lines:[
   'Ich habe noch die Ergebnisliste aus {place}. Sie ist {years} Jahre alt, und du stehst darauf vor mir.',
   'Ich wollte herausfinden, was ich falsch gemacht hatte.',
   'Ich hatte nichts falsch gemacht.']}],
 thenyouknow:[
  {lines:[
   'Wie alt ist {horse} jetzt?',
   see('Du sagst: {age}.'),
   'Dann weißt du ja Bescheid.']},
  {lines:[
   see('Halvard ist vor der Box von {horse} stehen geblieben. Eine Weile sagt er nichts.'),
   'Du lässt {ihn} jetzt zuerst durch die Tür.',
   'Das habe ich von da an auch gemacht.']}],
 everybodyelse:[
  {lines:[
   'Ich habe in {place} gewonnen. {Stars} Sterne. Alle anderen wissen es schon.',
   'Du kommst zuletzt, weil ich dein Gesicht sehen wollte.',
   see('Sie sieht es sich an. „Gut“, sagt sie.')]},
  {lines:[
   'In {place} haben sie die Hymne gespielt, und ich wusste nicht mehr, wie sie weitergeht.',
   'Ich stand da und dachte: das muss ich jemandem erzählen, der weiß, wie lange das gedauert hat.',
   '{Years} Jahre. Du warst die ganze Zeit dabei, mehr oder weniger.']}],
 stuck:[
  {lines:[
   'Sie haben mir ein Pferd weggenommen. Das hat nichts mit mir zu tun, haben sie gesagt.',
   'Das sagt man, wenn es mit einem zu tun hat.',
   see('Sie isst ein Brötchen in vier Bissen und liest die Startliste.')]},
  {lines:[
   'Zu Hause fragen sie, wann ich mal wieder etwas gewinne. Ich sage: am Sonntag.',
   'Das sage ich seit {place}.']}],
 herlorry:[
  {lines:[
   'Ich habe einen Lkw. Er ist älter als ich, und der Tür muss man gut zureden.',
   'Es ist ein Bett drin. In der ersten Nacht habe ich auf dem Koffer geschlafen.']},
  {lines:[
   see('Luana sitzt auf der Stufe von einem Lkw mit zwei Beulen. Vor ihr steht der Koffer, als Tisch.'),
   'Meiner. Die Beule da war schon drin.',
   'Die andere nicht.']}],
 newone:[
  {lines:[
   'Hier reitet eine, die ist neunzehn. Sie war vor mir, und dann kam sie an und sagte: eins zu null.',
   'Zu mir.',
   'War ich auch so schlimm?']},
  {lines:[
   'Mich hat heute jemand gefragt, wie das früher war. Sie ist neunzehn.',
   'Ich bin {age}.',
   see('Luana sieht dich an, als könntest du etwas dagegen tun.')]}],
 therein:[
  {lines:[
   'Siehst du den Zügel? Das ist deiner. Er hat zwei Trensen und einen Freund überlebt.',
   'Du bekommst ihn nicht zurück.']},
  {lines:[
   'Ich habe jetzt einen Ersatzzügel. Sogar zwei.',
   'Wenn du mal einen brauchst, sage ich, dass ich ihn selbst brauche.',
   see('Sie hängt ihn trotzdem über deine Tür.')]}],
 bythetap:[
  {lines:[
   'Wir haben die Box am Wasserhahn. Die Frau am Eingang hat sie für uns freigehalten.',
   'Vor {years} Jahren war es die hinter den Toiletten.']},
  {lines:[
   'Nach den Papieren fragt hier keiner mehr. Sie fragen, wie es {horse} geht.',
   see('Tomek hat so lange geantwortet, dass das Heu noch im Lkw liegt.')]}],
 nolonger:[
  {lines:[
   'Weißt du, was anders ist? Wenn eine Stange fällt, schaust du mich nicht mehr an.',
   'In {place} hast du es jedes Mal gemacht.']},
  {lines:[
   'Die Stange fiel, und du bist weitergeritten.',
   'Vor {years} Jahren hast du den nächsten Sprung immer zusammen mit dem letzten geritten.']}],
 behind:[
  {lines:[
   see('Hanneke geht den Parcours zwei Sprünge hinter dir ab.'),
   'Geh nur. Wenn ich nichts sage, hast du es schon gesagt.']},
  {lines:[
   'Heute gehst du ab, und dann erzählst du es mir. Ich bleibe an der Eins.',
   'In {place} war es umgekehrt, und du hast mitgeschrieben.']},
  {lines:[
   see('Du bleibst vor der Vier stehen. Hanneke auch, an derselben Stelle, ohne dich anzusehen.'),
   'Gut. Dann kann ich Kaffee trinken gehen.']}],
 bluebucket:[
  {lines:[
   'Heute früh ist der blaue Eimer kaputtgegangen. Den gibt es hier so lange wie {horse}.',
   'Er steht jetzt neben der Tonne. Nicht drin.']},
  {lines:[
   see('Tomek flickt einen Eimer mit Draht. Es ist der blaue aus der ersten Woche.'),
   'Ein neuer kostet vier Euro. Der hier weiß, wie viel {er} trinkt.']}],
 allafraid:[
  {lines:[
   'Ich habe aufgeschrieben, wovor sie alle Angst haben. {Horse}: {kind}. {Other}: Schubkarre.',
   'Du stehst auch drauf. Was bei dir steht, sage ich nicht.']},
  {lines:[
   'Ich habe alle Hefte noch einmal gelesen, um zu sehen, was geholfen hat.',
   'Bei {horse} warst du es. Bei {other} waren es Möhren.']}],
 firstname:[
  {lines:[
   'Hanneke und ich haben uns {years} Jahre lang gesiezt. Heute hat sie Philippa gesagt.',
   'Ich habe mich umgedreht, um zu sehen, wen sie meint.']},
  {lines:[
   '{Years} Jahre lang habe ich Frau Boswinkel gesagt. Heute hat sie es mir verboten.',
   'Bei Regen dauert das zu lange, sagt sie.']}],
 nextyear:[
  {lines:[
   see('„Bist du nächstes Jahr noch da?“, fragt Luana die Bandage, die sie gerade aufrollt.'),
   'Du musst nicht antworten. Ich will nur wissen, wofür ich trainiere.']},
  {lines:[
   'Ich schreibe jeden Winter auf, wen ich schlagen muss. Früher waren das elf Leute.',
   'Jetzt sind es drei. Du stehst seit {place} darauf.']}],
 herboots:[
  {lines:[
   'Deine ersten Stiefel lagen noch im Lkw. Ida hat sie anprobiert.',
   'Sie passen. Ich sollte es dir nicht sagen.']},
  {lines:[
   'Ida wollte wissen, wem die Stiefel gehören, ganz hinten im Lkw.',
   'Ich habe gesagt: jemandem, der in {place} sehr nervös war.',
   see('Heute hat sie sie an.')]}],
 theprize:[
  {lines:[
   'Zu Hause haben sie einen Preis nach mir benannt. Achtzig Zentimeter, für Kinder.',
   'Ich hatte etwas Höheres erwartet.']},
  {lines:[
   'Zu Hause gibt es jetzt den Halvard-Nesset-Preis. Ich musste ihn überreichen.',
   'Das Mädchen hat mich gefragt, wer das war.']}],
 pronounced:[
  {lines:[
   'Der Mann am Mikrofon hat deinen Namen richtig gesagt. Auf Anhieb, ohne nachzusehen.',
   'Vor {years} Jahren, in {place}, haben sie drei Anläufe gebraucht.']},
  {lines:[
   '„Wie immer“, hat der Mann am Mikrofon gesagt. Er hat dich gemeint.',
   'In {place} hieß es noch: „und jetzt ein neues Gesicht“.',
   see('Tomek rückt die Nummer an der Trense von {horse} gerade.')]}],
 onepage:[
  {lines:[
   'Ich habe für Tomek aufgeschrieben, was ich sagen würde, falls ich einmal nicht da bin.',
   'Es ist eine Seite. Das meiste davon heißt: warten.']},
  {lines:[
   see('Hanneke hat innen an die Tür der Sattelkammer ein Blatt geklebt.'),
   'Das sage ich am Einritt. Wenn ich nicht da bin, liest es jemand vor.',
   'Tomek hat es geübt. Er macht es zu freundlich.']}],
 mistake:[
  {lines:[
   'Ich habe ein Pferd an ein Mädchen verkauft, unter Wert.',
   'Das Büro meines Vaters sucht den Fehler.',
   'Ich habe gesagt, sie sollen weitersuchen.']},
  {lines:[
   'Wir haben zu Hause ein Pferd, das nichts wert ist. Es ist neunzehn und mag mich nicht.',
   'Ich habe gefragt, was es im Jahr kostet, und es dann nicht aufgeschrieben.']}],
 stillno:[
  {lines:[
   'Vor {years} Jahren habe ich dir {money} für {horse} geboten. Ich habe nachgesehen.',
   'Es war ein fairer Preis, und du hast Nein gesagt.',
   'Ich hätte {ihn} inzwischen verkauft. Das wollte ich dir sagen.']},
  {lines:[
   'Was würdest du heute sagen, wenn ich nach {horse} fragte?',
   see('{Horse} schläft. Die Unterlippe hängt herunter.'),
   'Nein. Ich an deiner Stelle auch nicht.']}],
 atsix:[
  {lines:[
   'Ich habe inzwischen {count} Pferde von dir gekauft. Um sechs schauen sie alle über die Tür.',
   'Jetzt komme ich um sechs. Das ist einfacher.']},
  {lines:[
   'Mein Pfleger erkennt, welche von unseren Pferden bei dir waren. Sie erwarten, dass man mit ihnen spricht.',
   'Wir haben dafür einen Plan gemacht.']}],
 stillthere:[
  {lines:[
   'Mein Vater hat früher gefragt, wer gewonnen hat. Jetzt fragt er, wer noch da ist.',
   'Ich schicke ihm eine Liste. Sie wird kürzer, und du stehst darauf.']},
  {lines:[
   'Mir ist die Liste aus {place} in die Hand gefallen, von vor {years} Jahren. Wir waren {of}.',
   'Ich habe gezählt, wie viele davon hier sind. Mit dir und mir sind es neun.']},
  {lines:[
   'Früher wusste ich von jedem Pferd in diesem Stall, was es gekostet hat.',
   'Jetzt weiß ich, wie alt sie sind. Die andere Liste war mir lieber.']}],
 wrongend:[
  {lines:[
   'Ich komme seit {years} Jahren und lese die Startliste immer noch vom falschen Ende.',
   'Aber ich sehe inzwischen, welches gleich stehen bleibt.',
   see('„Das da“, sagt Philippa. Das Pferd bleibt stehen.')]},
  {lines:[
   'Eine junge Frau wollte wissen, wie man Besitzerin wird.',
   'Es fängt mit einer Beerdigung an und mit sieben Heurechnungen, habe ich gesagt.',
   'Sie hat es sich notiert. Dass man sich daran gewöhnt, hätte ich noch sagen sollen.']},
  {lines:[
   'Der Herr neben mir fand es schade. Ich habe gesagt: vier Fehler, und die Wendung war richtig.',
   'Dann musste ich mich kurz setzen. Vor {years} Jahren hätte ich ihn gefragt.']}],
 tenyears:[
  {lines:[
   'Vor zehn Jahren bist du in {place} geritten, über {tall}, mit {faults} Fehlern.',
   'Abends bin ich nach Hause gefahren und habe zur Katze gesagt: vielleicht.',
   see('Von einer Katze hörst du zum ersten Mal.')]},
  {lines:[
   see('Auf dem Tisch liegen zehn Startlisten, aus jedem Jahr eine. Hanneke hat sie Kante auf Kante gelegt.'),
   'Welche würdest du wegwerfen?',
   see('Du siehst sie dir lange an.'),
   'Ja. Ich konnte es auch nicht.']}],
 whichdrawer:[
  {lines:[
   see('Hanneke legt etwas Kleines, Flaches neben deine Tasse. Es ist eine Medaille mit einem Gummiband darum.'),
   'Ich habe eine Batterie gesucht.',
   'Wenn du sie gesehen hast, leg sie zurück. Zweite Schublade links.']},
  {lines:[
   'Die Medaille liegt in der zweiten Schublade, bei der Schnur und den Kerzen.',
   'Du hast mich einmal danach gefragt. Ich musste erst überlegen, wem ich es sage.',
   see('Bevor du etwas sagen kannst, ist sie draußen.')]}],
 stillseven:[
  {lines:[
   see('Es ist fünf vor sieben. Hanneke steht am Tor, und du stehst schon da.'),
   'Du bist zu früh.',
   'Seit {years} Jahren warte ich darauf, das zu sagen.']},
  {lines:[
   'In einer Zeitschrift steht, ich hätte dich entdeckt.',
   'Ich habe niemanden entdeckt. Du kamst um sieben, und ich war da.']}],
 bycar:[
  {lines:[
   'Ida ist heute mit dem Auto gekommen. Sie hat die Prüfung bestanden.',
   'Es steht da, wo immer das Fahrrad steht. Zur Hälfte steht es in der Hecke.']},
  {lines:[
   'Ida hat jetzt ein Auto. Das Fahrrad ist noch hier.',
   'Sie sagt, es kann bleiben. Vielleicht wohnt noch jemand elf Kilometer weit weg.',
   see('Tomek hat die Reifen aufgepumpt.')]}],
 undercup:[
  {lines:[
   see('Auf Tomeks Regal stehen alle Hefte. Das von {horse} nicht. Es liegt offen auf dem Tisch, unter einer Tasse.'),
   '{Er} ist {age}. Ich schreib noch.']},
  {lines:[
   'Ich hab nachgesehen, wie die anderen aufhören. Es ist immer ein Montag.',
   see('In dem von {horse} blättert er um. Es ist das vierte Heft.'),
   '{Er} ist {age}. Gestern hat {er} sich gewälzt, beide Seiten.']}],
 themirror:[
  {lines:[
   'An der zweiten Brücke schaust du in den Spiegel.',
   'Das mach ich seit {years} Jahren. Ich wusste nicht, dass man das sieht.']},
  {lines:[
   see('Tomek schläft, den Kopf am Fenster. In {years} Jahren hat er auf der Heimfahrt noch nie geschlafen.'),
   see('{Horse} ist wach. Du sagst {ihm}, wie weit es noch ist.'),
   'Dritte Ausfahrt.',
   see('Die Augen macht er dabei nicht auf.')]}],
 lastyear:[
  {lines:[
   'Meine Frau hat gefragt, welches Jahr das richtige zum Aufhören gewesen wäre. Ich habe gesagt: letztes.',
   'Jetzt eilt es also nicht mehr.',
   see('Er setzt sich auf einen Strohballen. Er ist {age}, und du hast ihn noch nie sitzen sehen.')]},
  {lines:[
   'Früher hatte ich Angst, dass ich den richtigen Tag verpasse.',
   'Ich glaube, ich habe ihn verpasst. Es war ein Dienstag, ich habe gerade gemistet.',
   'Seitdem ist es sehr angenehm.']}],
 herfather:[
  {lines:[
   'Der Mann da drüben, der das Programm falsch herum hält, ist mein Vater.',
   see('Er trägt ihren gelben Schal. Es sind achtundzwanzig Grad.'),
   'Er hat gesagt: das ist es also. Das sagt er seit heute früh um sechs.']},
  {lines:[
   'Mein Vater ist da. Er wollte wissen, wer du bist.',
   'Ich hab gesagt: die Sache mit der Sekunde.',
   see('Ein alter Mann an der Bande hebt den Hut und zeigt dir einen Finger. Eine Sekunde.')]}],
 wellridden:[
  {lines:[
   'Ich habe in {place} gewonnen. Mein Vater hat mir geschrieben.',
   see('Es ist ein Bogen schweres Papier, und darauf stehen zwei Wörter: „Gut geritten.“'),
   'Ich habe ihn umgedreht. Auf der Rückseite steht nichts.']},
  {lines:[
   'Nach {place} hat mein Vater angerufen. Er hat gefragt, wie es war.',
   'Bisher hat er immer gefragt, was es gekostet hat.',
   see('Valentin hat vergessen, die Handschuhe wieder anzuziehen.')]}],
 thefold:[
  {lines:[
   'Georges Zettel ist heute früh am Knick auseinandergegangen. Jetzt habe ich zwei Hälften.',
   see('Auf der einen steht „Dublin, wenn man“. Auf der anderen „ihr Zeit lässt“.'),
   'Die erste habe ich in die Schublade gelegt. Die zweite brauche ich.']},
  {lines:[
   'Seit {years} Jahren steckt Georges Zettel in diesem Mantel. Am Freitag war der in der Reinigung.',
   see('Sie zeigt dir eine kleine weiße Kugel aus Papier.'),
   'Ich habe gemerkt, dass ich nichts nachschlagen musste.']}],
 // --- Winter, mit einem Jahr dahinter -----------------------------------------------------------
 poles:[
  {lines:[
   see('Vor Hanneke liegen zwei Blätter, für jedes Jahr eins.'),
   '{Starts} Runden, {down} Stangen. Letztes Jahr waren es {starts0} und {down0}.',
   'Das ist weniger. Ich habe nach dem Rechenfehler gesucht, und es gibt keinen.']},
  {lines:[
   'Letztes Jahr {down0} Stangen in {starts0} Runden. Dieses Jahr {down} in {starts}.',
   see('Sie schiebt das Blatt über den Tisch, bis es vor dir liegt.'),
   'Ich sage nichts dazu. Ich möchte nur nicht allein damit sein.']},
  {lines:[
   'Dieses Jahr {down} Stangen in {starts} Runden, letztes Jahr {down0} in {starts0}.',
   'Wir haben also ein Jahr gearbeitet und stehen, wo wir standen.',
   'Die anderen haben auch gearbeitet. Stehen bleiben ist da nicht nichts.']}],
 midnight:[
  {lines:[
   'Bei uns sagt man, an Heiligabend um Mitternacht können die Tiere reden.',
   'Letztes Jahr bin ich schlafen gegangen. Diesmal bin ich geblieben. {Call} hat mich angeguckt, bis zehn nach.',
   see('Er fegt die Stallgasse, und die ist sauber.'),
   '{Er} will nur nicht anfangen.']},
  {lines:[
   'Heiligabend um Mitternacht reden die Tiere. Deshalb geht bei uns da keiner in den Stall.',
   'Man könnte etwas über sich hören.',
   see('{Horse} atmet ihm in den Kragen.'),
   'Ich war drin. Es ging. Es ging meistens um Hafer.']}],
 twocolumns:[
  {lines:[
   see('Eine Karte von Luana, mit einem Pferd in roter Mütze. Hinten stehen zwei Spalten.'),
   'Du {you}, ich {they}. Letztes Jahr waren es {you0} und {they0}.',
   'Ich habe eine Nachzählung beantragt. Frohe Weihnachten.']},
  {lines:[
   see('Eine Karte von Luana, mit einem Pferd in roter Mütze. Über eine Ecke hat sie einen Stern geklebt.'),
   'Ich {they}, du {you}. Letztes Jahr {they0} und {you0}. Ich sag’s nur, weil Weihnachten ist.',
   see('Unter dem Stern steht: „Hol’s dir wieder.“')]},
  {lines:[
   see('Eine Karte von Luana, mit einem Pferd in roter Mütze. Die Zahlen darauf sind zweimal durchgestrichen.'),
   '{You} für jeden. Ich hab dreimal gezählt, und meine Mutter hat auch gezählt.',
   'Sie sagt, wir sollen einfach die Pferde verheiraten.']}],
 // --- Die Jahre neun bis zwölf -----------------------------------------------------------------------
 isfive:[
  {lines:[
   see('Halvard führt ein braunes Pferd, das überall gleichzeitig hinwill.'),
   'Er ist fünf. Wenn er so alt ist wie Nattergal, als du kamst, bin ich {sum}.',
   'Ich habe das zweimal gerechnet. Dann habe ich ihn gekauft.']},
  {lines:[
   'Ich habe wieder einen Fünfjährigen. Gestern hatte er Angst vor einem Becher.',
   'Ich bin {age}. Ich sollte es besser wissen.',
   see('Er holt den Becher aus der Manteltasche. Er hat eine Delle.'),
   'Wir üben abends.']}],
 thedoors:[
  {lines:[
   'Ich habe zu Hause die Stalltüren streichen lassen. Grün. Es hat eine Woche gedauert.',
   'Der Mann wollte wissen, was mit der Schrift passiert. Georges Schrift, an jeder Tür.',
   'Ich habe gesagt, er soll drum herum streichen.']},
  {lines:[
   'Ein junger Mann möchte meine Boxen kaufen. Er meint das Gebäude.',
   'Ich habe ihm die Türen gezeigt. Er sagte, die Schrift geht mit dem Schleifgerät weg.',
   see('Philippa faltet die Startliste, einmal und genau.'),
   'Nach vier Minuten war er wieder auf der Straße.']}],
 thechair:[
  {lines:[
   see('An der {n_} setzt sich Hanneke hin. Sie hat einen Klappstuhl dabei, und keiner hat gesehen, wie sie ihn trug.'),
   'Bis hierher gehe ich mit. Den Rest gehst du, und dann kommst du und erzählst.',
   'Wenn es stimmt, nicke ich. Wenn nicht, stehe ich auf.']},
  {lines:[
   'Vom Stuhl aus sehe ich, was ich im Gehen nie gesehen habe. An der {n_} schauen alle nach unten.',
   see('Sie sitzt sehr gerade, als würde der Stuhl fahren.'),
   'Ich hätte mich vor zwanzig Jahren hinsetzen sollen.']}],
 stopcounting:[
  {lines:[
   see('Luana zeigt dir ihren Unterarm. {You} zu {they}, mit Kugelschreiber, halb abgewaschen.'),
   'Seit {place} zähl ich uns zwei. Jetzt hör ich auf.',
   'Ich hab gemerkt, dass ich hoffe, du bleibst null. Das macht die ganze Rechnung kaputt.']},
  {lines:[
   'Es steht {you} zu {they}. Das kriegst jetzt du, im Lkw ist kein Platz mehr.',
   see('Es ist ein Schulheft. Auf der ersten Seite steht {place}, in einer sehr jungen Schrift.'),
   'Zeig’s keinem. Im ersten Jahr hab ich geschummelt.']}],
 thepencil:[
  {lines:[
   see('Hanneke legt ein Heft auf den Tisch und ihren Bleistift obendrauf. Das Heft ist voll.'),
   '{Count} Runden. Alle von dir.',
   'Das nächste schreibst du selbst. Ich sehe es mir dienstags an.']},
  {lines:[
   'Ich habe {count} Runden von dir aufgeschrieben. Gestern wollte ich eine aufschreiben und schlief.',
   'Ab jetzt machst du das. Das Datum, das Pferd, und was du anders machen würdest. Eine Zeile.',
   see('Am Bleistift sind Zahnspuren. Du hattest immer gedacht, die wären von {horse}.')]}],
 ofmine:[
  {lines:[
   'Vor dir hatte ich neun. Alle verkauft. Die Hefte hab ich noch.',
   'Bei dir waren es {count}. {Old} davon kann ich besuchen, wann ich will.',
   see('Er holt eine Möhre aus der Tasche und bricht sie in {old} Stücke.'),
   'Also gehe ich hin.']},
  {lines:[
   'Meine Mutter fragt am Telefon, was ich denn nun davon habe.',
   'Ich hab gesagt: {old}. Ich hab gesagt, die stehen am Zaun.',
   see('Tomek zählt sie von da, wo er steht, noch einmal nach. Es stimmt immer noch.')]}],
 thefirm:[
  {lines:[
   'Mein Vater möchte aufhören. Er hat gefragt, ob ich die Firma will.',
   'Ich habe gesagt, dass ich um sechs Uhr reite. Er sagte: Ich weiß. Ich höre das Tor.',
   see('Valentin sieht seine Handschuhe an.'),
   'Er hört es seit fünfundzwanzig Jahren und hat es nie gesagt.']},
  {lines:[
   'Ich war bei den Ventilen. Ich bin jetzt Teilhaber, donnerstags.',
   'Dort arbeitet ein Mann seit vierzig Jahren. Er wollte wissen, wie {horse} sich reitet. Er liest alle eure Listen.',
   'In dem Gebäude hatte mich noch nie jemand nach einem Pferd gefragt.']}],
 backmonday:[
  {lines:[
   see('An der Tür der Futterkammer hängt ein Zettel. „Bin Montag wieder da.“ Es ist Tomeks Schrift.'),
   see('Darauf steht, wer was bekommt und wann und mit wem man reden muss. Der Zettel hat vier Seiten.'),
   see('Ganz unten steht: „Sag {call}, wo ich bin. Warum, muss {er} nicht wissen.“')]},
  {lines:[
   'Ich war drei Tage weg. Das erste Mal, seit ich bei dir bin.',
   'Da war ein Meer. Es ist groß. Keiner muss es ausmisten.',
   see('{Horse} hat sich in der Box umgedreht und schaut die Wand an.'),
   'Bis Mittwoch ist {er} beleidigt. Das mag ich.']}]
}
