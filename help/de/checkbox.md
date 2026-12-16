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

## Wichtige Einstellungen

### Im einfachen Modus

- *ID*: der Name, unter dem die Kodierung die Antwort findet. Der Assistent legt je Option ein Kontrollkästchen mit
  eigener ID an.
- *Beschriftung*: der Text neben dem Kästchen; mit dem Bildknopf darunter wird ein Bild statt des Textes gezeigt.
- *Schreibschutz*.
- *Vorbelegung*: *wahr* heißt, das Kästchen ist zu Beginn angekreuzt.
- *Vertikale Knopfausrichtung*: wo das Kästchen bei mehrzeiliger Beschriftung steht.

### Zusätzlich im Erweiterten Modus

- *Auswahl durchstreichen*: Bei einem angekreuzten Kontrollkästchen wird die Beschriftung durchgestrichen.
- *Pflichtfeld* mit *Warnmeldung*.
- Die Reiter für Position, Größe und Gestaltung.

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
