import {see,type Texts} from '../text'
// Ganze Sätze, für einen Stall etwas zu förmlich. Nennt einen Preis, ohne die
// Stimme zu senken. Fragt genau und merkt sich die Antwort. Trifft man ihn,
// wird er noch genauer.
export const valentin:Texts={
 price:[
  {lines:[
   'Ich habe dieses Jahr {count} Ergebnisse von {horse} gelesen. Ich möchte {ihn} kaufen.',
   'Ich würde {money} zahlen. Das ist mehr, als {er} wert ist. Das ist mir bewusst.',
   'Du kannst bis Sonntag darüber nachdenken.'],
   answers:[
    {say:'Du kannst {ihn} haben.',reply:['Danke. Ich lasse {ihn} am Montag vor sieben abholen.','Früh ist es für alle leichter.']},
    {say:'Nein. {Er} ist noch nicht fertig.',reply:[see('Er zieht die Handschuhe wieder an, einen Finger nach dem anderen.'),'Das ist ein Grund. Meistens nennt man mir eine Zahl.']},
    {say:'Kauft dein Vater die im Dutzend?',reply:[see('Er rückt seine Manschette gerade. Sie war gerade.'),'Er hat mich noch nie gefragt, wie sie heißen.']}]},
  {lines:[
   'Ich möchte dir ein Angebot für {horse} machen. Du sollst es von mir hören und nicht von deinem Pfleger.',
   '{Money}.',
   see('Er senkt die Stimme nicht. Zwei Leute drehen sich um.')],
   answers:[
    {say:'Gut. {Er} gehört dir.',reply:['Dann schicke ich den Lkw um sieben und nicht um sechs.','Du wirst dich verabschieden wollen.']},
    {say:'{Er} bleibt hier. Ich will sehen, wie weit {er} kommt.',reply:['Ich auch. Deshalb habe ich gefragt.']},
    {say:'Bei dir hat alles einen Preis.',reply:['Ja. Man erfährt dadurch selten, was etwas wert ist.']}]}],
 question:[
  {lines:[
   'Für {horse} würde ich {money} zahlen. Bevor du antwortest, möchte ich dich eines fragen.',
   'Bleibt {er} stehen?'],
   answers:[
    {say:'Ja. Am Wasser. Bisher {times}.',reply:['Dann sind es {less}.','Zu diesem Preis habe ich {ihn} lieber als zu dem anderen.']},
    {say:'Jedes Pferd bleibt mal stehen.',reply:['Aha.',see('Er schreibt es auf. Dafür braucht er länger als du für den Satz.')]},
    {say:'{Er} ist nicht zu verkaufen.',reply:['Dann war die Frage kostenlos.']}]},
  {lines:[
   '{Money} für {horse}. {Sein}e Ergebnisse habe ich. Sie sagen mir nicht alles.',
   'Was würdest du an meiner Stelle fragen?'],
   answers:[
    {say:'Ob {er} übers Wasser geht. Tut {er} nicht.',reply:[see('Er steckt den Bleistift ein.'),'Dann {less}. Und ich weiß, worauf ich mich einlasse.']},
    {say:'Ob {er} gut frisst. Tut {er}.',reply:['Aha.','Ich schreibe auf, dass du das gesagt hast.']},
    {say:'Ob {er} zu verkaufen ist. Ist {er} nicht.',reply:['Damit hätte ich anfangen sollen.']}]}],
 corrected:[
  {lines:[
   '{When} habe ich dir {money} für {horse} geboten.',
   'Seitdem hat {er} {wins} gewonnen. Heute müsste ich {less} sagen.',
   'Ich sage es nicht. Du solltest nur wissen, dass ich es ausgerechnet habe.']},
  {lines:[
   'Ich habe dir {when} {money} für {horse} geboten. Du hast Nein gesagt.',
   'Ich habe meine Notizen berichtigt.',
   see('Er zeigt dir die Seite. Durch die alte Zahl geht ein sauberer Strich.')]},
  {lines:[
   '{When} habe ich dir {money} für {horse} geboten.',
   'Heute wären es {less}. Ich erwähne es, weil es sonst niemand tut.',
   'Ich glaube nicht, dass du dich geirrt hast.']},
  {lines:[
   'In meinem Buch stehst du noch mit {money}, für {horse}. Das war {when}.',
   'Ich streiche es nicht durch. Es war ein ordentliches Angebot und die bessere Antwort.']}],
 ditch:[
  {lines:[
   '{Horse} geht nicht übers Wasser. Ich hatte dich gefragt.',
   'Bitte schreib mir auf, was ich sonst noch hätte fragen sollen.',
   see('Der Brief ist getippt. Die Unterschrift ist von Hand und sehr klein.')]},
  {lines:[
   'Ich habe dich nach {horse} gefragt, und du hast mir geantwortet.',
   'Das Wasser habe ich inzwischen selbst kennengelernt. Es hat mich ein Paar Stiefel und einen Vormittag gekostet.',
   'Gibt es noch etwas?']},
  {lines:[
   'Du hast mir das mit dem Wasser gesagt, also haben wir zu Hause einen Graben ausgehoben.',
   'Ich stehe jeden Morgen mit einem Eimer Möhren darin. Mein Pfleger findet das merkwürdig.',
   '{Horse} findet es jeden Tag weniger merkwürdig.']},
  {lines:[
   'Ich habe für {horse} einen Graben ausheben lassen, zwei Meter mal einen.',
   'Ohne dich hätte ich am zehnten Tag nicht gewusst, warum wir am ersten gestürzt sind.',
   'Dafür wollte ich mich schriftlich bedanken.']}],
 sixoclock:[
  {lines:[
   '{Horse} geht es gut. Ich dachte, du möchtest es wissen und fragst nicht.',
   'Jeden Morgen um sechs schaut {er} über die Tür.',
   'Wer ist bei euch um sechs gekommen?']},
  {lines:[
   '{Horse} frisst nicht, solange jemand zusieht. War das bei dir auch so?',
   see('Du sagst ihm, dass es so war. Er schreibt es auf.'),
   'Danke. Ich hatte gedacht, es liegt an mir.']}],
 list:[
  {lines:[
   'Du bist jetzt unter den ersten {rank}. Ich habe mich selbst gesucht und kam an dir vorbei.',
   'Ab ungefähr hundert wird man erkannt. Das ist nicht immer angenehm.']},
  {lines:[
   'Unter den ersten {rank}. Das Büro meines Vaters schneidet mir die Liste aus, jeden Montag.',
   'Diese Woche haben sie auch dich unterstrichen. Darum gebeten habe ich nicht.']}],
 looked:[
  {lines:[
   'Ich habe {horse} gekauft. Der Verkäufer hat dreimal erwähnt, dass du auch da warst.',
   'Ich vermute, es wurde jedes Mal teurer.',
   'Ich habe es bezahlt. Nun wüsste ich gern, was du gesehen hast.']},
  {lines:[
   'Du hast dir {horse} angesehen, und ich habe {ihn} gekauft. Mein Vater nennt das Arbeitsteilung.',
   see('Valentin knöpft einen Knopf zu, der schon zu war.'),
   'Freundlich war es wohl nicht gemeint. Weder für dich noch für mich.']},
  {lines:[
   '{Horse} beißt, auf der linken Seite. Wusstest du das?',
   see('Du wusstest es nicht.'),
   'Dann haben wir beide etwas gelernt, und ich habe dafür bezahlt.']}],
 centimetres:[
  {lines:[
   '{Gap}.',
   'Bei deinem Tempo sind das {cm} Zentimeter. Ich habe es ausgerechnet.',
   'Ich wüsste gern, wo ich sie gelassen habe.']},
  {lines:[
   'Glückwunsch. {Horse} war besser als meins, um {gap}.',
   see('Er faltet einen Handschuh in den anderen.'),
   'Meins war deutlich teurer. Ich sage es, bevor es die anderen tun.']}],
 notforsale:[
  {lines:[
   'Mein Vater hat gefragt, was {horse} bringen würde. {Er} ist {age}.',
   'Ich habe gesagt, {er} sei nicht zu verkaufen.',
   'Das hatte ich noch nie gesagt. Es war ganz angenehm.']},
  {lines:[
   '{Horse} hat jetzt die Box an der Tür, wegen sechs Uhr.',
   'Mein Pfleger hat gefragt, warum. Ich habe gesagt, es gehe um die Belüftung.']}]
}
