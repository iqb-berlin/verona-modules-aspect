# Molecule editor (Molekül-Editor)

## What the molecule editor is for

In the molecule editor the test taker draws a molecule from atoms and bonds, the structural formula of water for
example.

*Molekül-Editor* exists in the expert mode, in the group *Widgets*. On the page there is a button; the editor itself is
a module of its own, a widget the player calls up: in the preview from the studio, in the test from the Testcenter. On
the editor's canvas the button opens nothing.

## What it looks like

As for the [periodic table](widget-periodic-table.html), there is a button on the page that opens the molecule editor.
Once something is drawn, the molecule appears as a picture below the button.

## Settings

### In the simple mode

A molecule editor is made in the expert mode only. One that exists shows in the simple mode:

- *Darstellungsart* (representation): *Valenzstrichformel* (valence line formula) at first, otherwise
  *Elektronenformel* (electron formula).
- *Maximalbreite setzen* (set maximum width), as described in the [properties panel](properties-panel.html).

### In addition in the expert mode

- *Relevant für "Presentation Complete"* (relevant for presentation complete), as described in the
  [properties panel](properties-panel.html).
- *Position & Maße* (position and size) as in the [properties panel](properties-panel.html).
- *Gestaltung* (styling): only *Hintergrundfarbe* (background colour), `#f1f1f1` at first, and *Schriftfarbe* (font
  colour), `#006064` at first. They colour the button and its symbol.

## What the coding receives

Under the ID the molecule drawn, as JSON (format `CHEM_MOLECULE`).

## Typical mistakes

- **The widget is missing where the player runs.** The molecule editor is a module of its own; without it the button
  opens nothing. Whether the studio has it is shown by the preview. If it is missing there, only the administration of
  the studio can upload it, under *Systemverwaltung → Widgets* (system administration → widgets). In the Testcenter the
  widget file belongs in the workspace, like the player file; a trial run before the test shows whether it is there.
- **A coding that only recognises one drawing.** The same molecule can be arranged in different ways. The coding should
  check atoms and bonds, not the layout.
- **The molecule cannot be seen.** In free layout the 60 pixels of height the element starts with are enough for the
  button only. With the picture the element needs about 70 pixels plus the height of the picture, which depends on the
  drawing; if the element is lower, it only shows after scrolling inside the element.
