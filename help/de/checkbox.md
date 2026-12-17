# Kontrollkästchen

## Wofür das Kontrollkästchen da ist

Ein Kontrollkästchen wird angekreuzt oder nicht. Mehrere Kontrollkästchen untereinander erlauben eine Frage mit
mehreren richtigen Antworten, denn jedes wird für sich angekreuzt.

Im einfachen Modus entstehen Kontrollkästchen mit dem *Assistent: Kontrollkästchen*: Er legt die Frage als Text an und
für jede Option ein Kontrollkästchen. Ein Kontrollkästchen gibt es außerdem als Lücke im [Lückentext](cloze.html) und
in einer Zelle einer Tabelle. Im Erweiterten Modus steht es einzeln in der Gruppe *Auswahl*.

## So sieht es aus

![Der Assistent für Kontrollkästchen](checkbox-assistant.png "Der Assistent: Kontrollkästchen mit Frage und drei Optionen.")

Mit *Bildoptionen verwenden* zeigt jedes Kontrollkästchen ein Bild statt eines Textes.

![Das Eigenschaftenfeld eines Kontrollkästchens](checkbox-editor.png "Die Einstellungen eines Kontrollkästchens im einfachen Modus.")

## Einstellungen

### Im einfachen Modus

- *ID*: der Name, unter dem die Kodierung die Antwort findet. Der Assistent legt je Option ein Kontrollkästchen mit
  eigener ID an.
- *Beschriftung*: der Text neben dem Kästchen.
- *Schreibschutz*: Das Kästchen lässt sich nicht an- oder abkreuzen.
- *Bild statt Textbeschriftung* (Bildsymbol): Ein geladenes Bild steht statt des Textes über dem Kästchen; das Feld
  *Beschriftung* ist dann gesperrt. Neben dem Bildsymbol erscheinen *Bild verkleinern* und *Bild entfernen*. Mit
  *Bild entfernen* wird das Bild wieder herausgenommen; das Kästchen zeigt dann wieder seine Beschriftung, die beim
  Bild erhalten geblieben ist. In die Kodierung geht die Beschriftung auch mit Bild ein.
- *Vorbelegung*: *wahr* heißt, das Kästchen ist zu Beginn angekreuzt; zunächst *falsch*.
- *Vertikale Knopfausrichtung*: wo das Kästchen neben einer mehrzeiligen Beschriftung steht, *an der ersten Zeile*
  (zunächst) oder *zentriert*. Mit Bild fehlt die Einstellung, weil das Kästchen dann unter dem Bild steht.
- *Maximalbreite setzen* mit *Maximalbreite* und *Bild verkleinern*, wie im [Eigenschaftenfeld](properties-panel.html)
  beschrieben.

### Zusätzlich im Erweiterten Modus

- *Auswahl durchstreichen*: Bei einem angekreuzten Kontrollkästchen wird die Beschriftung durchgestrichen.
- *Pflichtfeld* mit *Warnmeldung* und *Relevant für "Presentation Complete"*, wie im
  [Eigenschaftenfeld](properties-panel.html) beschrieben. Ein Kontrollkästchen als Pflichtfeld gilt erst als
  beantwortet, wenn es angekreuzt ist.
- *Position & Maße* wie im [Eigenschaftenfeld](properties-panel.html).
- *Gestaltung*: *Hintergrundfarbe*, *Schriftfarbe*, *Schriftgröße* sowie *Fett*, *Kursiv* und *Unterstrichen*. Eine
  *Zeilenhöhe* gibt es hier nicht.

## Was die Kodierung bekommt

Jedes Kontrollkästchen liefert eine eigene Variable unter seiner ID: wahr (angekreuzt) oder falsch. Ein Kästchen, das
die Testperson nicht angeklickt hat, meldet seine Vorbelegung, aber nur als angezeigt; erst nach dem Anklicken gilt
der Wert als geändert. Daran lässt sich in der Kodierung „bewusst nicht angekreuzt“ von „nicht bearbeitet“ nur
unterscheiden, wenn die Testperson das Kästchen einmal an- und wieder abgekreuzt hat.

## Typische Fehler

- **IDs nicht vergeben.** Der Assistent legt die Kontrollkästchen mit durchgezählten IDs an. Eine sprechende ID je
  Kästchen, etwa nach der Option, macht die Kodierung lesbar.
- **Genau eine Antwort erwartet.** Kontrollkästchen lassen jede Kombination zu. Für genau eine Wahl gibt es die
  [Optionsfelder](radio.html).
