import {see,type Texts} from '../text'
// Er redet vom Pferd, in der Gegenwart, ein Satz, eine Beobachtung. Macht er
// sich Sorgen, dann macht sich das Pferd Sorgen.
export const tomek:Texts={
 notebook:[
  {lines:[
   see('Tomek schlägt ein neues Schulheft auf, das {nth}. Der Name, den er draufschreibt, steht auf keiner Startliste.'),
   '{Nick}. Das heißt {meaning}.',
   'Vor Leuten heißt {er} {horse}.']},
  {lines:[
   'Seit gestern hat {er} einen zweiten Namen. {Nick}.',
   see('Er sagt es noch einmal, nicht laut. {Horse} dreht ein Ohr.'),
   'Ein Ohr heißt ja. Zwei Ohren heißt Futter.']}],
 puddle:[
  {lines:[
   'Am Wasserhahn ist eine Pfütze. {Call} geht außen herum, also gehe ich auch außen herum.',
   'Dann setzt sich ein Spatz rein und badet.',
   'Wir stehen da, bis der Spatz fertig ist. {Er} will wissen, wie es ausgeht.']},
  {lines:[
   'Ich mache den Eimer jetzt ganz voll. Halb voll ist er unten dunkel.',
   'Das Dunkle mag {call} nicht.',
   see('Er trägt den Eimer an dir vorbei und verschüttet nichts.'),
   'Vielleicht war der Graben in {place} auch nur halb voll.']}],
 twodoors:[
  {lines:[
   'Ich lege eine Stange in die Stallgasse. {Call} steigt drüber und guckt mich an.',
   'Ich lege zwei hin. {Er} bleibt stehen und überlegt.',
   'Die bleiben heute Nacht liegen. {Er} kann zählen, so lange {er} will.']},
  {lines:[
   'Wenn ich eine Tür aufmache, geht {er} durch.',
   'Wenn dahinter noch eine kommt, will {er} wissen, warum.',
   see('Er macht beide auf und lässt sie offen.')]}],
 rail:[
  {lines:[
   'Seit der ersten Ampel schläft {er}.',
   'Von der Stange weiß {er} nichts.',
   see('Tomek fährt eine Weile.'),
   'Ich sag’s {ihm} nicht.']},
  {lines:[
   'Ich schaue jedes Mal auf das Heunetz, wenn wir heimfahren.',
   'Nach einem Sieg ist es an der zweiten Brücke leer. Nach einem Abwurf ist es an der zweiten Brücke leer.',
   see('Ihr fahrt über die zweite Brücke. Tomek schaut in den Spiegel und nickt.')]}],
 alone:[
  {lines:[
   '{Er} ist ohne dich zum Tor gekommen. Zu den anderen Pferden wollte {er} nicht.',
   '{Er} steht da und wartet.',
   'Ich hab {ihm} gesagt, dass du kommst.']},
  {lines:[
   'Ich putze {ihn}, und {er} guckt die ganze Zeit an mir vorbei.',
   'Es ist dein Jackett. Es hängt da, und du bist nicht drin.',
   see('Du gehst herum, bis {er} dich sehen kann. {Horse} frisst weiter.')]}],
 monday:[
  {lines:[
   see('Die Box ist ausgefegt. Auf der Fensterbank liegt ein Schulheft mit einem Gummiband darum.'),
   '{Othercall} hat seit sechs zweimal gewiehert.',
   'Ich hab die obere Tür aufgemacht. Dann sieht {oer}, dass keiner drin ist.']},
  {lines:[
   'Ich hab {sein} Frühstück gemischt. Zwei Schippen, Öl, ein halber Apfel.',
   see('Der Eimer steht vor der leeren Box.'),
   'Zurückschütten geht nicht. Es ist gemischt.']},
  {lines:[
   see('Tomek hält das {nth} Heft in der Hand, mit einem Gummiband darum.'),
   'Da sind noch {pages} Seiten frei.',
   see('Er stellt es zu den anderen ins Regal und rückt die Reihe gerade.')]}],
 field:[
  {lines:[
   'Die Lkws sind unterwegs nach {place}.',
   '{Call} liegt auf der Wiese, ganz flach. Ich bin hin und hab nachgesehen.',
   '{Er} macht ein Auge auf und wieder zu.']},
  {lines:[
   '{Er} wälzt sich. Links, rechts.',
   'Dann überlegt {er} und macht links noch einmal.',
   see('Tomek summt.')]},
  {lines:[
   'Der Gurtabdruck ist weg.',
   see('Er nimmt deine Hand und legt sie auf die Stelle.'),
   'So fühlt sich eine Woche an.']}],
 week:[
  {lines:[
   '{Call} war in {span} Wochen auf {count} Turnieren. Auf die Rampe geht {er} jetzt allein.',
   'Nicht, weil {er} es mag.',
   'Hinten auf der Wiese steht Gras. Eine Woche reicht.'],
   answers:[
    {say:'Gib {ihm} die Woche. {Next} lassen wir aus.',reply:['Ich lasse das Tor offen. Wegen der Nächte kann {er} selbst entscheiden.']},
    {say:'Nach {next}. Versprochen.',reply:['Nach {next}.',see('Er schreibt es ins Heft, mit Datum.')]}]},
  {lines:[
   see('Tomek liest aus dem Heft vor.'),
   '{First}. {Second}. {Third}.',
   'Ich blättere und blättere, und nirgends steht Gras.'],
   answers:[
    {say:'Dann schreib Gras hinein. Wir fahren nicht nach {next}.',reply:[see('Er schreibt ein Wort und unterstreicht es zweimal.')]},
    {say:'Erst {next}. Dann bekommt {er} {sein}e Woche.',reply:['{Er} kann nicht lesen. Also erinnere ich dich.']}]}],
 rosette:[
  {lines:[
   'Ein Ende von der Schleife hat {er} gefressen.',
   'Das andere kommt ins Heft.',
   see('Er summt. Als er es merkt, hört er auf.')]},
  {lines:[
   'Heute Abend steht {er} ganz vorn in der Box.',
   '{Er} will, dass jemand vorbeikommt.',
   see('In der Stallgasse ist sonst niemand. Tomek geht zweimal vorbei.')]}],
 pad:[
  {lines:[
   'Seit {place} hab ich die Schabracke nicht mehr gewaschen.',
   '{Run} Nullrunden. Sie steht jetzt von allein.',
   see('Tatsächlich. Tomek hat sie an die Wand gelehnt.')]},
  {lines:[
   see('Tomek flicht ein, den linken Fuß auf einem umgedrehten Eimer.'),
   'In {place} war das so. Also ist es jetzt so.',
   '{Run} Nullrunden. {Call} meint, es liegt am Eimer.']}],
 washed:[
  {lines:[
   'Ich hab die Schabracke gewaschen.',
   see('Sie hängt über der Tür. Sie hat wieder eine Farbe.')]},
  {lines:[
   'Der Eimer ist auch nur ein Eimer.',
   see('Er dreht ihn um, füllt ihn und trägt ihn zu {horse}.')]}],
 grass:[
  {lines:[
   '{Call} steht mit den Vorderhufen auf dem Weg und mit der Nase im Gras.',
   'Das erste Gras seit {since}. Ein Stück von {place} hat {er} gegessen.',
   'Wenn jemand fragt: Das war schon so.']},
  {lines:[
   see('{Horse} hat einen kleinen grünen Schnurrbart.'),
   'Wir sind um den Platz gegangen, außen herum. {Er} war sehr höflich dabei.',
   'Den ganzen Winter Sand. {Er} hatte vergessen, dass man den Boden essen kann.']}],
 oldbox:[
  {lines:[
   '{Call} ist direkt zu {sein}er Box vom letzten Jahr gegangen. Ich musste gar nicht führen.',
   'Da steht jetzt jemand anders drin. Ein Schimmel.',
   '{Er} hat guten Abend gesagt und ist weiter zu unserer.']},
  {lines:[
   'An den Wasserhahn hier erinnert {er} sich. Das ist der, der singt.',
   see('Tomek dreht ihn auf. Er singt.'),
   'Siehst du. Die Ohren.']}],
 phone:[
  {lines:[
   see('Dein Telefon liegt auf der Putzkiste, mit dem Display nach oben. Du hast es da nicht hingelegt.'),
   '{Call} frisst. {Ihm} geht’s gut.',
   'Frau Adeyemi hat nicht angerufen. Also weiß sie es noch nicht.'],
   answers:[
    {say:'Ich rufe sie jetzt an.',reply:[see('Es ist ein Satz. Dann ist es still in der Leitung.'),see('„Danke“, sagt Philippa. „Dann bleibt {er} drei Wochen zu Hause. Gute Nacht.“')]},
    {say:'Am Montag, wenn ich mehr weiß.',reply:['Am Montag steht’s in der Ergebnisliste.']},
    {say:'Sie sieht es ja in den Ergebnissen.',reply:[see('Tomek dreht das Telefon um.')]}]},
  {lines:[
   'Jemand muss Frau Adeyemi anrufen. {Call} macht sich Sorgen deswegen.',
   see('{Horse} frisst.'),
   '{Er} lässt sich nichts anmerken.'],
   answers:[
    {say:'Sag {ihm}, ich rufe sie jetzt an.',reply:[see('Philippa lässt dich ausreden. Es ist ein Satz.'),see('„Drei Wochen kein Turnier, bitte“, sagt sie. „Und danke, dass ich nicht fragen musste.“')]},
    {say:'Sag {ihm}, am Montag.',reply:['{Er} sagt, Montag ist spät.']},
    {say:'Sag {ihm}, {er} soll {sein} Heu fressen.',reply:[see('Tomek nimmt den Besen. Er summt nicht.')]}]}],
 oldhorse:[
  {lines:[
   '{Call} ist {age}. Morgens steht {er} erst eine Weile, bevor {er} an die Tür kommt.',
   'Ich stehe dann auch.',
   'Eilig haben wir es beide nicht.']},
  {lines:[
   'Das Heft von {call} ist voll. Ich hab vier Seiten eingeklebt.',
   see('Es geht nicht mehr zu.'),
   '{Er} war null in {place}, und ich brauchte den Platz.']}],
 shelf:[
  {lines:[
   see('Tomek nimmt ein Heft aus dem Regal. Es ist das von {othercall}.'),
   'Da steht: Angst vor der Schubkarre, keine Angst vor dem Traktor.',
   'Mehr hab ich nicht geschrieben, für den ganzen Tag.']},
  {lines:[
   'Im Winter lese ich die alten.',
   see('Es ist das von {othercall}. Er liest im Stehen.'),
   'Ich weiß, wie es ausgeht. Ich lese es trotzdem.']}]
}
