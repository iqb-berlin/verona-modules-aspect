# Messages and questions

## Messages at the bottom of the screen

Short messages appear at the bottom of the screen and disappear by themselves after a few seconds. A confirmation such
as *Abschnitt in Zwischenablage kopiert* (section copied to the clipboard) only says that something worked. Warnings
and errors say that something was not taken over:

| Message | What happened and what to do |
| --- | --- |
| *Eingabe ungültig* (invalid input) | A value was not taken over, for instance an empty required entry or a number outside what is allowed. The field shows the reason below it, such as *Höchstens 100 – letzter gültiger Wert wiederhergestellt* (at most 100 – last valid value restored). The last valid value applies. As most fields take over while typing, this is often an intermediate one: typing "150" into a field limited to 100 leaves 15. |
| *ID ist bereits vergeben* (ID already taken), *ID enthält unerlaubtes Leerzeichen* (ID contains a space), *ID enthält unerlaubte Zeichen* (ID contains characters that are not allowed) | The new ID was not taken over (rules see [properties panel](properties-panel.html)). |
| *Die Datei konnte nicht geladen werden. Es wurde kein Element angelegt.* (the file could not be loaded; no element was made) | The file chosen for an image or video could not be read. Try again with another file. |
| *Diese Audiodatei lässt sich nicht lesen.* (this audio file cannot be read) | The browser cannot read the chosen file as audio; nothing was loaded. Save the file again in an audio program or choose another one. |
| *Dieser Browser kann Audiodateien nicht umwandeln. …* (this browser cannot convert audio files) | An audio is converted when it is loaded (see [audio](audio.html)), and this browser cannot do that; nothing was loaded. A current Chrome, Edge or Firefox can. |
| *Das Audio konnte nicht umgewandelt werden.* (the audio could not be converted) | In the window *Audio importieren* (import audio) the conversion failed with the chosen settings, and *Speichern* (save) stays locked. Each changed setting tries again; otherwise *Abbrechen* (cancel). |
| *Dieses Bild ließ sich nicht verkleinern* (this image could not be made smaller) | The image data cannot be read. Save the image again in an image program and upload it again. |
| *Der Abschnitt wurde nicht ersetzt …* (the section was not replaced) | Inserting a section was to replace a section, and the deletion was declined. The section to insert is discarded. |
| *Ein Inhalt der Aufgabe konnte nicht geladen werden.* (some content of the unit could not be loaded) | An image, audio, video or geometry is missing. *Anzeigen* (show) opens the [unit hints](unit-hints.html) with reason and remedy. |

## Questions before deleting

Before a page, a section or elements are deleted, the editor asks, for instance *Elemente löschen?* (delete elements?);
for elements it lists which they are. *Abbrechen* (cancel) is preselected, so that the Enter key deletes nothing.

If something else refers to what is to be deleted, the question shows a warning symbol and under *Verweise auf*
(references to) every place affected. References exist:

- from a [visibility condition](visibility-rules.html) to an element or a state variable;
- from a button or trigger to the [state variable](state-variables.html) it changes;
- from a drop list to the drop lists it exchanges items with;
- from an audio or video to another one that has to have run first;
- from a text to the marking panels whose colours it offers;
- from a button or trigger to the text passage it highlights; when the text is deleted, the question calls it
  *Textbereich* (text range);
- from a button with *Seitennavigation* (page navigation) to the page it leads to.

*Löschen und Verweise entfernen* (delete and remove references) deletes and takes the references out along with it;
they cannot be got back afterwards. If a visibility condition goes, when its section appears changes; a section
without conditions is always visible. *Zum Element* (go to element) and *Zum Abschnitt* (go to section) cancel the
deletion and lead to the place that refers, so that it can be looked at or set differently first.

![Question before deleting, with references](delete-references.png "The checkbox is to be deleted; a section asks about it in its visibility condition.")

The same question comes in two further cases:

- *Text ändern?* (change text?): an area to highlight that a button or trigger refers to was deleted in the
  [text dialog](text-editing.html). *Ändern und Verweise entfernen* (change and remove references) takes the text over.
- *Zustandsvariablen löschen?* (delete state variables?): a state variable that something still asks about was deleted
  in the dialog *Zustandsvariablen verwalten* (manage state variables). If declined, the state variables that are asked about stay; the other
  changes made in the dialog apply all the same.

## Questions when inserting a section

The dialog *Seitenabschnitt einfügen* (insert page section) checks the section before it is inserted:

- *Doppelte IDs festgestellt. Weiter mit neu generierten IDs?* (duplicate IDs found; continue with new IDs?) Elements
  of the section have IDs the unit already has, for instance because the same section is inserted a second time. With
  *Bestätigen* (confirm), all elements of the inserted section get new IDs.
- If only items of drop lists have names that already exist, only these items get new names.
- If a section is to be replaced that is not empty, the question about deleting comes.

## When a unit is loaded

- *Aufgabendefinition wird aktualisiert* (unit definition is being updated): the unit was made with an older version
  of the editor and is brought up to date with *Aktualisieren* (update). Once saved after that, older versions of the
  editor and the player can no longer open it.
- *Aufgabenversion ist neuer als dieser Editor* (unit version is newer than this editor): the unit was made with a newer
  version. This editor does not open it; it is opened with the newest version of the editor.
- *Aufgabenversion ist veraltet* (unit version is outdated) or *Aufgabendefinition konnte nicht gelesen werden* (unit
  definition could not be read): the unit cannot be opened with this editor. A very old unit is first updated with
  version 1.38 or 1.39.

## Unexpected error

If something goes wrong in the editor that it did not expect, the dialog *Unerwarteter Fehler* (unexpected error)
appears. The unit may then be in a wrong state; a look at the preview before saving is worthwhile. *Fehler melden*
(report error) makes an error report, on GitHub, as an e-mail or on the clipboard. It helps most when the unit or a
link to it is attached.
