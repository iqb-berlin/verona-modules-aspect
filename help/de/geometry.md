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

## Wichtige Einstellungen

### Im einfachen Modus

- Die GeoGebra-Datei und *Medienquelle ändern*, um eine andere zu laden.
- *Ergebnisvariablen*: welche Objekte der Konstruktion die Kodierung bekommt. *Bekannte Variablen* sind die, die in
  der Datei schon stehen; *Erwartete Variablen* werden mit Namen eingetragen, wenn die Testperson sie erst anlegt.
  Mit *„Wert geändert“ des Elements für die Variablen übernehmen* gilt eine Variable als geändert, sobald die
  Konstruktion geändert wurde.

### Zusätzlich im Erweiterten Modus

- *Zurücksetzen-Knopf anzeigen* und *Eingabezeile anzeigen*.
- Unter *Kopfzeile*: *Schritt rückgängig/wiederherstellen*, *Bewegen und Zoom erlauben*, *Zoom-Knöpfe anzeigen*,
  *Vollbild-Knopf anzeigen*, *Werkzeugleiste anzeigen* und *Anpassung Werkzeugleiste*.
- Die Reiter für Position und Größe.

## Was die Kodierung bekommt

Unter der ID die ganze Konstruktion als GeoGebra-Datei (Format `GGB_FILE`). Jede Ergebnisvariable liefert dazu eine
eigene Variable mit der ID `<ID>_<Name>` und dem Wert des Objekts als Text (Format `GGB_VARIABLE`).

## Typische Fehler

- **Keine Ergebnisvariable gewählt.** Dann bekommt die Kodierung nur die ganze Datei, die sich schwer kodieren lässt.
- **Objekte in GeoGebra umbenannt.** Die Ergebnisvariablen hängen am Namen. Nach einer neuen Datei meldet das
  Eigenschaftenfeld Variablen, die es nicht mehr gibt.
