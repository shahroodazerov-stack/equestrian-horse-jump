import {see,type Texts} from '../text'
// Die langen Fäden, gesprochen. So nennt sie keiner. Hanneke will eine Zahl,
// Tomek einen Namen, und Halvard sucht selbst noch nach einem.
export const threads:Texts={
 thetwo:[
  {lines:[
   see('Hanneke legt zwei Steine auf die Fensterbank. Den dritten behält sie in der Hand.'),
   '{Second}. {Place}.',
   'Vor dem dritten rede ich nicht. Heute nur Dressur.']},
  {lines:[
   'Das Wort sagt heute keiner. Den Sprung nicht, die Zahl nicht.',
   see('Sie sieht zu {horse} hinüber. {Horse} sieht eine Schubkarre an.'),
   '{Er} denkt, es ist vorbei. Soll {er}.']}],
 thepage:[
  {lines:[
   see('Tomek reißt eine Seite aus dem Heft. Das hat er noch nie getan.'),
   'Das ist die Liste. {Stops} Orte, wo {er} nein sagt.',
   '{Er} braucht die nicht mehr.',
   see('Er faltet sie klein und steckt sie in die eigene Tasche.')]},
  {lines:[
   'Ich frage {ihn}, wie es war. {Er} frisst.',
   'Ich frage noch mal. {Er} frisst.',
   see('Er summt.'),
   'Ich glaube, {er} hat es vergessen. Ich erinnere {ihn} nicht daran.']}],
 doweask:[
  {lines:[
   see('Vor Hanneke liegt die Liste mit den Turnieren des Jahres. Hinter manchen steht ein kleines Kreuz.'),
   '{Stops} Kreuze. Alle von {horse}.',
   'Ich bin {ihm} nicht böse. Ich will wissen, was wir im Januar tun.'],
   answers:[
    {say:'Wir fragen {ihn} weiter.',reply:['Dann kleiner, und früher im Jahr.',see('Sie radiert nichts aus. Sie dreht das Blatt um, und die Rückseite ist leer.')]},
    {say:'{Er} muss nicht. Wir suchen Turniere, wo keins steht.',reply:['Dann suchst du ein Jahr danach aus, was fehlt.','Das geht. Aber sag es mir vor dem Nennen und nicht danach.']}]},
  {lines:[
   'Auf {stops} Turnieren habe ich gesehen, wie {horse} nein sagt.',
   'Auf der Wiese springt {er} über den Trog, weil er im Weg steht.',
   'Können tut {er} es also. Fragen wir nächstes Jahr wieder?'],
   answers:[
    {say:'Ja. Bis {er} etwas anderes sagt.',reply:['Gute Fragen sind kurz. Das üben wir.',see('Sie meint dich.')]},
    {say:'Nein. {Er} hat geantwortet.',reply:['Auch das ist Respekt.','Es kostet dich Sonntage.']}]}],
 howhigh:[
  {lines:[
   '{Horse} ist {age}. Dieses Jahr springt {er} alles, was du hinstellst. Das ist das Gefährliche an {age}.',
   'Also frage ich nicht {ihn}. Ich frage dich.',
   'Wie viel, bis {until}?'],
   answers:[
    {say:'Nichts über {limit}.',reply:['{Limit}.',see('Sie schreibt es neben den Lichtschalter an die Wand. Da siehst du es jeden Morgen.')]},
    {say:'{Count} Turniere. Keins mehr.',reply:[see('Sie schreibt die Zahl neben den Lichtschalter an die Wand.'),'So weit kann ich zählen.']},
    {say:'Mal sehen, was {er} anbietet.',reply:['{Er} bietet alles an. Das habe ich gerade gesagt.']}]},
  {lines:[
   see('Hanneke fährt mit dem Daumen {horse} den Rücken entlang, langsam, Wirbel für Wirbel.'),
   'Das hier wird zuletzt fertig. Nach den Zähnen, nach den Knien. {Er} ist {age}, und es ist noch offen.',
   'Nenn mir eine Zahl, bevor dir jemand Geld nennt.'],
   answers:[
    {say:'{Limit}, und vor {until} nicht höher.',reply:['Sag das noch einmal, wenn {er} etwas gewonnen hat.']},
    {say:'{Count} Turniere bis {until}.',reply:['Dann such sie aus. Eins, das du nicht ausgesucht hast, zählt auch.']},
    {say:'{Er} ist stark. Ich will {ihn} nicht bremsen.',reply:['Nein.','Das haben alle gesagt, die einen Guten hatten, mit {age}.']}]}],
 thenumber:[
  {lines:[
   'Ich bin heute früh am Lichtschalter vorbeigekommen, und es stimmte noch.',
   see('Sie macht das Licht aus, obwohl es draußen dunkel ist.'),
   'Gut.']},
  {lines:[
   see('Die Zahl steht noch neben dem Lichtschalter. Hanneke hat einen kleinen Haken dahinter gemacht.'),
   'Jetzt kannst du sie abwischen. Oder du lässt sie stehen, für den Nächsten.']},
  {lines:[
   see('Neben dem Lichtschalter ist die Wand an einer Stelle sauber.'),
   'Ich habe es abgewischt. Es sah nur noch nach Schmutz aus.']},
  {lines:[
   'An der Wand steht eine Zahl. Ich kann sie lesen, und du auch.',
   'Ich sage es einmal. {Horse} hätte es nichts ausgemacht, wenn du dabei geblieben wärst.',
   see('Sie geht zur nächsten Box.')]}],
 therug:[
  {lines:[
   'Die kleine Decke geht vorn nicht mehr zu. Ich hab sie zweimal weiter gemacht.',
   '{Er} ist {age}.',
   see('Er faltet sie so, dass der Name von {horse} innen liegt.'),
   'Die ist jetzt für den Nächsten.']},
  {lines:[
   'Der Lkw fährt vor, und {er} frisst weiter.',
   'Am Anfang hat {er} das jedes Mal dem ganzen Hof erzählt.',
   see('Tomek horcht einen Moment, falls doch.'),
   'Fehlt mir ein bisschen.']}],
 saywhich:[
  {lines:[
   see('Tomek hat das Heft von {horse} in der Hand und keinen Stift.'),
   'Ich frage für {ihn}.',
   'Welches ist das letzte? {Er} muss es nicht wissen. Ich schon.'],
   answers:[
    {say:'{Place}. Danach die Wiese.',reply:['{Place}.','An dem Tag nähe ich die Zöpfe, mit Faden. Gummis sind für, wenn noch eins kommt.']},
    {say:'Das letzte vor dem Winter.',reply:['Dann sind noch ein paar übrig.',see('Er findet den Stift hinter seinem Ohr. Da war er die ganze Zeit.')]},
    {say:'{Er} sagt es uns, wenn es so weit ist.',reply:['{Er} geht jedes Mal die Rampe hoch.','{Er} sagt es dir nicht.']}]},
  {lines:[
   'Bei den anderen hab ich nie gewusst, welches das letzte war. Danach hat jemand angerufen.',
   '{Call} ist {age}. Diesmal will ich es vorher wissen.',
   see('Er schaut auf den Plan an der Wand und nicht zu dir.')],
   answers:[
    {say:'Dann ist es {place}.',reply:[see('Er geht zum Plan und tippt mit einem Finger darauf, ganz leicht.'),'Ich sag {ihm}, es ist eine Woche wie jede andere.']},
    {say:'Wenn das Jahr vorbei ist, hört {er} auf.',reply:['Das Jahr. Gut.','Ich sag es {ihm} abends. Abends hört {er} besser zu.']},
    {say:'Ich weiß es nicht, Tomek.',reply:['Nein.',see('Er schreibt doch etwas auf. Was, zeigt er dir nicht.')]}]}],
 whitethread:[
  {lines:[
   see('In den Zöpfen von {horse} ist weißer Faden. Tomek hat jeden einzelnen genäht.'),
   'Sag {ihm} nichts.',
   '{Er} denkt, es ist ein Sonntag.']},
  {lines:[
   'Ich hab {ihn} eine Runde mehr geführt als sonst.',
   'Es gab keinen Grund.',
   see('Er lässt den Zügel los, einen Finger nach dem anderen.')]}],
 plaits:[
  {lines:[
   see('Tomek hat die Zöpfe dringelassen. Sonst macht er sie auf, bevor ihr losfahrt.'),
   'Heute Nacht darf {er} sie behalten.',
   see('Hinter euch zupft {horse} am Heu, als wäre es irgendein Sonntag.')]},
  {lines:[
   'Ich hab’s aufgeschrieben. {Place}, {tall}, und dass {er} an der ersten Brücke aus dem Fenster geschaut hat.',
   see('Er macht das Gummiband um das Heft. Dann macht er es wieder ab.'),
   'Elf Seiten sind noch frei. Auf der Wiese ist ja auch immer was.']}],
 rubberbands:[
  {lines:[
   see('Tomek macht die Zöpfe auf. Es sind Gummis drin.'),
   'In {second} hab ich genäht.',
   '{Er} merkt keinen Unterschied. {Er} merkt so was nie.']},
  {lines:[
   see('Im Heft ist unter {second} ein Strich, mit dem Lineal gezogen. Darunter steht das Datum von heute.'),
   'Ist nur ein Strich. Man kann drunter schreiben.']},
  {lines:[
   'Ich hatte {ihm} schon gesagt, dass Schluss ist. Abends, wenn {er} zuhört.',
   'Jetzt hab ich {ihm} was anderes gesagt.',
   '{Er} glaubt mir beides.']}],
 saidbefore:[
  {lines:[
   'Ich habe {horse} auf der Liste gesucht, und {er} stand nicht drauf. Tomek sagt, du hattest den Tag genannt.',
   'Vorher. Das versuche ich seit Jahren.',
   'Woher wusstest du es? Sag nichts. Ich würde es dir glauben.']},
  {lines:[
   '{Place} war also das letzte. {Horse}, {age}, und {er} ist auf eigenen Beinen hinausgegangen.',
   'Ich bin hinüber und habe es Nattergal erzählt. Er ist dafür.',
   'Ich habe gesagt, wir reden von jemand anderem.']}]
}
