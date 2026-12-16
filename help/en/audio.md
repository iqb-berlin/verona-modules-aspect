# Audio

## What the audio is for

An audio plays a listening text or a spoken instruction. How often and how it may be played is set.

In the simple mode, *Audio* is in the group *Medium*. *Assistent: Stimulus* creates a section with text and audio
under *Audiostimulus* (audio stimulus), also with instruction and listening text separate; the *Maximale
Abspielhäufigkeit* (maximum number of plays) is chosen there. In the expert mode, *Audio* is also in the group
*Medium*.

## What it looks like

![An audio on the page](audio-section.png "An audio with its control bar and the preset prompt \"Bitte starten\" (please start).")

![The media options](audio-player-dialog.png "The media options in the expert mode, tab Erscheinungsbild (appearance).")

## Important settings

### In the simple mode

- The name of the file and *Medienquelle ändern* (change media source).
- A loaded file first goes through the window *Audio importieren* (import audio). There it is listened to and shortened
  under *Zuschnitt* (trim) with *Anfang* and *Ende* (start, end). *Qualität* (quality: *Standard*, *Hoch*, *Maximal* —
  standard, high, maximum, for a sparingly encoded file also *Wie Quelle*, as the source) and *In Mono umwandeln*
  (convert to mono) decide the *Größe in der Aufgabe* (size in the unit): *Standard* and mono are enough for speech,
  *Hoch* is the right choice for music. *Leises Grundrauschen hinzufügen* (add a quiet noise floor) puts a barely
  audible noise with a short lead-in in front, so that some speakers do not switch off during pauses; it is only turned
  on when needed, since it can make the audio less accessible. *Speichern* (save) puts the audio into the unit in a
  format that all supported browsers play with the correct duration. If the browser cannot convert, no audio is loaded;
  the [message](messages.html) names browsers that can.
- *Audio anpassen* (adjust audio), the round button next to *Medienquelle ändern*, sends an audio that is already in
  the unit through the same window, without loading the file again. This works for an audio that is still in the
  format of its original file, for instance from an older version of the editor; otherwise the button is locked and
  its hint says why. What is cut off then can only be brought back with the original file.

![The window Audio importieren](audio-import-dialog.png "The window \"Audio importieren\" (import audio) with trim, quality, mono and noise floor.")

### In addition in the expert mode

*Medienoptionen anpassen* (adjust media options) opens a window with two tabs:

- *Erscheinungsbild* (appearance): which buttons the *Steuerleiste* (control bar) shows (*Wiedergabeknopf anzeigen*,
  *Pausieren erlauben*, *Fortschrittsbalken anzeigen*, *Lautstärkeregelung anzeigen* — play button, pause, progress
  bar, volume — and more), plus an *Alternativer Startknopf* (alternative start button) as a picture.
- *Verhalten* (behaviour): under *Aufforderungsanzeige* (prompt) a frame or *Aufforderungstext* (prompt text) that
  points to the audio after a *Verzögerung* (delay); under *Wiederholungseinstellungen* (repetition) *Minimale Anzahl
  der Durchläufe* and *Maximale Anzahl der Durchläufe* (minimum and maximum number of runs), *Verbleibende Durchläufe
  anzeigen* (show remaining runs), *Wiederholt abspielen (Loop)* and *Abspielbar nach Audio/Video-ID* (playable after
  audio/video ID): the audio only starts once another has been played.

## What the coding receives

A number under the ID: how often the audio has run. Whole numbers are complete runs, the rest is the run begun: 1.5
means once completely and half of a second time.

## Typical mistakes

- **Playable without limit where it should be limited.** Without *Maximale Anzahl der Durchläufe* the test taker can
  listen to the audio as often as they like.
- **A duty to listen that nobody sees.** With *Minimale Anzahl der Durchläufe* the player only reports the page as
  fully presented (*Presentation Complete*) once the audio has run that often; whether that blocks turning the page is
  set by the Testcenter. A prompt tells the test taker what is missing.
