# Ablegeliste (drop list)

## What the drop list is for

A drop list holds items that are dragged with the mouse or a finger: words, pictures or sounds. Drop lists make up
assignments (items are put from a start list into target lists) and orderings (items are put in an order within one
list). A drop list can also be a gap in a [Lückentext (cloze)](cloze.html) or stand in a cell of a
[table](table.html).

In simple mode drop lists are made with *Assistent: Drag & Drop*. With *Zuordnung* (assignment), *Zuordnung (2-seitig)*
(assignment, two pages) or *Sortieren* (ordering) it builds a whole section, with a question, a start list and target
lists that are already connected to each other. In expert mode the drop list is also found singly in the element bar in
the group *(Zu)Ordnung* (assignment).

## What it looks like

![The assistant for assignments](drop-list-assistant.png "In the assistant, the items of the start list and the labels of the targets are entered. Every target label becomes a target list of its own.")

![An assignment in the editor](drop-list-start.png "The finished assignment: at the top the start list with fox, shark and eagle, below it one target list each for forest, sea and air. The start list is selected.")

![The settings of a target list in simple mode](drop-list-target.png "The properties panel of a target list in simple mode. The target list is connected to the three other lists.")

![The settings of a target list in expert mode](drop-list-target-expert.png "The same target list in expert mode. Nur ein Element and Verdrängen erlauben are switched on, as the assistant sets them for targets.")

## Settings

### In simple mode

The items of a list are under *Vorbelegung* (preset) when a single drop list is selected. An item is added with *Neue
Option* (new option), removed with the cross and reordered by dragging. The wrench opens *Ablegelistenoption anpassen*
(adjust drop list option): there the item gets its text, its *ID* and, if wanted, a picture or a sound. The picture
comes with *Bild laden* (load picture), *Bild entfernen* (remove picture), *Bild verkleinern* (shrink picture, see the
[properties panel](properties-panel.html)) and the *Bildposition* (picture position) relative to the text, *oberhalb*,
*unterhalb*, *links* or *rechts* (above, below, left, right); the sound with *Audio laden* (load audio), *Audio
ändern* (change audio) once there is one, *Audio anpassen* (adjust audio) and *Audio entfernen* (remove audio). A
sound goes through the window *Audio importieren* (import audio) when it is loaded, and *Audio anpassen* sends one
already loaded through it again, as for the [audio](audio.html). *Vorschau* (preview) shows the item with text and
picture.

- ***Schreibschutz*** (read-only), as described in the [properties panel](properties-panel.html). The drop list has no
  *Beschriftung* (label).
- ***Verbundene Ablegelisten* (connected drop lists):** the lists into which items *from this list* may be dragged.
  The connection only works in this direction. For an item to be dragged from a target list back into the start list,
  the target list has to be connected to the start list as well. The assistant connects all its lists to each other.
  *Alle Auswählen* (select all) in the list connects the list to all other drop lists of the unit.
- ***Ausrichtung* (alignment):** *vertikal* (vertical), *horizontal linksbündig* (horizontal, left-aligned) or
  *horizontal zentriert* (horizontal, centred).
- ***Feste Breite*** (fixed width) with ***Breite*** (width): with the tick the list is exactly *Breite* pixels wide,
  without it the list fills the width of its place. Besides, *Maximalbreite setzen* (set maximum width), as described
  in the [properties panel](properties-panel.html). In expert mode these fields are in the tab *Position & Maße* (position and size).

How a list behaves while items are dragged is set by the assistant in simple mode, and it stays that way:

- With *Zuordnung* and *Zuordnung (2-seitig)* every target list takes one item. An item dropped later replaces the one
  there, and the replaced one goes back to the list it came from. In the start list a grey placeholder remains where an
  item was dragged out.
- With *Sortieren* there is a single list whose items can be reordered within it.
- In all three, the lists an item may be dropped into are highlighted while it is dragged.

### In expert mode as well

Here the behaviour of every list can be changed on its own.

- ***Sortierliste* (sort list):** The items can be reordered within the list. An ordering task is a single list with
  this setting.
- ***Nur ein Element* (only one item):** The list takes one item at most.
- ***Verdrängen erlauben* (allow replacement):** A new item replaces the one there, and the replaced one goes back to
  the list it came from. *Verdrängen erlauben* switches *Nur ein Element* on as well; without *Nur ein Element* there is
  no replacement.
- ***Elemente kopieren* (copy items):** The item stays in this list when it is dragged; a copy is dropped. This way an
  item can be used more than once.
- ***Platzhalter anzeigen* (show placeholders):** Where an item was dragged out, a grey placeholder remains. This
  setting excludes *Sortierliste*, *Verdrängen erlauben* and *Elemente kopieren*.
- ***Platzhalter mit Durchschrift* (placeholders with carbon copy):** only with *Platzhalter anzeigen*, and ticked at
  first. The placeholder shows the item that was dragged out, faded; without the tick it stays empty.
- ***Nummerierung anzeigen* (show numbering):** every item has its number in the list in front of it, 1., 2. and so
  on; with ***Nummerierung bei 0 beginnen*** (start numbering at 0) from 0.
- ***Potentielle Ablagen hervorheben* (highlight possible targets):** While an item is dragged, the lists it may be
  dropped into are highlighted. Their frame has the ***Farbe der Hervorhebung*** (highlight colour), `#006064` at
  first.
- ***Pflichtfeld*** (required) with ***Warnmeldung*** (warning message) and ***Relevant für „Presentation
  Complete“*** (relevant for presentation complete), as described in the [properties panel](properties-panel.html).
- *Position & Maße* (position and size) as in the [properties panel](properties-panel.html). A drop list made singly
  has a *Mindesthöhe* (minimum height) of 57 pixels and a *Breite* of 240 at first.
- *Gestaltung* (styling): *Hintergrundfarbe* (background colour) of the list, `#ededed` at first, and *Hintergrundfarbe
  der Elemente* (background colour of the items) for the items, also while they are dragged, `#c9e0e0` at first; and
  *Schriftfarbe*, *Schriftgröße*, *Fett*, *Kursiv* and *Unterstrichen* (font colour, font size, bold, italic,
  underlined) for the items.

## What the coding receives

Every drop list delivers a variable under its ID. Its value is the list of the IDs of the items that lie in it at the
end, in their order. An empty list delivers an empty list.

Which values are possible follows from the connections: the items of the list itself and those of all lists from which
items may be dragged into it, also by way of other lists. No foreign item passes through a list with *Elemente
kopieren* (copy items) or *Platzhalter anzeigen* (show placeholders), since it only takes back its own. In the
assignment above, the target list for the forest can therefore receive the IDs of
fox, shark and eagle.

The ID of an item is what the coding sees, not its text. It is best given before the coding is set up in the studio.

## Typical mistakes

- **The connection points the wrong way.** A connection is set on the list items are dragged *from*. If only the
  target list is connected to the start list, nothing can be dragged to the target. This can happen in either mode as
  soon as connections are changed by hand.
- **No way back.** If the start list is connected to the targets but no target to the start list, an answer put in the
  wrong place can only be dragged into another target, not back.
- **Two items with the same ID.** Answers store the ID of an item; if it occurs twice, an answer cannot be matched to an
  item with certainty. This easily happens when sections are copied. Under *Hinweise zur Aufgabe* (notes on the unit)
  the editor reports *Doppelte Namen von Einträgen* (duplicate item names).
- **Too much in one target** (expert mode only). Without *Nur ein Element* a target list takes any number of items. For
  an assignment in which every target has exactly one answer, the setting is part of it. The assistant's targets have
  it.
