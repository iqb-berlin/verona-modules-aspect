# Eingabefeld

## Wofür das Eingabefeld da ist

In ein Eingabefeld wird eine kurze Antwort in einer Zeile geschrieben: ein Wort, eine Zahl, ein kurzer Satz.

Im einfachen Modus entstehen Eingabefelder mit dem *Assistent: Antwortfeld(er)* und der *Antwortfeldgröße*
*Einzeilig*. Er legt die Frage als Text an und darunter die Felder; mit *Anzahl Antwortfelder* werden es mehrere, auf
Wunsch mit *Nummerierung*. *Länge der Antworten* bestimmt die Breite der Felder. Ein Eingabefeld gibt es außerdem in einer Zelle einer Tabelle. Im Erweiterten Modus steht
es einzeln in der Gruppe *Eingabe*. Für eine Lücke im Text gibt es das Eingabefeld des [Lückentexts](cloze.html), für
Formeln das [Formelfeld](math-field.html).

## So sieht es aus

![Der Assistent für Antwortfelder](text-field-assistant.png "Der Assistent: Antwortfeld(er) mit einer Frage und einem einzeiligen Antwortfeld.")

![Das Eigenschaftenfeld eines Eingabefelds](text-field-editor.png "Die Einstellungen eines Eingabefelds im einfachen Modus.")

## Einstellungen

### Im einfachen Modus

- *ID*: der Name, unter dem die Kodierung die Antwort findet.
- *Beschriftung*: ein Text am Feld. Der Assistent lässt sie leer und stellt die Frage als eigenen Text darüber.
- *Vorbelegung*: ein Text, der zu Beginn im Feld steht und sich ändern lässt.
- *Textausrichtung*: die Knöpfe *linksbündig* (zunächst gewählt), *zentriert* und *rechtsbündig*.
- *Schreibschutz* und *Maximalbreite setzen* wie im [Eigenschaftenfeld](properties-panel.html) beschrieben.

### Zusätzlich im Erweiterten Modus

- *Pflichtfeld* mit *Warnmeldung* und *Relevant für "Presentation Complete"* wie im
  [Eigenschaftenfeld](properties-panel.html) beschrieben.
- *Aussehen*: *Umrandet* (zunächst gewählt) zeigt das Feld mit Rahmen, *Ausgefüllt* mit einer Linie darunter.
- *Minimallänge* mit *Minimalwert Warnmeldung*: Wird das Feld mit einer kürzeren Antwort verlassen, zeigt der Player
  darunter die Warnmeldung, zunächst „Eingabe zu kurz“. 0 oder leer heißt keine Mindestlänge.
- *Maximallänge* mit *Eingabe auf Maximallänge begrenzen* und *Maximalwert Warnmeldung*: Mit dem Haken, der zunächst
  gesetzt ist, lässt sich über die Maximallänge hinaus nichts eingeben, auch nicht durch Einfügen oder Hineinziehen. Ohne ihn zeigt der
  Player bei einer längeren Antwort die Warnmeldung, zunächst „Eingabe zu lang“. 0 oder leer heißt keine Begrenzung.
- *Muster* mit *Muster Warnmeldung*: ein regulärer Ausdruck, dem die ganze Antwort entsprechen muss, etwa `[0-9]+` für
  eine ganze Zahl ohne Vorzeichen. Sonst zeigt der Player die Warnmeldung, zunächst „Eingabe entspricht nicht der
  Vorgabe“. Alternativen stehen in Klammern, etwa `(ja|nein)`: Ohne Klammern passt zu `ja|nein` jede Antwort, die mit
  „ja“ beginnt oder mit „nein“ endet.
- Verletzt die Antwort *Minimallänge*, *Maximallänge* oder *Muster*, gilt die Aufgabe nicht als vollständig
  beantwortet.
- Mit *Minimallänge* oder *Muster* gilt ein leeres Feld auch ohne *Pflichtfeld* als nicht ausgefüllt: Der Player zeigt
  dann die *Warnmeldung* von *Pflichtfeld*, zunächst „Eingabe erforderlich“. Deshalb lässt sie sich in diesem Fall auch
  ohne *Pflichtfeld* ändern.
- *Knopf zum Leeren anzeigen*: Am Ende des Felds steht ein ×, das die Antwort löscht. Bei aktivem *Schreibschutz* ist
  das × ausgegraut und löscht nichts.
- *Tastatur* und *Eingabehilfe*: eine Bildschirmtastatur für Tablets und Tasten für bestimmte Zeichen, etwa Ziffern,
  Rechenzeichen oder französische Sonderzeichen (siehe [Eingabehilfen und Tastaturen](input-assistance.html)).
- *Position & Maße* wie im [Eigenschaftenfeld](properties-panel.html).
- *Gestaltung*: *Hintergrundfarbe*, *Schriftfarbe*, *Schriftgröße*, *Zeilenhöhe* (zunächst 135), *Fett*, *Kursiv*,
  *Unterstrichen*.

## Was die Kodierung bekommt

Eine Variable unter der ID: der eingegebene Text. Mehrere Felder des Assistenten liefern je eine eigene Variable.

## Typische Fehler

- **Schreibweisen nicht bedacht.** Die Kodierung bekommt den Text so, wie er eingegeben wurde. „12,5“, „12.5“ und
  „ 12,5 “ sind verschiedene Texte; die Kodierung im Studio muss sie gleich werten, wenn sie gleich gemeint sind.
- **IDs nicht vergeben.** Der Assistent legt die Felder mit durchgezählten IDs an. Eine sprechende ID je Feld,
  vergeben bevor die Kodierung angelegt wird, macht die Kodierung lesbar.
- **Lange Antworten im Eingabefeld.** Für mehr als einen kurzen Satz ist der [Eingabebereich](text-area.html) da.
