# Molekül-Editor

## Wofür der Molekül-Editor da ist

Im Molekül-Editor zeichnet die Testperson ein Molekül aus Atomen und Bindungen, etwa die Strukturformel von Wasser.

*Molekül-Editor* gibt es im Erweiterten Modus, in der Gruppe *Widgets*. Auf der Seite steht ein Knopf; der Editor selbst
ist ein eigenes Modul, ein Widget, das der Player aufruft: in der Vorschau beim Studio, in der Testung beim Testcenter.
Auf der Arbeitsfläche des Editors öffnet der Knopf nichts.

## So sieht er aus

Wie beim [Periodensystem](widget-periodic-table.html) steht auf der Seite ein Knopf, der den Molekül-Editor öffnet.
Ist etwas gezeichnet, erscheint das Molekül als Bild unter dem Knopf.

## Einstellungen

### Im einfachen Modus

Angelegt wird ein Molekül-Editor nur im Erweiterten Modus. Ein vorhandener zeigt im einfachen Modus:

- *Darstellungsart*: zunächst *Valenzstrichformel*, sonst *Elektronenformel*.
- *Maximalbreite setzen*, wie im [Eigenschaftenfeld](properties-panel.html) beschrieben.

### Zusätzlich im Erweiterten Modus

- *Relevant für "Presentation Complete"*, wie im [Eigenschaftenfeld](properties-panel.html) beschrieben.
- *Position & Maße* wie im [Eigenschaftenfeld](properties-panel.html).
- *Gestaltung*: nur *Hintergrundfarbe*, zunächst `#f1f1f1`, und *Schriftfarbe*, zunächst `#006064`. Sie färben den
  Knopf und sein Symbol.

## Was die Kodierung bekommt

Unter der ID das gezeichnete Molekül als JSON (Format `CHEM_MOLECULE`).

## Typische Fehler

- **Das Widget fehlt dort, wo der Player läuft.** Der Molekül-Editor ist ein eigenes Modul; fehlt es, öffnet der Knopf
  nichts. Ob es im Studio da ist, zeigt die Vorschau. Fehlt es dort, kann es nur die Administration des Studios unter
  *Systemverwaltung → Widgets* hochladen. Im Testcenter gehört die Widget-Datei in den Arbeitsbereich, wie die
  Player-Datei; ob sie da ist, zeigt ein Probelauf vor der Testung.
- **Eine Kodierung, die nur eine Zeichnung erkennt.** Dasselbe Molekül lässt sich unterschiedlich anordnen. Die
  Kodierung sollte Atome und Bindungen prüfen, nicht die Lage.
- **Das Molekül ist nicht zu sehen.** Bei freier Anordnung reichen die zunächst 60 Pixel Höhe nur für den Knopf. Mit dem
  Bild braucht das Element etwa 70 Pixel und dazu die Höhe des Bildes, die von der Zeichnung abhängt; ist das Element
  niedriger, steht es erst nach Scrollen im Element da.
