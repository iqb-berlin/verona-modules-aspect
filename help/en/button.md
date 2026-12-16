# Button (Knopf)

## What the button is for

A button triggers an action when clicked: move to the next page or task, highlight a passage of text or change a
state variable. It can also just show a hint.

*Knopf* exists in the expert mode, in the group *Sonstige* (other). In the simple mode, *Assistent: Markieren*
creates a button as a help symbol with *Bild mit Hilfstext anfügen* (add picture with help text).

## What it looks like

![The properties panel of a button](button-editor.png "A button with the action Seitennavigation (page navigation).")

## Important settings

- *Beschriftung* (label) and *Darstellung* (presentation): as *Knopf* (button), as *Bild* (picture) or as *Hyperlink*.
- *Tooltip*: a text that appears when pointing at the button, with *Tooltip-Position*.
- *Aktion* (action) with *Aktionsparameter* (action parameter):
  - *Aufgabennavigation* (task navigation): *Vorherige Aufgabe*, *Nächste Aufgabe*, *Erste Aufgabe*, *Letzte Aufgabe*
    or *Beenden* (previous, next, first, last task, or end); it is carried out by the test system.
  - *Seitennavigation* (page navigation): a page of the task.
  - *Textabschnitt hervorheben* (highlight text passage): a passage marked for this in the text.
  - *Zustandsvariable ändern* (change state variable): a *Zustandsvariable* of the task gets a value; state variables
    have to be created first.
- The tabs for position, size and styling.

## What the coding receives

A button delivers no value. What it does shows in what it changes, in a state variable for example.

## Typical mistakes

- **Navigation twice.** The test system has its own buttons for turning pages. A *Nächste Aufgabe* button on the page
  only makes sense if that is intended.
- **Page navigation into nothing.** If the target page is deleted, the button leads nowhere. After pages have been
  rearranged, a look at the action is worth it.
