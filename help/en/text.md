# Text

## What the text is for

A text puts instructions, reading texts and notes on the page. It can be formatted as in a word processor, and if
wanted the test taker marks passages in it.

In the simple mode, *Text* is in the group *Medium*. Most assistants create their question as a text; *Assistent:
Stimulus* creates a reading text with *Quelle* (source) under *Lesestimulus* (reading stimulus) and allows marking
with *Markieren zur Texterschließung erlauben* (allow marking to work through the text). In the expert mode, *Text* is
in the group *Medium* of the elements.

## What it looks like

![The properties panel of a text](text-editor.png "The settings of a text in the simple mode.")

## Settings

### In the simple mode

- *Text*: *Text bearbeiten* (edit text, the pencil) or a click on the text above it opens a window in which the text
  is written and formatted (see [editing texts](text-editing.html)).
- *Anzahl der Spalten* (number of columns): the text runs in several columns as in a newspaper; 1 at first.
- *Markierung* (marking): with *Gelb*, *Türkis* and *Orange* (yellow, turquoise, orange) the test taker may mark
  passages in these colours; the colours are in a bar above the text. The *Markierungsmodus* (marking mode) decides
  what a marking covers: a free *Auswahl* (selection), a whole *Wort* (word) or a *Bereich* (range) of words.
  *Textmarkierungen* (text markings) connects the text with a [Textmarkierung](marking-panel.html) whose buttons offer
  the colours.
- *Maximalbreite setzen* (set maximum width), as described in the [properties panel](properties-panel.html).

### In addition in the expert mode

- *Farbauswahl-Popup* (colour pop-up), only with the *Markierungsmodus* *Auswahl*: if no colour is chosen in the bar,
  the colours also appear right at a passage once it has been selected.
- *Relevant für "Presentation Complete"* (relevant for presentation complete), as described in the
  [properties panel](properties-panel.html).
- *Position & Maße* (position and size) as described in the [properties panel](properties-panel.html); 10 pixels
  *Abstand* (margin) at the bottom at first.
- *Gestaltung* (styling): *Hintergrundfarbe*, *Schriftfarbe*, *Schriftgröße*, *Zeilenhöhe*, *Fett*, *Kursiv* and
  *Unterstrichen* (background colour, font colour, font size, line height, bold, italic, underlined) for the whole
  text, as described in the [properties panel](properties-panel.html).

## What the coding receives

A text without marking delivers no value. If marking is allowed, the coding receives a list of the marked passages
under the ID, each with start, end and colour.

## Typical mistakes

- **The text changed after the coding was set up.** Start and end of a marking count in the text. An inserted word
  shifts every passage behind it, and the coding has to be adjusted.
- **Marking allowed but not meant.** An allowed colour makes the text an answer. For plain reading texts the colours
  stay off.
