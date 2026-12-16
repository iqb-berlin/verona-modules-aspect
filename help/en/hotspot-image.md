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

## Important settings

### In simple mode

Areas on a picture that exist show in simple mode *ID*, *Schreibschutz* (read-only), the picture and the list of
*Bereiche* (areas).

Each area has in its dialog:

- *Abstand von oben* (distance from the top), *Abstand von links* (distance from the left), *Bereichsbreite* (width)
  and *Bereichshöhe* (height), in pixels on the picture.
- *Bereichsform* (shape): rectangle, ellipse or triangle, with a *Drehung* (rotation).
- *Rahmenbreite* (border width) and *Füllfarbe (bei Aktivierung)* (fill colour when chosen).
- *Aktivierter Bereich* (chosen area): the area is chosen from the start.
- *Schreibgeschützt* (read-only): the area cannot be clicked.

### In expert mode as well

- *Pflichtfeld* (required) with *Warnmeldung* (warning).
- The tabs for position and size.

## What the coding receives

One variable under the ID with one value per area, in the order of the list: true (chosen) or false. In the coding the
values are labelled with the shape and number of the area, such as "Rectangle(0)" for the first rectangle.

## Typical mistakes

- **Areas deleted or made anew after the coding was set up.** The coding knows the areas by their place in the list;
  afterwards the values shift.
- **A picture replaced without adjusting the areas.** The areas lie in pixels on the picture. If the new picture has
  other dimensions or another content, they lie in the wrong place.
