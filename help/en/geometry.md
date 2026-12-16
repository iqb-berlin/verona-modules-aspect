# Geometry (Geometrie)

## What the geometry is for

The geometry embeds a GeoGebra construction in the page. The test taker draws, moves points or reads off values. The
construction is made in GeoGebra and loaded as a file.

In the simple mode it comes about with *Assistent: GeoGebra*. It takes the question and the *GeoGebra-Datei*
(GeoGebra file), which is loaded with the pencil at the field *GGB-Definition*; *Bild mit Hilfstext für
Zeichenaufgaben anfügen* (add picture with help text for drawing tasks, preset) puts a help symbol next to it. In the
expert mode, *Geometrie* is in the group *Sonstige* (other).

## What it looks like

![The assistant for GeoGebra](geometry-assistant.png "Assistent: GeoGebra with a question, before a file is chosen.")

## Important settings

### In the simple mode

- The GeoGebra file and *Medienquelle ändern* (change media source) to load another.
- *Ergebnisvariablen* (result variables): which objects of the construction the coding receives. *Bekannte Variablen*
  (known variables) are those already in the file; *Erwartete Variablen* (expected variables) are entered by name
  when the test taker only creates them. With *„Wert geändert“ des Elements für die Variablen übernehmen* (take over
  the element's "value changed" for the variables) a variable counts as changed as soon as the construction has been
  changed.

### In addition in the expert mode

- *Zurücksetzen-Knopf anzeigen* (show reset button) and *Eingabezeile anzeigen* (show input bar).
- Under *Kopfzeile* (header): *Schritt rückgängig/wiederherstellen* (undo/redo), *Bewegen und Zoom erlauben* (allow
  moving and zooming), *Zoom-Knöpfe anzeigen* (zoom buttons), *Vollbild-Knopf anzeigen* (full screen button),
  *Werkzeugleiste anzeigen* (show toolbar) and *Anpassung Werkzeugleiste* (customise toolbar).
- The tabs for position and size.

## What the coding receives

Under the ID the whole construction as a GeoGebra file (format `GGB_FILE`). Each result variable delivers a variable
of its own with the ID `<ID>_<name>` and the value of the object as text (format `GGB_VARIABLE`).

## Typical mistakes

- **No result variable chosen.** Then the coding receives only the whole file, which is hard to code.
- **Objects renamed in GeoGebra.** The result variables depend on the name. After a new file, the properties panel
  reports variables that no longer exist.
