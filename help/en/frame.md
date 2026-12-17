# Frame (Rahmen)

## What the frame is for

A frame is a box that groups elements visually, a task and its answer fields for example. It lies behind the other
elements.

*Rahmen* exists in the expert mode, in the group *Sonstige* (other).

## What it looks like

A frame is a line around an area, with rounded corners and a background colour if wanted.

## Settings

- *Kante oben*, *Kante unten*, *Kante links* and *Kante rechts* (top, bottom, left, right edge): which sides have a
  line; all of them at first.
- *Relevant für "Presentation Complete"* (relevant for presentation complete), as described in the
  [properties panel](properties-panel.html).
- *Position & Maße* (position and size) as described in the [properties panel](properties-panel.html); the *Z-Index*
  is -1 at first, so that the frame lies behind the other elements.
- *Gestaltung* (styling): only *Hintergrundfarbe* (background colour), `transparent` at first, and under *Rahmen*
  (border) *Radius*, *Farbe*, *Stil* and *Stärke* (radius, colour, style, width) of the line, 0, `black`, `solid` and
  1 pixel at first.
- If a unit with a frame is edited in the simple mode, the properties panel of the frame shows only the edges and
  *Maximalbreite setzen* (set maximum width, see the [properties panel](properties-panel.html)).

## What the coding receives

A frame delivers no value.

## Typical mistakes

- **The frame covers elements.** A new frame lies at the back. If it gets a higher *Z-Index* than other elements, it
  lies in front of them: a *Hintergrundfarbe* (background colour) hides them, and in the editor a click there selects
  the frame instead of the elements. In the player they can still be used.
