import {see,type Texts} from '../text'
// Der Abend davor, das Abgehen, die Minute am Einritt, die Runde, der Heimweg.
// Je lauter der Tag, desto weniger wird gesagt. {A} {b} {c} sind die drei
// anderen der Mannschaft, und nichts verrät, ob es Männer oder Frauen sind.
export const bigday:Texts={
 sevenoclock:[
  {lines:[
   see('Hanneke hat deine Stiefel in den Flur gestellt. Sie waren sauber. Sie hat sie geputzt.'),
   'Angefangen hast du in {place}, bei {tall}. Seitdem waren es {count} Runden.',
   'Morgen kommt eine dazu. Es stehen nur mehr Leute drum herum.']},
  {lines:[
   'Heute Abend kann ich dir nichts mehr beibringen. Es ist halb zehn.',
   see('Sie legt den Stallschlüssel auf den Tisch und lässt ihn liegen.'),
   'Falls du nicht schlafen kannst: {Er} ist bis elf wach.']}],
 thedrawer:[
  {lines:[
   'In der Nacht vor {place} war ich um zwei im Stall. Ich habe es dir nicht gesagt.',
   '{Horse} hat geschlafen. Ich bin trotzdem eine Weile stehen geblieben.',
   'Heute gehe ich ins Bett.']},
  {lines:[
   'Die Startlisten von solchen Tagen liegen in einer Schublade. Seit {place} {count}. Sie geht nicht mehr zu.',
   see('Sie gibt dir die für morgen. Es ist nichts darauf angestrichen.'),
   'Die behältst du.']}],
 thefour:[
  {lines:[
   '{A}, {b}, {c} und du. Die besten drei zählen.',
   'Bei einem darf es schiefgehen, und heute Abend weiß keiner, bei wem.',
   see('Sie hat die vier Namen auf eine Karte geschrieben, untereinander. Keiner ist unterstrichen.')]},
  {lines:[
   '{A} hat mich gefragt, wie du vor so einem Tag bist. Ich habe gesagt: pünktlich.',
   '{B} wollte wissen, ob du morgens redest. Ich habe nein gesagt.',
   'Das war, was {b1} hören wollte.']},
  {lines:[
   'Das letzte Mal war {place}, und die Mannschaft war auf Platz {pos}.',
   'Beim Frühstück wird {a} den Namen sagen. Einer sagt ihn immer.',
   'Du reichst dann die Butter.']}],
 numbern:[
  {lines:[
   see('Hanneke geht neben dir und sagt nichts bis zur {n_}.'),
   'Der.',
   see('Sie wartet, bis du es selbst gesehen hast.')]},
  {lines:[
   '{Count} Sprünge. Alle hier reden über die {n_}.',
   'Also reiten sie alle zur {n_}, und die Hälfte hat an der {prev_} eine Stange.']},
  {lines:[
   'Dafür brauchst du mich nicht.',
   see('Sie geht trotzdem mit, drei Sprünge hinter dir, die Hände auf dem Rücken.')]}],
 rug:[
  {lines:[
   see('Tomek nimmt die Decke ab und faltet sie. Dann faltet er sie noch einmal.'),
   '{Call} weiß nicht, was auf der Startliste steht.',
   'Ich sag’s {ihm} hinterher.']},
  {lines:[
   '{Call} hat sich die Leute angesehen. {Er} glaubt, sie sind wegen dem Traktor da.',
   see('Tomek wischt mit dem Ärmel über deinen linken Stiefel.'),
   'Das lass ich {ihm}.']}],
 loudspeaker:[
  {lines:[
   'In {place} hab ich gesagt, {er} weiß nicht, was auf der Startliste steht.',
   'Jetzt weiß {er} es. {Er} hat den Lautsprecher gehört.',
   see('{Horse} dreht ein Ohr zum Lautsprecher und eins zu Tomek.')]},
  {lines:[
   'In {place} musste ich {ihn} im Kreis führen, bis du dran warst.',
   'Heute steht {er}. {Er} hat vier anderen zugesehen und sich um keinen Sorgen gemacht.']}],
 girth:[
  {lines:[
   see('Hanneke prüft den Gurt. Dann prüft sie ihn noch einmal.'),
   'In {place} war er auch fest.']},
  {lines:[
   'Nach der Glocke hast du fünfundvierzig Sekunden. Nimm dreißig.',
   'Im Schritt hatte noch keiner einen Abwurf.']},
  {lines:[
   see('Hanneke hält die Zügel, während du einen Bügel kürzer schnallst.'),
   'Seit {place} frage ich mich, was ich hier eigentlich noch mache.',
   'Das hier.']}],
 lastone:[
  {lines:[
   'Die anderen drei waren drin. Deine Runde ist die letzte.',
   'Willst du wissen, wie es steht?'],
   answers:[
    {say:'Ja.',reply:['{A} {fa}, {b} {fb}, {c} {fc}. Das Schlechteste fällt weg.','Gehst du null, dann hat es die {most_} von {worst1} nie gegeben.']},
    {say:'Nein. Sag es mir hinterher.',reply:['Gut.',see('Sie dreht sich um, damit du es ihr auch nicht ansiehst.')]}]},
  {lines:[
   see('{A1}, {b1} und {c1} stehen auf Socken am Zaun. Alle drei haben aufgehört zu reden.'),
   'Willst du wissen, warum?'],
   answers:[
    {say:'Ja.',reply:['Dreimal null. Deine Runde ist die, die keiner braucht.','Das kommt nicht oft vor. Reite sie für {ihn}.']},
    {say:'Nein. Sag es mir hinterher.',reply:['Gut. Es läuft nicht weg.']}]},
  {lines:[
   'Du bist als Letztes dran. Ich habe die Zahl in der Tasche.',
   'Willst du sie?'],
   answers:[
    {say:'Ja.',reply:['{A} {fa}, {b} {fb}, {c} {fc}.','Drei von vier zählen. Sei bei den dreien.']},
    {say:'Nein. Sag es mir hinterher.',reply:[see('Sie macht den Knopf an der Tasche zu.')]}]},
  {lines:[
   see('{Worst} kommt zu Fuß aus dem Parcours, und {a} nimmt das Pferd.'),
   'Du gehst zum Schluss hinein. Willst du wissen, was das heißt?'],
   answers:[
    {say:'Ja.',reply:['Für {worst1} gibt es keine Zahl. Also zählt deine, egal welche.','Das kannst du mitnehmen oder hierlassen. Ich halte deine Jacke.']},
    {say:'Nein. Sag es mir hinterher.',reply:['Dann weißt du es schon.']}]}],
 firstone:[
  {lines:[
   'Du gehst als Erstes für die Mannschaft. Einer muss wiederkommen und sagen, wie es sich reitet.',
   'Also reite es, komm wieder und sag es.']},
  {lines:[
   '{A} wollte den ersten Platz. Sie haben ihn dir gegeben.',
   see('{A1} steht mit deiner Jacke über dem Arm am Einritt und nickt.'),
   'Ich hätte es auch so gemacht.']}],
 thefourth:[
  {lines:[
   '{Worst} hatte {most}. Seit du hereingekommen bist, liest das keiner mehr.',
   see('{Worst1} hat deine Jacke bis ans Tor getragen und will sie noch nicht hergeben.')]},
  {lines:[
   'Deine Runde war die, die sie weglassen konnten.',
   see('{A} hat dir einen Stuhl freigehalten. Es ist der mit Lehne.'),
   'Nächstes Mal ist es eine andere. Darum seid ihr vier.']},
  {lines:[
   'Du wolltest es nicht wissen. Es stand bei {sum}.',
   see('Sie holt einen gefalteten Zettel aus der Tasche und gibt ihn dir.'),
   'Das war kein Vergnügen.']},
  {lines:[
   'Platz {pos}. Geh und stell dich dazu.',
   see('Da oben ist Platz für vier. {A}, {b} und {c} sind schon zusammengerückt.')]}],
 nextnumber:[
  {lines:[
   'In {place} wolltest du die Zahl wissen, und dann warst du null.',
   'Nächstes Mal sage ich sie dir, bevor du fragst.']},
  {lines:[
   'In {place} hast du nach der Zahl gefragt, und dann waren es {faults}.',
   'Nächstes Mal sage ich, dass ich nicht hingesehen habe.']},
  {lines:[
   'In {place} wolltest du die Zahl nicht, und du warst null.',
   'Dann lassen wir es so. Ich habe mir eine Jacke mit Knopf gekauft.']},
  {lines:[
   'In {place} wolltest du die Zahl nicht, und es waren {faults}.',
   'Sie hätte nicht geholfen. Seit {month} denke ich darüber nach.']}],
 coldjacket:[
  {lines:[
   'Die {n_}.',
   see('Du sagst, dass du es weißt.'),
   'Dann haben wir darüber geredet.']},
  {lines:[
   see('Hanneke hält dir die Jacke hin. Erst jetzt merkst du, dass es kalt ist.'),
   '{Count} Sprünge in {place}, und alle liegen noch.',
   'Du darfst dich kurz hinsetzen.']},
  {lines:[
   'Zieh die Jacke an. Dir ist kalt, und du merkst es nicht.',
   'Wir sehen es uns am Dienstag an. Nicht heute, und nicht im Auto.']}],
 theword:[
  {lines:[
   'Im {month} habe ich dich gefragt, wofür. Du hast ein Wort gesagt.',
   see('Sie sieht den Platz an und nicht dich.'),
   'So. Mach den Gurt auf.']},
  {lines:[
   'Seit {month} steht es in meinem Kalender. Woche siebenundzwanzig.',
   'Jetzt muss ich da etwas anderes hinschreiben.',
   see('Den Bleistift holt sie nicht heraus.')]}],
 bigdrive:[
  {lines:[
   '{Call} schläft im Stehen. Das macht {er} nur nach den großen.',
   see('Ihr fahrt eine Stunde, und keiner macht das Radio an.')]},
  {lines:[
   'An der Tankstelle hat einer gefragt, ob wir was Wertvolles hinten drin haben.',
   'Ich hab gesagt: ein Pferd.',
   see('Er sieht im Spiegel nach, ob es noch stimmt.')]},
  {lines:[
   'In {place} hat {er} zwei Äpfel gekriegt, von Leuten, die ich nicht kenne.',
   'Jetzt denkt {er}, da ist das immer so.']},
  {lines:[
   'Ich hab {ihn} lange geführt, bevor wir geladen haben. Da war keiner mehr auf der Wiese.',
   '{Er} hat alles aufgefressen. Ich sag’s nur.']}]
}
