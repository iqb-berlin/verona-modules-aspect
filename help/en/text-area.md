# Text area (Eingabebereich)

## What the text area is for

A text area takes a longer answer over several lines, such as a justification or a description.

In the simple mode it comes about with *Assistent: Antwortfeld(er)* (assistant: answer fields) and the
*Antwortfeldgröße* (answer field size) *Mehrzeilig* (multi-line). *Assistent: MC* also adds one with
*Begründungsfeld anfügen* (add a justification field). A text area also exists in a cell of a table. In the expert
mode it is a single element in the group *Eingabe* (input).

## What it looks like

![The properties panel of a text area](text-area-editor.png "The settings of a text area in the simple mode, with the settings for the lines.")

## Settings

### In the simple mode

- *ID*, *Beschriftung* (label) and *Vorbelegung* (preset) as for the [text field](text-field.html).
- *Dynamische Zeilen* (dynamic lines), switched on at first: the height follows from *Erwartete Zeichenanzahl*
  (expected number of characters, 135 at first), namely as many lines as this number of characters needs at the width
  of the area. Switched off, *Zeilen* (lines, 3 at first) sets the height. Either way the area does not grow with the
  text; what does not fit is scrolled.
- *Wörter zählen* (count words): the number of words written is shown below the area.
- *Textausrichtung* (text alignment): the buttons *linksbündig* (left, chosen at first), *zentriert* (centred) and
  *rechtsbündig* (right).
- *Schreibschutz* (read-only) and *Maximalbreite setzen* (set maximum width) as described in the
  [properties panel](properties-panel.html).

### In addition in the expert mode

- *Pflichtfeld* (required) with *Warnmeldung* (warning message) and *Relevant für "Presentation Complete"* (relevant
  for presentation complete) as described in the [properties panel](properties-panel.html).
- *Größenverstellbar* (resizable): the test taker can drag the area taller or shorter at its bottom right corner.
- *Automatische Höhenanpassung* (automatic height): the area grows with the text; *Zeilen* gives the height at the
  start. It can only be switched on without *Dynamische Zeilen*, and *Dynamische Zeilen* only without it.
- *Aussehen* (appearance): *Umrandet* (outlined, chosen at first) or *Ausgefüllt* (filled), as for the
  [text field](text-field.html).
- *Tastatur* (keyboard) and *Eingabehilfe* (input aid) as for the text field, and, once an input aid is chosen,
  *Eingabetaste hinzufügen* (add Enter key) for a key that starts a new line (see [input aids and keyboards](input-assistance.html)).
- *Position & Maße* (position and size) as described in the [properties panel](properties-panel.html). With
  *Maximalhöhe setzen* (set maximum height) the area gets no taller than this value, and its text is scrolled inside.
- *Gestaltung* (styling): *Hintergrundfarbe*, *Schriftfarbe*, *Schriftgröße*, *Zeilenhöhe* (135 at first), *Fett*,
  *Kursiv*, *Unterstrichen* (background colour, font colour, font size, line height, bold, italic, underlined).

*Minimallänge*, *Maximallänge* and *Muster* (minimum length, maximum length, pattern) belong to the
[text field](text-field.html) only, not to the text area.

## What the coding receives

One variable under the ID: the text written, with its line breaks.

## Typical mistakes

- **Area too small.** If the area is lower than the answer, the test taker has to scroll in it. The height follows
  *Erwartete Zeichenanzahl* or *Zeilen*, not the text. For answers of unknown length, *Automatische Höhenanpassung*
  (in the expert mode) lets the area grow with them.
- **Formulas expected in the text.** In a text area, formulas can only be written as characters. For text with
  formulas there is the [formula area](text-area-math.html).
