# Visibility of sections

## What it is for

A section can stay hidden in the player until a condition is met, for instance until a question has been answered or
an audio has been heard. The conditions exist in expert mode only; they are edited in the
[section menu](sections.html) with *Sichtbarkeit* (visibility). A section without conditions is always visible. The
editor shows every section, including one with conditions; what they do only the preview shows.

## The dialog

The dialog is called *Bedingungen zur Sichtbarkeit von Abschnitten bearbeiten* (edit conditions for the visibility of
sections). + adds a condition, the bin beside it removes it. A condition has three parts:

- *Variablen/Element-ID* (variable or element ID): the element or the [state variable](state-variables.html) asked
  about;
- *Operator*: *ist beantwortet* (is answered; a new condition starts with it), *ist nicht beantwortet* (is not
  answered), *wurde bearbeitet* (was edited), *wurde nicht bearbeitet* (was not edited), the comparisons =, ≠, <, ≤, >
  and ≥, *Enthält* (contains), *Muster* (pattern), *Minimale Länge* (minimum length) and *Maximale Länge* (maximum
  length). What does not fit the selected element is greyed out;
- *Wert* (value): what is compared with, where the operator needs one.

If there is neither an element a condition can ask about nor a state variable, the dialog only says *Bitte zuerst
Elemente oder Zustandsvariablen anlegen* (please create elements or state variables first). A condition cannot ask
about buttons, triggers, frames and marking panels, about a text only when marking is possible in it, about a picture
only with a magnifier, and about a periodic table only when something can be selected in it.

What is compared depends on the element: for a text field the text, for radio buttons the number of the selected
option, for audio and video the number of runs. The question mark at the top right of the dialog opens a table on
this, and below the *Wert* a hint for the selected element is shown.

*Muster* (pattern) is a regular expression the whole compared value has to match. Alternatives go in brackets, such as
`(ja|nein)`, as described for the [text field](text-field.html). If the pattern is no regular expression, *Kein gültiges
Muster* (not a valid pattern) is shown below the *Wert* (value).

As soon as there is a condition, *Logische Verknüpfung der Bedingungen* (logical connective of the conditions) and the
further settings appear above it. The connective decides whether one condition is enough (*ODER*, or, selected at
first) or all have to be met (*UND*, and).

![The dialog for visibility](visibility-rules-dialog.png "One condition: the section appears as soon as the checkbox is ticked.")

## Further settings

- *Erneutes Ausblenden erlauben, wenn die Bedingungen nicht mehr erfüllt sind* (allow hiding again when the conditions
  are no longer met): without this tick, a section once shown stays visible, even when the unit is opened again later.
- *Einblenden mit Scroll-Animation* (show with scroll animation): the player scrolls the section into view when it
  appears.
- *Verzögerung beim ersten Einblenden (in ms)* (delay before first showing, in ms): the section appears this many
  milliseconds after the conditions are first met. The player counts in whole seconds, so 1500 works like 2000. With *Erneutes Ausblenden* no delay can be set.

## When the target is missing

If an element or a state variable a condition asks about is deleted, the editor asks first and removes the condition
along with it (see [messages and questions](messages.html)). A condition that asks about something the unit does not
hold is never met; the [unit hints](unit-hints.html) show such sections.

## Pages with hidden sections

If all sections of a page are hidden, the page does not count: it is not offered and is skipped when turning pages and
scrolling, until one of its sections appears. At least one page has to stay visible at all times, and the editor does
not check this; if the sections of all pages are hidden, the player shows an empty page.

What else the player does with hidden sections is described in [the unit in the player](player-pages.html).
