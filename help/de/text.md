# Text

## Wofür der Text da ist

Ein Text bringt Aufgabenstellungen, Lesetexte und Hinweise auf die Seite. Er kann gestaltet werden wie in einer
Textverarbeitung, und auf Wunsch markiert die Testperson darin Stellen.

Im einfachen Modus steht *Text* in der Gruppe *Medium*. Die meisten Assistenten legen ihre Frage als Text an; der
*Assistent: Stimulus* legt mit *Lesestimulus* einen Lesetext mit *Quelle* an und erlaubt mit *Markieren zur
Texterschließung erlauben* das Markieren. Im Erweiterten Modus steht *Text* in der Gruppe *Medium* der Elemente.

## So sieht er aus

![Das Eigenschaftenfeld eines Texts](text-editor.png "Die Einstellungen eines Texts im einfachen Modus.")

## Einstellungen

### Im einfachen Modus

- *Text*: Mit *Text bearbeiten* (Stift) oder einem Klick auf den Text darüber wird ein Fenster geöffnet, in dem der
  Text geschrieben und gestaltet wird (siehe [Texte bearbeiten](text-editing.html)).
- *Anzahl der Spalten*: Der Text läuft in mehreren Spalten wie in einer Zeitung; zunächst 1.
- *Markierung*: Mit *Gelb*, *Türkis* und *Orange* darf die Testperson Stellen in diesen Farben markieren; die Farben
  stehen in einer Leiste über dem Text. Der *Markierungsmodus* bestimmt, was eine Markierung erfasst: eine freie
  *Auswahl*, ein ganzes *Wort* oder einen *Bereich* von Wörtern. *Textmarkierungen* verbindet den Text mit einer
  [Textmarkierung](marking-panel.html), deren Knöpfe die Farben anbieten.
- *Maximalbreite setzen*, wie im [Eigenschaftenfeld](properties-panel.html) beschrieben.

### Zusätzlich im Erweiterten Modus

- *Farbauswahl-Popup*, nur im *Markierungsmodus* *Auswahl*: Ist in der Leiste keine Farbe gewählt, erscheinen die
  Farben nach dem Auswählen einer Stelle zusätzlich direkt an ihr.
- *Relevant für "Presentation Complete"*, wie im [Eigenschaftenfeld](properties-panel.html) beschrieben.
- *Position & Maße* wie im [Eigenschaftenfeld](properties-panel.html); unten zunächst 10 Bildpunkte *Abstand*.
- *Gestaltung*: *Hintergrundfarbe*, *Schriftfarbe*, *Schriftgröße*, *Zeilenhöhe*, *Fett*, *Kursiv* und
  *Unterstrichen* für den ganzen Text, wie im [Eigenschaftenfeld](properties-panel.html).

## Was die Kodierung bekommt

Ein Text ohne Markierung liefert keinen Wert. Darf markiert werden, bekommt die Kodierung unter der ID eine Liste der
markierten Stellen, je Stelle Anfang, Ende und Farbe.

## Typische Fehler

- **Den Text nach dem Anlegen der Kodierung geändert.** Anfang und Ende einer Markierung zählen im Text. Ein
  eingefügtes Wort verschiebt alle Stellen dahinter, und die Kodierung muss angepasst werden.
- **Markieren erlaubt, aber nicht gemeint.** Eine erlaubte Farbe macht den Text zu einer Antwort. Für reine
  Lesetexte bleiben die Farben aus.
