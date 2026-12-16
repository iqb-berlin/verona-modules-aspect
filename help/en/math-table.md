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

## Important settings

### In the simple mode

- *ID*.
- *Termzeilen* (term rows): the numbers being calculated; *Termzeile hinzufügen* (add term row) adds another (for the
  multiplication there are two).
- *Untere Hilfszeile* (lower helper row) and *Ergebniszeile* (result row): digits that are there at the start.

### In addition in the expert mode

- *Operation*: changes the type of calculation, also to *variables Layout* (variable layout), whose grid is set up with
  *Variables Layout anpassen* (adjust variable layout).
- *Tastatur* (keyboard) and *Eingabehilfe* (input help).
- The tabs for position and size.

Calculation boxes have no *Schreibschutz* (read-only).

## What the coding receives

One variable under the ID in the format `MATH_TABLE`: the rows of the grid with their kind (number, helper row,
result) and, per box, the digit entered and whether it is struck through.

## Typical mistakes

- **The numbers changed after the coding was set up.** With other numbers the grid and the correct result change; the
  coding has to be adjusted.
- **The result given away.** What is in the *Ergebniszeile* is entered at the start. It stays empty when the test
  taker is to find the result.
