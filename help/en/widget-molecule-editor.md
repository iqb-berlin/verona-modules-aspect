# Molecule editor (Molekül-Editor)

## What the molecule editor is for

In the molecule editor the test taker draws a molecule from atoms and bonds, the structural formula of water for
example.

*Molekül-Editor* exists in the expert mode, in the group *Widgets*. On the page there is a button; the editor itself
is a module of its own, a widget the player calls from the test system.

## What it looks like

As for the [periodic table](widget-periodic-table.html), there is a button on the page that opens the molecule editor.

## Important settings

- *Darstellungsart* (representation): *Valenzstrichformel* (valence line formula) or *Elektronenformel* (electron
  formula).
- The tabs for position, size and styling.

## What the coding receives

Under the ID the molecule drawn, as JSON (format `CHEM_MOLECULE`).

## Typical mistakes

- **The test system does not know the widget.** Without the widget the button opens nothing. A look at the test
  system's preview before the test is worth it.
- **A coding that only recognises one drawing.** The same molecule can be arranged in different ways. The coding
  should check atoms and bonds, not the layout.
