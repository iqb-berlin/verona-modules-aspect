# Periodic table (Periodensystem)

## What the periodic table is for

The periodic table opens a periodic table of the elements for the test taker to look things up. If wanted, they
select elements in it, as the answer to a question about a noble gas for example.

*Periodensystem* exists in the expert mode, in the group *Widgets*. On the page there is a round button; the periodic
table itself is a module of its own, a widget the player calls from the test system. Selected elements appear next to
the button.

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

- **Meant for looking up, but selection allowed.** If the test taker is only to look, *Max. Anzahl Auswahlen* belongs
  at 0.
- **The test system does not know the widget.** Without the widget the button opens nothing. A look at the test
  system's preview before the test is worth it.
