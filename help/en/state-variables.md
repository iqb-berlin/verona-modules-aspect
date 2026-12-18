# State variables

## What they are for

A state variable holds a value that belongs to no element: that a hint was called up, which path through the unit was
chosen, whether a part has been worked on. It is set by a [button](button.html) or a [trigger](trigger.html) with the
action *Zustandsvariable ändern* (change state variable). It is asked about in the
[visibility conditions](visibility-rules.html) of a section. This way a section can be shown only once a button has
been pressed, for instance.

State variables exist in expert mode only.

## Adding and editing

The button *Zustandsvariable* (state variable) below the [element bar](element-bar.html) opens the dialog
*Zustandsvariablen verwalten* (manage state variables); the number on the button says how many there are. + adds a state
variable. Each has an *ID* and a *Wert* (value) it has at the start. The ID follows the same rules as for elements (see
[properties panel](properties-panel.html)); it may also not be the ID of an element. Nor is an ID of the form `section-`
with two numbers allowed, such as `section-0-1`: under it the player remembers that a section has already been shown;
the dialog then reports *ID ist dem Player vorbehalten* (ID is reserved for the player). The bin deletes a state
variable. Only *Speichern* (save) takes the changes over, *Abbrechen* (cancel) discards them. As long as a typed ID is
objected to, the dialog cannot be saved; an ID saved earlier that is objected to does not block saving.

![The dialog Zustandsvariablen verwalten](state-variables-dialog.png "Two state variables with their starting value.")

If a state variable is deleted that a button, a trigger or a condition still asks about, the editor asks before saving
(see [messages and questions](messages.html)).

## What the coding receives

The player reports the value of a state variable like an answer, under its ID. In the variable list the editor gives
the studio it has no value type (`NO_VALUE`).
