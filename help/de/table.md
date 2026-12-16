# Tabelle

## Wofür die Tabelle da ist

Eine Tabelle ordnet Inhalte in Zeilen und Spalten. In ihren Zellen stehen Elemente: Text, Eingabefeld,
Eingabebereich, Kontrollkästchen, Ablegeliste, Bild oder Audio. So entstehen etwa Wertetabellen zum Ausfüllen oder
Zuordnungen in einem Raster.

Im einfachen Modus steht *Tabelle* in der Gruppe *Verbund*; im Erweiterten Modus ebenso.

## So sieht sie aus

![Das Eigenschaftenfeld einer Tabelle](table-editor.png "Die Einstellungen einer Tabelle im einfachen Modus.")

## Wichtige Einstellungen

### Im einfachen Modus

- *Elemente anpassen*: Ein Fenster *Tabellenelemente* zeigt die Tabelle; in jede leere Zelle wird über ihr Menü ein
  Element gesetzt; ein Audio geht dabei wie sonst durch das Fenster *Audio importieren* ([Audio](audio.html)). Die
  Einstellungen eines Elements in einer Zelle werden wie sonst im Eigenschaftenfeld vorgenommen.
- *Zeilen* und *Spalten*: *Anzahl der Zeilen* und *Anzahl der Spalten* mit der Höhe und Breite jeder einzelnen.
- *Tabellenränder zeichnen* und *Kopfzeile anzeigen*.

### Zusätzlich im Erweiterten Modus

- *Haftende Kopfzeile*: Die Kopfzeile bleibt beim Blättern stehen.
- Die Reiter für Position, Größe und Gestaltung.

## Was die Kodierung bekommt

Die Tabelle selbst liefert keinen Wert. Jedes Element in einer Zelle liefert seine eigene Variable unter seiner ID, wie
in seinem Kapitel beschrieben, etwa das [Eingabefeld](text-field.html) oder das
[Kontrollkästchen](checkbox.html).

## Typische Fehler

- **IDs der Zellen nicht vergeben.** Jedes Element in einer Zelle bekommt eine durchgezählte ID. Eine sprechende ID,
  etwa nach Zeile und Spalte, macht die Kodierung lesbar.
- **Zeilen gelöscht, nachdem die Kodierung angelegt war.** Mit einer Zeile verschwinden ihre Elemente und deren
  Variablen.
