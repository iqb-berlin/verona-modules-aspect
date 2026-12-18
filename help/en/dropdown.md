# Klappliste (dropdown)

## What the dropdown is for

A dropdown shows one option and, when clicked, opens the list of all options, of which one is chosen. It takes little
space and so suits many options or a choice in the middle of a text.

In simple mode the dropdown exists only as a gap in the [Lückentext (cloze)](cloze.html). On its own it is found in
expert mode in the group *Auswahl* (choice).

## What it looks like

![A dropdown on the page](dropdown-section.png "A dropdown that shows its label as long as nothing is chosen.")

As long as nothing is chosen, the dropdown shows its label.

![The properties panel of the dropdown](dropdown-editor.png "The settings of the dropdown in expert mode.")

## Settings

### In simple mode

A dropdown that exists, as a gap for instance, shows in simple mode:

- *ID*: the name under which the coding finds the answer.
- *Beschriftung* (label): a dropdown standing on its own shows this text as long as nothing is chosen, and afterwards
  small above the chosen option.
- *Schreibschutz* (read-only): the dropdown shows its choice but cannot be opened.
- *Vorbelegung* (preset): an option that is chosen from the start; at first *undefiniert* (undefined), that is none. It
  belongs to its option: moved, the option takes the preset along; removed, it takes it away.
- *Optionen* (options): an option is entered under *Neue Option* (new option) and taken over with the plus, edited in
  a dialog with the wrench, removed with the cross and moved by dragging.
- *Deselektion erlauben* (allow deselection): the list begins with an empty entry, with which the test taker takes the
  choice back. Off at first.
- *Maximalbreite setzen* (set maximum width) with *Maximalbreite* (maximum width), as described in the
  [properties panel](properties-panel.html).

### In expert mode as well

- *Pflichtfeld* (required) with *Warnmeldung* (warning message) and *Relevant für "Presentation Complete"* (relevant
  for presentation complete), as described in the [properties panel](properties-panel.html).
- *Position & Maße* (position and size) as in the [properties panel](properties-panel.html).
- *Gestaltung* (styling): *Hintergrundfarbe* (background colour) of the field; *Schriftfarbe* (font colour),
  *Schriftgröße* (font size) and *Fett*, *Kursiv* and *Unterstrichen* (bold, italic, underlined) for the label, the
  chosen option and the options of the open list. There is no *Zeilenhöhe* (line height) here.

## What the coding receives

One variable under the ID: the number of the chosen option, counted from 1. With *Deselektion erlauben* the variable
can also be empty again.

## Typical mistakes

- **Options reordered or deleted after the coding was set up.** The coding receives the number, not the text; after a
  change the same number means a different answer.
- **An option as a prompt.** A first option such as "please choose" is an answer that can be chosen, with the
  number 1. The label is there for the prompt.
