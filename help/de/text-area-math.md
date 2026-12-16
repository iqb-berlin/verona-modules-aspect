# Formelbereich

## Wofür der Formelbereich da ist

In einem Formelbereich wird Text über mehrere Zeilen geschrieben, in den Formeln eingefügt werden können, etwa für einen
Lösungsweg. Die Formeln entstehen wie im [Formelfeld](math-field.html) mit einer Formeltastatur.

Im einfachen Modus entsteht er mit dem *Assistent: Antwortfeld(er)*, wenn *Mehrzeilig* und *Formeleingabefelder
verwenden* gewählt sind. Der *Assistent: MC* fügt einen als Begründungsfeld an, wenn dort *Formeleingabefeld
verwenden* gewählt ist. Im Erweiterten Modus steht er einzeln in der Gruppe *Eingabe*.

## So sieht er aus

![Das Eigenschaftenfeld eines Formelbereichs](text-area-math-editor.png "Die Einstellungen eines Formelbereichs im einfachen Modus.")

Im Player schaltet die Testperson zwischen Text und Formel um; eine Formel wird mit der Formeltastatur geschrieben.
Das lässt sich in der Vorschau des Studios ausprobieren.

## Wichtige Einstellungen

### Im einfachen Modus

- *ID*, *Beschriftung* und *Schreibschutz*.
- *Zeilen*: die Höhe des Bereichs.

### Zusätzlich im Erweiterten Modus

- *Automatische Höhenanpassung*: Der Bereich wächst mit dem Inhalt.
- Die Auswahl der Formeltastaturen, wie beim [Formelfeld](math-field.html).
- *Tastatur* und *Eingabehilfe* für den Text.
- *Pflichtfeld* mit *Warnmeldung*.
- Die Reiter für Position, Größe und Gestaltung.

## Was die Kodierung bekommt

Eine Variable unter der ID im Format `MATH_TEXT_MIX`: eine Liste von Teilen in der Reihenfolge des Bereichs, jeder Teil
ein Text oder eine Formel. Eine Formel steht in LaTeX-Schreibweise.

## Typische Fehler

- **Ein Formelbereich, wo ein Formelfeld reicht.** Wird nur ein Ergebnis wie ein Bruch erwartet, ist ein
  [Formelfeld](math-field.html) einfacher zu kodieren als eine Mischung aus Text und Formeln.
- **Die Formeltastatur nicht ausprobiert.** Was die Testperson eingeben kann, zeigt erst der Player. Vor der Testung
  lohnt ein Blick in die Vorschau.
