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

## Wichtige Einstellungen

### Im einfachen Modus

- An der Tabelle: die *Optionen* (Spalten) und die *Zeilen*, dazu die Beschriftung der Tabelle und ihrer ersten
  Spalte und das Breitenverhältnis der ersten Spalte zu den übrigen.
- An jeder Zeile, in ihrem Dialog: der Text, die *ID*, *Schreibschutz*, die *Vorbelegung* und die vertikale
  Ausrichtung ihrer Knöpfe.

### Zusätzlich im Erweiterten Modus

- *Haftende Kopfzeile*: Beim Blättern einer langen Tabelle bleibt die Zeile mit den Optionen stehen.
- Die Reiter für Position, Größe und Gestaltung.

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
