# Wort korrigieren

## Wofür das Element da ist

Ein Wort ist falsch geschrieben. Die Testperson klickt es an; es wird durchgestrichen, und darüber wird die richtige
Schreibweise eingetragen. Die Schreibweise lässt sich auch ohne Klick direkt in das Feld über dem Wort schreiben; das
Wort wird dann ebenso durchgestrichen. Ein Klick auf das durchgestrichene Wort nimmt die Korrektur zurück: Das
Durchstreichen verschwindet, und der Eintrag wird gelöscht.

*Wort korrigieren* gibt es nur im Erweiterten Modus, in der Gruppe *Eingabe*.

## So sieht es aus

![Das Element auf der Seite](spell-correct-section.png "Das Wort „Farrad“, wie die Testperson es vorfindet.")

![Das Eigenschaftenfeld](spell-correct-editor.png "Die Einstellungen des Elements.")

## Einstellungen

### Im einfachen Modus

Ein vorhandenes Element zeigt im einfachen Modus:

- *ID*.
- *Beschriftung*: das Wort, das korrigiert werden soll.
- *Schreibschutz* und *Maximalbreite setzen* wie im [Eigenschaftenfeld](properties-panel.html) beschrieben. Mit
  *Schreibschutz* lässt sich das Wort nicht anklicken.

### Zusätzlich im Erweiterten Modus

- *Pflichtfeld* mit *Warnmeldung* und *Relevant für "Presentation Complete"* wie im
  [Eigenschaftenfeld](properties-panel.html) beschrieben.
- *Tastatur* und *Eingabehilfe* wie beim [Eingabefeld](text-field.html) (siehe [Eingabehilfen und Tastaturen](input-assistance.html)).
- *Position & Maße* wie im [Eigenschaftenfeld](properties-panel.html).
- *Gestaltung*: *Hintergrundfarbe*, *Schriftfarbe*, *Schriftgröße*, *Fett*, *Kursiv*, *Unterstrichen*. Eine
  *Zeilenhöhe* hat das Element nicht.

## Was die Kodierung bekommt

Eine Variable unter der ID: die eingetragene Schreibweise. Solange das Wort nicht durchgestrichen ist, hat die
Variable keinen Wert, vor dem ersten Klick ebenso wie nach einem Klick, der die Korrektur zurückgenommen hat. Ist es
durchgestrichen, aber nichts eingetragen, ist sie ein leerer Text.

## Typische Fehler

- **Nicht durchgestrichen und leer verwechselt.** „Kein Wert“ heißt, die Testperson hat das Wort für richtig gehalten,
  nicht bearbeitet oder ihre Korrektur zurückgenommen; ein leerer Text heißt, sie hat es durchgestrichen, aber nichts
  geschrieben. Die Kodierung kann beides unterscheiden.
- **Groß- und Kleinschreibung nicht bedacht.** Die Kodierung bekommt die Schreibweise so, wie sie eingegeben wurde.
