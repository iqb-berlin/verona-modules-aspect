# Ablegeliste

## Wofür die Ablegeliste da ist

Eine Ablegeliste ist ein Behälter für Einträge, die mit der Maus oder dem Finger gezogen werden: Wörter, Bilder oder
Töne. Aus Ablegelisten werden Zuordnungen gebaut (Einträge aus einer Startliste in Ziellisten legen) und Sortierungen
(Einträge innerhalb einer Liste in eine Reihenfolge bringen). Eine Ablegeliste kann auch eine Lücke in einem
[Lückentext](cloze.html) sein oder in einer Zelle einer [Tabelle](table.html) stehen.

Im einfachen Modus entstehen Ablegelisten mit dem *Assistent: Drag & Drop*. Er legt mit *Zuordnung*, *Zuordnung
(2-seitig)* oder *Sortieren* einen ganzen Abschnitt an, mit Frage, Startliste und Ziellisten, die schon miteinander
verbunden sind. Im Erweiterten Modus steht die Ablegeliste außerdem einzeln in der Elementleiste in der Gruppe
*(Zu)Ordnung*.

## So sieht sie aus

![Der Assistent für Zuordnungen](drop-list-assistant.png "Im Assistenten werden die Einträge der Startliste und die Beschriftungen der Ziele eingetragen. Für jede Zielbeschriftung entsteht eine eigene Zielliste.")

![Eine Zuordnung im Editor](drop-list-start.png "Die fertige Zuordnung: oben die Startliste mit Fuchs, Hai und Adler, darunter je eine Zielliste für Wald, Meer und Luft. Die Startliste ist gewählt.")

![Die Einstellungen einer Zielliste im einfachen Modus](drop-list-target.png "Das Eigenschaftenfeld einer Zielliste im einfachen Modus. Die Zielliste ist mit den drei anderen Listen verbunden.")

![Die Einstellungen einer Zielliste im Erweiterten Modus](drop-list-target-expert.png "Dieselbe Zielliste im Erweiterten Modus. Nur ein Element und Verdrängen erlauben sind eingeschaltet, wie der Assistent sie für Ziele anlegt.")

## Einstellungen

### Im einfachen Modus

Die Einträge einer Liste stehen unter *Vorbelegung*, wenn eine einzelne Ablegeliste gewählt ist. Ein Eintrag wird
über *Neue Option* angelegt, mit dem Kreuz entfernt und durch Ziehen umsortiert. Mit dem Schraubenschlüssel öffnet sich
*Ablegelistenoption anpassen*: Dort bekommt der Eintrag seinen Text, seine *ID* und, falls gewünscht, ein Bild oder
einen Ton. Zum Bild gehören *Bild laden*, *Bild entfernen*, *Bild verkleinern* (siehe
[Eigenschaftenfeld](properties-panel.html)) und die *Bildposition* zum Text, *oberhalb*, *unterhalb*, *links* oder
*rechts*; zum Ton *Audio laden*, bei einem vorhandenen *Audio ändern*, *Audio anpassen* und *Audio entfernen*. Ein Ton
geht beim Laden durch das Fenster *Audio importieren*, und *Audio anpassen* schickt einen schon geladenen erneut
hindurch, wie beim [Audio](audio.html). Die *Vorschau* zeigt den Eintrag mit Text und Bild.

- ***Schreibschutz***, wie im [Eigenschaftenfeld](properties-panel.html) beschrieben. Eine *Beschriftung* hat die
  Ablegeliste nicht.
- ***Verbundene Ablegelisten*:** die Listen, in die Einträge *aus dieser Liste* gezogen werden dürfen. Die Verbindung
  gilt nur in diese Richtung. Damit ein Eintrag aus einer Zielliste zurück in die Startliste gezogen werden kann, muss
  auch die Zielliste mit der Startliste verbunden sein. Der Assistent verbindet alle seine Listen miteinander. *Alle
  Auswählen* in der Auswahl verbindet die Liste mit allen anderen Ablegelisten der Aufgabe.
- ***Ausrichtung*:** *vertikal*, *horizontal linksbündig* oder *horizontal zentriert*.
- ***Feste Breite*** mit ***Breite***: Mit dem Haken ist die Liste genau *Breite* Bildpunkte breit, ohne ihn füllt
  sie die Breite ihres Platzes. Dazu *Maximalbreite setzen*, wie im [Eigenschaftenfeld](properties-panel.html)
  beschrieben. Im Erweiterten Modus stehen diese Felder im Reiter *Position & Maße*.

Wie sich eine Liste beim Ziehen verhält, legt im einfachen Modus der Assistent fest, und es bleibt so:

- Bei *Zuordnung* und *Zuordnung (2-seitig)* nimmt jede Zielliste einen Eintrag auf. Ein neu abgelegter Eintrag
  ersetzt den vorhandenen, und der ersetzte geht in seine Herkunftsliste zurück. In der Startliste bleibt an der
  Stelle eines herausgezogenen Eintrags ein grauer Platzhalter stehen.
- Bei *Sortieren* entsteht eine einzelne Liste, deren Einträge sich innerhalb der Liste umordnen lassen.
- In allen drei werden während des Ziehens die Listen hervorgehoben, in die der Eintrag gelegt werden darf.

### Zusätzlich im Erweiterten Modus

Hier lässt sich das Verhalten jeder Liste einzeln ändern.

- ***Sortierliste*:** Die Einträge lassen sich innerhalb der Liste umordnen. Eine Sortieraufgabe ist eine einzelne
  Liste mit dieser Einstellung.
- ***Nur ein Element*:** Die Liste nimmt höchstens einen Eintrag auf.
- ***Verdrängen erlauben*:** Ein neuer Eintrag ersetzt den vorhandenen, und der ersetzte geht in seine Herkunftsliste
  zurück. Mit *Verdrängen erlauben* wird *Nur ein Element* mit eingeschaltet; ohne *Nur ein Element* gibt es kein
  Verdrängen.
- ***Elemente kopieren*:** Der Eintrag bleibt beim Ziehen in dieser Liste stehen; abgelegt wird eine Kopie. So lässt
  sich ein Eintrag mehrfach verwenden.
- ***Platzhalter anzeigen*:** An der Stelle eines herausgezogenen Eintrags bleibt ein grauer Platzhalter stehen. Diese
  Einstellung schließt *Sortierliste*, *Verdrängen erlauben* und *Elemente kopieren* aus.
- ***Platzhalter mit Durchschrift*:** nur mit *Platzhalter anzeigen* und zunächst angekreuzt. Der Platzhalter zeigt
  den herausgezogenen Eintrag blass; ohne den Haken bleibt er leer.
- ***Nummerierung anzeigen*:** Vor jedem Eintrag steht seine Nummer in der Liste, 1., 2. und so fort; mit
  ***Nummerierung bei 0 beginnen*** ab 0.
- ***Potentielle Ablagen hervorheben*:** Während des Ziehens werden die Listen hervorgehoben, in die der Eintrag
  gelegt werden darf. Ihr Rahmen hat die ***Farbe der Hervorhebung***, zunächst `#006064`.
- ***Pflichtfeld*** mit ***Warnmeldung*** und ***Relevant für "Presentation Complete"***, wie im
  [Eigenschaftenfeld](properties-panel.html) beschrieben.
- *Position & Maße* wie im [Eigenschaftenfeld](properties-panel.html). Eine einzeln angelegte Ablegeliste hat
  zunächst eine *Mindesthöhe* von 57 Bildpunkten und eine *Breite* von 240.
- *Gestaltung*: *Hintergrundfarbe* der Liste, zunächst `#ededed`, und *Hintergrundfarbe der Elemente* für die
  Einträge, auch während sie gezogen werden, zunächst `#c9e0e0`; dazu *Schriftfarbe*, *Schriftgröße*, *Fett*,
  *Kursiv* und *Unterstrichen* für die Einträge.

## Was die Kodierung bekommt

Jede Ablegeliste liefert eine Variable unter ihrer ID. Ihr Wert ist die Liste der IDs der Einträge, die am Ende in ihr
liegen, in ihrer Reihenfolge. Eine leere Liste liefert eine leere Liste.

Welche Werte möglich sind, ergibt sich aus den Verbindungen: die Einträge der Liste selbst und die aller Listen, aus
denen in sie gezogen werden darf, auch über andere Listen hinweg. Durch eine Liste mit *Elemente kopieren* oder
*Platzhalter anzeigen* kommt kein fremder Eintrag, weil sie nur ihre eigenen zurücknimmt. In der Zuordnung oben kann
die Zielliste für den Wald also die IDs von Fuchs, Hai und Adler bekommen.

Die ID eines Eintrags ist das, was die Kodierung sieht, nicht sein Text. Sie wird am besten vergeben, bevor die
Kodierung im Studio angelegt wird.

## Typische Fehler

- **Die Verbindung zeigt in die falsche Richtung.** Verbunden wird an der Liste, *aus der* gezogen wird. Wird nur die
  Zielliste mit der Startliste verbunden, lässt sich nichts zum Ziel ziehen. Das kann in beiden Modi passieren, sobald
  Verbindungen von Hand geändert werden.
- **Kein Weg zurück.** Ist die Startliste mit den Zielen verbunden, aber kein Ziel mit der Startliste, kann eine
  falsch gelegte Antwort nur noch in ein anderes Ziel gezogen werden, nicht zurück.
- **Zwei Einträge mit derselben ID.** Antworten speichern die ID eines Eintrags; kommt sie zweimal vor, lässt sich
  eine Antwort keinem Eintrag sicher zuordnen. Das passiert leicht beim Kopieren von Abschnitten. Unter *Hinweise zur
  Aufgabe* meldet der Editor *Doppelte Namen von Einträgen*.
- **Zu viel in einem Ziel** (nur im Erweiterten Modus). Ohne *Nur ein Element* nimmt eine Zielliste beliebig viele
  Einträge auf. Für eine Zuordnung, in der jedes Ziel genau eine Antwort hat, gehört die Einstellung dazu. Die Ziele
  des Assistenten haben sie.
