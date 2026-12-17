# Geometrie

## Wofür die Geometrie da ist

Die Geometrie bettet eine GeoGebra-Konstruktion in die Seite ein. Die Testperson zeichnet, verschiebt Punkte oder
liest Werte ab. Die Konstruktion wird in GeoGebra erstellt und als Datei geladen.

Im einfachen Modus entsteht sie mit dem *Assistent: GeoGebra*. Er nimmt die Frage und die *GeoGebra-Datei*, die über den Stift am
Feld *GGB-Definition* geladen wird; *Bild mit Hilfstext für Zeichenaufgaben anfügen* (vorbelegt) setzt ein
Hilfe-Symbol daneben. Im Erweiterten Modus steht *Geometrie* in der
Gruppe *Sonstige*.

## So sieht sie aus

![Der Assistent für GeoGebra](geometry-assistant.png "Der Assistent: GeoGebra mit einer Frage, bevor eine Datei gewählt ist.")

## Einstellungen

### Im einfachen Modus

- *Ursprünglicher Dateiname*: der Name der geladenen GeoGebra-Datei.
- *GGB-Definition*: die Konstruktion als Text, nur zum Lesen. Der Stift daneben öffnet ein Fenster, in dem *GGB-Datei
  hochladen* eine andere Datei lädt; unter *Base64 Repräsentation einfügen* wird stattdessen eine Konstruktion
  eingefügt, die in GeoGebra als Base64-Text kopiert wurde.
- *Ergebnisvariablen*: welche Objekte der Konstruktion die Kodierung bekommt. *Bekannte Variablen* sind die, die in
  der Datei schon stehen; *Erwartete Variablen* werden mit Namen eingetragen, wenn die Testperson sie erst anlegt.
  Mit *„Wert geändert“ des Elements für die Variablen übernehmen* gilt eine Variable als geändert, sobald die
  Konstruktion geändert wurde.
- *Breite* und *Höhe*: die Größe der Konstruktion in Bildpunkten, zunächst 600 mal 400.
- *Maximalbreite setzen*, wie im [Eigenschaftenfeld](properties-panel.html) beschrieben.

### Zusätzlich im Erweiterten Modus

- *Zurücksetzen-Knopf anzeigen*, zunächst an: Über der Konstruktion steht der Knopf *neu anfangen*, der sie in den
  Ausgangszustand zurücksetzt.
- *Eingabezeile anzeigen*: GeoGebras Eingabezeile, in die Befehle getippt werden.
- Unter *Kopfzeile*: *Schritt rückgängig/wiederherstellen*, *Bewegen und Zoom erlauben* (die Zeichenfläche
  verschieben und zoomen), *Zoom-Knöpfe anzeigen*, *Vollbild-Knopf anzeigen* und *Werkzeugleiste anzeigen*;
  zunächst sind nur *Schritt rückgängig/wiederherstellen* und *Werkzeugleiste anzeigen* an.
- *Anpassung Werkzeugleiste*, nur mit *Werkzeugleiste anzeigen*: welche Werkzeuge die Leiste anbietet, mit ihren
  Nummern aus GeoGebra. Das Werkzeug *Bild* (26) bietet der Player nie an; steht es im Feld, sagt ein Hinweis darunter
  das.
- *Relevant für "Presentation Complete"*, wie im [Eigenschaftenfeld](properties-panel.html) beschrieben.
- *Position & Maße* wie im [Eigenschaftenfeld](properties-panel.html). *Breite* und *Höhe* stehen dort statt im
  ersten Reiter, und die Konstruktion ist immer so groß, auch ohne *Feste Breite*. In einem Abschnitt mit dynamischem
  Layout lässt sich *Breite* dort aber nur mit *Feste Breite* ändern.
- Einen Reiter *Gestaltung* hat die Geometrie nicht.

## Was die Kodierung bekommt

Unter der ID die ganze Konstruktion als GeoGebra-Datei (Format `GGB_FILE`). Jede Ergebnisvariable liefert dazu eine
eigene Variable mit der ID `<ID>_<Name>` und dem Wert des Objekts als Text (Format `GGB_VARIABLE`).

## Typische Fehler

- **Keine Ergebnisvariable gewählt.** Dann bekommt die Kodierung nur die ganze Datei, die sich schwer kodieren lässt.
- **Objekte in GeoGebra umbenannt.** Die Ergebnisvariablen hängen am Namen. Nach einer neuen Datei meldet das
  Eigenschaftenfeld Variablen, die es nicht mehr gibt.
