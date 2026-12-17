# Table (Tabelle)

## What the table is for

A table arranges content in rows and columns. Its cells hold elements: text, text field, text area, checkbox, drop
list, picture or audio. This makes, for example, tables of values to fill in, or matching tasks in a grid.

In the simple mode, *Tabelle* is in the group *Verbund* (compound); in the expert mode as well.

## What it looks like

![The properties panel of a table](table-editor.png "The settings of a table in the simple mode.")

## Settings

### In the simple mode

- *Elemente anpassen* (adjust elements): a window *Tabellenelemente* (table elements) shows the table. An element is
  put into each empty cell through its plus, *Text*, *Eingabefeld*, *Eingabebereich*, *Kontrollkästchen*,
  *Ablegeliste*, *Bild* or *Audio* (text, text field, text area, checkbox, drop list, picture, audio); an audio goes
  through the window *Audio importieren* (import audio) as usual ([audio](audio.html)). The minus on an element takes
  it out again. With *Kopfzeile anzeigen* (show header row) the header rows stand above: the pencil
  *Kopfzelle bearbeiten* (edit header cell) opens the text of a header cell for editing, *Weitere Kopfzeile
  hinzufügen* (add another header row) and *Kopfzeile entfernen* (remove header row) change their number. *Speichern*
  (save) takes it over. The settings of an element in a cell are made in the properties panel as usual,
  without what the cell does not show: text field and text area have no *Beschriftung* (label) and no *Aussehen*
  (appearance), the text field has no *Knopf zum Leeren anzeigen* (show clear button), the drop list no numbering, and
  there is no *Position & Maße* (position and size) tab, since the cell is chosen under *Elemente anpassen*. The
  *Beschriftung* of a checkbox stays: the cell does not show it, but it goes into the coding. A drop list in
  a cell has *Nur ein Element* (only one item), *Verdrängen erlauben* (allow replacement) and *Potentielle Ablagen
  hervorheben* (highlight possible targets) switched on at first (see [drop list](drop-list.html)).
- *Zeilen* and *Spalten* (rows and columns): *Anzahl der Zeilen* and *Anzahl der Spalten* (number of rows, columns),
  and for every row a *Höhe* (height) and for every column a *Breite* (width), each with the *Einheit* (unit)
  *Anteile* (fractions) or *Bildpunkte* (pixels). *Anteile* share the space the sizes in pixels leave, in proportion to
  their numbers. A new table has two rows and two columns of 1 fraction each; a new row or column gets 1 fraction as
  well. The header rows do not count; they are as tall as their text needs.
- *Tabellenränder zeichnen* (draw table borders): there is a line around the table as well; without the tick there are
  only the lines between the cells.
- *Kopfzeile anzeigen* (show header row): above the rows there is a header row with text, entered under *Elemente
  anpassen*.
- *Haftende Kopfzeile* (sticky header), only with *Kopfzeile anzeigen*: the header rows stay at the top when scrolling,
  as long as the table is in view.
- *Maximalbreite setzen* (set maximum width), as described in the [properties panel](properties-panel.html).

### In addition in the expert mode

- *Relevant für "Presentation Complete"* (relevant for presentation complete), as described in the
  [properties panel](properties-panel.html).
- *Position & Maße* (position and size) as in the [properties panel](properties-panel.html); *Abstand* *unten* (bottom
  margin) 30 pixels at first.
- *Gestaltung* (styling): *Hintergrundfarbe* (background colour) of the table, `transparent` at first; the header rows
  are white then. *Schriftfarbe*, *Schriftgröße*, *Fett*, *Kursiv* and *Unterstrichen* (font colour, font size, bold,
  italic, underlined) apply to the text of the header rows; the elements in the cells have their own styling. Under
  *Rahmen* (border) are *Radius*, *Farbe*, *Stil* and *Stärke* (radius, colour, style, width) of the lines around the
  cells; the *Stärke* is 1 at first.

## What the coding receives

The table itself delivers no value. Each element in a cell delivers its own variable under its ID, as described in its
chapter, for example the [text field](text-field.html) or the [checkbox](checkbox.html).

## Typical mistakes

- **IDs of the cells not given.** Each element in a cell gets a numbered ID. A telling ID, by row and column for
  example, makes the coding readable.
- **Elements removed after the coding was set up.** With an element, its variable disappears. Rows and columns that
  still hold an element cannot be removed through the number; the editor then reports *Zeile enthält Elemente* or
  *Spalte enthält Elemente* (row contains elements, column contains elements).
