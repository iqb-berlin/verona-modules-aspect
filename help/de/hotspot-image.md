# Bildbereiche

## Wofür die Bildbereiche da sind

Auf einem Bild liegen Bereiche, die die Testperson anklickt. Ein angeklickter Bereich ist gewählt, ein zweiter Klick
nimmt die Wahl zurück. Mehrere Bereiche können zugleich gewählt sein.

Die Bildbereiche gibt es nur im Erweiterten Modus, in der Gruppe *Auswahl*. Beim Anlegen wird zuerst das Bild geladen.

## So sehen sie aus

![Bildbereiche auf der Seite](hotspot-image-section.png "Ein Bild mit zwei Bereichen, einem Rechteck und einer Ellipse. Im Editor sind die Bereiche sichtbar.")

![Das Eigenschaftenfeld der Bildbereiche](hotspot-image-editor.png "Die Einstellungen der Bildbereiche mit der Liste der Bereiche.")

Unter *Bereiche* wird mit dem Plus ein Bereich angelegt und mit dem Schraubenschlüssel bearbeitet.

## Wichtige Einstellungen

### Im einfachen Modus

Vorhandene Bildbereiche zeigen im einfachen Modus *ID*, *Schreibschutz*, das Bild und die Liste der *Bereiche*.

Jeder Bereich hat in seinem Dialog:

- *Abstand von oben*, *Abstand von links*, *Bereichsbreite* und *Bereichshöhe*, in Pixeln auf dem Bild.
- *Bereichsform*: Rechteck, Ellipse oder Dreieck, dazu eine *Drehung*.
- *Rahmenbreite* und *Füllfarbe (bei Aktivierung)*.
- *Aktivierter Bereich*: Der Bereich ist zu Beginn gewählt.
- *Schreibgeschützt*: Der Bereich lässt sich nicht anklicken.

### Zusätzlich im Erweiterten Modus

- *Pflichtfeld* mit *Warnmeldung*.
- Die Reiter für Position und Größe.

## Was die Kodierung bekommt

Eine Variable unter der ID mit einem Wert je Bereich, in der Reihenfolge der Liste: wahr (gewählt) oder falsch. Die
Werte sind in der Kodierung nach Form und Nummer der Bereiche beschriftet, etwa „Rectangle(0)“ für das erste Rechteck.

## Typische Fehler

- **Bereiche nach dem Anlegen der Kodierung gelöscht oder neu angelegt.** Die Kodierung kennt die Bereiche an ihrer
  Stelle in der Liste; danach verschieben sich die Werte.
- **Ein Bild ersetzt, ohne die Bereiche anzupassen.** Die Bereiche liegen in Pixeln auf dem Bild. Hat das neue Bild
  andere Maße oder einen anderen Inhalt, liegen sie an der falschen Stelle.
