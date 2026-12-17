# Sections

## What a section is

Every page consists of sections stacked one below the other. A section brings together what belongs together, such as
a question and its answer elements; each assistant makes one whole section. *Neuer Abschnitt* (new section) below the
page adds an empty section at the end of the page.

A click into a section selects it. Its menu then appears to the left of the selected section as a column of round
buttons.

## The section menu

In simple mode the menu has these buttons:

- *Elementliste* (element list, the list symbol): all elements of the section. With the pointer on an entry, the
  element is highlighted on the page; a click selects it. The parts of an element, such as the gaps of a cloze, stand
  indented below it and cannot be selected here. An empty section shows *Keine Elemente im Abschnitt* (no elements in
  the section).
- *Von der Nummerierung ausnehmen* (exclude from numbering): the section gets no number when sections are numbered
  (see [unit settings](unit-settings.html)). The button toggles; its colour shows whether the section is excluded. It
  is there even while numbering is off.
- *Nach oben verschieben* and *Nach unten verschieben* (move up, move down): past the edge of the page, the section
  moves to the previous or next page. If the old page would be left empty, it gets an empty section. No section moves
  onto the permanently visible page or off it; at the start of the first page and at the end of the last page the
  button is missing.
- *Löschen* (delete, ✕), after asking. The only section of a page cannot be deleted.

Expert mode adds:

- *Hintergrundfarbe* (background colour, the palette symbol): opens the colour picker of the system straight away; at
  first the section is white;
- *Sichtbarkeit* (visibility): conditions under which the player shows the section only later (see
  [visibility of sections](visibility-rules.html));
- *Layout*: dynamic layout or free placement (see below);
- *Abschnitt kopieren* (copy section) puts the section on the clipboard and keeps it until the editor is closed;
  *Abschnitt in Zwischenablage kopiert* (section copied to the clipboard) appears at the bottom.
- *Abschnitt einfügen* (insert section) opens the dialog *Seitenabschnitt einfügen* (insert page section).
  *Gespeicherten Abschnitt einfügen* (insert saved section) takes the section copied last; without one this choice is
  greyed out. With *Abschnitt über Zwischenablage einfügen* (insert section from the clipboard) a section is pasted
  into the field below, for instance from another unit; above the field the dialog says whether it could be read.
  *Bestätigen* (confirm) appears as soon as a readable section is there. The new section goes above the selected one;
  with *Bestehenden Abschnitt ersetzen* (replace existing section) it takes its place, which is ticked already when the
  selected section is empty. If the inserted section brings IDs the unit already has, the editor asks whether to give
  new ones (see [messages and questions](messages.html)).
- *Duplizieren* (duplicate) makes a copy of the section with new IDs directly below it and selects it.

![The section menu in expert mode](section-menu.png "A selected section with its menu in expert mode.")

## Dynamic layout and free placement

A new section has a dynamic layout: its elements stand in a grid of rows and columns, and the section grows with its
content. This is set in the menu *Layout*:

- Under *Zeilen* (rows), with *dynamische Höhe* (dynamic height) the rows adapt to the elements. Without the tick, the
  section gets a fixed *Höhe* (height, 400 px at first), and *Anzahl der Zeilen* (number of rows) sets how many there
  are. Every row then has a field *Höhe 1*, *Höhe 2* … (height) with an *Einheit* (unit): *Bildpunkte* (pixels) are fixed,
  *Anteile* (shares) divide the remaining room. A new row gets 1 share. The number applies as soon as the field is
  left or the Enter key is pressed.
- Under *Spalten* (columns) the same holds with *dynamische Breite* (dynamic width), *Anzahl der Spalten* (number of
  columns) and *Breite 1*, *Breite 2* … (width), only without a fixed total width. While *dynamische Breite* is ticked,
  the columns too adapt to the elements.
- Without *dynamisches Layout* (dynamic layout), the elements are placed freely: each has a fixed position in pixels,
  the section a fixed *Höhe* (height, 400 px at first), and elements can overlap.

There is no field for the space between the elements; it comes from the *Abstand* (margin) every element has in the
tab *Position & Maße* (position and size).

Where an element stands in the grid or on the area is set in the tab *Position & Maße* (position and size) of the
[properties panel](properties-panel.html). In expert mode it can also be moved with the mouse; in simple mode elements
in a dynamic layout stay where they are.

![The menu Layout](section-layout.png "The menu Layout of a section with dynamic layout.")
