# Table (Tabelle)

## What the table is for

A table arranges content in rows and columns. Its cells hold elements: text, text field, text area, checkbox, drop
list, picture or audio. This makes, for example, tables of values to fill in, or matching tasks in a grid.

In the simple mode, *Tabelle* is in the group *Verbund* (compound); in the expert mode as well.

## What it looks like

![The properties panel of a table](table-editor.png "The settings of a table in the simple mode.")

## Important settings

### In the simple mode

- *Elemente anpassen* (adjust elements): a window *Tabellenelemente* (table elements) shows the table; an element is
  put into each empty cell through its menu; an audio goes through the window *Audio importieren* (import audio) as
  usual ([audio](audio.html)). The settings of an element in a cell are made in the properties panel as usual.
- *Zeilen* and *Spalten* (rows and columns): *Anzahl der Zeilen* and *Anzahl der Spalten* (number of rows, columns)
  with the height and width of each one.
- *Tabellenränder zeichnen* (draw table borders) and *Kopfzeile anzeigen* (show header row).

### In addition in the expert mode

- *Haftende Kopfzeile* (sticky header): the header row stays in place when scrolling.
- The tabs for position, size and styling.

## What the coding receives

The table itself delivers no value. Each element in a cell delivers its own variable under its ID, as described in its
chapter, for example the [text field](text-field.html) or the [checkbox](checkbox.html).

## Typical mistakes

- **IDs of the cells not given.** Each element in a cell gets a numbered ID. A telling ID, by row and column for
  example, makes the coding readable.
- **Rows deleted after the coding was set up.** With a row, its elements and their variables disappear.
