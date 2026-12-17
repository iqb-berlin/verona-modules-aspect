# Bildbereiche (areas on a picture)

## What the areas on a picture are for

On a picture lie areas that the test taker clicks. An area clicked is chosen, a second click takes the choice back.
Several areas can be chosen at the same time.

The areas on a picture exist in expert mode only, in the group *Auswahl* (choice). When they are made, the picture is
loaded first.

## What they look like

![Areas on a picture on the page](hotspot-image-section.png "A picture with two areas, a rectangle and an ellipse. In the editor the areas are visible.")

![The properties panel of the areas on a picture](hotspot-image-editor.png "The settings of the areas on a picture with the list of areas.")

Under *Bereiche* (areas) an area is made with the plus and edited with the wrench.

## Settings

### In simple mode

Areas on a picture that exist show in simple mode:

- *ID*: the name under which the coding finds the answer.
- *Ursprünglicher Dateiname* (original file name) of the picture. *Medienquelle ändern* (change media source) loads
  another picture; the areas stay where they are.
- *Schreibschutz* (read-only): no area can be clicked.
- *Bereiche* (areas): the plus makes an area, at first a rectangle of 20 × 20 pixels near the top left corner. The
  wrench opens its dialog, the cross removes it, dragging changes the order.
- *Maximalbreite setzen* (set maximum width) with *Maximalbreite* (maximum width) and *Bild verkleinern* (shrink
  picture), as described in the [properties panel](properties-panel.html).

Each area has in its dialog:

- *Abstand von oben* (distance from the top), *Abstand von links* (distance from the left), *Bereichsbreite* (width)
  and *Bereichshöhe* (height), in pixels on the picture.
- *Bereichsform* (shape): *Ellipse*, *Rechteck* or *Dreieck* (ellipse, rectangle, triangle), with a *Drehung*
  (rotation) in degrees.
- *Rahmenbreite* and *Rahmenfarbe* (border width, border colour): the line around the area, which the test taker sees
  as well. With *Rahmenbreite* 0 an area is invisible as long as it is not chosen.
- *Füllfarbe (bei Aktivierung)* (fill colour when chosen): the colour a chosen area takes on; black at first.
- *Aktivierter Bereich* (chosen area): the area is chosen from the start.
- *Schreibgeschützt* (read-only): the area cannot be clicked.

### In expert mode as well

- *Pflichtfeld* (required) with *Warnmeldung* (warning message) and *Relevant für "Presentation Complete"* (relevant
  for presentation complete), as described in the [properties panel](properties-panel.html). When required, the areas
  on a picture count as answered as soon as at least one area is chosen.
- *Position & Maße* (position and size) as in the [properties panel](properties-panel.html).
- The areas on a picture have no tab *Gestaltung* (styling).

## What the coding receives

One variable under the ID with one value per area, in the order of the list: true (chosen) or false. In the coding the
values are labelled with the shape and number of the area, such as "Rectangle(0)" when the first area is a rectangle; the number is the
place in the list of areas, counting from 0.

## Typical mistakes

- **Areas deleted or made anew after the coding was set up.** The coding knows the areas by their place in the list;
  afterwards the values shift.
- **A picture replaced without adjusting the areas.** The areas lie in pixels on the picture. If the new picture has
  other dimensions or another content, they lie in the wrong place.
