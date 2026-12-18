# Optionsfelder mit Bild (radio buttons with pictures)

## What the radio buttons with pictures are for

They work like the [Optionsfelder (radio buttons)](radio.html): of several options exactly one is chosen. Each option
shows a picture, on request with a text below it, and the options stand side by side in rows.

In simple mode they are made with *Assistent: MC* (MC assistant), choosing *Bilder* (pictures). In expert mode they
are also found on their own in the group *Auswahl* (choice).

## What they look like

![The MC assistant with pictures](radio-group-images-assistant.png "The assistant after choosing Bilder, with three options, each with a picture.")

An option with a picture is made with the picture symbol next to *Neue Option* (new option). The dialog takes a text
and, with *Bild laden* (load picture), a picture.

## Settings

### In simple mode

- *Bilder je Zeile* (pictures per row) in the assistant, in the properties panel *Elemente je Zeile begrenzen* (limit
  the elements per row) with *Anzahl der Elemente* (number of elements): how many options stand side by side. Without
  a limit, all of them stand in one row.
- As with the [radio buttons](radio.html): *ID*, *Beschriftung* (label), *Schreibschutz* (read-only), *Vorbelegung*
  (preset) and *Optionen* (options). The assistant leaves the *Beschriftung* empty and puts the question in a text of
  its own above. *Ausrichtung* (alignment) and *Vertikale Knopfausrichtung* (vertical button alignment) do not exist
  here.
- The picture symbol next to *Neue Option* (new option), *Option mit Bild hinzufügen* (add option with picture), opens
  the dialog of a new option; it is added with *Speichern* (save). In the dialog of an option, *Bild laden* (load picture) loads a
  picture, *Bild entfernen* (remove picture) takes it out, *Bild verkleinern* (shrink picture) shrinks it, and
  *Bildposition* (picture position) puts it *oberhalb*, *unterhalb*, *links* or *rechts* (above, below, left or right)
  of the text. An option from the picture symbol starts with *links*. One from *Neue Option* starts with *oberhalb* in
  the properties panel; in the assistant it gets no picture.
- *Maximalbreite setzen* (set maximum width) with *Maximalbreite* (maximum width) and *Bild verkleinern* (shrink
  picture), as described in the [properties panel](properties-panel.html).

### In expert mode as well

- *Pflichtfeld* (required) with *Warnmeldung* (warning message) and *Relevant für "Presentation Complete"* (relevant
  for presentation complete), as described in the [properties panel](properties-panel.html).
- *Position & Maße* (position and size) as in the [properties panel](properties-panel.html).
- *Gestaltung* (styling): *Schriftfarbe* (font colour), *Schriftgröße* (font size) and *Fett*, *Kursiv* and
  *Unterstrichen* (bold, italic, underlined) for the texts of the options; the *Schriftgröße* applies to the label as
  well. *Hintergrundfarbe* (background colour) and *Zeilenhöhe* (line height) do not exist here.

## What the coding receives

As with the radio buttons: the number of the chosen option, counted from 1. The text of the option serves as the label
of the value; an option without a text can be told apart in the coding by its number only.

## Typical mistakes

- **Options without a text.** In the coding they are mere numbers. A short text below the picture helps the coding,
  even where the test takers would not need it.
- **Large pictures.** Every picture is stored and loaded with the unit. A picture can be made smaller when it is
  uploaded, and later with *Bild verkleinern* (shrink picture) in the dialog of the option; that keeps the unit small.
- **Options reordered or deleted after the coding was set up.** As with the radio buttons, the same number then means
  a different answer.
