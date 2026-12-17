# Calculation boxes (Rechenkästchen)

## What the calculation boxes are for

Calculation boxes are a grid for written arithmetic: the numbers stand digit by digit one below the other, and below
them the carry and the result are entered box by box.

In the simple mode they come about with *Assistent: Rechenkästchen* (assistant: calculation boxes). It asks for the
*Rechenart* (type of calculation: addition, subtraction, multiplication with numbers of several digits) and the
numbers, and creates a section with a short instruction such as "Rechne schriftlich." (work it out in writing) and the
calculation boxes. In the expert mode they are also a single element in the group *Eingabe* (input).

## What they look like

![The assistant for calculation boxes](math-table-assistant.png "Assistent: Rechenkästchen for the addition of two numbers.")

![The calculation boxes on the page](math-table-section.png "The section the assistant creates.")

## Settings

### In the simple mode

- *ID*.
- *Termzeilen* (term rows): per row a *Term*, a number being calculated. The × beside it removes the row, *Termzeile
  hinzufügen* (add term row) adds another; for the multiplication there are exactly two. A `_` in a term leaves a box
  to fill in at its place, an empty term a whole row; not so for the multiplication.
- *Untere Hilfszeile* (lower helper row) and *Ergebniszeile* (result row): digits that are there at the start. If
  something is entered there, the row takes input only at the places left free with `_`.
- *Maximalbreite setzen* (set maximum width) as described in the [properties panel](properties-panel.html).

### In addition in the expert mode

- *Operation*: *Addition*, *Subtraktion*, *Multiplikation* or *variables Layout* (addition, subtraction,
  multiplication, variable layout). In the variable layout the terms stand one below the other without arithmetic
  signs. Its make-up is set by the ticks in the menu *Variables Layout anpassen* (adjust variable layout); the
  button can only be chosen for the variable layout:
  - *Rechen- und Gleichheitszeichen erlauben* (allow arithmetic and equals signs): the boxes take + − · : = as
    well as digits.
  - *Unterstreichung erste Zeile* (underline first row), ticked at first: a thick line below the first term.
  - *Ergebniszeile mit Hilfszeile* (result row with helper row): below the terms follow a helper row and, after a
    thick line, a result row. Only then can *Untere Hilfszeile* and *Ergebniszeile* be filled in.
  - *obere Helferzeilen* (upper helper rows): two helper rows above the terms, as for the subtraction. Their boxes take
    two digits and can be struck through with a double click.
  - *Durchstreichen in erster Zeile* (cross out in first row): the boxes of the first term can be struck through with
    a double click as well.
- *Tastatur* (keyboard) and *Eingabehilfe* (input aid). Which input aids can be chosen depends on the *Operation*
  (see [input aids and keyboards](input-assistance.html)).
- *Relevant für "Presentation Complete"* (relevant for presentation complete) as described in the
  [properties panel](properties-panel.html).
- *Position & Maße* (position and size) as described in the [properties panel](properties-panel.html).
- *Gestaltung* (styling): *Farbe der Hilfszeile(n)* (colour of the helper rows, `transparent` at first),
  *Hintergrundfarbe*, *Schriftfarbe*, *Schriftgröße*, *Fett*, *Kursiv*, *Unterstrichen* (background colour, font
  colour, font size, bold, italic, underlined). The *Schriftgröße* also sets the size of the boxes; there is no
  *Zeilenhöhe* (line height).

Calculation boxes have no *Beschriftung* (label), *Schreibschutz* (read-only) or *Pflichtfeld* (required).

## What the coding receives

One variable under the ID in the format `MATH_TABLE`: the rows of the grid with their kind (number, helper row,
result) and, per box, the digit entered and whether it is struck through.

## Typical mistakes

- **The numbers changed after the coding was set up.** With other numbers the grid and the correct result change; the
  coding has to be adjusted.
- **The result given away.** What is in the *Ergebniszeile* is entered at the start. It stays empty when the test
  taker is to find the result.
