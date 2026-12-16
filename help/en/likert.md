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

## Important settings

### In simple mode

- On the table: the *Optionen* (options, the columns) and the *Zeilen* (rows), the labels of the table and of its first
  column, and the width of the first column in relation to the others.
- On each row, in its dialog: the text, the *ID*, *Schreibschutz* (read-only), the *Vorbelegung* (preset) and the
  vertical alignment of its buttons.

### In expert mode as well

- *Haftende Kopfzeile* (sticky header): when a long table is scrolled, the row with the options stays in place.
- The tabs for position, size and styling.

## What the coding receives

Each row delivers a variable of its own under its ID: the number of the option chosen in it, counted from 1. The table
itself delivers no value.

## Typical mistakes

- **No IDs given to the rows.** New rows are named after their type and numbered. A telling ID for each row, given
  before the coding is set up, makes the coding readable.
- **Options reordered or deleted after the coding was set up.** The coding receives the number of the column; after a
  change it means a different answer, in every row.
- **A row deleted and made anew.** The new row gets a new ID, and its coding in the studio no longer finds it.
