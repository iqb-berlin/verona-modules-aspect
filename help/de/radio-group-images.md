# Optionsfelder mit Bild

## Wofür die Optionsfelder mit Bild da sind

Sie arbeiten wie die [Optionsfelder](radio.html): Von mehreren Optionen wird genau eine gewählt. Jede Option zeigt
dabei ein Bild, auf Wunsch mit Text darunter, und die Optionen stehen in Zeilen nebeneinander.

Im einfachen Modus entstehen sie mit dem *Assistent: MC* und der Wahl *Bilder*. Im Erweiterten Modus stehen sie außerdem
einzeln in der Gruppe *Auswahl*.

## So sehen sie aus

![Der Assistent für MC mit Bildern](radio-group-images-assistant.png "Der Assistent nach der Wahl Bilder, mit drei Optionen, jede mit einem Bild.")

Eine Option mit Bild wird mit dem Bildsymbol neben *Neue Option* angelegt. Der Dialog nimmt einen Text und mit
*Bild laden* ein Bild auf.

## Einstellungen

### Im einfachen Modus

- *Bilder je Zeile* im Assistenten, im Eigenschaftenfeld *Elemente je Zeile begrenzen* mit *Anzahl der Elemente*: wie
  viele Optionen nebeneinander stehen. Ohne Begrenzung stehen alle in einer Zeile.
- Wie bei den [Optionsfeldern](radio.html): *ID*, *Beschriftung*, *Schreibschutz*, *Vorbelegung* und *Optionen*.
  Der Assistent lässt die *Beschriftung* leer und stellt die Frage als eigenen Text darüber. *Ausrichtung* und
  *Vertikale Knopfausrichtung* gibt es hier nicht.
- Das Bildsymbol neben *Neue Option* (*Option mit Bild hinzufügen*) öffnet den Dialog einer neuen Option; angelegt
  wird sie mit *Speichern*. Im Dialog einer Option lädt *Bild laden* ein Bild, *Bild entfernen* nimmt es heraus, *Bild verkleinern*
  verkleinert es, und *Bildposition* stellt es *oberhalb*, *unterhalb*, *links* oder *rechts* vom Text. Eine Option aus
  dem Bildsymbol beginnt mit *links*. Eine aus *Neue Option* beginnt im Eigenschaftenfeld mit *oberhalb*; im
  Assistenten bekommt sie kein Bild.
- *Maximalbreite setzen* mit *Maximalbreite* und *Bild verkleinern*, wie im [Eigenschaftenfeld](properties-panel.html)
  beschrieben.

### Zusätzlich im Erweiterten Modus

- *Pflichtfeld* mit *Warnmeldung* und *Relevant für "Presentation Complete"*, wie im
  [Eigenschaftenfeld](properties-panel.html) beschrieben.
- *Position & Maße* wie im [Eigenschaftenfeld](properties-panel.html).
- *Gestaltung*: *Schriftfarbe*, *Schriftgröße* sowie *Fett*, *Kursiv* und *Unterstrichen* für die Texte der Optionen;
  die *Schriftgröße* gilt auch für die Beschriftung. *Hintergrundfarbe* und *Zeilenhöhe* gibt es hier nicht.

## Was die Kodierung bekommt

Wie bei den Optionsfeldern: die Nummer der gewählten Option, gezählt ab 1. Als Beschriftung der Werte dient der Text
der Option; eine Option ohne Text ist in der Kodierung nur an ihrer Nummer zu erkennen.

## Typische Fehler

- **Optionen ohne Text.** In der Kodierung sind sie dann nur Nummern. Ein kurzer Text unter dem Bild hilft beim
  Kodieren, auch wenn die Testpersonen ihn nicht bräuchten.
- **Große Bilder.** Jedes Bild wird mit der Aufgabe gespeichert und geladen. Beim Hochladen lässt sich ein Bild
  verkleinern, später mit *Bild verkleinern* im Dialog der Option; das hält die Aufgabe klein.
- **Optionen nach dem Anlegen der Kodierung umsortiert oder gelöscht.** Wie bei den Optionsfeldern bedeutet dieselbe
  Nummer dann eine andere Antwort.
