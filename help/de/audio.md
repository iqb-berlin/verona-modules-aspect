# Audio

## Wofür das Audio da ist

Ein Audio spielt einen Hörtext oder eine gesprochene Aufgabenstellung ab. Wie oft und wie es abgespielt werden darf,
wird eingestellt.

Im einfachen Modus steht *Audio* in der Gruppe *Medium*. Der *Assistent: Stimulus* legt mit *Audiostimulus* einen
Abschnitt mit Text und Audio an, auch mit Instruktion und Hörtext getrennt; dort wird die *Maximale Abspielhäufigkeit*
gewählt. Im Erweiterten Modus steht *Audio* ebenfalls in der Gruppe *Medium*.

## So sieht es aus

![Ein Audio auf der Seite](audio-section.png "Ein Audio mit seiner Steuerleiste und der vorbelegten Aufforderung „Bitte starten“.")

![Die Medienoptionen](audio-player-dialog.png "Die Medienoptionen im Erweiterten Modus, Reiter Erscheinungsbild.")

## Einstellungen

### Im einfachen Modus

- *Ursprünglicher Dateiname*: der Name der geladenen Datei. *Medienquelle ändern* lädt eine andere.
- *Maximalbreite setzen*, wie im [Eigenschaftenfeld](properties-panel.html) beschrieben.
- Eine geladene Datei geht zuerst durch das Fenster *Audio importieren*. Dort wird sie angehört und unter *Zuschnitt*
  mit *Anfang* und *Ende* gekürzt. *Qualität* (*Standard*, *Hoch*, *Maximal*, bei einer sparsam kodierten Datei auch
  *Wie Quelle*) und *In Mono umwandeln* bestimmen die *Größe in der Aufgabe*: Für Sprache reichen *Standard* und Mono,
  für Musik ist *Hoch* die richtige Wahl. *Leises Grundrauschen hinzufügen* setzt ein kaum hörbares Rauschen mit kurzem
  Vorlauf davor, damit manche Lautsprecher in Pausen nicht abschalten; es wird nur eingeschaltet, wenn es nötig ist,
  weil es die Barrierefreiheit verschlechtern kann. Mit *Speichern* kommt das Audio in einem Format in die Aufgabe, das
  alle unterstützten Browser mit korrekter Dauer abspielen. Kann der Browser nicht umwandeln, wird kein Audio geladen;
  die [Meldung](messages.html) nennt Browser, die es können.
- *Audio anpassen*, der runde Knopf neben *Medienquelle ändern*, schickt ein Audio, das schon in der Aufgabe liegt,
  durch dasselbe Fenster, ohne die Datei neu zu laden. Das geht bei einem Audio, das noch im Format seiner
  Originaldatei vorliegt, etwa aus einer älteren Version des Editors; sonst ist der Knopf gesperrt, und sein Hinweis
  sagt, warum. Was dabei abgeschnitten wird, lässt sich danach nur mit der Originaldatei zurückholen.

![Das Fenster Audio importieren](audio-import-dialog.png "Das Fenster „Audio importieren“ mit Zuschnitt, Qualität, Mono und Grundrauschen.")

### Zusätzlich im Erweiterten Modus

*Medienoptionen anpassen* öffnet ein Fenster mit zwei Reitern; was dort geändert wird, gilt mit *Speichern*. Im
Reiter *Erscheinungsbild*:

- *Alternativer Startknopf*: Mit *Bild laden* steht ein Bild über der Steuerleiste, und ein Klick darauf startet das
  Audio. *Bild entfernen* nimmt es wieder weg, *Bild verkleinern* öffnet den Dialog *Bild komprimieren* (siehe
  [Eigenschaftenfeld](properties-panel.html)).
- *Steuerleiste*: *Wiedergabeknopf anzeigen* zeigt den Startknopf; mit *Pausieren erlauben* wird er beim Abspielen
  zum Pausenknopf.
- *Fortschrittsbalken anzeigen* zeigt, wie weit das Audio gelaufen ist; mit *Fortschrittssteuerung erlauben* springt
  die Testperson darin vor und zurück.
- *Lautstärkeregelung anzeigen* zeigt einen Regler. *Voreingestellte Lautstärke* ist die Lautstärke beim Start,
  zunächst 0,8; unter die *Minimale Lautstärke*, zunächst 0,2, geht der Regler nicht. Beide liegen zwischen 0 und 1.
- *Stummschaltung anzeigen* zeigt einen Lautsprecher-Knopf, der sich erst mit *Stummschaltung erlauben* drücken
  lässt. Er senkt die Lautstärke auf die *Minimale Lautstärke* und hebt sie beim nächsten Druck wieder; stumm wird das
  Audio also nur, wenn sie 0 ist.
- *Verbleibende Zeit anzeigen* zeigt die restliche Zeit; ein Klick darauf wechselt zur abgespielten und ganzen Zeit.
- Zunächst sind *Pausieren erlauben*, *Fortschrittssteuerung erlauben* und *Stummschaltung erlauben* aus, die übrigen
  an. Bleibt alles aus, was die Leiste zeigen kann, auch *Verbleibende Durchläufe anzeigen*, fehlt sie ganz.

Im Reiter *Verhalten*:

- *Aufforderungsanzeige*: Mit *Aufforderung (Rahmen/Text) anzeigen*, zunächst an, bekommt die Steuerleiste einen
  roten Rahmen und darunter den *Aufforderungstext*, zunächst „Bitte starten“, wenn das Audio nach der *Verzögerung der
  Aufforderung (ms)*, zunächst 5000, noch nicht gestartet wurde.
- *Wiederholungseinstellungen*: *Minimale Anzahl der Durchläufe* sagt, wie oft das Audio laufen muss, bevor die
  Aufgabe als vollständig angezeigt gilt; 0 verlangt keinen Durchlauf. Ist die *Maximale Anzahl der Durchläufe*
  erreicht, lässt es sich nicht mehr starten; 0 heißt unbegrenzt. Beide sind zunächst 1. *Verbleibende Durchläufe
  anzeigen* zeigt in der Leiste den laufenden Durchlauf und die Höchstzahl, etwa „1 / 2“. Mit *Wiederholt abspielen
  (Loop)* beginnt das Audio nach dem Ende von selbst neu, solange Durchläufe übrig sind.
- *Abspielbar nach Audio/Video-ID*: Das Audio lässt sich erst starten, wenn das gewählte Audio oder Video seine
  *Minimale Anzahl der Durchläufe* erreicht hat.

Außerdem im Eigenschaftenfeld:

- *Relevant für "Presentation Complete"*, wie im [Eigenschaftenfeld](properties-panel.html) beschrieben.
- *Position & Maße* wie im [Eigenschaftenfeld](properties-panel.html); unten zunächst 15 Bildpunkte *Abstand*.
- *Gestaltung*: nur *Hintergrundfarbe*, die Farbe der Steuerleiste, zunächst #f1f1f1.

## Was die Kodierung bekommt

Eine Zahl unter der ID: wie oft das Audio gelaufen ist. Ganze Zahlen sind vollständige Durchläufe, der Rest der
angefangene: 1,5 heißt einmal ganz und zur Hälfte ein zweites Mal.

## Typische Fehler

- **Unbegrenzt abspielbar, wo es begrenzt sein soll.** Steht *Maximale Anzahl der Durchläufe* auf 0, kann die
  Testperson das Audio beliebig oft hören.
- **Eine Pflicht zum Hören, die niemand sieht.** Mit *Minimale Anzahl der Durchläufe* meldet der Player die Seite
  erst als vollständig angesehen (*Presentation Complete*), wenn das Audio so oft gelaufen ist; ob das Weiterblättern
  sperrt, stellt das Testcenter ein. Eine Aufforderung sagt der Testperson, was fehlt.
