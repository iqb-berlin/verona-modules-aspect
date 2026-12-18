# Optionentabelle (options table)

## What the options table is for

An options table puts several statements with the same possible answers together (complex multiple choice). The
statements stand in the rows, the options in the columns; in each row exactly one option is chosen.

In simple mode it is made with *Assistent: CMC* (CMC assistant). In expert mode it is also found on its own in the
group *Auswahl* (choice).

## What it looks like

![The CMC assistant](likert-assistant.png "The CMC assistant with two options and two rows.")

In the assistant the question, an optional *Satzanfang* (sentence start), the options (columns) and the rows are
entered. Options and rows can show a picture instead of a text.

Each row is an input element of its own with an ID of its own. In the properties panel of the table, the wrench next to
a row opens its dialog.

![The dialog of a row](likert-row-dialog.png "The dialog of a row: its text, its ID, read-only and preset.")

## Settings

### In simple mode

- *Beschriftung* (label): a text above the table; the assistant puts the *Satzanfang* (sentence start) here.
  *Beschriftung (sekundär)* (secondary label): the text at the top of the first column, in the row of the options.
- *Optionen* (options, the columns): an option is entered under *Neue Option* (new option) and taken over with the
  plus; the picture symbol next to it opens the dialog of a new option with a picture, which is added
  with *Speichern* (save). The wrench opens the dialog of the option with
  its text and *Bild laden* (load picture), *Bild entfernen* (remove picture), *Bild verkleinern* (shrink picture) and
  *Bildposition* (picture position: *oberhalb*, *unterhalb*, *links* or *rechts*, above, below, left or right of the
  text; an option from the picture symbol starts with *links*, one from the plus with *oberhalb*). The cross removes an
  option, dragging moves it.
- *Zeilen* (rows): the same under *Neue Zeile* (new row), with plus, picture symbol, cross and dragging; the wrench
  opens the dialog of the row. The rows are shown only when a single options table is selected.
- *Anteil der ersten Spalte* (share of the first column): how many times as wide the first column is as the column of
  an option; 5 at first when made on its own, 3 from the assistant.
- *Maximalbreite setzen* (set maximum width) with *Maximalbreite* (maximum width) and *Bild verkleinern* (shrink
  picture), as described in the [properties panel](properties-panel.html).

The dialog of a row holds:

- its text, on request with a picture: *Bild laden*, *Bild entfernen*, *Bild verkleinern* and *Bildposition* as with
  the options. A row added in the properties panel starts with *oberhalb*, a row with a picture from the assistant
  with *links*.
- *ID*: the name under which the coding finds the answer of the row.
- *Schreibschutz* (read-only): nothing can be chosen in the row.
- *Vorbelegung* (preset): the option chosen in the row from the start; at first *undefiniert* (undefined), that is none.
  It belongs to its option: moved, the option takes the preset along; removed, it takes it away.
- *Vertikale Knopfausrichtung* (vertical button alignment): where the buttons stand next to a text of several lines,
  *an der ersten Zeile* (at the first line) or *zentriert* (centred, at first).

### In expert mode as well

- *Haftende Kopfzeile* (sticky header): when a long table is scrolled, the row with the options stays in place. The
  assistant switches it on.
- *Relevant für "Presentation Complete"* (relevant for presentation complete), as described in the
  [properties panel](properties-panel.html).
- *Position & Maße* (position and size) as in the [properties panel](properties-panel.html); at first the table has 35
  pixels of *Abstand* (margin) at the bottom.
- *Gestaltung* (styling): *Zeilenfärbung* (row colouring, on at first) colours the first, third, fifth … row in the
  *Zeilenfarbe* (row colour, `#c9e0e0` at first); with *Färbung erster Zeile* (first row colouring) the first row gets
  the *Farbe erster Zeile* (first row colour, `#c7f3d0` at first). Each of the two colours can only be changed with its
  tick. Besides, *Hintergrundfarbe* (background colour, `white` at first), *Schriftfarbe* (font colour), *Schriftgröße*
  (font size), *Zeilenhöhe* (line height, for the rows) and *Fett*, *Kursiv* and *Unterstrichen* (bold, italic,
  underlined).

## What the coding receives

Each row delivers a variable of its own under its ID: the number of the option chosen in it, counted from 1. The table
itself delivers no value.

## Typical mistakes

- **No IDs given to the rows.** New rows are named after their type and numbered. A telling ID for each row, given
  before the coding is set up, makes the coding readable.
- **Options reordered or deleted after the coding was set up.** The coding receives the number of the column; after a
  change it means a different answer, in every row.
- **A row deleted and made anew.** The new row gets a new ID, and its coding in the studio no longer finds it.
