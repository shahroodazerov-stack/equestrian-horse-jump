import {see,type Texts,type Answer} from '../text'
// Der zweite Zettel, das Bein, der Lkw, und was man von einem Pferd danach noch
// hört. Niemand bekommt hier gesagt, was richtig gewesen wäre.
const dublin:Answer[]=[
 {say:'Wir fahren nach Dublin.',reply:[see('Als Erstes packt Tomek die kalten Bandagen ein.'),'Dann lade ich {ihn} ganz zum Schluss. Eine Stunde weniger auf dem Bein.']},
 {say:'Kein Dublin. Ich sage Philippa, warum.',reply:[see('Das Gespräch ist kurz. „Welches Bein?“, fragt sie. Und dann: „Hat {er} Schmerzen?“'),'{Er} frisst. Sag ihr, dass {er} frisst.']},
 {say:'Kein Dublin. Von dem Bein muss Philippa nichts wissen.',reply:['Sie wird mich fragen. Mich fragt sie immer zum Schluss.']}]
const know:Answer[]=[
 {say:'Tomek schreibt es ihm auf.',reply:[see('Es werden vier Seiten. „Schubkarre“ steht zweimal darin, einmal unterstrichen.')]},
 {say:'Dass {er} nicht langsam ist. Ich hatte es eilig.',reply:['Den ersten Satz richte ich ihm aus.']}]
export const owner:Texts={
 condition:[
  {lines:[
   'George hat noch einen zweiten Zettel hinterlassen. Ich habe ihn dir nicht gezeigt, er ist nicht freundlich.',
   see('„{Second}: Dublin, {tall}, in dem Sommer, in dem er acht ist. Sonst zu jemandem, der es kann.“'),
   'Es gibt jemanden, der es kann. Er hat zweimal angerufen und war beide Male sehr schnell.',
   'Dich frage ich zuerst. Diesen August?'],answers:[
   {say:'Diesen August.',reply:[see('Sie schreibt deinen Namen auf den Zettel und darunter einen zweiten, in Klammern.'),'Die Klammern sind für den Fall, dass es September wird.']},
   {say:'Dann soll er zu dem gehen, der angerufen hat.',reply:['Die meisten hätten August gesagt und gehofft.',see('Sie steckt den Zettel zurück in den Umschlag.')]}]},
  {lines:[
   '{Horse} ist jetzt {age}. Du hast August gesagt, und einer ist schon vorbei.',
   'Ein Herr hat nach {ihm} gefragt. Er sagt Dublin, und er sagt auch, wann.',
   'Mir wäre es lieber, du wärst es. Aber irgendwer soll es sein.',
   see('Auf ihrer Liste stehen beide Namen, deiner zuerst.')],answers:[
   {say:'Diesen August. Mit mir.',reply:['Dann bekommt er {ihn} im September oder gar nicht.',see('Den anderen Namen setzt sie in Klammern.')]},
   {say:'Er kann {ihn} gleich haben.',reply:[see('Philippa sieht dich ziemlich lange an.'),'Am Donnerstag kann der Lkw kommen. Danke, dass du mich nicht warten lässt.']}]},
  {lines:[
   see('Philippa hat ein Foto dabei: ein Wallach hinter einem Gatter, und in der Ecke ein halber Daumen.'),
   'Das ist {second}. Der Daumen ist von George.',
   'Er ist acht. Auf dem Zettel steht: Dublin, {tall}, in diesem Sommer, sonst verkaufen.',
   'Von einem anderen habe ich das schriftlich. Von dir noch nicht.'],answers:[
   {say:'Schreib es auf. August.',reply:[see('Sie schreibt es hinten auf das Foto, mit der Jahreszahl.'),'Geht der August vorbei, geht er auch. Das sage ich lieber jetzt als dann.']},
   {say:'Nimm das andere Angebot.',reply:['Es ist ein gutes. Ich hatte gehofft, es wäre schlechter.',see('Das Foto lässt sie auf dem Tisch liegen.')]}]}],
 halfpasteight:[
  {lines:[
   see('Philippa steht am Rand. Es ist halb neun, und sie steht da seit acht.'),
   'Das hatte ich gesagt. Geh du ab, ich zähle mit.',
   see('Sie zählt die Sprünge an den Fingern ab und fängt bei elf von vorn an.')]},
  {lines:[
   'Ich habe zwei Bleistifte dabei. Bei George ist er immer an der schönsten Stelle abgebrochen.',
   see('Es ist halb neun. Neben {horse} hat sie ein leeres Kästchen gezeichnet.')]},
  {lines:[
   'Vierte Reihe, grauer Hut. Das ist der Herr in den Klammern.',
   see('Der Herr mit dem grauen Hut liest die Startliste. Einen Bleistift hat er auch.'),
   'Er ist sehr nett. Ich hoffe, er ist umsonst gekommen.']},
  {lines:[
   'Er wollte sich {horse} im Stall ansehen. Ich habe gesagt: am Montag.',
   'Am Montag wissen wir, in welchem Stall.',
   see('Sie schlägt die Startliste auf und schaut nicht mehr hoch.')]}],
 legs:[
  {lines:[
   see('Tomek hat um jedes Vorderbein von {horse} eine Hand gelegt. So bleibt er hocken und sagt nichts.'),
   'Das linke ist wärmer als das rechte. Nicht viel.',
   '{Outs} Turniere seit {month}. Dublin geht noch, denke ich.',
   'Was nach Dublin noch geht, weiß ich nicht.'],answers:dublin},
  {lines:[
   'Heute früh ist {er} mit dem rechten Bein zuerst aufgestanden. Sonst ist es immer das linke.',
   '{Outs} Turniere seit {month}, und in {togo} ist Dublin.',
   'Jetzt habe ich es dir gesagt. Lieber hätte ich dir etwas über das Heu gesagt.'],answers:dublin}],
 bill:[
  {lines:[
   see('Null in Dublin. {Horse} steht auf drei Beinen.'),
   'Der Tierarzt sagt {off}. Ich habe zweimal nachgefragt.',
   'Ich habe beides aufgeschrieben, die Null und das Bein. Auf dieselbe Seite.']},
  {lines:[
   see('{Horse} hält das linke Vorderbein knapp über dem Stroh, als wäre das Stroh heiß.'),
   'Der Tierarzt sagt {off}.',
   'Ich bleibe heute Nacht hier. Einen Stuhl gibt es.']},
  {lines:[
   'Ich hatte viermal die Hand an dem Bein. Kalt.',
   'Kälter als meine Hand.',
   'Vor dem Winter würde ich {ihn} das nicht noch einmal fragen.']}],
 trot:[
  {lines:[
   '{Off} Schritt an der Hand. Heute früh hat {er} gezogen, da bin ich mitgelaufen.',
   see('Tomek ist außer Atem.'),
   'Eins, zwei, eins, zwei. Alle vier gleich.']},
  {lines:[
   see('Tomek trabt mit {horse} die Straße hinauf, von dir weg und wieder zurück.'),
   'Nicht hinschauen. Hinhören.',
   'Viermal dasselbe Geräusch. {Er} ist gesund.']}],
 thecost:[
  {lines:[
   'Aus Dublin kam eine Null und vom Tierarzt eine Rechnung. Sie liegen in derselben Schublade.',
   'Ich wollte einen August, und du hast mir einen gegeben. {Horse} haben wir beide nicht gefragt.',
   '{Er} bleibt bei dir, bis {er} alt ist. Dafür gibt es keinen Monat.']},
  {lines:[
   '{Off} Schritt an der Hand, höre ich. Und keine Null.',
   'Der andere Herr möchte {ihn} jetzt nicht mehr. Er war sehr nett dabei.',
   '{Er} bleibt also. Ein besserer Grund wäre mir lieber gewesen.']},
  {lines:[
   'Ich weiß jetzt, was eine Sehne ist. Ich habe nachgeschlagen.',
   see('Mit dem Brief ist eine Kiste Möhren gekommen. Sie ist an {horse} adressiert.'),
   '„Wenn man ihr Zeit lässt.“ Ich hatte immer nur das eine Wort davor gelesen.']}],
 waits:[
  {lines:[
   'Ich habe den Herrn in den Klammern angerufen. Dieser August wird es nicht.',
   'Er wollte wissen, welcher dann. Ich habe gesagt, das entscheidet das Bein.',
   see('Im Umschlag liegt ihre Startliste für Dublin. Sie hat das Datum vom nächsten Jahr daraufgeschrieben.')]},
  {lines:[
   'Du hast es mir im {month} gesagt. George hätte es mir im Oktober gesagt.',
   'Wie geht es dem Bein? Schreib nicht viel. „Kalt“ genügt mir.']}],
 thelorry:[
  {lines:[
   'Wir haben {now}.',
   'Am Donnerstag kommt der Lkw. An einer Tür steht dort schon der Name {horse}.',
   'Gibt es etwas, das er wissen sollte?'],answers:know},
  {lines:[
   'Das mit dem Bein weiß ich von Tomek. Ich musste ihn fragen.',
   'Ich hätte gewartet. Ich will nur immer wissen, worauf.',
   'Am Donnerstag kommt der Lkw. Gibt es etwas, das er wissen sollte?'],answers:know},
  {lines:[
   'Der andere Name steht nicht mehr in Klammern.',
   'Es liegt nicht an dem, was du gesagt hast. Du hast ja nichts gesagt.',
   'Am Donnerstag kommt der Lkw. Was sollte er wissen?'],answers:know}],
 hishand:[
  {lines:[
   'Tomeks vier Seiten hängen dort an der Boxentür, hinter Glas.',
   'Er wollte von mir wissen, was mit der Schubkarre ist. Ich habe gesagt, ich reite auch nicht.']},
  {lines:[
   'Er war in diesem August nicht mit {horse} in Dublin. {Er} ist nicht langsam, sagt er.',
   'Ich habe gesagt, das hätte ich schon einmal gehört.',
   see('In dem Brief liegt ein Foto. {Horse} schaut auf etwas, das nicht mit drauf ist.')]},
  {lines:[
   'Er hat mir ein Bild aus Dublin geschickt. {Horse}, im August, und am Boden liegt nichts.',
   'Geschrieben hat er nichts dazu. Das fand ich anständig.',
   'Ich sage es dir, damit du es nicht beim Abendessen erfährst.']}],
 seen:[
  {lines:[
   '{Call} ist hier. Zwei Reihen weiter, die Box mit den Blumen.',
   see('Tomek war eine halbe Stunde weg. An seinem Ärmel hängt Heu.'),
   'Das Netz hing zu tief. Ich habe es höher gehängt.']},
  {lines:[
   'Ich habe {call} am Waschplatz gesehen. Ein Mädchen hielt {ihn} mit beiden Händen fest.',
   'Ich habe gefragt, ob {er} sich nach dem Hafer immer noch hinlegt. Sie fragte, woher ich das weiß.',
   'Ich habe gesagt, das machen alle.']},
  {lines:[
   see('Jemand in einer blauen Jacke führt {horse} vorbei. {Er} bleibt stehen und schaut zu dir und Tomek herüber.'),
   'Das ist nur der Eimer.',
   see('Tomek hält ihn trotzdem hoch.')]}],
 inthelist:[
  {lines:[
   'Platz {pos} in {place} für {call}. Unter Valentin.',
   'Ob {er} gefressen hat, steht nicht dabei.']},
  {lines:[
   see('Tomek hat eine Zeile aus einer Ergebnisliste geschnitten: Valentin Thorau, {horse}, Platz {pos}.'),
   'Die klebt jetzt im Heft. Dafür habe ich das Gummi noch einmal abgemacht.']},
  {lines:[
   'Platz {pos} in {place}, {horse}. Gedruckt wird erst der Reiter und dann das Pferd.',
   'Ich lese es andersherum.']}],
 inthepost:[
  {lines:[
   see('Ein Brief ist gekommen. „An den Pfleger“ steht darauf, und das Dorf.'),
   '{Horse} geht an keiner Schubkarre vorbei, schreiben sie. Was machen sie falsch?',
   'Ich schreibe zurück: die Schubkarre wegstellen.']},
  {lines:[
   'Sie haben ein Foto geschickt. {Horse} auf der Weide, und daneben eine Ziege.',
   'Sie fragen, ob {er} mit Ziegen schon immer so war.',
   see('Er dreht das Foto um, falls hinten noch etwas steht.')]},
  {lines:[
   'Eine Karte. „{Horse} geht es gut, {er} hat die Handschuhe gefressen.“',
   'Wessen Handschuhe, steht nicht dabei.']}],
 sentback:[
  {lines:[
   'Der andere Herr hat mir in vier Sekunden ein Datum genannt. Das hätte mir auffallen müssen.',
   'Seit Dienstag ist {mare} wieder da. Sie ist langsam, sagt er.',
   'Du wolltest mir gar kein Datum nennen. Das leuchtet mir inzwischen ein.',
   'Kann sie zu dir? Ich frage nicht, wann.'],answers:[
   {say:'Die Box am Fenster ist frei.',reply:[see('Sie gibt dir Georges Zettel. Zurück braucht sie ihn nicht.'),'Das Heu teilen wir. Nach dem Rest frage ich nicht.']},
   {say:'Zeit habe ich für sie auch nicht.',reply:['Dann weiß ich es wenigstens, bevor der Lkw hier ist.']}]},
  {lines:[
   see('Philippa hat Georges Zettel wieder dabei. An der Kante ist er durchgescheuert.'),
   '{Mare} war seit {month} woanders. Bis zum Ende gelesen hat den Zettel dort niemand.',
   '„Wenn man ihr Zeit lässt.“ Sie braucht eine Box und keinen Monat.'],answers:[
   {say:'Sie kann die am Fenster haben.',reply:[see('Sie gibt dir den Zettel. Zurück braucht sie ihn nicht.'),'Das Heu teilen wir. Nach dem Rest frage ich nicht.']},
   {say:'Das kann ich ihr nicht geben.',reply:['Nein. Das hast du beim ersten Mal auch gesagt.',see('Sie faltet den Zettel an der durchgescheuerten Kante, sehr vorsichtig.')]}]}],
 nodate:[
  {lines:[
   'Georges Zettel sind aufgebraucht. Für dieses Pferd gibt es keinen.',
   see('Auf dem Foto steht ein dünnes Pferd auf einer sehr großen Weide.'),
   'Er ist fünf und heißt {third}. Ich müsste den Zettel selbst schreiben und wüsste nicht, was.'],answers:[
   {say:'Lass ihn leer. Schick mir das Pferd.',reply:[see('In den Umschlag mit seinen Papieren legt sie ein leeres Blatt.'),'Das Heu teilen wir, wie immer.']},
   {say:'In diesem Jahr nicht.',reply:['Auch das ist eine Art Datum.']}]},
  {lines:[
   'Ich habe noch ein Pferd. {Third}, fünf Jahre alt.',
   'Es gibt keinen Zettel, keinen Monat und keinen anderen Herrn.',
   see('Ihren Bleistift hat sie zu Hause gelassen. Sie sagt es dazu.')],answers:[
   {say:'Dann soll er kommen.',reply:['Am Donnerstag. Das ist für den Lkw und kein Datum.']},
   {say:'In diesem Jahr nicht.',reply:['Gut. Ich sage es ihm. Er frisst, es wird ihm nichts ausmachen.']}]}]
}
