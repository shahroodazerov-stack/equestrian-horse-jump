import {see,type Texts} from '../text'
// Schnell. Zählt laut mit, falsch, wenn es ihr passt, und genau, wenn es wehtut.
// Lacht zuerst über sich selbst. Ist etwas wichtig, wechselt sie das Thema.
export const luana:Texts={
 onenil:[
  {lines:[
   'Eins zu null für dich. Einer muss ja zählen, und du sahst nicht danach aus.',
   'Luana. Ein Koffer, ein Sattel.',
   'Zu Hause habe ich gesagt, ich hätte gewonnen. Also ruf da bitte nicht an.']},
  {lines:[
   '{You} zu {they} für dich. Ich bin Luana, und ab heute zähle ich mit.',
   'Ich warne dich gleich: Fair bin ich dabei nicht.']},
  {lines:[
   'Eins zu null für mich. Ich bin Luana. Normalerweise bin ich nicht so.',
   see('Sie denkt nach.'),
   'Doch.']},
  {lines:[
   '{They} zu {you}, und die erste Zahl bin ich. Luana.',
   'Ich reite die, die noch keiner verkaufen kann. Wenn ich draufsitze, ist es ein Schnäppchen oder es beißt.']},
  {lines:[
   '{You} beide. Ich bin Luana. Drei Wochen länger hier als du, also bin ich die Alte.',
   'Ich zähle. Du siehst aus, als würdest du es ehrlich machen.']}],
 score:[
  {lines:[
   '{They} beide.',
   see('Sie zählt an den Fingern ab und lässt einen aus.'),
   '{Place} war Training.']},
  {lines:[
   '{They} beide. {Place} zählt nicht, da hatte ich Schluckauf.',
   'Guck nicht so. Wer zählt hier, du oder ich?']},
  {lines:[
   '{They} beide, wenn man nur die Tage mit R nimmt.',
   'Warum R? Weil ich alle Buchstaben durchprobiert habe, und mit R geht es auf.']},
  {lines:[
   '{They} zu {you}. Ich sage es nur, weil du nicht gefragt hast.',
   'Zu Hause denken sie, es steht {more} zu {you}. Lass ihnen das.']},
  {lines:[
   '{They} zu {you}.',
   see('Es steht mit Kugelschreiber innen in ihrem Handschuh.'),
   'Andersherum würde ich es auch aufschreiben. Kleiner halt.']}],
 hundredths:[
  {lines:[
   '{Gap}.',
   see('Eine Sekunde lang ist in ihrem Gesicht gar nichts.'),
   'Das Wort dauert ja länger. {Gap}. Da wäre ich zweimal im Ziel gewesen.',
   'Wer flicht dir eigentlich ein?']},
  {lines:[
   'Sag es. Ich will hören, wie du es sagst.',
   see('Du sagst es: {gap}.'),
   'Nein. Laut ist es schlimmer.',
   'Hast du Hunger? Ich sterbe vor Hunger.']},
  {lines:[
   '{Gap}. Zu Hause habe ich gesagt, es war eine Sekunde.',
   'Falls mein Vater dich je fragt: Es war eine Sekunde.']},
  {lines:[
   see('Luana hält Daumen und Zeigefinger hoch. Dazwischen passt kein Licht.'),
   '{Gap}. Bis Mittwoch bin ich unausstehlich.',
   'Danach kannst du sie zurückhaben.']}],
 suitcase:[
  {lines:[
   'Setz dich. Das ist mein Koffer, der hält zwei aus.',
   'Ich bin in {place} rausgeflogen, weißt du noch? Zu Hause habe ich gesagt, das Pferd hatte Husten.',
   'Was hat deins?']},
  {lines:[
   'Setz dich. Das ist mein Koffer, der hält zwei aus.',
   see('Sie hat ein Käsebrötchen. Sie bricht es durch, vergleicht die Hälften und gibt dir die größere.'),
   'Ich wollte eigentlich etwas Lustiges sagen. Fällt mir schon noch ein.']}],
 postcard:[
  {lines:[
   'In {place} gewonnen. Du warst nicht da, keiner kann es bezeugen, also zählt es doppelt.',
   'Das Pferd heißt {ride}. Ich gewöhne mich gar nicht erst dran.']},
  {lines:[
   see('Ein Foto: eine Schleife und eine Hand in einem geflickten Handschuh. Das Pferd ist nicht drauf.'),
   '{Place}. Keine Sorge, es zählt nur, wenn du dabei bist.',
   'Es hat schon jemand angerufen und gefragt, was {ride} kostet.']}],
 timers:[
  {lines:[
   'Ich weiß genau, wo ich hier stehe.',
   '{Gap}, letztes Jahr im {month}. Da vorn, an der Lichtschranke.',
   'Bin ich drüber weg.',
   see('Sie geht um die Lichtschranke herum, nicht hindurch.')]},
  {lines:[
   'Weißt du noch, wie viel das war, letztes Jahr, hier?',
   see('Du weißt es noch: {gap}. Du sagst, du müsstest nachsehen.'),
   'Du lügst furchtbar schlecht. Danke.']}],
 favour:[
  {lines:[
   'Kann ich vor dir an den Übungssprung? Wenn meiner stehen muss, fängt er an zu denken.',
   'Das kann er nicht gut.'],
   answers:[
    {say:'Mach. Wir warten.',reply:['Dafür hast du was gut. Ich erwähn’s nicht, also vergiss du es bitte nicht.']},
    {say:'Nein. Meins steht auch nicht gern.',reply:['Na gut. Dann sind wir alle vier nervös. Ist nur gerecht.']}]},
  {lines:[
   see('Luanas Pferd kommt seitwärts vorbei. Sie schaut woandershin, als gehörte es jemand anderem.'),
   'Bis es läutet, gehört der nicht zu mir. Darf er zuerst an den Übungssprung?'],
   answers:[
    {say:'Darf er.',reply:[see('Auf dem Rückweg zieht sie bei {horse} einen verdrehten Zügel gerade und sagt nichts.')]},
    {say:'Ich war zuerst da.',reply:['Das sagt mein Vater auch. Zu allem.']}]},
  {lines:[
   'Ich brauche neunzig Sekunden und einen Sprung. Du hast beides.',
   'Ich frage nett. Das hab ich geübt.'],
   answers:[
    {say:'Neunzig. Ich zähle.',reply:[see('Sie braucht vierundachtzig. Im Vorbeireiten hält sie dir die Uhr unter die Nase.')]},
    {say:'Frag jemand anderen.',reply:['Hab ich schon. Alle haben gesagt, ich soll dich fragen.']}]}],
 rein:[
  {lines:[
   'Nicht lachen. Das ist ein Schnürsenkel.',
   see('Es ist einer. Er hält ihren linken Zügel zusammen.'),
   'Du hast nicht zufällig einen übrig? Kriegst ihn wieder.'],
   answers:[
    {say:'Nimm meinen.',reply:['Kriegst ihn wieder. Ich habe einen Koffer, wo soll ich ihn da verstecken?']},
    {say:'Den brauche ich selbst.',reply:['Dann eben der Schnürsenkel. Wenn ich ohne Lenkung vorbeikomme, wink mal.']}]},
  {lines:[
   'Kurze Frage. Wie viele Umläufe hält ein Schnürsenkel?',
   see('Sie hält das Ende ihres linken Zügels hoch.'),
   'Das Pferd will es wissen.'],
   answers:[
    {say:'Keinen. Nimm meinen Ersatzzügel.',reply:['Am Sonntag hast du ihn wieder. An welchem, sage ich nicht.']},
    {say:'Sag’s mir hinterher.',reply:['Das hörst du dann.']}]}],
 quits:[
  {lines:[
   'Komm mal her. Nicht so, dass es alle sehen.',
   'Von der {a} zur {b} reiten sie alle {theirs}. Auf deinem sind es {yours}.',
   'Das war für den Übungssprung in {place}. Jetzt sei nicht mehr so nett zu mir, ich kann mir das nicht leisten.']},
  {lines:[
   'Von der {a} zur {b} sind es auf deinem {yours}, nicht {theirs}. Ich bin es abgegangen, während du gefrühstückt hast.',
   'Damit sind wir quitt wegen {place}.',
   'Sind die Stiefel neu?']},
  {lines:[
   'Von der {a} zur {b} nimmst du {yours}. Die anderen nehmen {theirs}, lass sie.',
   'So. Das war für den Zügel.',
   see('Sie schaut auf den Zügel in ihrer Hand. Es ist deiner.'),
   'Nein, stimmt, den Zügel habe ich ja noch.']},
  {lines:[
   'Heute wollte ich dir deinen Zügel wiedergeben.',
   see('Er ist an ihrer Trense. Sie hat ihn geputzt.'),
   'Nimm lieber das: von der {a} zur {b} {yours} Galoppsprünge, egal, was die anderen machen.']}],
 gloves:[
  {lines:[
   see('Luana dreht einen Handschuh auf links. Da ist kein Platz mehr.'),
   'Der {nth}. Einer im Jahr geht für dich drauf.',
   'Ich schmeiße sie nicht weg. Falls mal einer nachrechnen will.']},
  {lines:[
   'Ich habe immer noch nur den einen Koffer.',
   see('Es ist ein neuer. Alle Rollen sind noch dran.'),
   'Ja gut, er ist neu. Sag’s dem alten nicht.']}]
}
