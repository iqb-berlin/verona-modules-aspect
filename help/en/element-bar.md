# Element bar

## Assistants and single elements

In simple mode the element bar has one tab. At the top are the assistants (*Assistenten*): *Stimulus*, *MC*, *CMC*,
*Antwortfeld(er)* (answer fields), *Kontrollkästchen* (checkboxes), *Drag & Drop*, *Markieren* (marking),
*Rechenkästchen* (math table), *GeoGebra* and *Aufgabenidee* (task idea). An assistant asks for the question and the
answers in a dialog and makes a whole section from them. If the selected section is empty, the assistant fills it;
otherwise a new section is added at the end of the page. Which elements each assistant makes is shown in the table; how
they are set up afterwards is described in the chapter of the element.

| Assistant | makes |
| --- | --- |
| *Stimulus* | [text](text.html), for an audio stimulus also [audio](audio.html) |
| *MC* | [text](text.html) and [radio buttons](radio.html) or [radio buttons with pictures](radio-group-images.html); on request also a [text area](text-area.html) or [formula area](text-area-math.html) |
| *CMC* | [text](text.html) and an [options table](likert.html) |
| *Antwortfeld(er)* (answer fields) | [text](text.html) and [text fields](text-field.html), [text areas](text-area.html), [formula fields](math-field.html) or [formula areas](text-area-math.html) |
| *Kontrollkästchen* (checkboxes) | [text](text.html) and [checkboxes](checkbox.html) |
| *Drag & Drop* | [texts](text.html) and [drop lists](drop-list.html), with pictures as targets also [pictures](image.html) |
| *Markieren* (marking) | [text](text.html) and a [marking panel](marking-panel.html); on request a [button](button.html) with a help text |
| *Rechenkästchen* (math table) | [text](text.html) and [calculation boxes](math-table.html); for a subtraction a [button](button.html) with a help text on the carries |
| *GeoGebra* | [text](text.html) and [geometry](geometry.html); on request a [button](button.html) with a help text |
| *Aufgabenidee* (task idea) | [texts](text.html) only |

Below them are the elements that are also available singly in simple mode: [*Text*](text.html),
[*Bild*](image.html) (image), [*Audio*](audio.html) and [*Video*](video.html) in the group *Medium*,
[*Lückentext*](cloze.html) (cloze) and [*Tabelle*](table.html) (table) in the group *Verbund* (compound).

![The element bar in simple mode](element-bar-simple.png "In simple mode: the assistants, and below them the elements that are also available singly.")

## All elements in expert mode

Expert mode adds a tab on the left with all elements, sorted into groups:

| Group | Elements |
| --- | --- |
| Medium | [Text](text.html), [Bild](image.html) (image), [Audio](audio.html), [Video](video.html) |
| Eingabe (input) | [Eingabefeld](text-field.html) (text field), [Eingabebereich](text-area.html) (text area), [Wort korrigieren](spell-correct.html) (spell correct), Formel (formula: [Feld](math-field.html) or [Bereich](text-area-math.html), field or area), [Rechenkästchen](math-table.html) (math table) |
| Auswahl (choice) | Optionsfelder (radio buttons, [mit Text](radio.html) or [mit Bild](radio-group-images.html), with text or with images), [Optionentabelle](likert.html) (likert), [Klappliste](dropdown.html) (drop-down), [Kontrollkästchen](checkbox.html) (checkbox), [Schieberegler](slider.html) (slider), [Bildbereiche](hotspot-image.html) (hotspot image) |
| (Zu)Ordnung (ordering) | [Ablegeliste](drop-list.html) (drop list) |
| Verbund (compound) | [Lückentext](cloze.html) (cloze), [Tabelle](table.html) (table) |
| Widgets | [Periodensystem](widget-periodic-table.html) (periodic table), [Molekül-Editor](widget-molecule-editor.html) (molecule editor) |
| Sonstige (other) | [Knopf](button.html) (button), [Rahmen](frame.html) (frame), [Geometrie](geometry.html) (geometry), [Textmarkierung](marking-panel.html) (marking panel), [Auslöser](trigger.html) (trigger) |
| Experimentell (experimental) | Tetfolio, without a chapter in this help yet |

The navigation of this help lists the elements in the same groups and the same order.

*Formel* and *Optionsfelder* split into two buttons for the two kinds as soon as the pointer rests on them. The groups
can be expanded and collapsed.

Below the tabs, expert mode shows the button *Zustandsvariable* (state variable); its number says how many the unit has
(see [state variables](state-variables.html)).

![The element bar in expert mode](element-bar-expert.png "In expert mode: the additional tab with all elements, sorted into groups.")

## Where a new element goes

A click on an element adds it to the selected section. In a section with dynamic layout it goes into a new row below
the existing ones, in a section with free placement into the top left corner (see [sections](sections.html)). If the
element is dragged from the bar onto the page instead, it lands where it is dropped.

Image, audio, video and hotspot image first ask for the file, geometry for the GeoGebra file. If this dialog is
cancelled, no element is made.
