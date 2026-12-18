# Periodic table (Periodensystem)

## What the periodic table is for

The periodic table opens a periodic table of the elements for the test taker to look things up. If wanted, they
select elements in it, as the answer to a question about a noble gas for example.

*Periodensystem* exists in the expert mode, in the group *Widgets*. On the page there is a round button; the periodic
table itself is a module of its own, a widget the player calls up: in the preview from the studio, in the test from the
Testcenter; on the editor's canvas the button opens nothing. Selected elements appear below the button, each as a field
with its symbol.

## What it looks like

![The properties panel of a periodic table](widget-periodic-table-editor.png "The settings of a periodic table.")

## Settings

### In the simple mode

A periodic table is made in the expert mode only. One that exists shows in the simple mode:

- What each field shows: *Ordnungszahlen* (atomic numbers), *Elektronegativität* (electronegativity), *Mittlere
  relative Atommasse* (mean relative atomic mass), *Elementnamen* (names) and *Elementsymbole* (symbols); at first all
  are ticked except *Elektronegativität*. This applies to the table: once saved, the task always shows chosen elements
  with their symbol.
- *Felder nach Block einfärben (s, p, d, f)* (colour fields by block).
- *Max. Anzahl Auswahlen* (maximum number of selections): how many elements the test taker may choose, a whole number
  up to 118, 1 at first; 0 means look only.
- *Schließen bei Auswahl* (close on selection): the periodic table closes as soon as something is chosen.
- *Maximalbreite setzen* (set maximum width), as described in the [properties panel](properties-panel.html).

### In addition in the expert mode

- *Relevant für "Presentation Complete"* (relevant for presentation complete), as described in the
  [properties panel](properties-panel.html).
- *Position & Maße* (position and size) as in the [properties panel](properties-panel.html).
- *Gestaltung* (styling): only *Hintergrundfarbe* (background colour), `#f1f1f1` at first, and *Schriftfarbe* (font
  colour), `#006064` at first. They colour the round button and its symbol.

## What the coding receives

With *Max. Anzahl Auswahlen* 0 the periodic table delivers no value. Otherwise the coding receives the symbols of the
chosen elements as text under the ID, separated by spaces (format `CHEM_ELEMENT_SYMBOLS`).

## Typical mistakes

- **Meant for looking up, but selection allowed.** If the test taker is only to look, *Max. Anzahl Auswahlen* belongs at
  0.
- **The selection cannot be seen.** In free layout the 60 pixels of height the element starts with are enough for the
  button only. With one row of chosen elements the element needs about 120 pixels, with each further row about 60 more;
  at the starting width of 180 pixels two fields stand in a row. If the element is lower, the selection only shows after
  scrolling inside the element.
- **The widget is missing where the player runs.** The periodic table is a module of its own; without it the button
  opens nothing. Whether the studio has it is shown by the preview. If it is missing there, only the administration of
  the studio can upload it, under *Systemverwaltung → Widgets* (system administration → widgets). In the Testcenter the
  widget file belongs in the workspace, like the player file; a trial run before the test shows whether it is there.
