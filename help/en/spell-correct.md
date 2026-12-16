# Correct a word (Wort korrigieren)

## What the element is for

A word is misspelt. The test taker clicks it; it is struck through, and the correct spelling is written above it. A
second click takes the strike-through back.

*Wort korrigieren* exists in the expert mode only, in the group *Eingabe* (input).

## What it looks like

![The element on the page](spell-correct-section.png "The word \"Farrad\" as the test taker finds it.")

![The properties panel](spell-correct-editor.png "The settings of the element.")

## Important settings

### In the simple mode

An existing element shows *ID*, *Beschriftung* (label) and *Schreibschutz* (read-only) in the simple mode. The
*Beschriftung* is the word to be corrected.

### In addition in the expert mode

- *Tastatur* (keyboard) and *Eingabehilfe* (input help) as for the [text field](text-field.html). Unlike there,
  *Tastatur einblenden* (show keyboard), *Betriebssystem-Tastatur unterbinden* (suppress the system keyboard) and
  *Tastatur mit Eingabehilfe erweitern* (add the input help to the keyboard) are preset: in the player an on-screen
  keyboard appears for writing.
- *Pflichtfeld* (required) with *Warnmeldung* (warning message).
- The tabs for position, size and styling.

## What the coding receives

One variable under the ID: the spelling written in. As long as the word has not been clicked, the variable has no
value. If it is struck through but nothing is written, it is an empty text.

## Typical mistakes

- **Not clicked and empty confused.** "No value" means the test taker took the word for correct or did not work on it;
  an empty text means they struck it through but wrote nothing. The coding can tell the two apart.
- **Upper and lower case not considered.** The coding receives the spelling as it was typed.
