# Button (Knopf)

## What the button is for

A button triggers an action when clicked: move to the next page or unit, highlight a passage of text or change a
state variable. It can also just show a hint.

*Knopf* exists in the expert mode, in the group *Sonstige* (other). In the simple mode, assistants create a button as
a help symbol, a picture with a tooltip: *Assistent: Markieren* (marking assistant) with *Bild mit Hilfstext anfügen* (add picture with help
text), *Assistent: GeoGebra* (GeoGebra assistant) with *Bild mit Hilfstext für Zeichenaufgaben anfügen* (add picture with help text for
drawing tasks) and *Assistent: Rechenkästchen* (calculation boxes) for a subtraction.

## What it looks like

![The properties panel of a button](button-editor.png "A button with the action Seitennavigation (page navigation).")

## Settings

### In the simple mode

A button, such as the help symbol of an assistant or a gap in a [cloze](cloze.html), shows in the simple mode:

- *Beschriftung* (label): the text on the button.
- *Darstellung* (presentation): *Knopf* (button) shows the label on a button, *Hyperlink* as a link. With *Knopf*
  there are also *Hochgestellt* and *Tiefgestellt* (superscript, subscript), which exclude each other: the label then
  stands smaller above or below the baseline, for instance as a reference in a cloze. *Bild* (picture)
  loads a picture that takes the place of the button. A loaded picture is replaced with *Bild ändern* (change
  picture), removed with *Bild entfernen* (remove picture) and made smaller with *Bild verkleinern* (shrink picture), as
  described in the [properties panel](properties-panel.html).
- *Tooltip*: *Tooltip bearbeiten* (edit tooltip) opens the dialog *Tooltip-Text* (tooltip text) with a text editor and
  the *Tooltip-Position* (tooltip position), *links*, *rechts*, *oberhalb* or *unterhalb* (left, right, above, below)
  of the button, *unterhalb* at first. The text appears when the button is pointed at or tapped. *Löschen* (delete) in
  the dialog takes the tooltip away again.
- *Maximalbreite setzen* (set maximum width), as described in the [properties panel](properties-panel.html).

### In addition in the expert mode

- *Aktion* (action) with *Aktionsparameter* (action parameter), *keine* (none) at first:
  - *Aufgabennavigation* (unit navigation): *Vorherige Aufgabe*, *Nächste Aufgabe*, *Erste Aufgabe*, *Letzte Aufgabe*
    or *Beenden* (previous, next, first, last unit, or end); it is carried out by the Testcenter.
  - *Seitennavigation* (page navigation): a page of the unit, *Seite 1*, *Seite 2* (page 1, page 2) and so on. Only
    the pages that can be turned to are offered, without the button's own page.
  - *Textabschnitt hervorheben* (highlight text passage): a passage marked for this in the text (see
    [editing texts](text-editing.html)).
  - *Zustandsvariable ändern* (change state variable): the [*Zustandsvariable*](state-variables.html) with the chosen
    *ID* gets the *Wert* (value). If there are none yet, it says *Bitte zuerst Zustandsvariablen anlegen* (please create
    state variables first).
- *Relevant für "Presentation Complete"* (relevant for presentation complete), as described in the
  [properties panel](properties-panel.html).
- *Position & Maße* (position and size) as in the [properties panel](properties-panel.html).
- *Gestaltung* (styling): *Hintergrundfarbe* (background colour), `lightgrey` at first, *Schriftfarbe*,
  *Schriftgröße*, *Fett*, *Kursiv* and *Unterstrichen* (font colour, font size, bold, italic, underlined), and under
  *Rahmen* (border) *Radius*, *Farbe*, *Stil* and *Stärke* (radius, colour, style, width). The *Stärke* is 0 at first,
  so the button has no border. As a *Hyperlink* no border is drawn, as a *Bild* none of these fields applies.

## What the coding receives

A button delivers no value. What it does shows in what it changes, in a state variable for example.

## Typical mistakes

- **Navigation twice.** The Testcenter has its own buttons for turning pages. A *Nächste Aufgabe* button on the page
  only makes sense if that is intended.
- **Page navigation into nothing.** If the target page is deleted, the question names the button, and it loses its
  target. If pages are moved, split or joined, the button keeps leading to the same page, even when its number
  changes.
