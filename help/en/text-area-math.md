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

In the player the button *Formel einfügen* (insert formula) above the area inserts a formula at the cursor; it is
written with the formula keyboard. This
can be tried out in the studio's preview.

## Settings

### In the simple mode

- *ID*.
- *Beschriftung* (label): a text above the area.
- *Zeilen* (lines, 2 at first): the height of the area. What does not fit is scrolled inside the area.
- *Schreibschutz* (read-only) and *Maximalbreite setzen* (set maximum width) as described in the
  [properties panel](properties-panel.html).

The formula area has no *Vorbelegung* (preset).

### In addition in the expert mode

- *Pflichtfeld* (required) with *Warnmeldung* (warning message) and *Relevant für "Presentation Complete"* (relevant
  for presentation complete) as described in the [properties panel](properties-panel.html).
- *Automatische Höhenanpassung* (automatic height): the area grows with its content; *Zeilen* gives the height at the
  start.
- *Formeleingabelayouts auswählen* (choose formula input layouts): which tabs the formula keyboard has, with the same
  choice and the same four presets as for the [formula field](math-field.html). Here the editor shows a note only
  when *Lateinische Buchstaben* (Latin letters) and *Deutsche Buchstaben* (German letters) are both chosen.
- *Tastatur* (keyboard) and *Eingabehilfe* (input aid) for the text. In a formula the formula keyboard appears instead
  (see [input aids and keyboards](input-assistance.html)).
- *Position & Maße* (position and size) as described in the [properties panel](properties-panel.html). With
  *Maximalhöhe setzen* (set maximum height) the area gets no taller than this value, and its content is scrolled
  inside.
- *Gestaltung* (styling): *Hintergrundfarbe*, *Schriftfarbe*, *Schriftgröße*, *Zeilenhöhe* (135 at first), *Fett*,
  *Kursiv*, *Unterstrichen* (background colour, font colour, font size, line height, bold, italic, underlined).

## What the coding receives

One variable under the ID in the format `MATH_TEXT_MIX`: a list of parts in the order of the area, each part a text
or a formula. A formula is written in LaTeX notation.

## Typical mistakes

- **A formula area where a formula field will do.** If only a result such as a fraction is expected, a
  [formula field](math-field.html) is easier to code than a mix of text and formulas.
- **The formula keyboard not tried out.** What the test taker can enter only shows in the player. A look at the
  preview before the test is worth it.
