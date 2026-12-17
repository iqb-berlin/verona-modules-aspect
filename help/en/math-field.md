# Formelfeld (formula field)

## What the formula field is for

A formula is typed into a formula field, such as a fraction, a power or an equation. For this the player brings a
formula keyboard whose tabs are decided by the field's formula input layouts. The answer is stored as LaTeX, the
notation for formulas.

In simple mode a formula field is made with *Assistent: Antwortfeld(er)* (answer fields): under *Antwortfeldgröße*
(answer field size) *Einzeilig* (single line) stays chosen, and under *Formeleingabe* (formula input)
*Formeleingabefelder verwenden* (use formula input fields) is switched on. With *Mehrzeilig* (multi-line) a formula area
is made instead, in which text and formulas stand mixed. The assistant puts the question above the field as a text of
its own.

In expert mode the formula field is also found singly in the element bar in the group *Eingabe* (input). When the mouse
rests on *Formel* (formula), the button splits into *Feld* (field) and *Bereich* (area): *Feld* adds a formula field,
*Bereich* a formula area.

## What it looks like

![The assistant for answer fields](math-field-assistant.png "Assistent: Antwortfeld(er), scrolled down. Einzeilig is chosen and Formeleingabefelder verwenden switched on; the question is above.")

![The settings of a formula field in simple mode](math-field-editor.png "The properties panel of the formula field in simple mode. Eingabemodus änderbar is switched on, which is why Mehrzeilig can be chosen.")

![The choice of formula input layouts in expert mode](math-field-layouts.png "Expert mode adds the formula input layouts, from which the tabs of the formula keyboard are made.")

The formula keyboard only appears in the player, as soon as the field is tapped or clicked, on every device. It can
therefore be seen in the studio's preview as well. The formula field has no input aid and no on-screen keyboard for
text (see [input aids and keyboards](input-assistance.html)).

![The formula field in the player with the keyboard open](math-field-player.png "In the player: above the field the label and the switch, at the bottom the keyboard with the tabs 123, ∞π%, abc and αβγ.")

## Settings

### In simple mode

- ***Eingabemodus änderbar* (input mode can be changed):** A switch between *Formel* (formula) and *Text* appears above
  the field. In text mode, ordinary text is written, such as a reason. Switched off, the field always stays in formula
  mode.
- ***Mehrzeilig* (multi-line):** In text mode the Enter key starts a new line, and long text wraps. A formula stays on
  one line. The setting can only be chosen together with *Eingabemodus änderbar*; when the input mode is fixed again,
  *Mehrzeilig* goes off with it.
- ***Dynamische Zeilen*** (dynamic lines), ***Zeilen*** (lines) and ***Erwartete Zeichenanzahl*** (expected number of
  characters), only with *Mehrzeilig*: the height of the field, as for the [text area](text-area.html). *Dynamische
  Zeilen* is switched on at first; the height then follows from *Erwartete Zeichenanzahl* (135 at first) and the width
  of the field. Switched off, *Zeilen* (3 at first) sets it. Lines with fractions are taller, mostly one and a half
  lines, as the note below the value says. What does not fit is scrolled inside the field.
- ***Vorbelegung* (preset):** a formula that is in the field when it opens. It is typed into a small formula field of
  its own; with the symbol `<>` next to it, its LaTeX can be seen as well.
- ***Beschriftung*** (label): a text above the field. A field from the assistant has no label, because the question
  stands above it.
- ***Schreibschutz*** (read-only) and ***Maximalbreite setzen*** (set maximum width): as described in the
  [properties panel](properties-panel.html).

The tabs of the formula keyboard cannot be changed in simple mode. A new formula field has mathematics, mathematical
symbols, Latin and Greek letters.

### In expert mode as well

- ***Pflichtfeld*** (required) with ***Warnmeldung*** (warning message) and
  ***Relevant für "Presentation Complete"*** (relevant for presentation complete): as described in the
  [properties panel](properties-panel.html).
- ***Automatische Höhenanpassung*** (automatic height), only with *Mehrzeilig* and without *Dynamische Zeilen*: the
  field grows with its content; *Zeilen* gives the height at the start. *Dynamische Zeilen* can only be switched on
  again once it is off.
- ***Formeleingabelayouts auswählen*** (choose formula input layouts): which tabs the formula keyboard has. The
  choice is *Mathematik* (mathematics), *Mathematische Symbole* (mathematical symbols), *Physik* (physics),
  *Lateinische Buchstaben* (Latin letters), *Deutsche Buchstaben* (German letters) and *Griechische Buchstaben* (Greek
  letters). Preset are the four from simple mode. *Deutsche Buchstaben* bring the umlauts and ß. For two unfavourable
  combinations the editor shows a note below: when, with a changeable input mode, the letters or every formula layout
  are missing, and when Latin and German letters are both chosen. The choice remains possible all the same.
- ***Position & Maße*** (position and size) as described in the [properties panel](properties-panel.html). With
  *Maximalhöhe setzen* (set maximum height) a multi-line field gets no taller than this value, and its content is
  scrolled inside.
- ***Gestaltung*** (styling): *Hintergrundfarbe*, *Schriftfarbe*, *Schriftgröße*, *Zeilenhöhe* (135 at first),
  *Fett*, *Kursiv*, *Unterstrichen* (background colour, font colour, font size, line height, bold, italic,
  underlined).

## What the coding receives

The formula field delivers a variable under its ID. Its value is a text: the formula in LaTeX. A quarter as a fraction,
for example, arrives as `\frac{1}{4}`.

- Text written in text mode stands in the LaTeX as `\text{…}`.
- If a multi-line field has more than one line, the lines are wrapped in `\displaylines{…}`. A single line stays
  without this wrapper.
- Visibility rules compare the same LaTeX; several lines stand there separated by spaces. The field counts as answered
  as soon as it is not empty.

## Typical mistakes

- **Same answer, different LaTeX.** The coding compares text, not the numerical value. A quarter as a fraction and as a
  decimal are two different answers, and so are `x+1` and `1+x`. Every notation that is to count as correct belongs in
  the coding.
- **No letters in text mode** (expert mode only). If the input mode can be changed but neither Latin nor German
  letters are chosen, the keyboard lacks exactly what text mode needs. On devices without a keyboard of their own, no
  text can be written then.
- **Two tabs "abc"** (expert mode only). Latin and German letters both appear as the tab "abc". For answers with
  umlauts, German letters alone are enough.
- ***Mehrzeilig* cannot be clicked.** The setting only works in text mode and is therefore greyed out as long as
  *Eingabemodus änderbar* is off.
