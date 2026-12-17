# Formelfeld

## Wofür das Formelfeld da ist

In ein Formelfeld wird eine Formel eingegeben, etwa ein Bruch, eine Potenz oder eine Gleichung. Dafür bringt der Player
eine Formeltastatur mit, deren Reiter die Formeleingabelayouts des Felds bestimmen. Gespeichert wird die Antwort als
LaTeX, der Schreibweise für Formeln.

Im einfachen Modus entsteht ein Formelfeld mit dem *Assistent: Antwortfeld(er)*: Unter *Antwortfeldgröße* bleibt
*Einzeilig* gewählt, und unter *Formeleingabe* wird *Formeleingabefelder verwenden* eingeschaltet. Mit *Mehrzeilig*
entsteht stattdessen ein Formelbereich, in dem Text und Formeln gemischt stehen. Die Frage legt der Assistent als
eigenen Text über das Feld.

Im Erweiterten Modus steht das Formelfeld außerdem einzeln in der Elementleiste in der Gruppe *Eingabe*. Wird die Maus
über *Formel* gehalten, teilt sich der Knopf in *Feld* und *Bereich*: *Feld* legt ein Formelfeld an, *Bereich* einen
Formelbereich.

## So sieht es aus

![Der Assistent für Antwortfelder](math-field-assistant.png "Der Assistent: Antwortfeld(er), nach unten gescrollt. Einzeilig ist gewählt und Formeleingabefelder verwenden eingeschaltet; darüber steht die Frage.")

![Die Einstellungen eines Formelfelds im einfachen Modus](math-field-editor.png "Das Eigenschaftenfeld des Formelfelds im einfachen Modus. Eingabemodus änderbar ist eingeschaltet, deshalb lässt sich Mehrzeilig wählen.")

![Die Auswahl der Formeleingabelayouts im Erweiterten Modus](math-field-layouts.png "Im Erweiterten Modus kommen die Formeleingabelayouts hinzu, aus denen die Reiter der Formeltastatur entstehen.")

Die Formeltastatur erscheint erst im Player, sobald das Feld angetippt oder angeklickt wird, auf jedem Gerät. Zu sehen
ist sie deshalb auch in der Vorschau des Studios. Eingabehilfe und Bildschirmtastatur für Text hat das Formelfeld
nicht (siehe [Eingabehilfen und Tastaturen](input-assistance.html)).

![Das Formelfeld im Player mit geöffneter Tastatur](math-field-player.png "Im Player: über dem Feld die Beschriftung und der Umschalter, unten die Tastatur mit den Reitern 123, ∞π%, abc und αβγ.")

## Einstellungen

### Im einfachen Modus

- ***Eingabemodus änderbar*:** Über dem Feld erscheint ein Umschalter zwischen *Formel* und *Text*. Im Textmodus wird
  normaler Text geschrieben, etwa eine Begründung. Ausgeschaltet bleibt das Feld immer im Formelmodus.
- ***Mehrzeilig*:** Im Textmodus beginnt die Eingabetaste eine neue Zeile, und langer Text bricht um. Eine Formel bleibt
  auf einer Zeile. Die Einstellung lässt sich nur zusammen mit *Eingabemodus änderbar* wählen; wird der Eingabemodus
  wieder fest, geht *Mehrzeilig* mit aus.
- ***Dynamische Zeilen***, ***Zeilen*** und ***Erwartete Zeichenanzahl***, nur mit *Mehrzeilig*: die Höhe des Felds,
  wie beim [Eingabebereich](text-area.html). *Dynamische Zeilen* ist zunächst eingeschaltet; dann ergibt sich die
  Höhe aus *Erwartete Zeichenanzahl* (zunächst 135) und der Breite des Felds. Ausgeschaltet legt *Zeilen* (zunächst 3)
  sie fest. Zeilen mit Brüchen sind höher, meist anderthalb Zeilen, wie der Hinweis unter dem Wert sagt. Was nicht
  hineinpasst, wird im Feld gescrollt.
- ***Vorbelegung*:** eine Formel, die beim Öffnen schon im Feld steht. Sie wird in einem eigenen kleinen Formelfeld
  eingegeben; mit dem Symbol `<>` daneben ist auch ihr LaTeX zu sehen.
- ***Beschriftung***: ein Text über dem Feld. Ein Feld aus dem Assistenten hat keine Beschriftung, weil die Frage
  darüber steht.
- ***Schreibschutz*** und ***Maximalbreite setzen***: wie im [Eigenschaftenfeld](properties-panel.html) beschrieben.

Die Reiter der Formeltastatur lassen sich im einfachen Modus nicht ändern. Ein neues Formelfeld hat Mathematik,
Mathematische Symbole, Lateinische und Griechische Buchstaben.

### Zusätzlich im Erweiterten Modus

- ***Pflichtfeld*** mit ***Warnmeldung*** und ***Relevant für "Presentation Complete"***: wie im
  [Eigenschaftenfeld](properties-panel.html) beschrieben.
- ***Automatische Höhenanpassung***, nur mit *Mehrzeilig* und ohne *Dynamische Zeilen*: Das Feld wächst mit dem
  Inhalt; *Zeilen* gibt die Höhe zu Beginn. *Dynamische Zeilen* lässt sich dann erst wieder einschalten, wenn sie aus
  ist.
- ***Formeleingabelayouts auswählen*:** welche Reiter die Formeltastatur hat. Zur Wahl stehen *Mathematik*,
  *Mathematische Symbole*, *Physik*, *Lateinische Buchstaben*, *Deutsche Buchstaben* und *Griechische Buchstaben*.
  Vorgegeben sind die vier aus dem einfachen Modus. *Deutsche Buchstaben* bringen die Umlaute und ß mit. Zu zwei
  ungünstigen Kombinationen zeigt der Editor darunter einen Hinweis: wenn bei änderbarem Eingabemodus die Buchstaben
  oder jedes Formellayout fehlen, und wenn Lateinische und Deutsche Buchstaben zugleich gewählt sind. Die Auswahl
  bleibt trotzdem möglich.
- ***Position & Maße*** wie im [Eigenschaftenfeld](properties-panel.html). Ein mehrzeiliges Feld wird mit
  *Maximalhöhe setzen* nicht höher als dieser Wert, und sein Inhalt wird darin gescrollt.
- ***Gestaltung***: *Hintergrundfarbe*, *Schriftfarbe*, *Schriftgröße*, *Zeilenhöhe* (zunächst 135), *Fett*,
  *Kursiv*, *Unterstrichen*.

## Was die Kodierung bekommt

Das Formelfeld liefert eine Variable unter seiner ID. Ihr Wert ist ein Text: die Formel in LaTeX. Ein Viertel als Bruch
kommt zum Beispiel als `\frac{1}{4}` an.

- Text, der im Textmodus geschrieben wurde, steht im LaTeX als `\text{…}`.
- Hat ein mehrzeiliges Feld mehr als eine Zeile, werden die Zeilen in `\displaylines{…}` eingefasst. Eine einzelne Zeile
  bleibt ohne diese Klammer.
- Sichtbarkeitsbedingungen vergleichen dasselbe LaTeX; mehrere Zeilen stehen dort durch Leerzeichen getrennt. Als
  beantwortet gilt das Feld, sobald es nicht leer ist.

## Typische Fehler

- **Gleiche Antwort, anderes LaTeX.** Die Kodierung vergleicht Text, nicht den Zahlenwert. Ein Viertel als Bruch und
  als Dezimalzahl sind zwei verschiedene Antworten, ebenso `x+1` und `1+x`. Jede Schreibweise, die als richtig gelten
  soll, gehört in die Kodierung.
- **Im Textmodus keine Buchstaben** (nur im Erweiterten Modus). Ist der Eingabemodus änderbar, aber weder Lateinische
  noch Deutsche Buchstaben gewählt, fehlt auf der Tastatur gerade das, was im Textmodus gebraucht wird. Auf Geräten
  ohne eigene Tastatur lässt sich dann kein Text schreiben.
- **Zwei Reiter „abc“** (nur im Erweiterten Modus). Lateinische und Deutsche Buchstaben erscheinen beide als Reiter
  „abc“. Für Antworten mit Umlauten genügen die Deutschen Buchstaben allein.
- ***Mehrzeilig* lässt sich nicht anklicken.** Die Einstellung wirkt nur im Textmodus und ist deshalb ausgegraut,
  solange *Eingabemodus änderbar* aus ist.
