# Lückentext (cloze)

## What the cloze is for

A cloze is a text with input elements standing in its lines, the gaps. The text flows around the gaps like a sentence on
paper. A gap can be an *Eingabefeld* (text field), an *Ablegeliste* (drop list), an *Optionsfeld* (toggle button), a
*Knopf* (button), a *Kontrollkästchen* (checkbox) or a *Klappliste* (dropdown). Every gap is an element with an ID and
settings of its own.

In both modes the cloze is found in the element bar in the group *Verbund* (compound).

## What it looks like

![The editor with a cloze](cloze-editor.png "A cloze with a text field and a drop list. Above it is a word list from which words are dragged into the drop list.")

The text is edited with *Text und Elemente editieren* (edit text and elements) in the properties panel. Above the text
the dialog shows the gaps that can be inserted; a gap is inserted at the cursor. *Speichern* (save) takes the text over.

![The text dialog of the cloze](cloze-text-dialog.png "Above the text are the gaps that can be inserted.")

When a gap is clicked on the page, the properties panel shows its settings rather than those of the cloze.

![The drop list in the text is selected](cloze-drop-list.png "The drop list in the text is selected. The properties panel shows what can be set on it in simple mode: ID, read-only, preset, connected drop lists, alignment and width.")

## Settings

The cloze itself only has its text and the text's styling. Everything that concerns the answer is set on the single gap.
A gap has the settings of its element; what is different in a cloze is described here.

### In simple mode

- **Lückentext (cloze):** *ID*, *Text und Elemente editieren* (edit text and elements, see above) and *Maximalbreite
  setzen* (set maximum width), as described in the [properties panel](properties-panel.html).
- **All gaps:** the *ID* and *Maximalbreite setzen*; all except the button also *Schreibschutz* (read-only).
- **Eingabefeld (text field):** *Vorbelegung* (preset), *Textausrichtung* (text alignment: *linksbündig*, *zentriert*
  or *rechtsbündig*, left, centred or right) and *Feste Breite* (fixed width) with *Breite* (width), ticked at first
  with 150 pixels.
- **Ablegeliste (drop list):** *Vorbelegung* (preset), *Verbundene Ablegelisten* (connected drop lists), *Ausrichtung*
  (alignment) and *Feste Breite* (fixed width) with *Breite* (width), ticked at first with 150 pixels. A drop list in a
  gap takes one item only from the start; an item dropped later replaces the one there, which goes back to its list.
  For anything to be dragged into the gap at all, the list it comes from has to name the gap under *Verbundene
  Ablegelisten*, see [Ablegeliste](drop-list.html).
- **Optionsfeld (toggle button):** the *Optionen* (options) to choose from, and the *Vorbelegung* (preset), one of them
  or *undefiniert* (undefined). The preset belongs to its option: moved, the option takes it along; removed, it takes it
  away. With *Gewählte Option durchstreichen* (cross out the chosen option) the chosen option is crossed out instead of
  coloured; with *vertikale Ausrichtung* (vertical alignment) the options stand one below the other instead of side by
  side.
- **Klappliste (dropdown):** *Optionen* (options), *Vorbelegung* (preset) and *Deselektion erlauben* (allow
  deselection), as in the chapter [dropdown](dropdown.html). It has no *Beschriftung* (label) in a cloze, since the cloze shows none.
- **Kontrollkästchen (checkbox):** *Beschriftung* (label), with *Bild statt Textbeschriftung* (picture instead of
  text label) a picture instead of the text, *Vorbelegung* (preset) and *Vertikale Knopfausrichtung* (vertical button
  alignment), as in the chapter [checkbox](checkbox.html). In a cloze, a selected word is crossed out.
- **Knopf (button):** *Beschriftung* (label), *Darstellung* (presentation) with *Hochgestellt* and *Tiefgestellt*
  (superscript, subscript), and *Tooltip*, as in the chapter
  [button](button.html). In a cloze, *Hyperlink* is chosen under *Darstellung*; the button then looks like a link.

### In expert mode as well

- **Cloze and all gaps:** *Relevant für "Presentation Complete"* (relevant for presentation complete), as described
  in the [properties panel](properties-panel.html).
- **All input elements:** *Pflichtfeld* (required) with *Warnmeldung* (warning message).
- **Eingabefeld (text field):** *Minimallänge* (minimum length) with *Minimalwert Warnmeldung* (minimum warning
  message), *Maximallänge* (maximum length) with *Eingabe auf Maximallänge begrenzen* (limit input to maximum length)
  and *Maximalwert Warnmeldung* (maximum warning message), and *Muster* (pattern) with *Muster Warnmeldung* (pattern
  warning message) to check the input: if it does not fit, the player shows the warning message at the gap.
  Alternatives in *Muster* go in brackets, as described for the [text field](text-field.html). With
  *Minimallänge* or *Muster*, an empty gap counts as not filled in even without *Pflichtfeld*, and the player shows
  the *Warnmeldung* of *Pflichtfeld*; it can then be changed without *Pflichtfeld* as well. With
  *Eingabe auf Maximallänge begrenzen*, ticked at first, no more can be typed, pasted or dragged in than *Maximallänge*
  allows. Besides,
  *Tastatur* (keyboard) and *Eingabehilfe* (input aid, see [input aids and keyboards](input-assistance.html)).
- **Optionsfeld (toggle button):** *Nicht gewählte Optionen durchstreichen* (cross out the options not chosen): once a
  choice is made, the other options are crossed out. This excludes *Gewählte Option durchstreichen*.
- **Ablegeliste (drop list):** *Nur ein Element* (only one item), *Verdrängen erlauben* (allow replacement),
  *Potentielle Ablagen hervorheben* (highlight possible targets) and the other settings of the chapter
  [Ablegeliste](drop-list.html), except the numbering: a cloze numbers nothing. The first three are switched on.
- **Kontrollkästchen (checkbox):** *Auswahl durchstreichen* (cross out when selected); switched off, a selected word is
  no longer crossed out.
- **Knopf (button):** *Aktion* (action) with *Aktionsparameter* (action parameter), as in the chapter
  [button](button.html).
- *Position & Maße* (position and size) of the cloze as in the [properties panel](properties-panel.html); *Abstand*
  *unten* (bottom margin) 35 pixels at first.
- *Gestaltung* (styling) of the cloze: *Schriftfarbe*, *Schriftgröße* (font colour, font size), *Zeilenhöhe* (line
  height), 180 at first, and *Fett*, *Kursiv* and *Unterstrichen* (bold, italic, underlined) for the text.
- *Position & Maße* of a gap: only *Dimensionen* (dimensions), as in the [properties panel](properties-panel.html).
  Without *Feste Breite* a gap is as wide as its content. At first all gaps have a fixed *Höhe* (height) of 30 pixels,
  text field and drop list a fixed *Breite* (width) of 150 as well, and the dropdown a *Mindestbreite* (minimum width)
  of 40.
- *Gestaltung* of a gap: *Hintergrundfarbe* (background colour), *Schriftfarbe*, *Schriftgröße*, *Fett*, *Kursiv* and
  *Unterstrichen*. Text field and toggle button have the *Zeilenhöhe* as well, 100 at first. The toggle button has
  the *Auswahlfarbe* (selection colour) of the chosen option, `#c9e0e0` at first; it is locked while *Gewählte Option
  durchstreichen* is set. The drop list has the *Hintergrundfarbe der Elemente* (background colour of the items), the
  button the *Rahmen* (border), see [Ablegeliste](drop-list.html) and [button](button.html).

## What the coding receives

Every gap delivers a variable of its own under its ID. The cloze itself delivers no value.

| Gap | Value |
| --- | --- |
| Eingabefeld (text field) | the text typed in |
| Ablegeliste (drop list) | the IDs of the items dropped, as a list |
| Optionsfeld, Klappliste (toggle button, dropdown) | the number of the option chosen, counted from 1 |
| Kontrollkästchen (checkbox) | true or false |
| Knopf (button) | no value |

A new gap gets an ID after its type, such as `text-field-simple_1` or `drop-list_1`. A telling ID such as `wohnort`
makes the coding easier to read. It is best given before the coding is set up in the studio, because the studio finds
the coding by the ID.

## Typical mistakes

- **No word list.** The words dragged into a gap lie in a drop list of their own outside the cloze. In expert mode the
  drop list is available singly for this in the group *(Zu)Ordnung* (assignment). In simple mode it only comes with
  *Assistent: Drag & Drop*: its start list serves as the word list, and target lists that are not needed can be
  deleted.
- **The gap accepts nothing.** A word can only be dragged into the gap if the word list is connected to it: in the
  example the list `woerter` names the gap `wohnort` under *Verbundene Ablegelisten*. For a word to be dragged back as
  well, the gap in turn needs a connection to the word list. Both work in either mode.
- **The ID changed after the coding.** If a gap is renamed after its coding has been set up in the studio, the studio
  no longer finds the coding under the new name. It has to be adjusted there.
- **A copied section.** When a section with a cloze is copied and pasted, its IDs would occur a second time. The editor
  then offers new IDs; the gaps of the copy are named after their type again and are best renamed straight away.
