# Schieberegler (slider)

## What the slider is for

With a slider a whole number between a minimum and a maximum is set by moving the knob along the bar.

The slider exists in expert mode only, in the group *Auswahl* (choice).

## What it looks like

![A slider on the page](slider-section.png "A slider from 0 to 40, with start and end value.")

![The properties panel of the slider](slider-editor.png "The settings of the slider.")

## Settings

### In simple mode

A slider that exists shows in simple mode:

- *ID*: the name under which the coding finds the answer.
- *Beschriftung* (label): a text above the slider; empty at first.
- *Schreibschutz* (read-only): the knob cannot be moved.
- *Minimalwert* and *Maximalwert* (minimum, maximum): the smallest and the largest number that can be set, 0 and 100
  at first.
- *Vorbelegung* (preset): the number the knob stands on at the start; empty at first.
- *Maximalbreite setzen* (set maximum width) with *Maximalbreite* (maximum width), as described in the
  [properties panel](properties-panel.html).

### In expert mode as well

- *Zeige Start- und Endwert* (show start and end value): *Minimalwert* and *Maximalwert* stand at the ends of the bar;
  on at first.
- *Zahlenstrahl-Modus* (number line mode): the bar is drawn as a number line with an arrowhead and marks at both ends,
  the knob as a narrow rectangle.
- *Zeige gewählten Wert* (show the chosen value): while it is moved, the knob shows the number set.
- *Pflichtfeld* (required) with *Warnmeldung* (warning message) and *Relevant für "Presentation Complete"* (relevant
  for presentation complete), as described in the [properties panel](properties-panel.html). A slider with
  *Pflichtfeld* counts as answered only once it stands above the *Minimalwert*; the minimum itself does not count as an
  answer.
- *Position & Maße* (position and size) as in the [properties panel](properties-panel.html).
- *Gestaltung* (styling): *Hintergrundfarbe* (background colour), *Schriftfarbe* (font colour), *Schriftgröße* (font
  size), *Zeilenhöhe* (line height) and *Fett*, *Kursiv* and *Unterstrichen* (bold, italic, underlined), for the label
  and the numbers at the ends.

## What the coding receives

One variable under the ID: the whole number set. Without a *Vorbelegung* (preset) the variable is empty until the
slider was moved; with a preset the player reports its value until the test taker changes it.

## Typical mistakes

- **The preset taken for an answer.** With a preset, the variable holds a number before anything was done. Whether the
  test taker moved the slider shows only in the status of the variable.
- **Minimum and maximum changed after the coding.** The coding knows the possible values from these limits; after a
  change it has to be adjusted.
