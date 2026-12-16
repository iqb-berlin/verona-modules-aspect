# Periodensystem

## Wofür das Periodensystem da ist

Das Periodensystem öffnet für die Testperson ein Periodensystem der Elemente zum Nachschlagen. Auf Wunsch wählt sie
darin Elemente aus, etwa als Antwort auf die Frage nach einem Edelgas.

*Periodensystem* gibt es im Erweiterten Modus, in der Gruppe *Widgets*. Auf der Seite steht ein runder Knopf; das
Periodensystem selbst ist ein eigenes Modul, ein Widget, das der Player aufruft: in der Vorschau beim Studio, in der
Testung beim Testcenter. Ausgewählte Elemente erscheinen neben dem Knopf.

## So sieht es aus

![Das Eigenschaftenfeld eines Periodensystems](widget-periodic-table-editor.png "Die Einstellungen eines Periodensystems.")

## Wichtige Einstellungen

- Was jedes Feld zeigt: *Ordnungszahlen*, *Elektronegativität*, *Mittlere relative Atommasse*, *Elementnamen* und
  *Elementsymbole*.
- *Felder nach Block einfärben (s, p, d, f)*.
- *Max. Anzahl Auswahlen*: wie viele Elemente die Testperson wählen darf; 0 heißt nur Ansehen.
- *Schließen bei Auswahl*: Das Periodensystem schließt sich, sobald gewählt ist.
- Die Reiter für Position, Größe und Gestaltung.

## Was die Kodierung bekommt

Mit *Max. Anzahl Auswahlen* 0 liefert das Periodensystem keinen Wert. Sonst bekommt die Kodierung unter der ID die
Symbole der gewählten Elemente als Text, durch Leerzeichen getrennt (Format `CHEM_ELEMENT_SYMBOLS`).

## Typische Fehler

- **Zum Nachschlagen gedacht, aber Auswahl erlaubt.** Soll die Testperson nur nachsehen, gehört *Max. Anzahl Auswahlen*
  auf 0.
- **Das Widget fehlt dort, wo der Player läuft.** Das Periodensystem ist ein eigenes Modul; fehlt es, öffnet der Knopf
  nichts. Ob es im Studio da ist, zeigt die Vorschau. Fehlt es dort, kann es nur die Administration des Studios unter
  *Systemverwaltung → Widgets* hochladen. Im Testcenter gehört die Widget-Datei in den Arbeitsbereich, wie die
  Player-Datei; ob sie da ist, zeigt ein Probelauf vor der Testung.
