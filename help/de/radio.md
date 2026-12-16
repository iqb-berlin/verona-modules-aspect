# Optionsfelder

## Wofür die Optionsfelder da sind

Optionsfelder stellen eine Frage mit mehreren Antworten, von denen genau eine gewählt wird (Multiple Choice). Wird eine
andere Option angeklickt, ist die vorher gewählte nicht mehr gewählt.

Im einfachen Modus entstehen Optionsfelder mit dem *Assistent: MC* im Reiter *Text*. Er legt die Frage als Text an und
darunter die Optionsfelder; auf Wunsch kommt ein Begründungsfeld dazu. Im Erweiterten Modus stehen die Optionsfelder
außerdem einzeln in der Gruppe *Auswahl*. Sollen die Optionen Bilder zeigen, gibt es die
[Optionsfelder mit Bild](radio-group-images.html).

## So sehen sie aus

![Der Assistent für MC](radio-assistant.png "Der Assistent: MC mit Frage und drei Optionen.")

Im Assistenten werden die Frage, ein optionaler Satzanfang und die Optionen eingetragen. Eine Option wird mit dem
Plus übernommen, mit dem Schraubenschlüssel bearbeitet und mit dem Kreuz entfernt; die Reihenfolge lässt sich durch
Ziehen ändern.

![Das Eigenschaftenfeld der Optionsfelder](radio-editor.png "Die Einstellungen der Optionsfelder im einfachen Modus.")

## Wichtige Einstellungen

### Im einfachen Modus

- *ID*: der Name, unter dem die Kodierung die Antwort findet.
- *Beschriftung*: ein Text über den Optionen. Der Assistent lässt sie leer und stellt die Frage als eigenen Text
  darüber.
- *Schreibschutz*: Die Optionen werden angezeigt, lassen sich aber nicht wählen.
- *Vorbelegung*: eine Option, die zu Beginn schon gewählt ist.
- *Optionen*: hinzufügen, bearbeiten, entfernen, umsortieren.
- *Ausrichtung*: die Optionen untereinander (vertikal) oder nebeneinander.
- *Vertikale Knopfausrichtung*: wo der Knopf bei einer mehrzeiligen Option steht.

### Zusätzlich im Erweiterten Modus

- *Nicht gewählte Optionen durchstreichen*: Nach der Wahl werden die anderen Optionen durchgestrichen.
- *Pflichtfeld* mit *Warnmeldung*.
- Die Reiter für Position, Größe und Gestaltung.

## Was die Kodierung bekommt

Eine Variable unter der ID: die Nummer der gewählten Option, gezählt ab 1 in der Reihenfolge der Optionen. Die Texte
der Optionen sind in der Kodierung als Beschriftung der Werte zu sehen. Solange nichts gewählt ist, meldet der Player
das Element nur als angezeigt.

## Typische Fehler

- **Optionen nach dem Anlegen der Kodierung umsortiert oder gelöscht.** Die Kodierung bekommt die Nummer, nicht den
  Text. Wird eine Option verschoben oder eine davor gelöscht, bedeutet dieselbe Nummer eine andere Antwort, und die
  Kodierung im Studio muss angepasst werden.
- **Die ID nach der Kodierung geändert.** Das Studio findet die Kodierung über die ID; nach einer Umbenennung muss sie
  dort angepasst werden.
- **Mehrere Antworten erwartet.** Optionsfelder lassen genau eine Wahl zu. Für mehrere richtige Antworten gibt es den
  *Assistent: Kontrollkästchen*, siehe [Kontrollkästchen](checkbox.html).
