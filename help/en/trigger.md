# Trigger (Auslöser)

## What the trigger is for

A trigger is an invisible element that carries out an action as soon as it comes into view while scrolling. For
example, a passage of text is highlighted once the test taker has read down to a question.

*Auslöser* exists in the expert mode, in the group *Sonstige* (other).

## What it looks like

In the editor the trigger shows as a field on the page so that it can be moved; in the player it is invisible.

## Settings

### In the simple mode

A trigger is made in the expert mode only. One that exists shows only its *ID* and *Maximalbreite setzen* (set maximum
width) in the simple mode (see [properties panel](properties-panel.html)).

### In addition in the expert mode

- *Aktion* (action) with *Aktionsparameter* (action parameter), *keine* (none) at first:
  - *Textabschnitt hervorheben* (highlight text passage): a passage marked for this in the text (see
    [editing texts](text-editing.html)).
  - *Hervorhebungen ausblenden* (hide highlights): takes all highlights back; it has no action parameter.
  - *Zustandsvariable ändern* (change state variable): the [*Zustandsvariable*](state-variables.html) with the chosen
    *ID* gets the *Wert* (value). If there are none yet, it says *Bitte zuerst Zustandsvariablen anlegen* (please create
    state variables first).
- *Relevant für "Presentation Complete"* (relevant for presentation complete), as described in the
  [properties panel](properties-panel.html).
- *Position & Maße* (position and size): only the place on the page, as described in the
  [properties panel](properties-panel.html); it decides when the trigger comes into view. The trigger has no
  *Dimensionen* (dimensions) and no *Z-Index*.
- The trigger has no tab *Gestaltung* (styling).

## What the coding receives

A trigger delivers no value.

## Typical mistakes

- **The trigger is visible from the start.** If it lies in the first visible part of the page, it carries out its
  action at once. It belongs at the place from which the action is to apply.
