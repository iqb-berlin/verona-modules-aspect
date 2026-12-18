# Klappliste

## Wofür die Klappliste da ist

Eine Klappliste zeigt eine Option und öffnet beim Anklicken die Liste aller Optionen, von denen eine gewählt wird. Sie
braucht wenig Platz und eignet sich deshalb für viele Optionen oder für eine Wahl mitten im Text.

Im einfachen Modus gibt es die Klappliste nur als Lücke im [Lückentext](cloze.html). Einzeln steht sie im Erweiterten
Modus in der Gruppe *Auswahl*.

## So sieht sie aus

![Eine Klappliste auf der Seite](dropdown-section.png "Eine Klappliste, die ihre Beschriftung zeigt, solange nichts gewählt ist.")

Solange nichts gewählt ist, zeigt die Klappliste ihre Beschriftung.

![Das Eigenschaftenfeld der Klappliste](dropdown-editor.png "Die Einstellungen der Klappliste im Erweiterten Modus.")

## Einstellungen

### Im einfachen Modus

Eine vorhandene Klappliste, etwa als Lücke, zeigt im einfachen Modus:

- *ID*: der Name, unter dem die Kodierung die Antwort findet.
- *Beschriftung*: Eine einzeln stehende Klappliste zeigt diesen Text, solange nichts gewählt ist, danach klein über
  der gewählten Option.
- *Schreibschutz*: Die Klappliste zeigt ihre Wahl, lässt sich aber nicht öffnen.
- *Vorbelegung*: eine Option, die zu Beginn schon gewählt ist; zunächst *undefiniert*, also keine. Sie gehört zu ihrer
  Option: Wird die Option verschoben, wandert die Vorbelegung mit; wird sie entfernt, entfällt die Vorbelegung.
- *Optionen*: Eine Option wird unter *Neue Option* eingetragen und mit dem Plus übernommen, mit dem Schraubenschlüssel
  in einem Dialog bearbeitet, mit dem Kreuz entfernt und durch Ziehen verschoben.
- *Deselektion erlauben*: Die Liste beginnt mit einem leeren Eintrag, mit dem die Testperson ihre Wahl wieder
  zurücknimmt. Zunächst aus.
- *Maximalbreite setzen* mit *Maximalbreite*, wie im [Eigenschaftenfeld](properties-panel.html) beschrieben.

### Zusätzlich im Erweiterten Modus

- *Pflichtfeld* mit *Warnmeldung* und *Relevant für "Presentation Complete"*, wie im
  [Eigenschaftenfeld](properties-panel.html) beschrieben.
- *Position & Maße* wie im [Eigenschaftenfeld](properties-panel.html).
- *Gestaltung*: *Hintergrundfarbe* des Felds; *Schriftfarbe*, *Schriftgröße* sowie *Fett*, *Kursiv* und
  *Unterstrichen* für die Beschriftung, die gewählte Option und die Optionen der geöffneten Liste. Eine *Zeilenhöhe*
  gibt es hier nicht.

## Was die Kodierung bekommt

Eine Variable unter der ID: die Nummer der gewählten Option, gezählt ab 1. Mit *Deselektion erlauben* kann die
Variable auch wieder leer sein.

## Typische Fehler

- **Optionen nach dem Anlegen der Kodierung umsortiert oder gelöscht.** Die Kodierung bekommt die Nummer, nicht den
  Text; nach einer Änderung bedeutet dieselbe Nummer eine andere Antwort.
- **Eine Option als Aufforderung.** Eine erste Option wie „Bitte wählen“ ist eine wählbare Antwort mit der Nummer 1.
  Für den Hinweis ist die Beschriftung da.
