# Tabelle

## Wofür die Tabelle da ist

Eine Tabelle ordnet Inhalte in Zeilen und Spalten. In ihren Zellen stehen Elemente: Text, Eingabefeld,
Eingabebereich, Kontrollkästchen, Ablegeliste, Bild oder Audio. So entstehen etwa Wertetabellen zum Ausfüllen oder
Zuordnungen in einem Raster.

Im einfachen Modus steht *Tabelle* in der Gruppe *Verbund*; im Erweiterten Modus ebenso.

## So sieht sie aus

![Das Eigenschaftenfeld einer Tabelle](table-editor.png "Die Einstellungen einer Tabelle im einfachen Modus.")

## Einstellungen

### Im einfachen Modus

- *Elemente anpassen*: Ein Fenster *Tabellenelemente* zeigt die Tabelle. In jede leere Zelle wird über ihr Plus ein
  Element gesetzt, *Text*, *Eingabefeld*, *Eingabebereich*, *Kontrollkästchen*, *Ablegeliste*, *Bild* oder *Audio*; ein
  Audio geht dabei wie sonst durch das Fenster *Audio importieren* ([Audio](audio.html)). Das Minus an einem
  Element nimmt es wieder heraus. Mit *Kopfzeile anzeigen* stehen darüber die Kopfzeilen: Der Stift
  *Kopfzelle bearbeiten* öffnet den Text einer Kopfzelle zum Bearbeiten, *Weitere Kopfzeile hinzufügen* und *Kopfzeile
  entfernen* ändern ihre Zahl. Übernommen wird mit *Speichern*. Die Einstellungen eines Elements in einer Zelle werden
  wie sonst im Eigenschaftenfeld vorgenommen, ohne das, was die Zelle nicht zeigt: Eingabefeld und Eingabebereich haben
  keine *Beschriftung* und kein *Aussehen*, das Eingabefeld keinen *Knopf zum Leeren anzeigen*, die Ablegeliste keine
  Nummerierung, und den Reiter *Position & Maße* gibt es nicht, denn die Zelle wird unter *Elemente anpassen* gewählt.
  Die *Beschriftung* eines Kontrollkästchens bleibt: Die Zelle zeigt sie nicht, sie geht aber in die Kodierung ein. Eine Ablegeliste hat in einer Zelle zunächst *Nur ein Element*,
  *Verdrängen erlauben* und *Potentielle Ablagen hervorheben* eingeschaltet (siehe [Ablegeliste](drop-list.html)).
- *Zeilen* und *Spalten*: *Anzahl der Zeilen* und *Anzahl der Spalten*, dazu für jede Zeile eine *Höhe* und für jede
  Spalte eine *Breite*, jeweils mit der *Einheit* *Anteile* oder *Bildpunkte*. *Anteile* teilen den Platz, den die
  Angaben in Bildpunkten übrig lassen, im Verhältnis ihrer Zahlen auf. Eine neue Tabelle hat zwei Zeilen und zwei
  Spalten mit je 1 Anteil; eine neue Zeile oder Spalte bekommt ebenfalls 1 Anteil. Die Kopfzeilen zählen nicht mit,
  sie sind so hoch, wie ihr Text es braucht.
- *Tabellenränder zeichnen*: Auch um die Tabelle herum steht eine Linie; ohne den Haken gibt es nur die Linien
  zwischen den Zellen.
- *Kopfzeile anzeigen*: Über den Zeilen steht eine Kopfzeile mit Text, eingetragen unter *Elemente anpassen*.
- *Haftende Kopfzeile*, nur mit *Kopfzeile anzeigen*: Die Kopfzeilen bleiben beim Blättern oben stehen, solange die
  Tabelle im Bild ist.
- *Maximalbreite setzen*, wie im [Eigenschaftenfeld](properties-panel.html) beschrieben.

### Zusätzlich im Erweiterten Modus

- *Relevant für "Presentation Complete"*, wie im [Eigenschaftenfeld](properties-panel.html) beschrieben.
- *Position & Maße* wie im [Eigenschaftenfeld](properties-panel.html); *Abstand* *unten* zunächst 30 Bildpunkte.
- *Gestaltung*: *Hintergrundfarbe* der Tabelle, zunächst `transparent`; die Kopfzeilen sind dann weiß. *Schriftfarbe*,
  *Schriftgröße*, *Fett*, *Kursiv* und *Unterstrichen* gelten für den Text der Kopfzeilen, die Elemente in den Zellen
  haben ihre eigene Gestaltung. Unter *Rahmen* stehen *Radius*, *Farbe*, *Stil* und *Stärke* der Linien um die
  Zellen; die *Stärke* ist zunächst 1.

## Was die Kodierung bekommt

Die Tabelle selbst liefert keinen Wert. Jedes Element in einer Zelle liefert seine eigene Variable unter seiner ID, wie
in seinem Kapitel beschrieben, etwa das [Eingabefeld](text-field.html) oder das
[Kontrollkästchen](checkbox.html).

## Typische Fehler

- **IDs der Zellen nicht vergeben.** Jedes Element in einer Zelle bekommt eine durchgezählte ID. Eine sprechende ID,
  etwa nach Zeile und Spalte, macht die Kodierung lesbar.
- **Elemente entfernt, nachdem die Kodierung angelegt war.** Mit einem Element verschwindet seine Variable. Zeilen und
  Spalten, in denen noch ein Element steht, lassen sich über die Anzahl nicht entfernen; der Editor meldet dann *Zeile
  enthält Elemente* oder *Spalte enthält Elemente*.
