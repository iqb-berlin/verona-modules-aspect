# Schieberegler

## Wofür der Schieberegler da ist

Mit einem Schieberegler wird eine ganze Zahl zwischen einem Minimal- und einem Maximalwert eingestellt, indem der Knopf
auf dem Balken verschoben wird.

Den Schieberegler gibt es nur im Erweiterten Modus, in der Gruppe *Auswahl*.

## So sieht er aus

![Ein Schieberegler auf der Seite](slider-section.png "Ein Schieberegler von 0 bis 40, mit Start- und Endwert.")

![Das Eigenschaftenfeld des Schiebereglers](slider-editor.png "Die Einstellungen des Schiebereglers.")

## Wichtige Einstellungen

### Im einfachen Modus

Ein vorhandener Schieberegler zeigt im einfachen Modus *ID*, *Beschriftung*, *Schreibschutz*, *Minimalwert*,
*Maximalwert* und *Vorbelegung*.

### Zusätzlich im Erweiterten Modus

- *Zeige Start- und Endwert*: die beiden Grenzen an den Enden des Balkens.
- *Zahlenstrahl-Modus*: Der Balken wird als Zahlenstrahl gezeichnet.
- *Zeige gewählten Wert*: Die eingestellte Zahl steht am Knopf.
- *Pflichtfeld* mit *Warnmeldung*.
- Die Reiter für Position, Größe und Gestaltung.

## Was die Kodierung bekommt

Eine Variable unter der ID: die eingestellte ganze Zahl. Ohne *Vorbelegung* ist die Variable leer, bis der Regler
bewegt wurde; mit Vorbelegung meldet der Player deren Wert, bis die Testperson ihn ändert.

## Typische Fehler

- **Die Vorbelegung als Antwort gewertet.** Mit Vorbelegung steht schon vor jeder Bearbeitung eine Zahl in der
  Variablen. Ob die Testperson den Regler bewegt hat, zeigt erst der Status der Variablen.
- **Minimal- und Maximalwert nach der Kodierung geändert.** Die Kodierung kennt die möglichen Werte aus diesen Grenzen;
  nach einer Änderung muss sie angepasst werden.
