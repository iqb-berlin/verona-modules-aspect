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
  element is highlighted on the page; a click selects it.
- *Von der Nummerierung ausnehmen* (exclude from numbering): the section gets no number when sections are numbered
  (see [unit settings](unit-settings.html)).
- *Nach oben verschieben* and *Nach unten verschieben* (move up, move down): past the edge of the page, the section
  moves to the previous or next page.
- *Löschen* (delete), after asking. The only section of a page cannot be deleted.

Expert mode adds:

- *Hintergrundfarbe* (background colour, the palette symbol);
- *Sichtbarkeit* (visibility): conditions under which the player shows the section only later (see
  [visibility of sections](visibility-rules.html));
- *Layout*: dynamic layout or free placement (see below);
- *Abschnitt kopieren* (copy section) puts the section on the clipboard, *Abschnitt einfügen* (insert section) inserts a
  copied section. The dialog offers the section copied last or one from the clipboard, for instance from another unit,
  and can replace the selected section. If the inserted section brings IDs the unit already has, the editor asks
  whether to give new ones (see [messages and questions](messages.html)).
- *Duplizieren* (duplicate) makes a copy of the section with new IDs.

![The section menu in expert mode](section-menu.png "A selected section with its menu in expert mode.")

## Dynamic layout and free placement

A new section has a dynamic layout: its elements stand in a grid of rows and columns, and the section grows with its
content. This is set in the menu *Layout*:

- With *dynamische Höhe* (dynamic height, for the rows) and *dynamische Breite* (dynamic width, for the columns), rows
  and columns adapt to the elements. Without the tick, their number and size are set, in pixels or in shares (`fr`) of
  the room. A new section has one column that takes the whole width.
- Without *dynamisches Layout* (dynamic layout), the elements are placed freely: each has a fixed position in pixels,
  the section a fixed *Höhe* (height), and elements can overlap.

Where an element stands in the grid or on the area is set in the tab *Position & Maße* (position and size) of the
[properties panel](properties-panel.html). In expert mode it can also be moved with the mouse; in simple mode elements
in a dynamic layout stay where they are.

![The menu Layout](section-layout.png "The menu Layout of a section with dynamic layout.")
