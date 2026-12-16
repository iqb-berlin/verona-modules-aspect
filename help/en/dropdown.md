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

## Important settings

### In simple mode

A dropdown that exists, as a gap for instance, shows in simple mode:

- *ID*, *Beschriftung* (label), *Schreibschutz* (read-only) and *Vorbelegung* (preset).
- *Optionen* (options): add, edit, remove, reorder.
- *Deselektion erlauben* (allow deselection): the test taker can take the choice back.

### In expert mode as well

- *Pflichtfeld* (required) with *Warnmeldung* (warning).
- The tabs for position, size and styling.

## What the coding receives

One variable under the ID: the number of the chosen option, counted from 1. With *Deselektion erlauben* the variable
can also be empty again.

## Typical mistakes

- **Options reordered or deleted after the coding was set up.** The coding receives the number, not the text; after a
  change the same number means a different answer.
- **An option as a prompt.** A first option such as "please choose" is an answer that can be chosen, with the
  number 1. The label is there for the prompt.
