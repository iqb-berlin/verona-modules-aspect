# Text area (Eingabebereich)

## What the text area is for

A text area takes a longer answer over several lines, such as a justification or a description.

In the simple mode it comes about with *Assistent: Antwortfeld(er)* (assistant: answer fields) and the
*Antwortfeldgröße* (answer field size) *Mehrzeilig* (multi-line). *Assistent: MC* also adds one with
*Begründungsfeld anfügen* (add a justification field). A text area also exists in a cell of a table. In the expert
mode it is a single element in the group *Eingabe* (input).

## What it looks like

![The properties panel of a text area](text-area-editor.png "The settings of a text area in the simple mode, with the settings for the lines.")

## Important settings

### In the simple mode

- *ID*, *Beschriftung* (label), *Schreibschutz* (read-only) and *Vorbelegung* (preset) as for the
  [text field](text-field.html).
- *Dynamische Zeilen* (dynamic lines): the area grows with the text. Switched off, *Zeilen* (lines) sets the fixed
  height; switched on, *Erwartete Zeichenanzahl* (expected number of characters) sets the height at the start.
- *Wörter zählen* (count words): the number of words written is shown below the area.
- *Textausrichtung* (text alignment).

### In addition in the expert mode

- *Größenverstellbar* (resizable) and *Automatische Höhenanpassung* (automatic height).
- *Minimallänge*, *Maximallänge* and *Muster* (minimum length, maximum length, pattern) with warning messages,
  *Aussehen* (appearance).
- *Tastatur* (keyboard) and *Eingabehilfe* (input help) as for the text field.
- *Pflichtfeld* (required) with *Warnmeldung* (warning message).
- The tabs for position, size and styling.

## What the coding receives

One variable under the ID: the text written, with its line breaks.

## Typical mistakes

- **Fixed lines too few.** Without *Dynamische Zeilen* the test taker has to scroll in a small area. For answers of
  unknown length, dynamic lines are better.
- **Formulas expected in the text.** In a text area, formulas can only be written as characters. For text with
  formulas there is the [formula area](text-area-math.html).
