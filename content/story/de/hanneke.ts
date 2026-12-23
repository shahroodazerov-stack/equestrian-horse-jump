import {see,type Texts} from '../text'
// Kurze Sätze und Zahlen. Wo andere eine Meinung haben, gibt sie eine
// Anweisung. Wird sie kalt, sagt sie Sie.
export const hanneke:Texts={
 dream:[
  {lines:[
   see('Hanneke Boswinkel hat sich vier Minuten lang {horse} angesehen. Jetzt sieht sie dich an.'),
   'Führ {ihn} zum Tor und zurück. Vierzig Meter.',
   see('Sie schaut auf die Hufe und nicht auf den Kopf.'),
   'So. Ich mache das noch einmal, mit einem Pferd und einem Menschen im Sattel. Wofür?'],
   answers:[
    {say:'Aachen. Das große Stadion.',reply:['Erste Juliwoche. Nicht diesen Juli.','Du hast drei Sommer. Gurt nach.']},
    {say:'Ein Pferd selbst ausbilden, von ganz unten an.',reply:['Das sind sechs Jahre. Ich bin siebenundsechzig.','Also hetzen wir nicht, und wir fangen heute an.']},
    {say:'So gut sein wie Halvard Nesset.',reply:['Er ist achtundvierzig. In drei Jahren zählt es noch, danach ist es Höflichkeit.','Gurt nach.']}]},
  {lines:[
   see('In der Sattelkammer liegt eine Stoppuhr auf dem Tisch. Daneben steht eine Tasse, die nicht dir gehört.'),
   'Es war offen. {Horse} hat gefrühstückt. Du nicht.',
   'Bevor hier jemand antrabt: Wo willst du in drei Jahren stehen?'],
   answers:[
    {say:'In Aachen auf dem großen Platz.',reply:['Aachen sagen alle.','Morgen um sieben, ohne Bügel.']},
    {say:'Neben einem Pferd, das ich selbst ausgebildet habe.',reply:['Dann bietet dir jedes Jahr jemand mehr für {ihn}.','Ich will hören, was du im dritten sagst.']},
    {say:'Neben Halvard Nesset, und keine Stufe tiefer.',reply:['Er hat auf viertausend Pferden gesessen. Du hast dieses.','Schritt.']}]}],
 water:[
  {lines:[
   '{Horse} ist am Wasser stehen geblieben, in {first} und in {second}.',
   'Ich bin die Pläne durchgegangen. In keiner Zeitspringprüfung steht Wasser. In den meisten Großen Preisen schon.',
   'Also gehen wir der Frage aus dem Weg, oder wir stellen sie kleiner. Oder du sagst mir etwas, das ich nicht weiß.'],
   answers:[
    {say:'Kleiner. Acht Wochen kein Wasser über 1,20.',reply:['Bis {until}. Ich schreibe es auf.','Versprochen hast du es {ihm}. Ich führe nur Buch.']},
    {say:'Das war ich. Ich habe hineingeschaut.',reply:['Dann arbeiten wir an dir.','Sieben Uhr. Ich lege drüben einen Hut hin, und du sagst mir, welche Farbe er hat.']},
    {say:'Das muss {er} lernen. Wir machen weiter.',reply:['{Er} lernt schon. Die Frage ist, was.']}]},
  {lines:[
   see('Hanneke hat mit dem Absatz zwei Striche in den Sand gezogen, 2,80 m auseinander.'),
   'Das ist ein Wassergraben. Auf der Wiese springt {horse} das, wenn eine Taube auffliegt.',
   'Mit Flaggen dran ist {er} {times} stehen geblieben.'],
   answers:[
    {say:'Dann zurück zum kleinen Wasser. Acht Wochen, nichts über 1,20.',reply:['Bis {until}.',see('Sie wischt den einen Strich mit dem Stiefel weg und zieht ihn neu, näher am anderen.')]},
    {say:'Ich schaue hinunter, nicht {er}.',reply:['Ja.','Morgen reitest du über diese zwei Striche, bis du aufhörst, sie zu suchen.']},
    {say:'Wir machen weiter. Irgendwann springt {er} es.',reply:['Dann stelle ich mich an den Rand und zähle.','Das kann ich.']}]}],
 double:[
  {lines:[
   'Eine Kombination, das sind zwei Sprünge und eine Entscheidung.',
   '{Horse} ist da {times} stehen geblieben. {Er} fragt, wer sie trifft.'],
   answers:[
    {say:'Wir bauen zu Hause kleine. {Er} soll hundert davon sehen.',reply:['Achtzig Zentimeter, jeden Morgen, drei Wochen lang.','Es muss {ihm} langweilig werden.']},
    {say:'Ich habe das Bein weggenommen.',reply:['Ja.','Morgen zählst du laut, vom Einsprung bis zum Aussprung. Wenn ich dich nicht höre, hören wir auf.']},
    {say:'Wir machen weiter. {Er} weiß, wie es geht.',reply:['Wie es geht, weiß {er}. Ob du mitkommst, weiß {er} nicht.']}]},
  {lines:[
   '{First} und {second}, beide Male in der Kombination.',
   'Wer von euch beiden ist zuerst stehen geblieben?'],
   answers:[
    {say:'{Er}. {Er} braucht kleine, zu Hause.',reply:['Dann drei Wochen. Achtzig Zentimeter.','Du baust sie auf. Ich baue sie ab, sobald {er} gähnt.']},
    {say:'Ich.',reply:[see('Sie nickt und schreibt zum ersten Mal an diesem Morgen etwas auf.'),'Sieben Uhr. Wir fangen mit deinem Bein an.']},
    {say:'Weiß ich nicht. Sehen wir beim nächsten Mal.',reply:['Das sehen wir dann. {Er} auch.']}]}],
 healed:[
  {lines:[
   see('Hanneke steht am Tor, die Hände auf dem Rücken. Sie sagt nichts, bis der Gurt gelockert ist.'),
   'Gut.',
   '{Weeks} seit {second}.',
   'Jetzt führ {ihn} noch einmal hin. {Er} soll es anschauen dürfen, ohne zu springen.']},
  {lines:[
   '{First}. {Second}. Und heute.',
   see('Sie hält die Stoppuhr hoch. Es steht eine Null darauf.'),
   'Ich habe vergessen zu drücken.']}],
 farside:[
  {lines:[
   'Die {n} ist Wasser.',
   '{Horse} ist {times} am Wasser stehen geblieben. In {clean} ist {er} gesprungen.',
   'An eins davon darfst du denken.',
   see('Sie geht weiter.')]},
  {lines:[
   see('Hanneke geht am Wassergraben vorbei, ohne langsamer zu werden, und bleibt erst dahinter stehen.'),
   'Stell dich hierher. Das hier schaust du an.',
   '{First} und {second} liegen auf der anderen Seite.']},
  {lines:[
   'An der {n} bleiben alle stehen und schauen ins Wasser. Wir nicht.',
   'Sechs Schritte davor. Jetzt lies mir vor, was dahinter auf der Tribüne steht.',
   see('Du liest es vor.'),
   'Da reitest du hin.']}],
 dontask:[
  {lines:[
   see('Es ist nach neun. Hanneke sitzt auf der Putzkiste, die Startliste von morgen in der Hand. Sie hält sie verkehrt herum.'),
   '{Horse} ist in {span} Wochen {count} Umläufe gegangen.',
   'Du willst mich wegen morgen etwas fragen. Mir wäre lieber, du lässt es.'],
   answers:[
    {say:'Kann {er} noch einmal?',reply:[see('Sie betrachtet eine Weile ihre Hände.'),'Ja.']},
    {say:'{Er} bleibt morgen im Stall.',reply:['Dann kann ich schlafen gehen.',see('Sie dreht die Startliste richtig herum und lässt sie auf der Kiste liegen.')]},
    {say:'Ich hatte gar nicht vor zu fragen.',reply:['Dann hatte ich auch nicht vor zu antworten.']}]},
  {lines:[
   'Als wir ankamen, waren es von der Box bis zum Platz hundertvierzig Schritte.',
   'Heute Abend braucht {er} hundertzweiundfünfzig.',
   'Mehr sage ich nicht. Ich zähle nur.'],
   answers:[
    {say:'Was würdest du machen?',reply:[see('Sie nimmt die Hände auf den Rücken.'),'Ich würde {ihn} reiten.','Deshalb sollst du mich nicht fragen.']},
    {say:'Dann ist für {ihn} diese Woche Schluss.',reply:['Gut.','Ich sage es Tomek. Er hat schon gepackt.']},
    {say:'Zwölf Schritte sind nichts.',reply:['Nein. Zwölf.']}]}],
 polite:[
  {lines:[
   'Vielen Dank, dass ich zusehen durfte.',
   'Sie haben das sehr korrekt geritten.',
   see('Hanneke sagt sonst nie Sie zu dir. Sie gibt dir die Hand.'),
   'Ich wünsche Ihnen einen angenehmen Abend.']},
  {lines:[
   'Ich habe mir erlaubt, {ihm} den Gurt zu lockern.',
   'In der Kanne ist noch Tee, falls Sie möchten.',
   see('Sie sagt bitte und danke und Sie, bis die letzte Kiste im Lkw steht.')]},
  {lines:[
   'Du hast mich gefragt, und ich habe ja gesagt.',
   see('Sie sagt es zu {horse}, nicht zu dir.'),
   'Das habe ich schon einmal gesagt.']}],
 tureluur:[
  {lines:[
   'In {place} hast du mich gefragt, und ich habe ja gesagt.',
   'Ich hatte eine Stute, Tureluur. Die Mannschaft brauchte ein Ergebnis. Jemand hat gefragt, und ich habe ja gesagt.',
   'Wir wurden Dritte.',
   see('Du fragst, was aus der Stute geworden ist. Hanneke sucht ihre Brille. Sie hängt ihr um den Hals.')]},
  {lines:[
   'In {place} hast du {horse} im Stall gelassen.',
   'Ich hatte eine Stute, die war genauso müde. Tureluur. Die Mannschaft brauchte ein Ergebnis.',
   'Wir wurden Dritte. In irgendeiner Schublade liegt eine Medaille.',
   see('Du fragst, in welcher. „Morgen um sieben“, sagt Hanneke.')]}],
 finish:[
  {lines:[
   'In {place} bist du bis zum letzten Sprung geritten.',
   'Das Ziel steht {metres} Meter dahinter. Reite bis dahin.']},
  {lines:[
   'In {place} warst du einen Sprung zu früh fertig.',
   'Hinter dem letzten kommen noch {metres} Meter. Ich will sie alle sehen.']}],
 lastfence:[
  {lines:[
   'Von deinen letzten {rails} Abwürfen waren {count} am letzten Sprung.',
   'Was gibt es dahinter, dass du es so eilig hast?']},
  {lines:[
   see('Hanneke hat einen Parcours auf die Rückseite eines Briefumschlags gezeichnet. Der letzte Sprung fehlt.'),
   'So reitest du ihn.',
   'Seit {month} {count} Abwürfe dort. Die anderen Sprünge siehst du.']}],
 handup:[
  {lines:[
   'Ich hatte die Hand schon halb oben. Du warst schneller.',
   see('Sie hält die Zügel, während du absteigst.'),
   'Morgen macht {er} nichts. Übermorgen einen Sprung.']},
  {lines:[
   'Gurt auf. Zwanzig Minuten Schritt führen, dann frage ich dich, was du gesehen hast.',
   see('Ihr geht zwanzig Minuten. Hanneke geht auf der anderen Seite von {horse}. Sie fragt nicht.')]}],
 onefinger:[
  {lines:[
   see('Hanneke hebt einen Finger.'),
   'Eins. Über {tall}.',
   'Wenn ich die andere Hand dazu brauche, sage ich etwas.']},
  {lines:[
   '{Tall}, null.',
   see('Sie schreibt es oben auf eine neue Seite und lässt darunter neun Zeilen frei.')]}],
 card:[
  {lines:[
   'Das ist für dich gekommen.',
   see('Eine Karte mit deinem Namen und dem Wort „International“.'),
   'Da steht drauf, wo du starten darfst. Wo du starten solltest, steht nicht drauf.']},
  {lines:[
   see('Die Lizenz liegt auf dem Tisch. Hanneke hat die Zuckerdose daraufgestellt, damit sie nicht wegfliegt.'),
   'Dein Name ist richtig geschrieben. Das ist nicht immer so.',
   'Morgen um sieben, wie immer.']}],
 film:[
  {lines:[
   see('Hanneke hat ihr Telefon an die Zuckerdose gelehnt. Halvard Nesset reitet, in {place}.'),
   'Was macht er mit den Händen?',
   see('Du schaust hin. Nichts, soweit du sehen kannst.'),
   'Ja. Nochmal.']},
  {lines:[
   'Halvard hat in {place} gewonnen, mit einem Pferd, das {years} ist.',
   'Ich habe nachgesehen, was er in der Woche davor gemacht hat.',
   'Nichts. Er hat nichts gemacht, und dann hat er gewonnen.']}],
 aachen:[
  {lines:[
   'Du hast es am ersten Morgen gesagt, da war hier noch keiner angetrabt.',
   'Das ist {weeks} her.',
   'Da drüben ist das Stadion. Morgen messen wir es aus. Heute schaust du nur.']},
  {lines:[
   see('Vor dem großen Tor bleibt Hanneke stehen und lässt dich vorgehen.'),
   'Ich war sechsundzwanzig beim ersten Mal. Ich habe mir die Tribünen angeschaut und den Parcours vergessen.',
   'Also schau sie dir jetzt an. Dann hast du es hinter dir.']},
  {lines:[
   'Das hier hast du nicht gemeint, am ersten Morgen.',
   'Du hast den Juli gemeint, mit vollen Tribünen.',
   'Der Rasen ist derselbe. Geh hin und leg die Hand darauf.']},
  {lines:[
   '{Weeks} seit dem ersten Morgen, und wir sind in Aachen. Beim kleinen Turnier.',
   'Zähl die Schritte vom Tor bis zur Mitte.',
   'Du brauchst die Zahl noch einmal.']}],
 dreamyear:[
  {lines:[
   'Für Aachen bleiben zwei Sommer.',
   see('Sie schiebt den Kalender über den Tisch. Um die siebenundzwanzigste Woche ist ein Kringel, in jedem Jahr.'),
   'Ich habe nichts ausradiert.']},
  {lines:[
   see('Hanneke hat den Kalender auf Juli gestellt und so hängen lassen. Es ist Dezember.'),
   'Ein Sommer noch. Ich sage es dir lieber, als dass du es dir ausrechnest.']},
  {lines:[
   'Die siebenundzwanzigste Woche, das war die letzte von den dreien.',
   see('Im nächsten Kalender hat sie wieder einen Kringel gemacht. Die Tinte ist noch feucht.'),
   'Ich habe dich nicht gefragt, ob du noch willst. Ich habe einen längeren Kalender besorgt.']},
  {lines:[
   'Du wolltest eins selbst ausbilden.',
   'Als du anfingst, war {horse} so weit für {from}. Jetzt ist {er} so weit für {to}.',
   'Das reicht für ein Jahr. Mehr ist nicht besser.']},
  {lines:[
   'Am Anfang {from}, jetzt {to}. {Horse}.',
   see('Sie hat es als Linie gezeichnet. Sie steigt in kleinen Stufen, und eine der Stufen ist sehr lang.'),
   'Die lange ist da, wo du nichts gemacht hast. Die gefällt mir.']},
  {lines:[
   'Du bist dieses Jahr in keiner einzigen Prüfung mit Halvard gestartet.',
   'Nächstes Jahr einmal. In welcher, ist mir gleich, und wer gewinnt, auch.']},
  {lines:[
   '{Met} gegen Halvard. {Ahead} vor ihm.',
   'Er kennt die Zahl auch. Ich habe ihn gefragt.']},
  {lines:[
   '{Ahead} vor Halvard, dieses Jahr.',
   'Auf einem jungen Pferd, auf einem kleinen Turnier. Die reitet er, damit sie sich die Blumen anschauen.',
   'Nächstes Jahr, wenn er es ernst meint.']}],
 anthem:[
  {lines:[
   see('Hanneke hält {horse}, während die Hymne läuft. Sie hat die Brille aufgesetzt. Es gibt nichts zu lesen.'),
   'Macht voran. {Ihm} wird kalt.']},
  {lines:[
   'Morgen um sieben.',
   see('Sie geht weg, kommt zurück und nimmt dir die Schleife aus der Hand.'),
   'Um acht.']}],
 chairs:[
  {lines:[
   'Letztes Jahr war es die {n}.',
   see('Sie hat zwei Klappstühle dabei und stellt sie daneben auf.'),
   'Setz dich. Wir schauen hin, bis es langweilig wird.']},
  {lines:[
   see('Hanneke isst ihr Brot an der {n}. Für dich hat sie auch eins mitgebracht.'),
   'Hier war letztes Jahr im {month} Schluss. Es ist ein Sprung.',
   'Käse oder Ei.']}],
 congratulate:[
  {lines:[
   'Ich gratuliere Ihnen zu dem Preis für {horse}.',
   see('Sie sagt „Ich gratuliere“, wie andere „Vorsicht, Stufe“ sagen. Und sie sagt Sie.'),
   'Wenn Sie mir sagen, welches Pferd ich mir jetzt ansehen soll, sehe ich es mir an.']},
  {lines:[
   see('Hanneke hat {horse} im Trainingsplan durchgestrichen. Mit dem Lineal.'),
   'Ich hoffe, Sie haben gut geschlafen.',
   'Über {ihn} gibt es {rounds} Seiten. Sie können sie haben, falls Sie dafür Verwendung finden.']}],
 jacket:[
  {lines:[
   see('Deine Mannschaftsjacke hängt an der Boxentür. Jemand hat sie gebügelt. Hanneke hat ein Pflaster am Daumen.'),
   'Wenn dich einer fragt, ob {horse} noch einmal kann, antwortest du nicht.',
   'Du schickst ihn zu mir.']},
  {lines:[
   'Ich weiß, wo das Mannschaftszelt steht. Es steht seit jeher am falschen Platz.',
   see('Sie macht dir den obersten Knopf zu. Dann macht sie ihn wieder auf.'),
   'Wenn sie dich heute Abend fragen, wie es {ihm} geht, sagst du die Wahrheit. Danach suchst du mich.']}],
 best:[
  {lines:[
   '{Starts} Starts. Die beste Runde habe ich angestrichen.',
   see('Es ist {place}, im {month}. Du hast aufgegeben.'),
   'Zweiter Januar, sieben Uhr. Bring {horse} mit.']},
  {lines:[
   '{Starts} Starts, und einer ist unterstrichen.',
   see('Es ist {place}, im {month}. Daneben steht ein einziges Wort: {kind}.'),
   'Darüber müssen wir nicht reden. {Er} weiß es, und du weißt es.']},
  {lines:[
   '{Starts} Starts. Die beste Runde war in {place}, im {month}, über {tall}.',
   see('Du schlägst nach. Es war Platz {pos}.'),
   'Die beste Runde, habe ich gesagt. Nicht das beste Ergebnis.']},
  {lines:[
   see('Auf dem Tisch liegt ein Blatt mit {starts} Zeilen. An einer ist ein kleines Kreuz.'),
   'Die da, in {place}. Platz {pos}, das weiß heute keiner mehr.',
   'Davon hätte ich nächstes Jahr gern zwölf.']}],
 rattle:[
  {lines:[
   see('Im Etui der Stoppuhr liegt eine alte Startliste, klein gefaltet. {Place}, im {month}. Deine erste.'),
   'Damit die Uhr nicht klappert.']},
  {lines:[
   '{Place}, {tall}. {Faults} Fehler. Daneben habe ich ein einziges Wort geschrieben: Hände.',
   see('Sie hat die alte Seite gefunden. {Years} Jahre ist sie alt.'),
   'Das habe ich schon länger nicht mehr schreiben müssen.']}]
}
