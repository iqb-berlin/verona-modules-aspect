# Kontrollkästchen (checkbox)

## What the checkbox is for

A checkbox is ticked or not. Several checkboxes one below the other allow a question with several right answers, since
each is ticked on its own.

In simple mode, checkboxes are made with *Assistent: Kontrollkästchen* (checkbox assistant): it puts the question in a
text and makes one checkbox for each option. A checkbox also exists as a gap in the [Lückentext (cloze)](cloze.html)
and in a cell of a table. In expert mode it is found on its own in the group *Auswahl* (choice).

## What it looks like

![The checkbox assistant](checkbox-assistant.png "The checkbox assistant with a question and three options.")

With *Bildoptionen verwenden* (use picture options) each checkbox shows a picture instead of a text.

![The properties panel of a checkbox](checkbox-editor.png "The settings of a checkbox in simple mode.")

## Settings

### In simple mode

- *ID*: the name under which the coding finds the answer. The assistant makes one checkbox with an ID of its own for
  each option.
- *Beschriftung* (label): the text next to the box.
- *Schreibschutz* (read-only): the box cannot be ticked or unticked.
- *Bild statt Textbeschriftung* (picture instead of text label, the picture symbol): a picture loaded stands above
  the box instead of the text; the field *Beschriftung* is then locked. Next to the picture symbol, *Bild verkleinern*
  (shrink picture) and *Bild entfernen* (remove picture) appear. With *Bild entfernen* the picture is taken out again;
  the box then shows its label once more, which was kept while the picture was there. The label goes into the coding
  with a picture as well.
- *Vorbelegung* (preset): *wahr* (true) means the box is ticked from the start; *falsch* (false) at first.
- *Vertikale Knopfausrichtung* (vertical button alignment): where the box stands next to a label of several lines,
  *an der ersten Zeile* (at the first line, at first) or *zentriert* (centred). With a picture the setting is not
  offered, since the box then stands below the picture.
- *Maximalbreite setzen* (set maximum width) with *Maximalbreite* (maximum width) and *Bild verkleinern* (shrink
  picture), as described in the [properties panel](properties-panel.html).

### In expert mode as well

- *Auswahl durchstreichen* (cross out the choice): when the checkbox is ticked, its label is crossed out.
- *Pflichtfeld* (required) with *Warnmeldung* (warning message) and *Relevant für "Presentation Complete"* (relevant
  for presentation complete), as described in the [properties panel](properties-panel.html). A required checkbox
  counts as answered only once it is ticked.
- *Position & Maße* (position and size) as in the [properties panel](properties-panel.html).
- *Gestaltung* (styling): *Hintergrundfarbe* (background colour), *Schriftfarbe* (font colour), *Schriftgröße* (font
  size) and *Fett*, *Kursiv* and *Unterstrichen* (bold, italic, underlined). There is no *Zeilenhöhe* (line height)
  here.

## What the coding receives

Each checkbox delivers a variable of its own under its ID: true (ticked) or false. A box the test taker did not click
reports its preset, but as displayed only; the value counts as changed once it has been clicked. So the coding can tell
"deliberately not ticked" from "not worked on" only where the test taker ticked the box and then unticked it.

## Typical mistakes

- **No IDs given.** The assistant makes the checkboxes with numbered IDs. A telling ID for each box, after its option
  for instance, makes the coding readable.
- **Exactly one answer expected.** Checkboxes allow any combination. For exactly one choice there are the
  [Optionsfelder (radio buttons)](radio.html).
