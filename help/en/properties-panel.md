# Properties panel

## What it shows

The properties panel on the right shows the settings of the selected element. At its top are the kind of element and
its ID. With nothing selected it says *Kein Element ausgewählt* (no element selected).

In simple mode it has one tab, *Elementspezifische Eigenschaften* (element properties, the spanner symbol): the settings
the content needs. What is there is described in the chapter of each element. Below it is *Element löschen* (delete
element).

## The tabs in expert mode

Expert mode adds two tabs if the element has the settings:

- *Position & Maße* (position and size, the rectangle symbol): width and height, with minimum and maximum values if
  wanted, and the element's place. In a section with dynamic layout that is the cell (row and column, spanning several
  if wanted) with the outer margins, in a section with free placement the position in pixels. In addition there is the
  layer that decides which element lies on top where elements overlap.
- *Gestaltung* (styling, the palette symbol): colours and font, for some elements the border as well.

![The tab position and size](properties-position.png "Position and size of a text field in a section with dynamic layout.")

At the bottom, expert mode adds:

- *Elementinteraktion erlauben* (allow element interaction): the element can be used on the canvas as in the player,
  for instance a slider moved. Without the tick, a click only selects the element.
- *Element duplizieren* (duplicate element): makes a copy with an ID of its own. This works with a single element only.

![The tab styling](properties-styling.png "The styling of a text field.")

## The ID

Every element has an ID, under which the player reports its answer and the coding finds it. The editor gives it when
the element is made; it is changed in the field *ID*. Letters without umlauts, digits, `_` and `-` are allowed, no
space. Every ID may occur only once in the unit, and upper and lower case do not count as a difference. The field does
not take an ID that breaks one of these rules and says below it why.

An ID that has already been coded is best left as it is: the studio finds the coding by the ID.

## Several elements at once

With several elements selected using the shift key, the top says *Mehrfachauswahl* (multiple selection). The
properties panel shows the settings all of them have, and a change applies to all. Where the elements have different
values, the field stays empty. The ID cannot be changed this way, and duplicating does not work.
