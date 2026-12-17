# Button (Knopf)

## What the button is for

A button triggers an action when clicked: move to the next page or unit, highlight a passage of text or change a
state variable. It can also just show a hint.

*Knopf* exists in the expert mode, in the group *Sonstige* (other). In the simple mode, *Assistent: Markieren*
creates a button as a help symbol with *Bild mit Hilfstext anfügen* (add picture with help text).

## What it looks like

![The properties panel of a button](button-editor.png "A button with the action Seitennavigation (page navigation).")

## Important settings

- *Beschriftung* (label) and *Darstellung* (presentation): as *Knopf* (button), as *Bild* (picture) or as *Hyperlink*.
- *Tooltip*: a text that appears when pointing at the button, with *Tooltip-Position*.
- *Aktion* (action) with *Aktionsparameter* (action parameter):
  - *Aufgabennavigation* (unit navigation): *Vorherige Aufgabe*, *Nächste Aufgabe*, *Erste Aufgabe*, *Letzte Aufgabe*
    or *Beenden* (previous, next, first, last unit, or end); it is carried out by the Testcenter.
  - *Seitennavigation* (page navigation): a page of the unit.
  - *Textabschnitt hervorheben* (highlight text passage): a passage marked for this in the text (see
    [editing texts](text-editing.html)).
  - *Zustandsvariable ändern* (change state variable): a [*Zustandsvariable*](state-variables.html) of the unit
    gets a value; state variables have to be created first.
- The tabs for position, size and styling.

## What the coding receives

A button delivers no value. What it does shows in what it changes, in a state variable for example.

## Typical mistakes

- **Navigation twice.** The Testcenter has its own buttons for turning pages. A *Nächste Aufgabe* button on the page
  only makes sense if that is intended.
- **Page navigation into nothing.** If the target page is deleted, the question names the button, and it loses its
  target. If pages are moved, split or joined, the button keeps leading to the same page, even when its number
  changes.
