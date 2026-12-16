# Molekül-Editor

## Wofür der Molekül-Editor da ist

Im Molekül-Editor zeichnet die Testperson ein Molekül aus Atomen und Bindungen, etwa die Strukturformel von Wasser.

*Molekül-Editor* gibt es im Erweiterten Modus, in der Gruppe *Widgets*. Auf der Seite steht ein Knopf; der Editor
selbst ist ein eigenes Modul, ein Widget, das der Player beim Testsystem aufruft.

## So sieht er aus

Wie beim [Periodensystem](widget-periodic-table.html) steht auf der Seite ein Knopf, der den Molekül-Editor öffnet.

## Wichtige Einstellungen

- *Darstellungsart*: *Valenzstrichformel* oder *Elektronenformel*.
- Die Reiter für Position, Größe und Gestaltung.

## Was die Kodierung bekommt

Unter der ID das gezeichnete Molekül als JSON (Format `CHEM_MOLECULE`).

## Typische Fehler

- **Das Testsystem kennt das Widget nicht.** Ohne das Widget öffnet der Knopf nichts. Vor der Testung lohnt ein Blick
  in die Vorschau des Testsystems.
- **Eine Kodierung, die nur eine Zeichnung erkennt.** Dasselbe Molekül lässt sich unterschiedlich anordnen. Die
  Kodierung sollte Atome und Bindungen prüfen, nicht die Lage.
