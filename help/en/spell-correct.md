# Correct a word (Wort korrigieren)

## What the element is for

A word is misspelt. The test taker clicks it; it is struck through, and the correct spelling is written above it. A
second click takes the strike-through back.

*Wort korrigieren* exists in the expert mode only, in the group *Eingabe* (input).

## What it looks like

![The element on the page](spell-correct-section.png "The word \"Farrad\" as the test taker finds it.")

![The properties panel](spell-correct-editor.png "The settings of the element.")

## Settings

### In the simple mode

An existing element shows in the simple mode:

- *ID*.
- *Beschriftung* (label): the word to be corrected.
- *Schreibschutz* (read-only) and *Maximalbreite setzen* (set maximum width) as described in the
  [properties panel](properties-panel.html). With *Schreibschutz* the word cannot be clicked.

### In addition in the expert mode

- *Pflichtfeld* (required) with *Warnmeldung* (warning message) and *Relevant für "Presentation Complete"* (relevant
  for presentation complete) as described in the [properties panel](properties-panel.html).
- *Tastatur* (keyboard) and *Eingabehilfe* (input aid) as for the [text field](text-field.html) (see [input aids and keyboards](input-assistance.html)).
- *Position & Maße* (position and size) as described in the [properties panel](properties-panel.html).
- *Gestaltung* (styling): *Hintergrundfarbe*, *Schriftfarbe*, *Schriftgröße*, *Fett*, *Kursiv*, *Unterstrichen*
  (background colour, font colour, font size, bold, italic, underlined). The element has no *Zeilenhöhe* (line height).

## What the coding receives

One variable under the ID: the spelling written in. As long as the word has not been clicked, the variable has no
value. If it is struck through but nothing is written, it is an empty text.

## Typical mistakes

- **Not clicked and empty confused.** "No value" means the test taker took the word for correct or did not work on it;
  an empty text means they struck it through but wrote nothing. The coding can tell the two apart.
- **Upper and lower case not considered.** The coding receives the spelling as it was typed.
