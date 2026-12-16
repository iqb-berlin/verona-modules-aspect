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

## Important settings

The cloze itself only has its text and the text's styling. Everything that concerns the answer is set on the single gap.

### In simple mode

- **All gaps:** the *ID*; all except the button also *Schreibschutz* (read-only).
- **Eingabefeld (text field):** *Vorbelegung* (preset) and the width.
- **Ablegeliste (drop list):** *Vorbelegung* (preset), *Verbundene Ablegelisten* (connected drop lists) and
  *Ausrichtung* (alignment). A drop list in a gap takes one item only from the start; an item dropped later replaces
  the one there, which goes back to its list. For anything to be dragged into the gap at all, the list it comes from
  has to name the gap under *Verbundene Ablegelisten*, see [Ablegeliste](drop-list.html).
- **Optionsfeld and Klappliste (toggle button and dropdown):** the *Optionen* (options) to choose from.
- **Knopf (button):** In a cloze, *als Hyperlink-Text darstellen* (show as hyperlink text) is switched on; the button
  then looks like a link.
- **Kontrollkästchen (checkbox):** In a cloze, a selected word is crossed out.

### In expert mode as well

- **All input elements:** *Pflichtfeld* (required) with *Warnmeldung* (warning message).
- **Eingabefeld (text field):** *Minimallänge*, *Maximallänge* and *Muster* (minimum length, maximum length, pattern)
  to check the input, and *Tastatur* (keyboard) and *Eingabehilfe* (input assistance), the player's on-screen keyboard.
- **Ablegeliste (drop list):** *Nur ein Element* (only one item), *Verdrängen erlauben* (allow replacement),
  *Potentielle Ablagen hervorheben* (highlight possible targets) and the other settings of the chapter
  [Ablegeliste](drop-list.html). In a cloze the first three are switched on.
- **Kontrollkästchen (checkbox):** *Auswahl durchstreichen* (cross out when selected); switched off, a selected word is
  no longer crossed out.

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
