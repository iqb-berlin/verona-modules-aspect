# Auslöser

## Wofür der Auslöser da ist

Ein Auslöser ist ein unsichtbares Element, das eine Aktion ausführt, sobald es beim Blättern ins Bild kommt. So wird
etwa ein Textabschnitt hervorgehoben, wenn die Testperson bis zu einer Frage gelesen hat.

*Auslöser* gibt es im Erweiterten Modus, in der Gruppe *Sonstige*.

## So sieht er aus

Im Editor ist der Auslöser als Feld auf der Seite zu sehen, damit er sich verschieben lässt; im Player ist er
unsichtbar.

## Einstellungen

### Im einfachen Modus

Angelegt wird ein Auslöser nur im Erweiterten Modus. Ein vorhandener zeigt im einfachen Modus nur seine *ID* und
*Maximalbreite setzen* (siehe [Eigenschaftenfeld](properties-panel.html)).

### Zusätzlich im Erweiterten Modus

- *Aktion* mit *Aktionsparameter*, zunächst *keine*:
  - *Textabschnitt hervorheben*: ein Abschnitt, der im Text dafür ausgezeichnet ist (siehe
    [Texte bearbeiten](text-editing.html)).
  - *Hervorhebungen ausblenden*: nimmt alle Hervorhebungen zurück; einen Aktionsparameter gibt es dafür nicht.
  - *Zustandsvariable ändern*: Die [*Zustandsvariable*](state-variables.html) mit der gewählten *ID* bekommt den
    *Wert*. Gibt es noch keine, steht dort *Bitte zuerst Zustandsvariablen anlegen*.
- *Relevant für "Presentation Complete"*, wie im [Eigenschaftenfeld](properties-panel.html) beschrieben.
- *Position & Maße*: nur die Lage auf der Seite, wie im [Eigenschaftenfeld](properties-panel.html) beschrieben; sie
  bestimmt, wann der Auslöser ins Bild kommt. *Dimensionen* und *Z-Index* hat der Auslöser nicht.
- Einen Reiter *Gestaltung* hat der Auslöser nicht.

## Was die Kodierung bekommt

Ein Auslöser liefert keinen Wert.

## Typische Fehler

- **Der Auslöser ist schon zu Beginn zu sehen.** Liegt er im ersten sichtbaren Teil der Seite, führt er seine Aktion
  sofort aus. Er gehört an die Stelle, ab der sie gelten soll.
