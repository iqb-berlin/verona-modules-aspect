# Properties panel

## What it shows

The properties panel on the right shows the settings of the selected element. At its top are the kind of element and
its ID. With nothing selected it says *Kein Element ausgewählt* (no element selected).

In simple mode it has one tab, *Elementspezifische Eigenschaften* (element properties, the spanner symbol): the settings
the content needs. What is there is described in the chapter of each element; what many elements share is described
further below. Below it is *Element löschen* (delete element).

## The tabs in expert mode

Expert mode adds two tabs if the element has the settings: *Position & Maße* (position and size, the rectangle
symbol) and *Gestaltung* (styling, the palette symbol). Their names appear as a tooltip. Which fields they hold is
described in the next two sections; the chapters of the elements say which of them they have.

At the bottom, expert mode adds:

- *Elementinteraktion erlauben* (allow element interaction): the element can be used on the canvas as in the player, for
  instance a slider moved. Without the tick, a click only selects the element. The tick does not apply to the periodic
  table and the molecule editor, not even beside other elements: they open in the preview only.
- *Element duplizieren* (duplicate element): makes a copy with an ID of its own. This works with a single element only.
  For a gap of a cloze and an element in a table, *Element duplizieren* and *Element löschen* are greyed out; they come
  and go in the cloze or the table itself.

## Position & Maße (position and size)

What the tab shows depends on the layout of the section (see [sections](sections.html)).

In a section with **dynamic layout** the element stands in a cell of the grid:

- *Raster* (grid): *Zeile* and *Spalte* (row, column) of the cell, *Zeilenspanne* and *Spaltenspanne* (row span,
  column span) when it stretches over several. If *Zeile* and *Spalte* stay empty, the player puts the element in the
  next free place.
- *Abstand* (margin) *oben*, *unten*, *links* and *rechts* (top, bottom, left, right), each with an *Einheit* (unit),
  *Bildpunkte* (pixels) or *Prozent* (per cent). The space between two elements comes from their margins. Some
  elements have one at the bottom already, such as text 10 and picture 15 pixels.
- *Dimensionen* (dimensions): without *Feste Breite* (fixed width) the element fills the width of its cell; with the
  tick it is exactly *Breite* (width) pixels wide and stands in the middle of the cell. *Feste Höhe* (fixed height) and
  *Höhe* (height) work the same way for the height. Without fixed sizes, limits can be set: *Mindestbreite setzen*,
  *Maximalbreite setzen*, *Mindesthöhe setzen* and *Maximalhöhe setzen* (set minimum width, maximum width, minimum
  height, maximum height), each with a value; 0 or empty means no limit.

In a section with **free placement** the element has a fixed position and size: *X Position* and *Y Position* in
pixels from the top left corner of the section, and *Breite* and *Höhe* (width, height). Moving it with the mouse
changes the position as well.

In both layouts, *Stapelung* (stacking) holds the *Z-Index*: where elements overlap, the one with the higher value lies
in front. At first it is 0, for the frame -1, so that the frame lies behind the elements. With several elements
selected, the buttons under *Ausrichtung* (alignment) line them up to the left, right, top or bottom; this takes effect
with free placement.

Exceptions: the trigger has only its place, no *Dimensionen* and no *Z-Index*. The gaps of a cloze have only
*Dimensionen*. For an element in a table, the cell is chosen in the table (see [table](table.html)).

![The tab position and size](properties-position.png "Position and size of a text field in a section with dynamic layout.")

## Gestaltung (styling)

- *Hintergrundfarbe* and *Schriftfarbe* (background colour, font colour): a colour is entered as a name (`white`), as
  a hex value (`#c9e0e0`) or as `transparent`; the pencil beside it opens a colour picker. Most elements are
  transparent with black text at first.
- *Schriftgröße* (font size) in pixels, 20 at first, and *Zeilenhöhe* (line height) in per cent of the font size, 135
  at first for most elements, 180 for the cloze and 100 for the text field and the toggle button in its gaps.
- *Fett*, *Kursiv* and *Unterstrichen* (bold, italic, underlined) for the text of the whole element.
- *Rahmen* (border), for the button, the frame and the table: *Radius* of the corners, *Farbe* (colour), *Stil* (style,
  such as `solid` for a continuous and `dashed` for a dashed line) and *Stärke* (width) in pixels.

Some elements have colours of their own: the options table *Zeilenfärbung* (row colouring) with *Zeilenfarbe* (row colour)
and *Färbung erster Zeile* (first row colouring) with *Farbe erster Zeile* (first row colour), the drop list
*Hintergrundfarbe der Elemente* (background colour of the items), the toggle button of a cloze the *Auswahlfarbe*
(selection colour) and the calculation boxes the *Farbe der Hilfszeile(n)* (colour of the helper rows). The chapters of the
elements say which fields they have. Picture, geometry, areas on a picture, marking panel and trigger have no tab *Gestaltung*.

![The tab styling](properties-styling.png "The styling of a text field.")

## Settings many elements have

In the first tab, many elements share the same settings:

- *Beschriftung* (label), *Schreibschutz* (read-only: the answer cannot be changed) and, in expert mode, *Pflichtfeld*
  (required) with *Warnmeldung* (warning message): if a required field stays empty, the unit does not count as
  completely answered. If the Testcenter therefore refuses to move on, the player shows the warning at the field.
- *Maximalbreite setzen* (set maximum width) with *Maximalbreite* (maximum width), in simple mode only: the element does
  not get wider than this value; 0 or empty means no limit. In expert mode, in a section with dynamic layout, the same limit is in the tab
  *Position & Maße*.
- *Relevant für "Presentation Complete"* (relevant for presentation complete), in expert mode only and ticked at
  first: the unit counts as presented completely only once the element has been in view (see
  [the unit in the player](player-pages.html)). For many elements at once this is done in the
  [overview of the elements](element-list.html).
- *Bild verkleinern* (shrink picture) wherever a picture is loaded, such as for pictures, areas on a picture, buttons and
  options with a picture: the dialog *Bild komprimieren*
  (compress picture), which also opens when a picture is loaded, shows the size and the storage the picture takes.
  With *Maximale Breite (px)* and *Maximale Höhe (px)* (maximum width, maximum height) it gets smaller, keeping its
  aspect ratio; *Qualität* (quality) and *In WebP konvertieren (spart Speicherplatz)* (convert to WebP, saves storage)
  reduce the storage further. *Originaldatei verwenden (keine Komprimierung)* (use the original file, no compression)
  takes the picture unchanged. A picture that is already in the unit loses quality when it is shrunk again; with
  areas on a picture, the areas do not move along.

## The ID

Every element has an ID, under which the player reports its answer and the coding finds it. The editor gives it when
the element is made; it is changed in the field *ID*. Letters without umlauts, digits, `_` and `-` are allowed, no
space. Every ID may occur only once in the unit, and upper and lower case do not count as a difference. The field does
not take an ID that breaks one of these rules and says below it why.

An ID that has already been coded is best left as it is: the studio finds the coding by the ID.

## Several elements at once

With several elements selected using the shift key, the top shows their type, or *Mehrfachauswahl* (multiple selection) for different types. The
properties panel shows the settings all of them have, and a change applies to all. Where the elements have different
values, a dash at the edge of the field carries the hint *Werte unterschiedlich* (values differ); a tick box shows a
dash as well. The ID cannot be changed this way, and duplicating does not work.
