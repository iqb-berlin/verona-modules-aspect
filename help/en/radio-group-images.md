# Optionsfelder mit Bild (radio buttons with pictures)

## What the radio buttons with pictures are for

They work like the [Optionsfelder (radio buttons)](radio.html): of several options exactly one is chosen. Each option
shows a picture, on request with a text below it, and the options stand side by side in rows.

In simple mode they are made with *Assistent: MC* (MC assistant) in its tab *Bilder* (pictures). In expert mode they
are also found on their own in the group *Auswahl* (choice).

## What they look like

![The MC assistant with pictures](radio-group-images-assistant.png "The tab Bilder of the assistant with three options, each with a picture.")

An option with a picture is made with the picture symbol next to *Neue Option* (new option). The dialog takes a text
and, with *Bild laden* (load picture), a picture.

## Important settings

### In simple mode

- *Bilder je Zeile* (pictures per row) in the assistant, in the properties panel *Elemente je Zeile begrenzen* (limit
  the elements per row) with *Anzahl der Elemente* (number of elements): how many options stand side by side.
- Everything else as with the [radio buttons](radio.html): *ID*, *Beschriftung* (label), *Schreibschutz* (read-only),
  *Vorbelegung* (preset) and *Optionen* (options).

### In expert mode as well

- *Pflichtfeld* (required) with *Warnmeldung* (warning).
- The tabs for position and size.

## What the coding receives

As with the radio buttons: the number of the chosen option, counted from 1. The text of the option serves as the label
of the value; an option without a text can be told apart in the coding by its number only.

## Typical mistakes

- **Options without a text.** In the coding they are mere numbers. A short text below the picture helps the coding,
  even where the test takers would not need it.
- **Large pictures.** Every picture is stored and loaded with the unit. A picture can be made smaller when it is
  uploaded; that keeps the unit small.
- **Options reordered or deleted after the coding was set up.** As with the radio buttons, the same number then means
  a different answer.
