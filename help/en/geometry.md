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

## Settings

### In the simple mode

- *Ursprünglicher Dateiname* (original file name): the name of the loaded GeoGebra file.
- *GGB-Definition* (GGB definition): the construction as text, for reading only. The pencil beside it opens a window
  in which *GGB-Datei hochladen* (upload GGB file) loads another file; under *Base64 Repräsentation einfügen* (paste
  Base64 representation) a construction copied in GeoGebra as Base64 text is pasted instead.
- *Ergebnisvariablen* (result variables): which objects of the construction the coding receives. *Bekannte Variablen*
  (known variables) are those already in the file; *Erwartete Variablen* (expected variables) are entered by name
  when the test taker only creates them. With *„Wert geändert“ des Elements für die Variablen übernehmen* (take over
  the element's "value changed" for the variables) a variable counts as changed as soon as the construction has been
  changed.
- *Breite* and *Höhe* (width, height): the size of the construction in pixels, 600 by 400 at first.
- *Maximalbreite setzen* (set maximum width), as described in the [properties panel](properties-panel.html).

### In addition in the expert mode

- *Zurücksetzen-Knopf anzeigen* (show reset button), on at first: above the construction stands the button *neu
  anfangen* (start again), which sets it back to its initial state.
- *Eingabezeile anzeigen* (show input bar): GeoGebra's input bar, in which commands are typed.
- Under *Kopfzeile* (header): *Schritt rückgängig/wiederherstellen* (undo/redo), *Bewegen und Zoom erlauben* (allow
  moving and zooming the drawing area), *Zoom-Knöpfe anzeigen* (zoom buttons), *Vollbild-Knopf anzeigen* (full screen
  button) and *Werkzeugleiste anzeigen* (show toolbar); at first only *Schritt rückgängig/wiederherstellen* and
  *Werkzeugleiste anzeigen* are on.
- *Anpassung Werkzeugleiste* (customise toolbar), only with *Werkzeugleiste anzeigen*: which tools the toolbar offers,
  by their numbers from GeoGebra. The player never offers the tool *Bild* (picture, 26); if it is in the field, a hint
  below says so.
- *Relevant für "Presentation Complete"* (relevant for presentation complete), as described in the
  [properties panel](properties-panel.html).
- *Position & Maße* (position and size) as described in the [properties panel](properties-panel.html). *Breite* and
  *Höhe* stand there instead of in the first tab, and the construction always has that size, even without *Feste
  Breite* (fixed width). In a section with dynamic layout, however, *Breite* can only be changed there with *Feste
  Breite*.
- The geometry has no tab *Gestaltung* (styling).

## What the coding receives

Under the ID the whole construction as a GeoGebra file (format `GGB_FILE`). Each result variable delivers a variable
of its own with the ID `<ID>_<name>` and the value of the object as text (format `GGB_VARIABLE`).

## Typical mistakes

- **No result variable chosen.** Then the coding receives only the whole file, which is hard to code.
- **Objects renamed in GeoGebra.** The result variables depend on the name. After a new file, the properties panel
  reports variables that no longer exist.
