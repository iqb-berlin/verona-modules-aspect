# Periodic table (Periodensystem)

## What the periodic table is for

The periodic table opens a periodic table of the elements for the test taker to look things up. If wanted, they
select elements in it, as the answer to a question about a noble gas for example.

*Periodensystem* exists in the expert mode, in the group *Widgets*. On the page there is a round button; the periodic
table itself is a module of its own, a widget the player calls up: in the preview from the studio, in the test from the
Testcenter. Selected elements appear next to the button.

## What it looks like

![The properties panel of a periodic table](widget-periodic-table-editor.png "The settings of a periodic table.")

## Important settings

- What each field shows: *Ordnungszahlen* (atomic numbers), *Elektronegativität* (electronegativity), *Mittlere
  relative Atommasse* (mean relative atomic mass), *Elementnamen* (names) and *Elementsymbole* (symbols).
- *Felder nach Block einfärben (s, p, d, f)* (colour fields by block).
- *Max. Anzahl Auswahlen* (maximum number of selections): how many elements the test taker may choose; 0 means look
  only.
- *Schließen bei Auswahl* (close on selection): the periodic table closes as soon as something is chosen.
- The tabs for position, size and styling.

## What the coding receives

With *Max. Anzahl Auswahlen* 0 the periodic table delivers no value. Otherwise the coding receives the symbols of the
chosen elements as text under the ID, separated by spaces (format `CHEM_ELEMENT_SYMBOLS`).

## Typical mistakes

- **Meant for looking up, but selection allowed.** If the test taker is only to look, *Max. Anzahl Auswahlen* belongs at
  0.
- **The widget is missing where the player runs.** The periodic table is a module of its own; without it the button
  opens nothing. Whether the studio has it is shown by the preview. If it is missing there, only the administration of
  the studio can upload it, under *Systemverwaltung → Widgets* (system administration → widgets). In the Testcenter the
  widget file belongs in the workspace, like the player file; a trial run before the test shows whether it is there.
