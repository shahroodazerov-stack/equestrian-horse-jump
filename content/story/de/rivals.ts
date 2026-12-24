import {see,type Texts} from '../text'
// Sie führen Buch, jeder auf seine Art. Luana sagt den Stand, Halvard gibt ihn
// zu, wenn man fragt, Valentin hat ihn schriftlich.
export const rivals:Texts={
 inthisone:[
  {lines:[
   'Ich war für die kleine gemeldet. Dann hab ich deinen Namen auf der Liste hier gesehen.',
   see('Sie ist noch außer Atem.'),
   '{You} zu {they} für dich. Das nehme ich nicht mit in den Winter.']},
  {lines:[
   'Du reitest die hier auch? Gut.',
   see('Sie sieht dein Pferd an und nicht dich.'),
   'Ich hab zweimal meine Stiefel geputzt, und ich hab nur das eine Paar.']},
  {lines:[
   'Du musst die nicht reiten. Es steht {they} zu {you}, du könntest dich in die Sonne setzen.',
   see('Sie wartet.'),
   'Nein? Gut. Allein macht es keinen Spaß.']},
  {lines:[
   '{You} zu {you}, und wir sind beide hier drin.',
   'Ich hab’s meinem Pferd gesagt. Es hätte es lieber nicht gewusst.']}],
 handshake:[
  {lines:[
   see('Luana kommt herüber, dreht um, geht weg und kommt wieder.'),
   'Glückwunsch. Das hab ich am Wasserhahn geübt.',
   'Am Wasserhahn klang es besser.']},
  {lines:[
   'Du warst besser. So, jetzt ist es gesagt, und es ist nichts abgefallen.',
   'Sieh noch mal auf die Tafel. {Mine}, und dann {theirs}. Das sind wir.']},
  {lines:[
   'Ich sage nichts.',
   see('Sie sagt nichts. Es kostet sie alle Kraft, die sie hat.'),
   'Aber die letzte Wendung hast du gesehen?']},
  {lines:[
   'Sag, dass du das gesehen hast. Außer dir weiß hier keiner, was ich da sonst mache.',
   see('Du hast es gesehen.'),
   'Dann stimmt es. Ich war mir nicht sicher.']}],
 inarow:[
  {lines:[
   '{First}, {second}, {third}. Dreimal hintereinander du, und du sagst kein Wort.',
   'Sag was. Höflich ist es schlimmer.']},
  {lines:[
   '{First}, {second}, {third}.',
   see('Sie sagt es wie eine Einkaufsliste.'),
   'Dreimal hintereinander ich. Ich erwähne es nur, weil es sonst keiner tut.']}],
 fiftieth:[
  {lines:[
   'Weißt du, wie oft wir dieselbe Prüfung geritten sind? {Times}.',
   'Ich hab dich öfter gesehen als meine Mutter. Sie fragt nach dir.']},
  {lines:[
   'Das war Nummer {count}. Ich bin gestern Abend alle Handschuhe durchgegangen.',
   '{Front} warst du es, {behind} ich.',
   'Ich dachte, es gibt Kuchen.']}],
 thehat:[
  {lines:[
   see('Halvard nimmt die Mütze ab. Er tut es langsam.'),
   'Heute warst du besser.',
   'Ich habe nach einem anderen Grund gesucht. Es gibt keinen.']},
  {lines:[
   'Das war das {nth} Mal.',
   see('Er hebt ein paar Finger und steckt die Hand dann wieder in die Tasche.'),
   'Ich zähle auch mit. Ich sage es nur nicht.']}],
 egg:[
  {lines:[
   'Ich mache das seit dreißig Jahren, und heute früh habe ich mein Ei nicht geschafft.',
   see('Er sagt es, wie andere sagen, dass es regnet.'),
   'Ich dachte, vielleicht hilft es dir, das zu wissen.']},
  {lines:[
   'Wenn du heute vor mir bist, trage ich dir den Sattel zum Lastwagen.',
   'Wenn es andersherum ist, trage ich meinen eigenen.',
   see('Halvard überlegt noch einmal und findet es gerecht.')]}],
 carried:[
  {lines:[
   see('Halvard steht vor dir und hält beide Arme hin.'),
   'Der Sattel.',
   see('Er trägt ihn zum Lastwagen und sagt allen guten Abend, die ihm begegnen.')]},
  {lines:[
   'Gesagt ist gesagt.',
   see('Er nimmt {horse} selbst den Sattel ab und sieht sich eine Weile den Gurt an.'),
   'Drittes Loch. Das hatte ich mich gefragt.']}],
 yourname:[
  {lines:[
   'Ich hatte zwei Prüfungen zur Auswahl. Ich habe die genommen, in der dein Name steht.',
   'Mein Vater nennt das einen Planungsfehler.']},
  {lines:[
   see('Valentin liest die Startliste mit einem Bleistift in der Hand.'),
   'Du reitest {horse}. Ich hatte auf ein anderes gehofft.',
   'Das war als Kompliment gemeint. Man sagt mir, das müsse man dazusagen.']}],
 bothtrue:[
  {lines:[
   'Du warst schneller, und ich hatte das bessere Pferd. Ich habe beides notiert.',
   'Zu Hause wird man mich nur nach dem Zweiten fragen.']},
  {lines:[
   'Ich habe dir einmal {money} für {ihn} geboten.',
   see('Er sieht {horse} so lange an, wie eine Runde dauert.'),
   'Das war zu wenig. Ich möchte das berichtigt haben.']},
  {lines:[
   'Heute war ich vor dir.',
   see('Er wartet, als gäbe es etwas zu unterschreiben.'),
   'Danke. Man möchte es jemandem gesagt haben.']},
  {lines:[
   'Mein Vater hat dem Mann gratuliert, der das Pferd gefunden hat.',
   'Ich erzähle es dir, weil du hinter mir warst und gesehen hast, wer darauf saß.']}]
}
