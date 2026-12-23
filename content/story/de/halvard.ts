import {see,type Texts} from '../text'
// Langsam, mit Pausen. Fragt erst, was du gesehen hast, und sagt dann, was er
// gesehen hat. Verrät, was andere für sich behalten. Trocken, wenn es um ihn geht.
export const halvard:Texts={
 buckets:[
  {lines:[
   see('Ein sehr großer Mann hält dir und deinen zwei Eimern die Stalltür auf.'),
   'Du hast in {place} aufgegeben. Das war gut geritten.',
   see('Er nimmt dir einen Eimer ab.'),
   'Halvard.']},
  {lines:[
   'Du warst in {place} null, mit {horse}. Ich habe den Film gesucht, es gibt keinen.',
   see('Er hat die Arme auf die Boxentür gelegt. Er scheint Zeit zu haben.'),
   'Also musst du es mir erzählen. Ich bin Halvard.']},
  {lines:[
   see('Ein sehr großer Mann liest mit gesenktem Kopf den Zettel an deiner Boxentür.'),
   '{Horse}. {Place}, {tall}, null.',
   'Ich lese immer erst die kleinen Turniere. Bei den großen weiß ich, wie es ausgeht. Halvard.']}],
 apple:[
  {lines:[
   'Was war {amfence} los?',
   see('Du erzählst es ihm.'),
   'Ja. Da hat {er} dich herausgeholt.',
   'Meiner hat das einmal gemacht, im ersten Jahr. Dafür bekommt er bis heute jeden Abend einen Apfel.']},
  {lines:[
   '{Amfence} habe ich die Augen zugemacht.',
   'Als ich wieder hinsah, war {er} drüben, und du warst noch drauf.',
   'Bedank dich bei {ihm}. Ich glaube, du hattest wenig damit zu tun.']},
  {lines:[
   see('Vor der Box von {horse} steht ein sehr großer Mann mit einem Apfel in der Hand.'),
   'Für {denfence}. {Er} weiß, wofür der ist.',
   'Ich bin Halvard. Die andere Hälfte ist für dich, wenn du magst.']}],
 clapped:[
  {lines:[
   see('Halvard lehnt am Einritt. Er reitet diese Woche nicht.'),
   'In {place} bin ich auch schon heruntergefallen. An der Zwei, vor meiner Mutter.',
   'Sie hat geklatscht. Sie dachte, es gehört dazu.',
   see('Er macht dir das Tor auf.')]},
  {lines:[
   'Einundvierzig. So oft bin ich zu Fuß aus dem Parcours gekommen.',
   'Mit {place} bist du bei {count}.',
   'Ab zehn fragt keiner mehr, ob alles in Ordnung ist.']}],
 quiet:[
  {lines:[
   'Ich habe in {place} den Mann am Einritt gefragt, wie deine Runde war.',
   'Er hat gesagt: ruhig.',
   'Er steht da seit zwanzig Jahren. Zu mir hat er das einmal gesagt.']},
  {lines:[
   'Von {place} gibt es einen Film. Von irgendeinem Onkel, hinter einem Baum.',
   'Man sieht {horse} an der Drei, an der Sieben und an der Neun.',
   'Mir haben alle drei gefallen.']}],
 line:[
  {lines:[
   'Was hast du von der {a} zur {b}?',
   see('Du sagst es ihm. Er nickt und schaut die Distanz noch einmal entlang.'),
   'Ich komme auf {metres} Meter. Ich reite {less}. Dein Pferd ist kürzer, nimm {yours}.',
   'Langsam ist das nicht. Es fühlt sich nur so an.']},
  {lines:[
   see('Halvard ist die Distanz von der {a} zur {b} dreimal abgegangen. Er wartet, bis du sie einmal gegangen bist.'),
   '{Metres} Meter. Das sind {less} und ein bisschen, und das Bisschen ist das Problem.',
   'Meiner schluckt das Bisschen. Deins ist mit {yours} besser dran.']},
  {lines:[
   'Von der {a} zur {b} reite ich {less}. Das sieht bis zum letzten Sprung falsch aus.',
   'Dein Pferd kann das auch.',
   'Du solltest es wissen, bevor ich es allen gezeigt habe.']},
  {lines:[
   'Was willst du von der {a} zur {b} machen?',
   see('Er wartet auf die Antwort. Er hat Zeit.'),
   'Es sind {metres} Meter. Ich nehme {less}. Wenn das falsch war, komme ich und sage es dir.']},
  {lines:[
   'Von der {a} zur {b} haben sie so gebaut, dass keiner zufrieden ist. {Metres} Meter.',
   'Ich reite {less}, weil meiner noch nie auf jemanden gewartet hat.',
   'Du kannst auf {yours} warten.']},
  {lines:[
   see('Halvard steht auf halbem Weg zwischen der {a} und der {b} und betrachtet seine Stiefel.'),
   '{Less}, wenn man galoppiert, und {yours}, wenn man nachdenkt.',
   'Ich galoppiere. Mit dem Nachdenken fange ich nicht mehr an.']}],
 lookedup:[
  {lines:[
   'Ich habe Nattergal gerade Schritt geführt, da kamst du an {denfence}.',
   'Er hat den Kopf gehoben.',
   see('Halvard denkt darüber nach.'),
   'Das macht er sonst nicht.']},
  {lines:[
   'Wie hat sich das angefühlt, {fence}?',
   see('Du erzählst es ihm. Er hört zu, den Kopf ein wenig schief.'),
   'So einen hatte ich zweimal. Den einen zu Hause, und keiner hat es gesehen.']},
  {lines:[
   'Was hast du {amfence} gesehen?',
   see('Du sagst es ihm.'),
   'Ich habe die anderen {others} gesehen.',
   'Die wäre ich gern selbst gesprungen.']},
  {lines:[
   'Verloren hast du gegen mich {amfence}.',
   'Die anderen {others} bin ich durchgegangen. Da war ich nirgends besser.']}],
 askme:[
  {lines:[
   see('Halvard steht vor Nattergals Box, die Hände in den Hosentaschen.'),
   'Du hast zugeschaut. Was hast du gesehen?',
   'Sag es so, als könntest du mich nicht leiden.'],
   answers:[
    {say:'Ein Pferd, das {years} ist.',reply:[see('Er nickt länger, als der Satz es braucht.'),'Danke. Versprich mir, dass du zuhörst, wenn ich es einmal über deins sage.']},
    {say:'Er sah gut aus.',reply:[see('Er lächelt, erst auf der einen Seite.'),'Gut sieht er immer aus. Ich habe gefragt, was du gesehen hast.']}]},
  {lines:[
   'Platz {pos} heute. In {was} hat er gewonnen.',
   'Ich habe für jeden Sprung eine Erklärung. Das macht mir Sorgen.',
   'Was hast du gesehen?'],
   answers:[
    {say:'Er ist {years}, und man hat es gesehen.',reply:['Ja. Ich wollte es einmal von jemand anderem hören.','Bei deinem komme ich und sage es dir. Versprich mir, dass ich darf.']},
    {say:'Einen schlechten Tag. Den hat jeder mal.',reply:['Ja.','Er hat zurzeit die von allen.']}]},
  {lines:[
   see('Halvard führt Nattergal an der Hand. Er hat ihn nur mitgebracht.'),
   'Schau zu, wie er zum Tor geht und zurück. Was siehst du?',
   'Sag es so, als könntest du mich nicht leiden.'],
   answers:[
    {say:'Ein Pferd, das {years} ist.',reply:[see('Er führt noch eine ganze Runde, bevor er etwas sagt.'),'Danke. Versprich mir, dass du zuhörst, wenn es einmal um deins geht.']},
    {say:'Er sieht gut aus.',reply:['Ja. Das tut er seit {years} Jahren.',see('Er streicht ihm über den Hals und schaut dabei auf die Beine.')]}]}],
 told:[
  {lines:[
   'Ich habe Nattergal erzählt, was du in {place} gesagt hast.',
   'Er hat weitergefressen.',
   see('Halvard schaut auf seine Hände.'),
   'Meiner Frau habe ich es auch erzählt. Sie hat aufgehört.']},
  {lines:[
   'Seit {place} erkläre ich seine Runden nicht mehr.',
   'Es ist ruhiger geworden im Auto.']},
  {lines:[
   'In {place} hast du gesagt, er sehe gut aus.',
   'Ich bin heimgefahren und habe mir den Film dreimal angeschaut.',
   'Beim dritten Mal ohne Ton.']},
  {lines:[
   'Was ich dich in {place} gefragt habe, habe ich inzwischen jemand anderen gefragt.',
   'Sie hat gesagt, was du nicht sagen wolltest.',
   'Ist in Ordnung. Ich wollte es ja auch nicht hören.']}],
 screws:[
  {lines:[
   'Nattergal ist zu Hause. Er hat jetzt eine Wiese und ein Pony, über das er sich ärgern kann.',
   see('Halvard zeigt dir ein Foto. Es ist vor allem Wiese.'),
   'Ich gehe immer noch zuerst zur letzten Box.']},
  {lines:[
   'Du hast es vor mir gesagt. Also wusste ich schon, wie es klingt.',
   'Das Schild an seiner Box habe ich selbst abgenommen. Es waren nur zwei Schrauben.',
   see('Eine davon hat er in der Tasche.')]}]
}
