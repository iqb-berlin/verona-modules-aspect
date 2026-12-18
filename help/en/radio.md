# Optionsfelder (radio buttons)

## What the radio buttons are for

Radio buttons ask a question with several answers, of which exactly one is chosen (multiple choice). When another
option is clicked, the one chosen before is no longer chosen.

In simple mode, radio buttons are made with *Assistent: MC* (MC assistant), choosing *Text*. It puts the question in a
text and the radio buttons below it; on request a field for a reason is added. In expert mode the radio buttons are
also found on their own in the group *Auswahl* (choice). For options that show pictures there are the
[Optionsfelder mit Bild (radio buttons with pictures)](radio-group-images.html).

## What they look like

![The MC assistant](radio-assistant.png "The MC assistant with a question and three options.")

In the assistant the question, an optional *Satzanfang* (sentence start) and the options are entered. An option is
taken over with the plus, edited with the wrench and removed with the cross; dragging changes the order.

![The properties panel of the radio buttons](radio-editor.png "The settings of the radio buttons in simple mode.")

## Settings

### In simple mode

- *ID*: the name under which the coding finds the answer.
- *Beschriftung* (label): a text above the options. The assistant puts the *Satzanfang* (sentence start) here if one
  was entered, and the question in a text of its own above.
- *Schreibschutz* (read-only): the options are shown but cannot be chosen.
- *Vorbelegung* (preset): an option that is chosen from the start; at first *undefiniert* (undefined), that is none. It
  belongs to its option: moved, the option takes the preset along; removed, it takes it away.
- *Optionen* (options): an option is entered under *Neue Option* (new option) and taken over with the plus, edited in
  a dialog with the wrench, removed with the cross and moved by dragging.
- *Ausrichtung* (alignment): the options one below the other (*vertikal*, vertical, at first) or side by side
  (*horizontal*).
- *Vertikale Knopfausrichtung* (vertical button alignment): where the button stands next to an option of several
  lines, *an der ersten Zeile* (at the first line, at first) or *zentriert* (centred).
- *Maximalbreite setzen* (set maximum width) with *Maximalbreite* (maximum width), as described in the
  [properties panel](properties-panel.html).

### In expert mode as well

- *Nicht gewählte Optionen durchstreichen* (cross out the options not chosen): once one is chosen, the others are
  crossed out.
- *Pflichtfeld* (required) with *Warnmeldung* (warning message) and *Relevant für "Presentation Complete"* (relevant
  for presentation complete), as described in the [properties panel](properties-panel.html).
- *Position & Maße* (position and size) as in the [properties panel](properties-panel.html).
- *Gestaltung* (styling): *Hintergrundfarbe* (background colour), *Schriftfarbe* (font colour), *Schriftgröße* (font
  size), *Zeilenhöhe* (line height) and *Fett*, *Kursiv* and *Unterstrichen* (bold, italic, underlined), for the label
  and the options.

## What the coding receives

One variable under the ID: the number of the chosen option, counted from 1 in the order of the options. The texts of
the options appear in the coding as the labels of the values. As long as nothing is chosen, the player reports the
element as displayed only.

## Typical mistakes

- **Options reordered or deleted after the coding was set up.** The coding receives the number, not the text. If an
  option is moved, or one before it deleted, the same number means a different answer, and the coding in the studio
  has to be adjusted.
- **The ID changed after the coding.** The studio finds the coding by the ID; after a rename it has to be adjusted
  there.
- **Several answers expected.** Radio buttons allow exactly one choice. For several right answers there is
  *Assistent: Kontrollkästchen* (checkbox assistant), see [Kontrollkästchen (checkbox)](checkbox.html).
