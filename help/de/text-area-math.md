# Formelbereich

## Wofür der Formelbereich da ist

In einem Formelbereich wird Text über mehrere Zeilen geschrieben, in den Formeln eingefügt werden können, etwa für einen
Lösungsweg. Die Formeln entstehen wie im [Formelfeld](math-field.html) mit einer Formeltastatur.

Im einfachen Modus entsteht er mit dem *Assistent: Antwortfeld(er)*, wenn *Mehrzeilig* und *Formeleingabefelder
verwenden* gewählt sind. Der *Assistent: MC* fügt einen als Begründungsfeld an, wenn dort *Formeleingabefeld
verwenden* gewählt ist. Im Erweiterten Modus steht er einzeln in der Gruppe *Eingabe*.

## So sieht er aus

![Das Eigenschaftenfeld eines Formelbereichs](text-area-math-editor.png "Die Einstellungen eines Formelbereichs im einfachen Modus.")

Im Player fügt der Knopf *Formel einfügen* über dem Bereich an der Schreibmarke eine Formel ein; sie wird mit der
Formeltastatur geschrieben.
Das lässt sich in der Vorschau des Studios ausprobieren.

## Einstellungen

### Im einfachen Modus

- *ID*.
- *Beschriftung*: ein Text über dem Bereich.
- *Zeilen* (zunächst 2): die Höhe des Bereichs. Was nicht hineinpasst, wird im Bereich gescrollt.
- *Schreibschutz* und *Maximalbreite setzen* wie im [Eigenschaftenfeld](properties-panel.html) beschrieben.

Eine *Vorbelegung* hat der Formelbereich nicht.

### Zusätzlich im Erweiterten Modus

- *Pflichtfeld* mit *Warnmeldung* und *Relevant für "Presentation Complete"* wie im
  [Eigenschaftenfeld](properties-panel.html) beschrieben.
- *Automatische Höhenanpassung*: Der Bereich wächst mit dem Inhalt; *Zeilen* gibt die Höhe zu Beginn.
- *Formeleingabelayouts auswählen*: welche Reiter die Formeltastatur hat, mit derselben Auswahl und denselben vier
  Vorgaben wie beim [Formelfeld](math-field.html). Einen Hinweis zeigt der Editor hier nur, wenn *Lateinische
  Buchstaben* und *Deutsche Buchstaben* zugleich gewählt sind.
- *Tastatur* und *Eingabehilfe* für den Text. In einer Formel erscheint stattdessen die Formeltastatur (siehe
  [Eingabehilfen und Tastaturen](input-assistance.html)).
- *Position & Maße* wie im [Eigenschaftenfeld](properties-panel.html). Mit *Maximalhöhe setzen* wird der Bereich
  nicht höher als dieser Wert, und sein Inhalt wird darin gescrollt.
- *Gestaltung*: *Hintergrundfarbe*, *Schriftfarbe*, *Schriftgröße*, *Zeilenhöhe* (zunächst 135), *Fett*, *Kursiv*,
  *Unterstrichen*.

## Was die Kodierung bekommt

Eine Variable unter der ID im Format `MATH_TEXT_MIX`: eine Liste von Teilen in der Reihenfolge des Bereichs, jeder Teil
ein Text oder eine Formel. Eine Formel steht in LaTeX-Schreibweise.

## Typische Fehler

- **Ein Formelbereich, wo ein Formelfeld reicht.** Wird nur ein Ergebnis wie ein Bruch erwartet, ist ein
  [Formelfeld](math-field.html) einfacher zu kodieren als eine Mischung aus Text und Formeln.
- **Die Formeltastatur nicht ausprobiert.** Was die Testperson eingeben kann, zeigt erst der Player. Vor der Testung
  lohnt ein Blick in die Vorschau.
