import {see,type Texts,type Answer} from '../text'
// Eine Frage, eine Pause, eine Entscheidung. Daten und Beträge. Von Pferden
// versteht sie wenig, das sagt sie auch, und fragt trotzdem das Richtige.
const when:Answer[]=[
 {say:'Diesen August.',reply:[see('Sie schreibt es auf ihre Startliste, mit Bleistift.'),'August. Ich stehe um halb neun am Platz.']},
 {say:'Nächsten August. Das Jahr sollte sie haben.',reply:['Das sind noch einmal zwölf Monate Heu. Die teilen wir uns.','George hätte dasselbe gesagt. George hat nie etwas gewonnen.']},
 {say:'Ein Datum kann ich dir nicht nennen.',reply:['Dann kann ich dir kein Pferd geben.',see('Sie faltet den Zettel an der alten Kante.'),'Danke. Das war eine Antwort.']}]
export const philippa:Texts={
 note:[
  {lines:[
   'In {place} hast du aufgehört, bevor du musstest. Mich interessiert, was du gesehen hast.',
   see('Sie hört bis zum Ende zu und fragt nicht nach.'),
   'Mein Mann hat sieben Pferde hinterlassen und einen Zettel.',
   see('Mit Bleistift: „Dublin, wenn man ihr Zeit lässt.“'),
   '{Mare} ist sieben, und ich verstehe nichts von Pferden. Wann?'],answers:when},
  {lines:[
   'Ich habe vier Leute nach dir gefragt. Alle waren sehr nett, also weiß ich nichts.',
   'Dann habe ich die Ergebnisse gelesen. {Place}, {tall}, eine Null.',
   'Mein Mann hat sieben Pferde hinterlassen und einen Zettel.',
   see('Mit Bleistift: „Dublin, wenn man ihr Zeit lässt.“'),
   '{Mare} ist sieben. Wann?'],answers:when},
  {lines:[
   see('Eine Frau im Kamelhaarmantel hält dir die Startliste hin. „Welche von diesen Zahlen ist die gute?“'),
   see('Du zeigst auf die Null hinter {horse}.'),
   'Das dachte ich mir. Mein Mann hat dreißig Jahre lang gezüchtet, und ich habe ihn nie gefragt.',
   see('Seinen Zettel hat sie dabei. „Dublin, wenn man ihr Zeit lässt.“'),
   '{Mare} ist sieben. Wann?'],answers:when}],
 heard:[
  {lines:[
   '{Place}, {month}. Hinter {horse} steht ein {letter}. Ich musste nachschlagen, was das heißt.',
   'Das {letter} stört mich nicht.',
   'Das Nachschlagen stört mich.']},
  {lines:[
   'Beim Abendessen hat mir ein fremder Herr erzählt, dass {horse} in {place} nicht ins Ziel gekommen ist.',
   'Er war dabei sehr freundlich. Sie sind alle sehr freundlich.',
   'Ich hätte gern gesagt, dass ich es schon weiß.']},
  {lines:[
   '{Faults} Fehler in {place}. Ich habe meinen Nachbarn gefragt, ob das viel ist. Er sagte, es sei schade.',
   'Es ist also viel.',
   'Das nächste Mal möchte ich es von dir hören. Es muss nicht lang sein.']}],
 august:[
  {lines:[
   'Du hast August gesagt. Wir haben {now}.',
   'Dublin steht bis dahin noch {shows} im Kalender. Ich habe nachgezählt.',
   'Ein Nein vertrage ich. Im September vertrage ich es nicht mehr.']},
  {lines:[
   'George hat immer „bald“ gesagt. Dreißig Jahre lang.',
   'Du hast August gesagt, das ist mir lieber.',
   'Bleibt es beim August?']}],
 slowly:[
  {lines:[
   see('Philippa steht allein am Rand und schaut auf ihre Startliste hinunter.'),
   '{Weeks}.',
   'Ich hätte {ihn} nach zehn verkauft.',
   see('Hinter {horse} schreibt sie eine Null und darunter das Datum, mit Bleistift.')]},
  {lines:[
   'Erklär mir, was ich gerade gesehen habe. Von der Eins an, bitte, und langsam.',
   see('Sie schreibt jeden Sprung auf.'),
   'Ich will nichts verwechseln, wenn ich es ihm erzähle.']}],
 figure:[
  {lines:[
   'Du hast Schulden. Das weiß ich vom Futterhändler, und er war sehr nett dabei.',
   'Ich hatte zwei Lkws und neun Jahre lang einen überzogenen Kredit. Wie hoch ist die Zahl?'],
   answers:[
    {say:'{Money}.',reply:['Danke. Das Heu für {horse} zahle ich im Voraus.','Bis {until} möchte ich eine Null sehen. Die andere Sorte.']},
    {say:'Ich habe das im Griff.',reply:['Das habe ich der Bank auch immer geschrieben.',see('Sie steckt den Bleistift weg.')]}]},
  {lines:[
   see('Philippa legt ein Blatt kariertes Papier auf den Tisch und einen Bleistift dazu.'),
   'Links, was hereinkommt, rechts, was hinausgeht. Ich schaue solange aus dem Fenster.'],
   answers:[
    {say:'Minus {money}. Da steht es.',reply:['Bei mir war es eine Null mehr.','Das Heu für {horse} zahle ich im Voraus. Bis {until} sollte es ausgeglichen sein.']},
    {say:'Das möchte ich lieber nicht aufschreiben.',reply:[see('Sie faltet das leere Blatt und steckt es ein.'),'Dann weiß ich ungefähr, wie viel es ist.']}]}],
 september:[
  {lines:[
   'Wir haben {now}.',
   see('Mehr steht nicht in dem Brief.')]},
  {lines:[
   'Ich habe das Hotelzimmer in Dublin zurückgegeben.',
   'Es wird Gründe geben.',
   'Ich hätte sie gern gehört, solange ich das Zimmer noch hatte.']}],
 habit:[
  {lines:[
   'Ich war im August in Dublin. Es ritt niemand, den ich kannte.',
   'Ich bin bis zur letzten Prüfung geblieben. Man gewöhnt sich das an.']},
  {lines:[
   'Dublin war sehr gut in diesem Jahr. Ich habe fast alles verstanden.',
   'Es war nur niemand da, dem ich es sagen konnte.']}],
 bank:[
  {lines:[
   '{Cash} auf der Bank und {worth} in der Box.',
   see('{Horse} schubbert sich an der Tür.'),
   'Wir hatten sieben davon. Die Bank hat es auch nie verstanden.']},
  {lines:[
   'Wenn du {horse} verkaufst, musst du nie wieder eine Rechnung liegen lassen.',
   see('Sie schaut {ihn} eine Weile an.'),
   'Ich sehe schon, dass das keine Lösung ist.']}]
}
