# Rechenkästchen

## Wofür die Rechenkästchen da sind

Rechenkästchen sind ein Gitter für schriftliches Rechnen: Die Zahlen stehen Ziffer für Ziffer untereinander, darunter
werden Übertrag und Ergebnis Kästchen für Kästchen eingetragen.

Im einfachen Modus entstehen sie mit dem *Assistent: Rechenkästchen*. Er fragt nach der *Rechenart* (Addition,
Subtraktion, Multiplikation mit mehrstelligen Zahlen) und den Zahlen und legt einen Abschnitt mit einem kurzen
Arbeitsauftrag wie „Rechne schriftlich.“ und den Rechenkästchen an. Im Erweiterten Modus stehen sie außerdem einzeln
in der Gruppe *Eingabe*.

## So sehen sie aus

![Der Assistent für Rechenkästchen](math-table-assistant.png "Der Assistent: Rechenkästchen für eine Addition zweier Zahlen.")

![Die Rechenkästchen auf der Seite](math-table-section.png "Der Abschnitt, den der Assistent anlegt.")

## Einstellungen

### Im einfachen Modus

- *ID*.
- *Termzeilen*: je Zeile ein *Term*, eine Zahl, die gerechnet wird. Das × daneben entfernt die Zeile, mit *Termzeile
  hinzufügen* kommt eine weitere dazu; bei der Multiplikation sind es genau zwei. Ein `_` in einem Term lässt an
  seiner Stelle ein Kästchen zum Ausfüllen frei, ein leerer Term eine ganze Zeile; bei der Multiplikation nicht.
- *Untere Hilfszeile* und *Ergebniszeile*: Ziffern, die dort zu Beginn stehen. Steht dort etwas, nimmt die Zeile nur
  noch an den Stellen eine Eingabe an, die mit `_` frei gelassen sind.
- *Maximalbreite setzen* wie im [Eigenschaftenfeld](properties-panel.html) beschrieben.

### Zusätzlich im Erweiterten Modus

- *Operation*: *Addition*, *Subtraktion*, *Multiplikation* oder *variables Layout*. Im variablen Layout stehen die
  Terme ohne Rechenzeichen untereinander. Seinen Aufbau stellen die Haken im Menü *Variables Layout anpassen* ein;
  der Knopf ist nur beim variablen Layout wählbar:
  - *Rechen- und Gleichheitszeichen erlauben*: Die Kästchen nehmen außer Ziffern auch + − · : = an.
  - *Unterstreichung erste Zeile*, zunächst angekreuzt: eine dicke Linie unter dem ersten Term.
  - *Ergebniszeile mit Hilfszeile*: Unter den Termen folgen eine Hilfszeile und, nach einer dicken Linie, eine
    Ergebniszeile. Erst damit lassen sich *Untere Hilfszeile* und *Ergebniszeile* ausfüllen.
  - *obere Helferzeilen*: zwei Hilfszeilen über den Termen, wie bei der Subtraktion. Ihre Kästchen nehmen zwei
    Ziffern auf und lassen sich mit einem Doppelklick durchstreichen.
  - *Durchstreichen in erster Zeile*: Auch die Kästchen des ersten Terms lassen sich mit einem Doppelklick
    durchstreichen.
- *Tastatur* und *Eingabehilfe*. Welche Eingabehilfen zur Wahl stehen, hängt von der *Operation* ab (siehe
  [Eingabehilfen und Tastaturen](input-assistance.html)).
- *Relevant für "Presentation Complete"* wie im [Eigenschaftenfeld](properties-panel.html) beschrieben.
- *Position & Maße* wie im [Eigenschaftenfeld](properties-panel.html).
- *Gestaltung*: *Farbe der Hilfszeile(n)* (zunächst `transparent`), *Hintergrundfarbe*, *Schriftfarbe*,
  *Schriftgröße*, *Fett*, *Kursiv*, *Unterstrichen*. Die *Schriftgröße* bestimmt auch die Größe der Kästchen; eine
  *Zeilenhöhe* gibt es nicht.

*Beschriftung*, *Schreibschutz* und *Pflichtfeld* haben Rechenkästchen nicht.

## Was die Kodierung bekommt

Eine Variable unter der ID im Format `MATH_TABLE`: die Zeilen des Gitters mit ihrer Art (Zahl, Hilfszeile, Ergebnis)
und je Kästchen der eingetragenen Ziffer, auch ob sie durchgestrichen ist.

## Typische Fehler

- **Die Zahlen nach dem Anlegen der Kodierung geändert.** Mit anderen Zahlen ändern sich Gitter und richtiges Ergebnis;
  die Kodierung muss angepasst werden.
- **Das Ergebnis vorgegeben.** Was in der *Ergebniszeile* steht, ist zu Beginn schon eingetragen. Sie bleibt leer,
  wenn die Testperson das Ergebnis selbst finden soll.
