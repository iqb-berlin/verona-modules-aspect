# Periodensystem

## Wofür das Periodensystem da ist

Das Periodensystem öffnet für die Testperson ein Periodensystem der Elemente zum Nachschlagen. Auf Wunsch wählt sie
darin Elemente aus, etwa als Antwort auf die Frage nach einem Edelgas.

*Periodensystem* gibt es im Erweiterten Modus, in der Gruppe *Widgets*. Auf der Seite steht ein runder Knopf; das
Periodensystem selbst ist ein eigenes Modul, ein Widget, das der Player aufruft: in der Vorschau beim Studio, in der
Testung beim Testcenter; auf der Arbeitsfläche des Editors öffnet der Knopf nichts. Ausgewählte Elemente erscheinen
unter dem Knopf, jedes als Feld mit seinem Symbol.

## So sieht es aus

![Das Eigenschaftenfeld eines Periodensystems](widget-periodic-table-editor.png "Die Einstellungen eines Periodensystems.")

## Einstellungen

### Im einfachen Modus

Angelegt wird ein Periodensystem nur im Erweiterten Modus. Ein vorhandenes zeigt im einfachen Modus:

- Was jedes Feld zeigt: *Ordnungszahlen*, *Elektronegativität*, *Mittlere relative Atommasse*, *Elementnamen* und
  *Elementsymbole*; zunächst sind alle außer *Elektronegativität* angekreuzt. Das gilt für die Tabelle: Gewählte
  Elemente zeigt die Aufgabe nach dem Speichern immer mit ihrem Symbol.
- *Felder nach Block einfärben (s, p, d, f)*.
- *Max. Anzahl Auswahlen*: wie viele Elemente die Testperson wählen darf, eine ganze Zahl bis 118, zunächst 1; 0 heißt
  nur Ansehen.
- *Schließen bei Auswahl*: Das Periodensystem schließt sich, sobald gewählt ist.
- *Maximalbreite setzen*, wie im [Eigenschaftenfeld](properties-panel.html) beschrieben.

### Zusätzlich im Erweiterten Modus

- *Relevant für "Presentation Complete"*, wie im [Eigenschaftenfeld](properties-panel.html) beschrieben.
- *Position & Maße* wie im [Eigenschaftenfeld](properties-panel.html).
- *Gestaltung*: nur *Hintergrundfarbe*, zunächst `#f1f1f1`, und *Schriftfarbe*, zunächst `#006064`. Sie färben den
  runden Knopf und sein Symbol.

## Was die Kodierung bekommt

Mit *Max. Anzahl Auswahlen* 0 liefert das Periodensystem keinen Wert. Sonst bekommt die Kodierung unter der ID die
Symbole der gewählten Elemente als Text, durch Leerzeichen getrennt (Format `CHEM_ELEMENT_SYMBOLS`).

## Typische Fehler

- **Zum Nachschlagen gedacht, aber Auswahl erlaubt.** Soll die Testperson nur nachsehen, gehört *Max. Anzahl Auswahlen*
  auf 0.
- **Die Auswahl ist nicht zu sehen.** Bei freier Anordnung reichen die zunächst 60 Pixel Höhe nur für den Knopf. Mit
  einer Reihe gewählter Elemente braucht das Element etwa 120 Pixel, mit jeder weiteren etwa 60 mehr; bei der
  Startbreite von 180 Pixeln stehen zwei Felder in einer Reihe. Ist das Element niedriger, steht die Auswahl erst nach
  Scrollen im Element da.
- **Das Widget fehlt dort, wo der Player läuft.** Das Periodensystem ist ein eigenes Modul; fehlt es, öffnet der Knopf
  nichts. Ob es im Studio da ist, zeigt die Vorschau. Fehlt es dort, kann es nur die Administration des Studios unter
  *Systemverwaltung → Widgets* hochladen. Im Testcenter gehört die Widget-Datei in den Arbeitsbereich, wie die
  Player-Datei; ob sie da ist, zeigt ein Probelauf vor der Testung.
