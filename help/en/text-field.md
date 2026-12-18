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

## Settings

### In the simple mode

- *ID*: the name under which the coding finds the answer.
- *Beschriftung* (label): a text at the field. The assistant leaves it empty and puts the question above as a text of
  its own.
- *Vorbelegung* (preset): a text that is in the field at the start and can be changed.
- *Textausrichtung* (text alignment): the buttons *linksbündig* (left, chosen at first), *zentriert* (centred) and
  *rechtsbündig* (right).
- *Schreibschutz* (read-only) and *Maximalbreite setzen* (set maximum width) as described in the
  [properties panel](properties-panel.html).

### In addition in the expert mode

- *Pflichtfeld* (required) with *Warnmeldung* (warning message) and *Relevant für "Presentation Complete"* (relevant
  for presentation complete) as described in the [properties panel](properties-panel.html).
- *Aussehen* (appearance): *Umrandet* (outlined, chosen at first) shows the field with a border, *Ausgefüllt* (filled)
  with a line below it.
- *Minimallänge* (minimum length) with *Minimalwert Warnmeldung* (minimum warning message): if the field is left with a
  shorter answer, the player shows the warning below it, "Eingabe zu kurz" (input too short) at first. 0 or empty
  means no minimum length.
- *Maximallänge* (maximum length) with *Eingabe auf Maximallänge begrenzen* (limit input to maximum length) and
  *Maximalwert Warnmeldung* (maximum warning message): with the tick, which is set at first, nothing can be typed
  beyond the maximum length, nor pasted or dragged in. Without it the player shows the warning for a longer answer, "Eingabe zu
  lang" (input too long) at first. 0 or empty means no limit.
- *Muster* (pattern) with *Muster Warnmeldung* (pattern warning message): a regular expression the whole answer has to
  match, such as `[0-9]+` for a whole number without a sign. Otherwise the player shows the warning, "Eingabe
  entspricht nicht der Vorgabe" (input does not match the requirement) at first. Alternatives go in brackets, such as
  `(ja|nein)`: without them, `ja|nein` is matched by every answer that begins with "ja" or ends with "nein".
- If the answer breaks *Minimallänge*, *Maximallänge* or *Muster*, the unit does not count as completely answered.
- With *Minimallänge* or *Muster*, an empty field counts as not filled in even without *Pflichtfeld*: the player then
  shows the *Warnmeldung* of *Pflichtfeld*, "Eingabe erforderlich" (input required) at first. That is why it can be
  changed in this case without *Pflichtfeld* as well.
- *Knopf zum Leeren anzeigen* (show a button to clear): an × at the end of the field deletes the answer. With
  *Schreibschutz* (read-only) on, the × is greyed out and deletes nothing.
- *Tastatur* (keyboard) and *Eingabehilfe* (input aid): an on-screen keyboard for tablets and keys for certain
  characters, such as digits, arithmetic signs or French special characters (see [input aids and keyboards](input-assistance.html)).
- *Position & Maße* (position and size) as described in the [properties panel](properties-panel.html).
- *Gestaltung* (styling): *Hintergrundfarbe*, *Schriftfarbe*, *Schriftgröße*, *Zeilenhöhe* (135 at first), *Fett*,
  *Kursiv*, *Unterstrichen* (background colour, font colour, font size, line height, bold, italic, underlined).

## What the coding receives

One variable under the ID: the text typed in. Several fields of the assistant each deliver a variable of their own.

## Typical mistakes

- **Spellings not considered.** The coding receives the text as it was typed. "12,5", "12.5" and " 12,5 " are
  different texts; the coding in the studio has to treat them alike if they are meant alike.
- **IDs not given.** The assistant creates the fields with numbered IDs. A telling ID per field, given before the
  coding is set up, makes the coding readable.
- **Long answers in a text field.** For more than a short sentence there is the [text area](text-area.html).
