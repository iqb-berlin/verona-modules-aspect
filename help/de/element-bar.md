# Elementleiste

## Assistenten und einzelne Elemente

Im einfachen Modus hat die Elementleiste einen Reiter. Oben stehen die Assistenten: *Stimulus*, *MC*, *CMC*,
*Antwortfeld(er)*, *Kontrollkästchen*, *Drag & Drop*, *Markieren*, *Rechenkästchen*, *GeoGebra* und *Aufgabenidee*.
Ein Assistent fragt in einem Dialog nach Frage und Antworten und legt daraus einen ganzen Abschnitt an. Ist der
gewählte Abschnitt leer, füllt er diesen; sonst kommt ein neuer Abschnitt ans Ende der Seite. Welche Elemente jeder
Assistent anlegt, zeigt die Tabelle; wie sie danach eingestellt werden, beschreibt das Kapitel des Elements.

| Assistent | legt an |
| --- | --- |
| *Stimulus* | [Text](text.html), beim Audiostimulus auch [Audio](audio.html) |
| *MC* | [Text](text.html) und [Optionsfelder](radio.html) oder [Optionsfelder mit Bild](radio-group-images.html); auf Wunsch dazu einen [Eingabebereich](text-area.html) oder [Formelbereich](text-area-math.html) |
| *CMC* | [Text](text.html) und eine [Optionentabelle](likert.html) |
| *Antwortfeld(er)* | [Text](text.html) und [Eingabefelder](text-field.html), [Eingabebereiche](text-area.html), [Formelfelder](math-field.html) oder [Formelbereiche](text-area-math.html) |
| *Kontrollkästchen* | [Text](text.html) und [Kontrollkästchen](checkbox.html) |
| *Drag & Drop* | [Texte](text.html) und [Ablegelisten](drop-list.html), mit Bildern als Zielen auch [Bilder](image.html) |
| *Markieren* | [Text](text.html) und eine [Textmarkierung](marking-panel.html); auf Wunsch einen [Knopf](button.html) mit Hilfetext |
| *Rechenkästchen* | [Text](text.html) und [Rechenkästchen](math-table.html); bei einer Subtraktion einen [Knopf](button.html) mit Hilfetext zu den Überträgen |
| *GeoGebra* | [Text](text.html) und [Geometrie](geometry.html); auf Wunsch einen [Knopf](button.html) mit Hilfetext |
| *Aufgabenidee* | nur [Texte](text.html) |

Darunter stehen die Elemente, die es im einfachen Modus auch einzeln gibt: [*Text*](text.html), [*Bild*](image.html),
[*Audio*](audio.html) und [*Video*](video.html) in der Gruppe *Medium*, [*Lückentext*](cloze.html) und
[*Tabelle*](table.html) in der Gruppe *Verbund*.

![Die Elementleiste im einfachen Modus](element-bar-simple.png "Im einfachen Modus: die Assistenten und darunter die Elemente, die es auch einzeln gibt.")

## Alle Elemente im Erweiterten Modus

Im Erweiterten Modus kommt links ein Reiter mit allen Elementen hinzu, nach Gruppen geordnet:

| Gruppe | Elemente |
| --- | --- |
| Medium | [Text](text.html), [Bild](image.html), [Audio](audio.html), [Video](video.html) |
| Eingabe | [Eingabefeld](text-field.html), [Eingabebereich](text-area.html), [Wort korrigieren](spell-correct.html), Formel ([Feld](math-field.html) oder [Bereich](text-area-math.html)), [Rechenkästchen](math-table.html) |
| Auswahl | Optionsfelder ([mit Text](radio.html) oder [mit Bild](radio-group-images.html)), [Optionentabelle](likert.html), [Klappliste](dropdown.html), [Kontrollkästchen](checkbox.html), [Schieberegler](slider.html), [Bildbereiche](hotspot-image.html) |
| (Zu)Ordnung | [Ablegeliste](drop-list.html) |
| Verbund | [Lückentext](cloze.html), [Tabelle](table.html) |
| Widgets | [Periodensystem](widget-periodic-table.html), [Molekül-Editor](widget-molecule-editor.html) |
| Sonstige | [Knopf](button.html), [Rahmen](frame.html), [Geometrie](geometry.html), [Textmarkierung](marking-panel.html), [Auslöser](trigger.html) |
| Experimentell | Tetfolio, in dieser Hilfe noch ohne Kapitel |

In der Navigation dieser Hilfe stehen die Elemente in denselben Gruppen und in derselben Reihenfolge.

*Formel* und *Optionsfelder* teilen sich, sobald der Mauszeiger darauf steht, in zwei Knöpfe für die beiden Arten.
Die Gruppen lassen sich auf- und zuklappen.

Unter den Reitern steht im Erweiterten Modus der Knopf *Zustandsvariable*; die Zahl daran sagt, wie viele die Aufgabe
hat (siehe [Zustandsvariablen](state-variables.html)).

![Die Elementleiste im Erweiterten Modus](element-bar-expert.png "Im Erweiterten Modus: der zusätzliche Reiter mit allen Elementen, nach Gruppen geordnet.")

## Wo ein neues Element hinkommt

Ein Klick auf ein Element legt es im gewählten Abschnitt an. In einem Abschnitt mit dynamischem Layout kommt es in
eine neue Zeile unter die vorhandenen, in einem Abschnitt mit freier Anordnung in die linke obere Ecke (siehe
[Abschnitte](sections.html)). Wird das Element stattdessen aus der Leiste auf die Seite gezogen, landet es dort, wo es
losgelassen wird.

Bild, Audio, Video und Bildbereiche fragen beim Anlegen zuerst nach der Datei, die Geometrie nach der GeoGebra-Datei.
Wird dieser Dialog abgebrochen, entsteht kein Element.
