# Text field (Eingabefeld)

## What the text field is for

A text field takes a short answer on one line: a word, a number, a short sentence.

In the simple mode, text fields come about with *Assistent: Antwortfeld(er)* (assistant: answer fields) and the
*Antwortfeldgröße* (answer field size) *Einzeilig* (single line). It creates the question as a text with the fields
below it; *Anzahl Antwortfelder* (number of answer fields) makes several, with *Nummerierung* (numbering) if wanted.
*Länge der Antworten* (length of the answers) sets the width of the fields. A text field also exists in a cell of a
table. In the expert mode it is a single element in the group *Eingabe* (input). For a gap in a text there is the
text field of the [cloze](cloze.html), for formulas the [formula field](math-field.html).

## What it looks like

![The assistant for answer fields](text-field-assistant.png "Assistent: Antwortfeld(er) with a question and one single-line answer field.")

![The properties panel of a text field](text-field-editor.png "The settings of a text field in the simple mode.")

## Important settings

### In the simple mode

- *ID*: the name under which the coding finds the answer.
- *Beschriftung* (label): a text at the field. The assistant leaves it empty and puts the question above as a text of
  its own.
- *Schreibschutz* (read-only) and *Vorbelegung* (preset): a text that is in the field at the start.
- *Textausrichtung* (text alignment): left, centred or right.

### In addition in the expert mode

- *Minimallänge* (minimum length), *Maximallänge* (maximum length) and *Muster* (pattern), each with a warning message;
  with *Eingabe auf Maximallänge begrenzen* (limit input to maximum length) nothing more can be typed.
- *Aussehen* (appearance) of the field and *Knopf zum Leeren anzeigen* (show a button to clear).
- *Tastatur* (keyboard): *Tastatur einblenden* (show keyboard) shows an on-screen keyboard in the player,
  *Betriebssystem-Tastatur unterbinden* (suppress the system keyboard) suppresses the tablet's. Under *Eingabehilfe*
  (input help) special characters are added, French ones for example.
- *Pflichtfeld* (required) with *Warnmeldung* (warning message).
- The tabs for position, size and styling.

## What the coding receives

One variable under the ID: the text typed in. Several fields of the assistant each deliver a variable of their own.

## Typical mistakes

- **Spellings not considered.** The coding receives the text as it was typed. "12,5", "12.5" and " 12,5 " are
  different texts; the coding in the studio has to treat them alike if they are meant alike.
- **IDs not given.** The assistant creates the fields with numbered IDs. A telling ID per field, given before the
  coding is set up, makes the coding readable.
- **Long answers in a text field.** For more than a short sentence there is the [text area](text-area.html).
