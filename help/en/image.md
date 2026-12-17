# Picture (Bild)

## What the picture is for

A picture shows an illustration, a photo or a graphic. If wanted, the test taker can enlarge it with a magnifier or
view it full screen.

In the simple mode, *Bild* is in the group *Medium*; in the expert mode as well. When it is created, a picture file is
chosen; if it is large, the editor offers to make it smaller.

## What it looks like

![The properties panel of a picture](image-editor.png "The settings of a picture in the expert mode, with the magnifier.")

## Settings

### In the simple mode

- *Ursprünglicher Dateiname* (original file name): the name of the loaded file. *Medienquelle ändern* (change media
  source) loads another picture.
- *Bild verkleinern* (shrink picture) and *Maximalbreite setzen* (set maximum width), as described in the
  [properties panel](properties-panel.html).

### In addition in the expert mode

- *Alternativtext* (alternative text): a description for test takers who cannot see the picture. It is preset to "Bild
  nicht gefunden" (picture not found).
- *Skalieren* (scale): with the tick the picture is brought to the size of the element, enlarged as well; without it,
  it gets at most as large as the file. The aspect ratio stays.
- *Lupe* (magnifier): a magnifier that follows the mouse pointer over the picture shows that spot enlarged. With it
  come *Größe der Lupe in px* (size of the magnifier in pixels), 100 at first, and *Vergrößerungsfaktor* (zoom
  factor) from 1 to 3, 1.5 at first.
- *Vollbildansicht erlauben* (allow full screen): a click on the picture shows it full screen.
- *Relevant für "Presentation Complete"* (relevant for presentation complete), as described in the
  [properties panel](properties-panel.html).
- *Position & Maße* (position and size) as described in the [properties panel](properties-panel.html); 15 pixels
  *Abstand* (margin) at the bottom at first.
- The picture has no tab *Gestaltung* (styling).

## What the coding receives

A picture without magnifier delivers no value. With *Lupe* the coding receives true or false under the ID: whether the
test taker used the magnifier.

## Typical mistakes

- **Pictures from other sources without rights.** A picture in a unit is distributed with it. It needs the rights to
  that.
- **Something important only in the picture.** What is needed for the solution and is only in the picture is missing
  for test takers who cannot see it. An *Alternativtext* of its own helps; the preset one says nothing about the
  picture.
