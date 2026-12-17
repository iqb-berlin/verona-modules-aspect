# Bildbereiche

## Wofür die Bildbereiche da sind

Auf einem Bild liegen Bereiche, die die Testperson anklickt. Ein angeklickter Bereich ist gewählt, ein zweiter Klick
nimmt die Wahl zurück. Mehrere Bereiche können zugleich gewählt sein.

Die Bildbereiche gibt es nur im Erweiterten Modus, in der Gruppe *Auswahl*. Beim Anlegen wird zuerst das Bild geladen.

## So sehen sie aus

![Bildbereiche auf der Seite](hotspot-image-section.png "Ein Bild mit zwei Bereichen, einem Rechteck und einer Ellipse. Im Editor sind die Bereiche sichtbar.")

![Das Eigenschaftenfeld der Bildbereiche](hotspot-image-editor.png "Die Einstellungen der Bildbereiche mit der Liste der Bereiche.")

Unter *Bereiche* wird mit dem Plus ein Bereich angelegt und mit dem Schraubenschlüssel bearbeitet.

## Einstellungen

### Im einfachen Modus

Vorhandene Bildbereiche zeigen im einfachen Modus:

- *ID*: der Name, unter dem die Kodierung die Antwort findet.
- *Ursprünglicher Dateiname* des Bilds. *Medienquelle ändern* lädt ein anderes Bild; die Bereiche bleiben dabei, wo
  sie sind.
- *Schreibschutz*: Kein Bereich lässt sich anklicken.
- *Bereiche*: Das Plus legt einen Bereich an, zunächst ein Rechteck von 20 × 20 Pixeln nahe der linken oberen Ecke.
  Der Schraubenschlüssel öffnet seinen Dialog, das Kreuz entfernt ihn, Ziehen ändert die Reihenfolge.
- *Maximalbreite setzen* mit *Maximalbreite* und *Bild verkleinern*, wie im [Eigenschaftenfeld](properties-panel.html)
  beschrieben.

Jeder Bereich hat in seinem Dialog:

- *Abstand von oben*, *Abstand von links*, *Bereichsbreite* und *Bereichshöhe*, in Pixeln auf dem Bild.
- *Bereichsform*: Ellipse, Rechteck oder Dreieck, dazu eine *Drehung* in Grad.
- *Rahmenbreite* und *Rahmenfarbe*: die Linie um den Bereich, die auch die Testperson sieht. Mit *Rahmenbreite* 0 ist
  ein Bereich unsichtbar, solange er nicht gewählt ist.
- *Füllfarbe (bei Aktivierung)*: die Farbe, die ein gewählter Bereich annimmt; zunächst Schwarz.
- *Aktivierter Bereich*: Der Bereich ist zu Beginn gewählt.
- *Schreibgeschützt*: Der Bereich lässt sich nicht anklicken.

### Zusätzlich im Erweiterten Modus

- *Pflichtfeld* mit *Warnmeldung* und *Relevant für "Presentation Complete"*, wie im
  [Eigenschaftenfeld](properties-panel.html) beschrieben. Als Pflichtfeld gelten die Bildbereiche als beantwortet,
  sobald mindestens ein Bereich gewählt ist.
- *Position & Maße* wie im [Eigenschaftenfeld](properties-panel.html).
- Einen Reiter *Gestaltung* haben die Bildbereiche nicht.

## Was die Kodierung bekommt

Eine Variable unter der ID mit einem Wert je Bereich, in der Reihenfolge der Liste: wahr (gewählt) oder falsch. Die
Werte sind in der Kodierung nach Form und Nummer der Bereiche beschriftet, etwa „Rectangle(0)“, wenn der erste Bereich ein Rechteck ist; die Nummer ist der Platz in
der Liste der Bereiche, von 0 an gezählt.

## Typische Fehler

- **Bereiche nach dem Anlegen der Kodierung gelöscht oder neu angelegt.** Die Kodierung kennt die Bereiche an ihrer
  Stelle in der Liste; danach verschieben sich die Werte.
- **Ein Bild ersetzt, ohne die Bereiche anzupassen.** Die Bereiche liegen in Pixeln auf dem Bild. Hat das neue Bild
  andere Maße oder einen anderen Inhalt, liegen sie an der falschen Stelle.
