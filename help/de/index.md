# Hilfe zum Aspect-Editor

Mit dem Aspect-Editor werden Aufgaben für Testungen gebaut. Diese Hilfe erklärt die Elemente, aus denen eine Aufgabe
besteht: wofür ein Element da ist, welche Einstellungen sein Verhalten bestimmen und was die Kodierung von ihm bekommt.
Alle Beispiele sind erfunden.

## Editor, Studio und Player

Eine Aufgabe entsteht im Editor und wird im Studio gespeichert. Abgespielt wird sie vom Player, in der Testung und
vorher schon in der Vorschau des Studios. Was eine Testperson sieht und tut, zeigt deshalb erst der Player. Manche
Einstellungen werden auch erst dort sichtbar, etwa die Bildschirmtastatur eines Formelfelds; sie lassen sich in der
Vorschau ausprobieren.

Der Player meldet die Antworten als Variablen, eine je Eingabeelement, unter der ID des Elements. Mit diesen Variablen
arbeitet die Kodierung im Studio. Jedes Kapitel sagt deshalb, was die Kodierung von dem Element bekommt.

## Einfacher und Erweiterter Modus

Links steht die Elementleiste, rechts das Eigenschaftenfeld mit den Einstellungen des gewählten Elements. Was beide
zeigen, hängt vom Modus ab. Umgeschaltet wird mit *Erweiterter Modus* im Menü *Arbeitsmodus* (Symbol ☰ über der
Seite). Der Editor beginnt im Erweiterten Modus. Je nach Rolle im Studio steht nur der einfache Modus zur Verfügung;
dann lässt sich der Erweiterte Modus nicht einschalten.

Im einfachen Modus hat die Elementleiste einen Reiter. Ganze Abschnitte entstehen dort mit den Assistenten, die eine
Frage und ihre Antwortelemente nach einem Muster anlegen. Einzeln gibt es nur *Text*, *Bild*, *Audio*, *Video*,
*Lückentext* und *Tabelle*. Die Elemente bleiben an dem Platz, den der Assistent ihnen gibt, und das
Eigenschaftenfeld zeigt die Einstellungen, die für den Inhalt gebraucht werden.

![Die Elementleiste im einfachen Modus](element-bar-simple.png "Im einfachen Modus: die Assistenten und darunter die Elemente, die es auch einzeln gibt.")

Im Erweiterten Modus kommt ein Reiter mit allen Elementen hinzu, nach Gruppen geordnet. Elemente lassen sich auf der
Seite verschieben, und das Eigenschaftenfeld bekommt Reiter für Position, Größe und Gestaltung sowie weitere
Einstellungen, etwa *Pflichtfeld*.

![Die Elementleiste im Erweiterten Modus](element-bar-expert.png "Im Erweiterten Modus: der zusätzliche Reiter mit allen Elementen, nach Gruppen geordnet.")

Jedes Kapitel beschreibt zuerst, was im einfachen Modus geht, und danach, was der Erweiterte Modus hinzufügt.

## Kapitel

- [Ablegeliste](drop-list.html)
- [Audio](audio.html)
- [Auslöser](trigger.html)
- [Bild](image.html)
- [Bildbereiche](hotspot-image.html)
- [Eingabebereich](text-area.html)
- [Eingabefeld](text-field.html)
- [Formelbereich](text-area-math.html)
- [Formelfeld](math-field.html)
- [Geometrie](geometry.html)
- [Klappliste](dropdown.html)
- [Knopf](button.html)
- [Kontrollkästchen](checkbox.html)
- [Lückentext](cloze.html)
- [Molekül-Editor](widget-molecule-editor.html)
- [Optionentabelle](likert.html)
- [Optionsfelder](radio.html)
- [Optionsfelder mit Bild](radio-group-images.html)
- [Periodensystem](widget-periodic-table.html)
- [Rahmen](frame.html)
- [Rechenkästchen](math-table.html)
- [Schieberegler](slider.html)
- [Tabelle](table.html)
- [Text](text.html)
- [Textmarkierung](marking-panel.html)
- [Video](video.html)
- [Wort korrigieren](spell-correct.html)
