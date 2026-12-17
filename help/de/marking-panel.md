# Textmarkierung

## Wofür die Textmarkierung da ist

Eine Textmarkierung ist eine Leiste mit Farbknöpfen. Mit ihnen markiert die Testperson Stellen in einem oder mehreren
[Texten](text.html), die mit der Leiste verbunden sind.

Im einfachen Modus entsteht sie mit dem *Assistent: Markieren*. Er nimmt die Frage, verbindet unter *Verfügbare
Textelemente* einen Text auf der Seite und fragt nach dem *Markiermodus*: *wortweise* oder *bereichsweise*. *Bild mit
Hilfstext anfügen* (vorbelegt) setzt ein Hilfe-Symbol daneben, das erklärt, wie markiert wird. Im Erweiterten Modus steht *Textmarkierung* in der Gruppe
*Sonstige*.

## So sieht sie aus

![Der Assistent für das Markieren](marking-panel-assistant.png "Der Assistent: Markieren mit Frage, verbundenem Text und dem Modus wortweise.")

![Der Abschnitt mit der Leiste](marking-panel-section.png "Frage, Hilfe-Symbol und Textmarkierung, wie der Assistent sie anlegt; der Text, in dem markiert wird, steht schon auf der Seite.")

## Einstellungen

### Im einfachen Modus

- *Markierung* unter der Überschrift *Fernsteuerung*: welche Farben die Leiste anbietet, *Gelb*, *Türkis* und *Orange*; zunächst nur *Gelb*.
- Mit welchen Texten die Leiste verbunden ist, steht beim [Text](text.html) unter *Textmarkierungen*; dort steht auch
  der *Markierungsmodus*.
- *Maximalbreite setzen*, wie im [Eigenschaftenfeld](properties-panel.html) beschrieben.

### Zusätzlich im Erweiterten Modus

- *Relevant für "Presentation Complete"*, wie im [Eigenschaftenfeld](properties-panel.html) beschrieben.
- *Position & Maße* wie im [Eigenschaftenfeld](properties-panel.html); unten zunächst 10 Bildpunkte *Abstand*.
- Einen Reiter *Gestaltung* hat die Textmarkierung nicht.

## Was die Kodierung bekommt

Die Textmarkierung selbst liefert keinen Wert. Die Markierungen bekommt der verbundene [Text](text.html): eine Liste
der markierten Stellen unter seiner ID.

## Typische Fehler

- **Keinen Text verbunden.** Eine Leiste ohne verbundenen Text markiert nichts.
- **Den Text nach dem Anlegen der Kodierung geändert.** Die Stellen zählen im Text; siehe [Text](text.html).
