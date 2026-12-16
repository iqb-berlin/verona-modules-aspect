# Schieberegler (slider)

## What the slider is for

With a slider a whole number between a minimum and a maximum is set by moving the knob along the bar.

The slider exists in expert mode only, in the group *Auswahl* (choice).

## What it looks like

![A slider on the page](slider-section.png "A slider from 0 to 40, with start and end value.")

![The properties panel of the slider](slider-editor.png "The settings of the slider.")

## Important settings

### In simple mode

A slider that exists shows in simple mode *ID*, *Beschriftung* (label), *Schreibschutz* (read-only), *Minimalwert*
(minimum), *Maximalwert* (maximum) and *Vorbelegung* (preset).

### In expert mode as well

- *Zeige Start- und Endwert* (show start and end value): the two limits at the ends of the bar.
- *Zahlenstrahl-Modus* (number line mode): the bar is drawn as a number line.
- *Zeige gewählten Wert* (show the chosen value): the number set stands at the knob.
- *Pflichtfeld* (required) with *Warnmeldung* (warning).
- The tabs for position, size and styling.

## What the coding receives

One variable under the ID: the whole number set. Without a *Vorbelegung* (preset) the variable is empty until the
slider was moved; with a preset the player reports its value until the test taker changes it.

## Typical mistakes

- **The preset taken for an answer.** With a preset, the variable holds a number before anything was done. Whether the
  test taker moved the slider shows only in the status of the variable.
- **Minimum and maximum changed after the coding.** The coding knows the possible values from these limits; after a
  change it has to be adjusted.
