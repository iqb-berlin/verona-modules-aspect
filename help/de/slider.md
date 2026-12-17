# Schieberegler

## Wofür der Schieberegler da ist

Mit einem Schieberegler wird eine ganze Zahl zwischen einem Minimal- und einem Maximalwert eingestellt, indem der Knopf
auf dem Balken verschoben wird.

Den Schieberegler gibt es nur im Erweiterten Modus, in der Gruppe *Auswahl*.

## So sieht er aus

![Ein Schieberegler auf der Seite](slider-section.png "Ein Schieberegler von 0 bis 40, mit Start- und Endwert.")

![Das Eigenschaftenfeld des Schiebereglers](slider-editor.png "Die Einstellungen des Schiebereglers.")

## Einstellungen

### Im einfachen Modus

Ein vorhandener Schieberegler zeigt im einfachen Modus:

- *ID*: der Name, unter dem die Kodierung die Antwort findet.
- *Beschriftung*: ein Text über dem Regler; zunächst leer.
- *Schreibschutz*: Der Knopf lässt sich nicht verschieben.
- *Minimalwert* und *Maximalwert*: die kleinste und die größte einstellbare Zahl, zunächst 0 und 100.
- *Vorbelegung*: die Zahl, auf der der Knopf zu Beginn steht; zunächst leer.
- *Maximalbreite setzen* mit *Maximalbreite*, wie im [Eigenschaftenfeld](properties-panel.html) beschrieben.

### Zusätzlich im Erweiterten Modus

- *Zeige Start- und Endwert*: *Minimalwert* und *Maximalwert* stehen an den Enden des Balkens; zunächst an.
- *Zahlenstrahl-Modus*: Der Balken wird als Zahlenstrahl mit Pfeilspitze und Marken an beiden Enden gezeichnet, der
  Knopf als schmales Rechteck.
- *Zeige gewählten Wert*: Beim Verschieben zeigt der Knopf die eingestellte Zahl.
- *Pflichtfeld* mit *Warnmeldung* und *Relevant für "Presentation Complete"*, wie im
  [Eigenschaftenfeld](properties-panel.html) beschrieben. Ein Schieberegler mit *Pflichtfeld* gilt erst als
  beantwortet, wenn er über dem *Minimalwert* steht; der Minimalwert selbst zählt nicht als Antwort.
- *Position & Maße* wie im [Eigenschaftenfeld](properties-panel.html).
- *Gestaltung*: *Hintergrundfarbe*, *Schriftfarbe*, *Schriftgröße*, *Zeilenhöhe* sowie *Fett*, *Kursiv* und
  *Unterstrichen*, für die Beschriftung und die Zahlen an den Enden.

## Was die Kodierung bekommt

Eine Variable unter der ID: die eingestellte ganze Zahl. Ohne *Vorbelegung* ist die Variable leer, bis der Regler
bewegt wurde; mit Vorbelegung meldet der Player deren Wert, bis die Testperson ihn ändert.

## Typische Fehler

- **Die Vorbelegung als Antwort gewertet.** Mit Vorbelegung steht schon vor jeder Bearbeitung eine Zahl in der
  Variablen. Ob die Testperson den Regler bewegt hat, zeigt erst der Status der Variablen.
- **Minimal- und Maximalwert nach der Kodierung geändert.** Die Kodierung kennt die möglichen Werte aus diesen Grenzen;
  nach einer Änderung muss sie angepasst werden.
