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

## Important settings

### In simple mode

- *ID*: the name under which the coding finds the answer. The assistant makes one checkbox with an ID of its own for
  each option.
- *Beschriftung* (label): the text next to the box; with the picture button below it a picture is shown instead.
- *Schreibschutz* (read-only).
- *Vorbelegung* (preset): *wahr* (true) means the box is ticked from the start.
- *Vertikale Knopfausrichtung* (vertical button alignment): where the box stands next to a label of several lines.

### In expert mode as well

- *Auswahl durchstreichen* (cross out the choice): when the checkbox is ticked, its label is crossed out.
- *Pflichtfeld* (required) with *Warnmeldung* (warning).
- The tabs for position, size and styling.

## What the coding receives

Each checkbox delivers a variable of its own under its ID: true (ticked) or false. A box the test taker did not click
reports its preset, but as displayed only; the value counts as changed once it has been clicked. So the coding can tell
"deliberately not ticked" from "not worked on" only where the test taker ticked the box and then unticked it.

## Typical mistakes

- **No IDs given.** The assistant makes the checkboxes with numbered IDs. A telling ID for each box, after its option
  for instance, makes the coding readable.
- **Exactly one answer expected.** Checkboxes allow any combination. For exactly one choice there are the
  [Optionsfelder (radio buttons)](radio.html).
