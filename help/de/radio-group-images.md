# Optionsfelder mit Bild

## Wofür die Optionsfelder mit Bild da sind

Sie arbeiten wie die [Optionsfelder](radio.html): Von mehreren Optionen wird genau eine gewählt. Jede Option zeigt
dabei ein Bild, auf Wunsch mit Text darunter, und die Optionen stehen in Zeilen nebeneinander.

Im einfachen Modus entstehen sie mit dem *Assistent: MC* im Reiter *Bilder*. Im Erweiterten Modus stehen sie außerdem
einzeln in der Gruppe *Auswahl*.

## So sehen sie aus

![Der Assistent für MC mit Bildern](radio-group-images-assistant.png "Der Reiter Bilder des Assistenten mit drei Optionen, jede mit einem Bild.")

Eine Option mit Bild wird mit dem Bildsymbol neben *Neue Option* angelegt. Der Dialog nimmt einen Text und mit
*Bild laden* ein Bild auf.

## Wichtige Einstellungen

### Im einfachen Modus

- *Bilder je Zeile* im Assistenten, im Eigenschaftenfeld *Elemente je Zeile begrenzen* mit *Anzahl der Elemente*: wie
  viele Optionen nebeneinander stehen.
- Alles Weitere wie bei den [Optionsfeldern](radio.html): *ID*, *Beschriftung*, *Schreibschutz*, *Vorbelegung* und
  *Optionen*.

### Zusätzlich im Erweiterten Modus

- *Pflichtfeld* mit *Warnmeldung*.
- Die Reiter für Position und Größe.

## Was die Kodierung bekommt

Wie bei den Optionsfeldern: die Nummer der gewählten Option, gezählt ab 1. Als Beschriftung der Werte dient der Text
der Option; eine Option ohne Text ist in der Kodierung nur an ihrer Nummer zu erkennen.

## Typische Fehler

- **Optionen ohne Text.** In der Kodierung sind sie dann nur Nummern. Ein kurzer Text unter dem Bild hilft beim
  Kodieren, auch wenn die Testpersonen ihn nicht bräuchten.
- **Große Bilder.** Jedes Bild wird mit der Aufgabe gespeichert und geladen. Beim Hochladen lässt sich ein Bild
  verkleinern; das hält die Aufgabe klein.
- **Optionen nach dem Anlegen der Kodierung umsortiert oder gelöscht.** Wie bei den Optionsfeldern bedeutet dieselbe
  Nummer dann eine andere Antwort.
