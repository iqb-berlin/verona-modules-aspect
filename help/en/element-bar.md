# Element bar

## Assistants and single elements

In simple mode the element bar has one tab. At the top are the assistants (*Assistenten*): *Stimulus*, *MC*, *CMC*,
*Antwortfeld(er)* (answer fields), *Kontrollkästchen* (checkboxes), *Drag & Drop*, *Markieren* (marking),
*Rechenkästchen* (math table), *GeoGebra* and *Aufgabenidee* (task idea). An assistant asks for the question and the
answers in a dialog and makes a whole section from them. If the selected section is empty, the assistant fills it;
otherwise a new section is added at the end of the page. What each assistant makes is described in the chapter of the
element it creates.

Below them are the elements that are also available singly in simple mode: *Text*, *Bild* (image), *Audio* and *Video*
in the group *Medium*, *Lückentext* (cloze) and *Tabelle* (table) in the group *Verbund* (compound).

![The element bar in simple mode](element-bar-simple.png "In simple mode: the assistants, and below them the elements that are also available singly.")

## All elements in expert mode

Expert mode adds a tab on the left with all elements, sorted into groups:

| Group | Elements |
| --- | --- |
| Medium | Text, Bild (image), Audio, Video |
| Eingabe (input) | Eingabefeld (text field), Eingabebereich (text area), Wort korrigieren (spell correct), Formel (formula: Feld or Bereich, field or area), Rechenkästchen (math table) |
| Auswahl (choice) | Optionsfelder (radio buttons, mit Text or mit Bild, with text or with images), Optionentabelle (likert), Klappliste (drop-down), Kontrollkästchen (checkbox), Schieberegler (slider), Bildbereiche (hotspot image) |
| (Zu)Ordnung (ordering) | Ablegeliste (drop list) |
| Verbund (compound) | Lückentext (cloze), Tabelle (table) |
| Widgets | Periodensystem (periodic table), Molekül-Editor (molecule editor) |
| Sonstige (other) | Knopf (button), Rahmen (frame), Geometrie (geometry), Textmarkierung (marking panel), Auslöser (trigger) |
| Experimentell (experimental) | Tetfolio |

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
