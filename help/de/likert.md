# Optionentabelle

## Wofür die Optionentabelle da ist

Eine Optionentabelle stellt mehrere Aussagen mit denselben Antwortmöglichkeiten zusammen (Complex Multiple Choice). Die
Aussagen stehen in den Zeilen, die Optionen in den Spalten; in jeder Zeile wird genau eine Option gewählt.

Im einfachen Modus entsteht sie mit dem *Assistent: CMC*. Im Erweiterten Modus steht sie außerdem einzeln in der Gruppe
*Auswahl*.

## So sieht sie aus

![Der Assistent für CMC](likert-assistant.png "Der Assistent: CMC mit zwei Optionen und zwei Zeilen.")

Im Assistenten werden die Frage, ein optionaler Satzanfang, die Optionen (Spalten) und die Zeilen eingetragen. Optionen
und Zeilen können statt Text auch ein Bild zeigen.

Jede Zeile ist ein eigenes Eingabeelement mit eigener ID. Im Eigenschaftenfeld der Tabelle öffnet der
Schraubenschlüssel neben einer Zeile ihren Dialog.

![Der Dialog einer Zeile](likert-row-dialog.png "Der Dialog einer Zeile: ihr Text, ihre ID, Schreibschutz und Vorbelegung.")

## Einstellungen

### Im einfachen Modus

- *Beschriftung*: ein Text über der Tabelle; der Assistent setzt hier den Satzanfang ein. *Beschriftung (sekundär)*:
  der Text oben in der ersten Spalte, in der Zeile der Optionen.
- *Optionen* (Spalten): Eine Option wird unter *Neue Option* eingetragen und mit dem Plus übernommen; das Bildsymbol
  daneben öffnet den Dialog einer neuen Option mit Bild, angelegt wird sie mit *Speichern*. Der Schraubenschlüssel öffnet den Dialog der Option mit ihrem Text und *Bild
  laden*, *Bild entfernen*, *Bild verkleinern* und *Bildposition* (*oberhalb*, *unterhalb*, *links* oder *rechts* vom
  Text; eine Option aus dem Bildsymbol beginnt mit *links*, eine aus dem Plus mit *oberhalb*). Das Kreuz entfernt eine
  Option, Ziehen verschiebt sie.
- *Zeilen*: ebenso unter *Neue Zeile*, mit Plus, Bildsymbol, Kreuz und Ziehen; der Schraubenschlüssel öffnet den
  Dialog der Zeile. Die Zeilen stehen nur da, wenn eine einzelne Optionentabelle gewählt ist.
- *Anteil der ersten Spalte*: wie viele Male so breit die erste Spalte ist wie die Spalte einer Option; einzeln
  angelegt zunächst 5, vom Assistenten 3.
- *Maximalbreite setzen* mit *Maximalbreite* und *Bild verkleinern*, wie im [Eigenschaftenfeld](properties-panel.html)
  beschrieben.

Der Dialog einer Zeile enthält:

- ihren Text, auf Wunsch mit einem Bild: *Bild laden*, *Bild entfernen*, *Bild verkleinern* und *Bildposition* wie
  bei den Optionen. Eine im Eigenschaftenfeld angelegte Zeile beginnt mit *oberhalb*, eine Zeile mit Bild aus dem
  Assistenten mit *links*.
- *ID*: der Name, unter dem die Kodierung die Antwort der Zeile findet.
- *Schreibschutz*: In der Zeile lässt sich nichts wählen.
- *Vorbelegung*: die Option, die in der Zeile zu Beginn gewählt ist; zunächst *undefiniert*, also keine. Sie gehört zu
  ihrer Option: Wird die Option verschoben, wandert die Vorbelegung mit; wird sie entfernt, entfällt die Vorbelegung.
- *Vertikale Knopfausrichtung*: wo die Knöpfe neben einem mehrzeiligen Text stehen, *an der ersten Zeile* oder
  *zentriert* (zunächst).

### Zusätzlich im Erweiterten Modus

- *Haftende Kopfzeile*: Beim Blättern einer langen Tabelle bleibt die Zeile mit den Optionen stehen. Der Assistent
  schaltet sie ein.
- *Relevant für "Presentation Complete"*, wie im [Eigenschaftenfeld](properties-panel.html) beschrieben.
- *Position & Maße* wie im [Eigenschaftenfeld](properties-panel.html); unten hat die Tabelle zunächst 35 Bildpunkte
  *Abstand*.
- *Gestaltung*: *Zeilenfärbung* (zunächst an) färbt die erste, dritte, fünfte … Zeile in der *Zeilenfarbe* (zunächst
  `#c9e0e0`); mit *Färbung erster Zeile* bekommt die erste Zeile die *Farbe erster Zeile* (zunächst `#c7f3d0`). Jede
  der beiden Farben lässt sich nur mit ihrem Haken ändern. Dazu *Hintergrundfarbe* (zunächst `white`),
  *Schriftfarbe*, *Schriftgröße*, *Zeilenhöhe* (für die Zeilen) sowie *Fett*, *Kursiv* und *Unterstrichen*.

## Was die Kodierung bekommt

Jede Zeile liefert eine eigene Variable unter ihrer ID: die Nummer der in ihr gewählten Option, gezählt ab 1. Die
Tabelle selbst liefert keinen Wert.

## Typische Fehler

- **IDs der Zeilen nicht vergeben.** Neue Zeilen heißen nach ihrem Typ und werden durchgezählt. Eine sprechende ID je
  Zeile, vergeben bevor die Kodierung angelegt wird, macht die Kodierung lesbar.
- **Optionen nach dem Anlegen der Kodierung umsortiert oder gelöscht.** Die Kodierung bekommt die Nummer der Spalte;
  nach einer Änderung bedeutet sie eine andere Antwort, in jeder Zeile.
- **Eine Zeile gelöscht und neu angelegt.** Die neue Zeile bekommt eine neue ID, und ihre Kodierung im Studio findet
  sie nicht mehr.
