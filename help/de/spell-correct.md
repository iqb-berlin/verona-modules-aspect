# Wort korrigieren

## Wofür das Element da ist

Ein Wort ist falsch geschrieben. Die Testperson klickt es an; es wird durchgestrichen, und darüber wird die richtige
Schreibweise eingetragen. Ein zweiter Klick nimmt das Durchstreichen zurück.

*Wort korrigieren* gibt es nur im Erweiterten Modus, in der Gruppe *Eingabe*.

## So sieht es aus

![Das Element auf der Seite](spell-correct-section.png "Das Wort „Farrad“, wie die Testperson es vorfindet.")

![Das Eigenschaftenfeld](spell-correct-editor.png "Die Einstellungen des Elements.")

## Wichtige Einstellungen

### Im einfachen Modus

Ein vorhandenes Element zeigt im einfachen Modus *ID*, *Beschriftung* und *Schreibschutz*. Die *Beschriftung* ist das
Wort, das korrigiert werden soll.

### Zusätzlich im Erweiterten Modus

- *Tastatur* und *Eingabehilfe* wie beim [Eingabefeld](text-field.html). Anders als dort sind *Tastatur einblenden*,
  *Betriebssystem-Tastatur unterbinden* und *Tastatur mit Eingabehilfe erweitern* vorbelegt: Im Player erscheint zum
  Schreiben eine Bildschirmtastatur.
- *Pflichtfeld* mit *Warnmeldung*.
- Die Reiter für Position, Größe und Gestaltung.

## Was die Kodierung bekommt

Eine Variable unter der ID: die eingetragene Schreibweise. Solange das Wort nicht angeklickt ist, hat die Variable
keinen Wert. Ist es durchgestrichen, aber nichts eingetragen, ist sie ein leerer Text.

## Typische Fehler

- **Nicht angeklickt und leer verwechselt.** „Kein Wert“ heißt, die Testperson hat das Wort für richtig gehalten oder
  nicht bearbeitet; ein leerer Text heißt, sie hat es durchgestrichen, aber nichts geschrieben. Die Kodierung kann
  beides unterscheiden.
- **Groß- und Kleinschreibung nicht bedacht.** Die Kodierung bekommt die Schreibweise so, wie sie eingegeben wurde.
