# Trigger (Auslöser)

## What the trigger is for

A trigger is an invisible element that carries out an action as soon as it comes into view while scrolling. For
example, a passage of text is highlighted once the test taker has read down to a question.

*Auslöser* exists in the expert mode, in the group *Sonstige* (other).

## What it looks like

In the editor the trigger shows as a field on the page so that it can be moved; in the player it is invisible.

## Important settings

- *Aktion* (action) with *Aktionsparameter* (action parameter):
  - *Textabschnitt hervorheben* (highlight text passage): a passage marked for this in the text (see
    [editing texts](text-editing.html)).
  - *Hervorhebungen ausblenden* (hide highlights): takes all highlights back.
  - *Zustandsvariable ändern* (change state variable): a [*Zustandsvariable*](state-variables.html) of the unit gets a value.
- The position on the page: it decides when the trigger comes into view.

## What the coding receives

A trigger delivers no value.

## Typical mistakes

- **The trigger is visible from the start.** If it lies in the first visible part of the page, it carries out its
  action at once. It belongs at the place from which the action is to apply.
