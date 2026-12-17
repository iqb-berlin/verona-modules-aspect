# Hilfe zum Aspect-Editor

Mit dem Aspect-Editor werden Aufgaben für Testungen gebaut. Diese Hilfe erklärt, wie der Editor bedient wird, und die
Elemente, aus denen eine Aufgabe besteht: wofür ein Element da ist, welche Einstellungen sein Verhalten bestimmen und
was die Kodierung von ihm bekommt. Alle Beispiele sind erfunden. Ein schmales Fenster, etwa das Hilfefenster des
Studios, verkleinert breite Bilder; ein Klick zeigt sie in voller Größe.

## Editor, Studio und Player

Eine Aufgabe entsteht im Editor und wird im Studio gespeichert. Abgespielt wird sie vom Player, in der Testung und
vorher schon in der Vorschau des Studios. Was eine Testperson sieht und tut, zeigt deshalb erst der Player. Manche
Einstellungen werden auch erst dort sichtbar, etwa die Formeltastatur eines Formelfelds; sie lassen sich in der
Vorschau ausprobieren. Die Bildschirmtastatur für Text erscheint allerdings nur auf einem Tablet (siehe
[Eingabehilfen und Tastaturen](input-assistance.html)).

Der Player meldet die Antworten als Variablen, eine je Eingabeelement, unter der ID des Elements. Mit diesen Variablen
arbeitet die Kodierung im Studio. Jedes Kapitel sagt deshalb, was die Kodierung von dem Element bekommt.

## Einfacher und Erweiterter Modus

Der Editor hat zwei Modi; umgeschaltet wird mit *Erweiterter Modus* im Menü [*Arbeitsmodus*](unit-settings.html)
(Symbol ☰ über der Seite). Der Editor beginnt im Erweiterten Modus. Je nach Rolle im Studio steht nur der einfache
Modus zur Verfügung; dann lässt sich der Erweiterte Modus nicht einschalten.

Im einfachen Modus entstehen ganze Abschnitte mit den Assistenten der [Elementleiste](element-bar.html), die eine Frage
und ihre Antwortelemente nach einem Muster anlegen. Einzeln gibt es nur *Text*, *Bild*, *Audio*, *Video*,
*Lückentext* und *Tabelle*, und das [Eigenschaftenfeld](properties-panel.html) zeigt die Einstellungen, die für den
Inhalt gebraucht werden. Im Erweiterten Modus kommen alle Elemente hinzu, die Reiter für Position, Größe und
Gestaltung, weitere Einstellungen wie *Pflichtfeld* sowie Werkzeuge wie die
[Sichtbarkeit von Abschnitten](visibility-rules.html) und die [Zustandsvariablen](state-variables.html).

Jedes Kapitel beschreibt zuerst, was im einfachen Modus geht, und danach, was der Erweiterte Modus hinzufügt.

## Bedienung

- [Der Editor im Überblick](editor.html)
- [Elementleiste](element-bar.html)
- [Eigenschaftenfeld](properties-panel.html)
- [Seiten](pages.html)
- [Abschnitte](sections.html)
- [Sichtbarkeit von Abschnitten](visibility-rules.html)
- [Die Aufgabe im Player](player-pages.html)
- [Zustandsvariablen](state-variables.html)
- [Übersicht der Elemente](element-list.html)
- [Aufgaben-Einstellungen und Arbeitsmodus](unit-settings.html)
- [Texte bearbeiten](text-editing.html)
- [Eingabehilfen und Tastaturen](input-assistance.html)
- [Hinweise zur Aufgabe](unit-hints.html)
- [Meldungen und Rückfragen](messages.html)

## Elemente

Die Elemente stehen hier und in der Navigation in denselben Gruppen und in derselben Reihenfolge wie in der
Elementleiste des Erweiterten Modus. Im einfachen Modus entstehen die meisten Elemente über Assistenten; welcher
Assistent welche Elemente anlegt, steht im Kapitel [Elementleiste](element-bar.html).

### Medium

- [Text](text.html)
- [Bild](image.html)
- [Audio](audio.html)
- [Video](video.html)

### Eingabe

- [Eingabefeld](text-field.html)
- [Eingabebereich](text-area.html)
- [Wort korrigieren](spell-correct.html)
- [Formelfeld](math-field.html)
- [Formelbereich](text-area-math.html)
- [Rechenkästchen](math-table.html)

### Auswahl

- [Optionsfelder](radio.html)
- [Optionsfelder mit Bild](radio-group-images.html)
- [Optionentabelle](likert.html)
- [Klappliste](dropdown.html)
- [Kontrollkästchen](checkbox.html)
- [Schieberegler](slider.html)
- [Bildbereiche](hotspot-image.html)

### (Zu)Ordnung

- [Ablegeliste](drop-list.html)

### Verbund

- [Lückentext](cloze.html)
- [Tabelle](table.html)

### Widgets

- [Periodensystem](widget-periodic-table.html)
- [Molekül-Editor](widget-molecule-editor.html)

### Sonstige

- [Knopf](button.html)
- [Rahmen](frame.html)
- [Geometrie](geometry.html)
- [Textmarkierung](marking-panel.html)
- [Auslöser](trigger.html)
