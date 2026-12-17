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

## Settings

### In the simple mode

- *Ursprünglicher Dateiname* (original file name): the name of the loaded file. *Medienquelle ändern* (change media
  source) loads another.
- *Maximalbreite setzen* (set maximum width), as described in the [properties panel](properties-panel.html).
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

*Medienoptionen anpassen* (adjust media options) opens a window with two tabs; what is changed there applies with
*Speichern* (save). In the tab *Erscheinungsbild* (appearance):

- *Alternativer Startknopf* (alternative start button): with *Bild laden* (load picture) a picture stands above the
  control bar, and a click on it starts the audio. *Bild entfernen* (remove picture) takes it away again, *Bild
  verkleinern* (shrink picture) opens the dialog *Bild komprimieren* (compress picture, see the
  [properties panel](properties-panel.html)).
- *Steuerleiste* (control bar): *Wiedergabeknopf anzeigen* (show play button) shows the start button; with
  *Pausieren erlauben* (allow pausing) it turns into a pause button while playing.
- *Fortschrittsbalken anzeigen* (show progress bar) shows how far the audio has run; with *Fortschrittssteuerung
  erlauben* (allow progress control) the test taker jumps back and forth in it.
- *Lautstärkeregelung anzeigen* (show volume control) shows a slider. *Voreingestellte Lautstärke* (preset volume) is
  the volume at the start, 0.8 at first; the slider does not go below the *Minimale Lautstärke* (minimum volume), 0.2
  at first. Both lie between 0 and 1.
- *Stummschaltung anzeigen* (show mute) shows a loudspeaker button that can only be pressed with *Stummschaltung
  erlauben* (allow mute). It lowers the volume to the *Minimale Lautstärke* and raises it again on the next press; so
  the audio only goes silent if that is 0.
- *Verbleibende Zeit anzeigen* (show remaining time) shows the time left; a click on it switches to the time played
  and the whole time.
- At first *Pausieren erlauben*, *Fortschrittssteuerung erlauben* and *Stummschaltung erlauben* are off and the others
  on. If everything the bar can show stays off, *Verbleibende Durchläufe anzeigen* included, the bar is missing
  altogether.

In the tab *Verhalten* (behaviour):

- *Aufforderungsanzeige* (prompt): with *Aufforderung (Rahmen/Text) anzeigen* (show prompt, frame/text), on at first,
  the control bar gets a red frame and below it the *Aufforderungstext* (prompt text), "Bitte starten" (please start)
  at first, if the audio has not been started after the *Verzögerung der Aufforderung (ms)* (delay of the prompt in
  milliseconds), 5000 at first.
- *Wiederholungseinstellungen* (repetition settings): *Minimale Anzahl der Durchläufe* (minimum number of runs) says
  how often the audio has to run before the unit counts as presented completely; 0 demands no run. Once the *Maximale
  Anzahl der Durchläufe* (maximum number of runs) is reached, it can no longer be started; 0 means without limit. Both
  are 1 at first. *Verbleibende Durchläufe anzeigen* (show remaining runs) shows the current run and the maximum in
  the bar, such as "1 / 2". With *Wiederholt abspielen (Loop)* (play repeatedly) the audio starts again by itself after
  the end, as long as runs are left.
- *Abspielbar nach Audio/Video-ID* (playable after audio/video ID): the audio can only be started once the chosen
  audio or video has reached its *Minimale Anzahl der Durchläufe*.

Also in the properties panel:

- *Relevant für "Presentation Complete"* (relevant for presentation complete), as described in the
  [properties panel](properties-panel.html).
- *Position & Maße* (position and size) as described in the [properties panel](properties-panel.html); 15 pixels
  *Abstand* (margin) at the bottom at first.
- *Gestaltung* (styling): only *Hintergrundfarbe* (background colour), the colour of the control bar, #f1f1f1 at
  first.

## What the coding receives

A number under the ID: how often the audio has run. Whole numbers are complete runs, the rest is the run begun: 1.5
means once completely and half of a second time.

## Typical mistakes

- **Playable without limit where it should be limited.** With *Maximale Anzahl der Durchläufe* at 0 the test taker can
  listen to the audio as often as they like.
- **A duty to listen that nobody sees.** With *Minimale Anzahl der Durchläufe* the player only reports the page as
  fully presented (*Presentation Complete*) once the audio has run that often; whether that blocks turning the page is
  set by the Testcenter. A prompt tells the test taker what is missing.
