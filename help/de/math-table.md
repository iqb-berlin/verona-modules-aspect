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

## Wichtige Einstellungen

### Im einfachen Modus

- *ID*.
- *Termzeilen*: die Zahlen, die gerechnet werden; mit *Termzeile hinzufügen* kommt eine weitere dazu (bei der
  Multiplikation sind es zwei).
- *Untere Hilfszeile* und *Ergebniszeile*: Ziffern, die dort zu Beginn stehen.

### Zusätzlich im Erweiterten Modus

- *Operation*: die Rechenart umstellen, auch auf *variables Layout*, dessen Gitter mit *Variables Layout anpassen*
  eingerichtet wird.
- *Tastatur* und *Eingabehilfe*.
- Die Reiter für Position und Größe.

Einen *Schreibschutz* haben Rechenkästchen nicht.

## Was die Kodierung bekommt

Eine Variable unter der ID im Format `MATH_TABLE`: die Zeilen des Gitters mit ihrer Art (Zahl, Hilfszeile, Ergebnis)
und je Kästchen der eingetragenen Ziffer, auch ob sie durchgestrichen ist.

## Typische Fehler

- **Die Zahlen nach dem Anlegen der Kodierung geändert.** Mit anderen Zahlen ändern sich Gitter und richtiges Ergebnis;
  die Kodierung muss angepasst werden.
- **Das Ergebnis vorgegeben.** Was in der *Ergebniszeile* steht, ist zu Beginn schon eingetragen. Sie bleibt leer,
  wenn die Testperson das Ergebnis selbst finden soll.
