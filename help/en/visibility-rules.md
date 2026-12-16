# Visibility of sections

## What it is for

A section can stay hidden in the player until a condition is met, for instance until a question has been answered or
an audio has been heard. The conditions exist in expert mode only; they are edited in the
[section menu](sections.html) with *Sichtbarkeit* (visibility). A section without conditions is always visible. The
editor shows every section, including one with conditions; what they do only the preview shows.

## The dialog

A condition has three parts:

- *Variablen/Element-ID* (variable or element ID): the element or the [state variable](state-variables.html) asked
  about;
- *Operator*: for instance *ist beantwortet* (is answered), *wurde bearbeitet* (was edited), *Enthält* (contains) or a
  comparison such as = or ≥;
- *Wert* (value): what is compared with, where the operator needs one.

What is compared depends on the element: for a text field the text, for radio buttons the number of the selected
option, for audio and video the number of runs. The question mark at the top right of the dialog opens a table on
this, and below the *Wert* a hint for the selected element is shown.

With several conditions, *Logische Verknüpfung der Bedingungen* (logical connective of the conditions) decides whether
one is enough (*ODER*, or, selected at first) or all have to be met (*UND*, and).

![The dialog for visibility](visibility-rules-dialog.png "One condition: the section appears as soon as the checkbox is ticked.")

## Further settings

- *Erneutes Ausblenden erlauben, wenn die Bedingungen nicht mehr erfüllt sind* (allow hiding again when the conditions
  are no longer met): without this tick, a section once shown stays visible.
- *Einblenden mit Scroll-Animation* (show with scroll animation): the player scrolls the section into view when it
  appears.
- *Verzögerung beim ersten Einblenden (in ms)* (delay before first showing, in ms): the section appears this many
  milliseconds after the conditions are first met. With *Erneutes Ausblenden* no delay can be set.

## When the target is missing

If an element or a state variable a condition asks about is deleted, the editor asks first and removes the condition
along with it (see [messages and questions](messages.html)). A condition that asks about something the unit does not
hold is never met; the [unit hints](unit-hints.html) show such sections.
