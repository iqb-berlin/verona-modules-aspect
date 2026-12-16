# Editing texts

## The text dialog

Longer texts are written and formatted in a dialog of their own: the text of a [text](text.html) with
*Text bearbeiten* (edit text) in the properties panel or by a double click, likewise the text of a
[cloze](cloze.html). The assistants and some labels use the same editor in a smaller version with fewer buttons. Only
*Speichern* (save) takes the text over; *Abbrechen* (cancel) leaves it as it was.

![The text dialog](text-dialog.png "The text dialog with a short reading text.")

## The toolbar

The buttons are grouped by task:

- *Schriftauszeichnung* (font style): bold, italic, underlined, superscript and subscript, strikethrough.
- *Schrift* (font): size, text colour and text background.
- *Absatz* (paragraph): the kind of paragraph, such as a heading, and the spacing after new paragraphs.
- *Textausrichtung* (alignment): left, centred, right, justified.
- *Listen* (lists): bulleted or numbered, each with a choice of marker.
- *Einrückung* (indentation): indent, outdent and hanging indent.
- *Bild* (image): an image in the line, in a paragraph of its own, or to the left or right of the text, which flows
  around it.
- *Sonderelemente* (special elements): special characters such as non-breaking spaces, quotation marks and dashes, a
  *Formel* (formula), a horizontal line, a *Zitat* (quote), a *Tooltip*, that is a word for which the test taker can
  call up an explanation, and *Bereich hervorheben* (highlight area).

In a cloze, a row with the gaps that can be inserted is added above the text; the chapter [cloze](cloze.html)
describes them.

## Areas to highlight

*Bereich hervorheben* (highlight area) marks a selected passage of the text as an area, with a colour. A
[button](button.html) or a [trigger](trigger.html) with the action *Textabschnitt hervorheben* (highlight text
passage) makes the area light up in the player in this colour, for instance the passage a question refers to. The
area's identifier is made from the selected words.

If an area that a button or trigger refers to is deleted from the text, the editor asks when saving (see
[messages and questions](messages.html)).

## Spaces that do not break

A non-breaking space keeps two words on one line, such as "5 kg". *Nicht umbrechende Leerzeichen hervorheben* (show
non-breaking spaces) below the text makes them visible. Beside it, the dialog counts characters and words.
