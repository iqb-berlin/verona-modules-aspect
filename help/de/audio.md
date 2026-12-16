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

## Wichtige Einstellungen

### Im einfachen Modus

- Der Name der Datei und *Medienquelle ändern*.

### Zusätzlich im Erweiterten Modus

*Medienoptionen anpassen* öffnet ein Fenster mit zwei Reitern:

- *Erscheinungsbild*: welche Knöpfe die *Steuerleiste* zeigt (*Wiedergabeknopf anzeigen*, *Pausieren erlauben*,
  *Fortschrittsbalken anzeigen*, *Lautstärkeregelung anzeigen* und weitere), dazu ein *Alternativer Startknopf* als
  Bild.
- *Verhalten*: unter *Aufforderungsanzeige* ein Rahmen oder *Aufforderungstext*, der nach einer *Verzögerung* auf das
  Audio hinweist; unter *Wiederholungseinstellungen* *Minimale Anzahl der Durchläufe* und *Maximale Anzahl der
  Durchläufe*, *Verbleibende Durchläufe anzeigen*, *Wiederholt abspielen (Loop)* und *Abspielbar nach Audio/Video-ID*:
  Das Audio startet erst, wenn ein anderes gespielt wurde.

## Was die Kodierung bekommt

Eine Zahl unter der ID: wie oft das Audio gelaufen ist. Ganze Zahlen sind vollständige Durchläufe, der Rest der
angefangene: 1,5 heißt einmal ganz und zur Hälfte ein zweites Mal.

## Typische Fehler

- **Unbegrenzt abspielbar, wo es begrenzt sein soll.** Ohne *Maximale Anzahl der Durchläufe* kann die Testperson das
  Audio beliebig oft hören.
- **Eine Pflicht zum Hören, die niemand sieht.** Mit *Minimale Anzahl der Durchläufe* meldet der Player die Seite
  erst als vollständig angesehen (*Presentation Complete*), wenn das Audio so oft gelaufen ist; ob das Weiterblättern
  sperrt, stellt das Testcenter ein. Eine Aufforderung sagt der Testperson, was fehlt.
