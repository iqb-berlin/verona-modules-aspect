# Formula area (Formelbereich)

## What the formula area is for

In a formula area, text is written over several lines, and formulas can be inserted into it, for a solution path for
example. The formulas are written with a formula keyboard, as in the [formula field](math-field.html).

In the simple mode it comes about with *Assistent: Antwortfeld(er)* (assistant: answer fields) when *Mehrzeilig*
(multi-line) and *Formeleingabefelder verwenden* (use formula fields) are chosen. *Assistent: MC* adds one as a
justification field when *Formeleingabefeld verwenden* (use formula field) is chosen there. In the expert mode it is a
single element in the group *Eingabe* (input).

## What it looks like

![The properties panel of a formula area](text-area-math-editor.png "The settings of a formula area in the simple mode.")

In the player the test taker switches between text and formula; a formula is written with the formula keyboard. This
can be tried out in the studio's preview.

## Important settings

### In the simple mode

- *ID*, *Beschriftung* (label) and *Schreibschutz* (read-only).
- *Zeilen* (lines): the height of the area.

### In addition in the expert mode

- *Automatische Höhenanpassung* (automatic height): the area grows with its content.
- The choice of formula keyboards, as for the [formula field](math-field.html).
- *Tastatur* (keyboard) and *Eingabehilfe* (input help) for the text.
- *Pflichtfeld* (required) with *Warnmeldung* (warning message).
- The tabs for position, size and styling.

## What the coding receives

One variable under the ID in the format `MATH_TEXT_MIX`: a list of parts in the order of the area, each part a text
or a formula. A formula is written in LaTeX notation.

## Typical mistakes

- **A formula area where a formula field will do.** If only a result such as a fraction is expected, a
  [formula field](math-field.html) is easier to code than a mix of text and formulas.
- **The formula keyboard not tried out.** What the test taker can enter only shows in the player. A look at the
  preview before the test is worth it.
