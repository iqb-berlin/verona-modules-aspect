# Abschnitte

## Was ein Abschnitt ist

Jede Seite besteht aus Abschnitten, die untereinander stehen. Ein Abschnitt fasst zusammen, was zusammengehört, etwa
eine Frage und ihre Antwortelemente; die Assistenten legen jeweils einen ganzen Abschnitt an. Mit *Neuer Abschnitt*
unter der Seite kommt ein leerer Abschnitt ans Ende der Seite.

Ein Klick in einen Abschnitt wählt ihn. Links neben dem gewählten Abschnitt erscheint dann sein Menü als Spalte runder
Knöpfe.

## Das Abschnittsmenü

Im einfachen Modus hat das Menü diese Knöpfe:

- *Elementliste* (Listen-Symbol): alle Elemente des Abschnitts. Steht der Mauszeiger auf einem Eintrag, wird das
  Element auf der Seite hervorgehoben; ein Klick wählt es.
- *Von der Nummerierung ausnehmen*: Der Abschnitt bekommt keine Nummer, wenn die Abschnitte nummeriert werden (siehe
  [Aufgaben-Einstellungen](unit-settings.html)).
- *Nach oben verschieben* und *Nach unten verschieben*: Über den Rand der Seite hinaus wandert der Abschnitt auf die
  vorige oder nächste Seite.
- *Löschen*, nach einer Rückfrage. Der einzige Abschnitt einer Seite lässt sich nicht löschen.

Im Erweiterten Modus kommen hinzu:

- *Hintergrundfarbe* (Paletten-Symbol);
- *Sichtbarkeit*: Bedingungen, unter denen der Player den Abschnitt erst zeigt (siehe
  [Sichtbarkeit von Abschnitten](visibility-rules.html));
- *Layout*: dynamisches Layout oder freie Anordnung (siehe unten);
- *Abschnitt kopieren* legt den Abschnitt in die Zwischenablage, *Abschnitt einfügen* fügt einen kopierten Abschnitt
  ein. Der Dialog bietet den zuletzt kopierten Abschnitt an oder einen aus der Zwischenablage, etwa aus einer anderen
  Aufgabe, und kann den gewählten Abschnitt ersetzen. Bringt der eingefügte Abschnitt IDs mit, die die
  Aufgabe schon hat, fragt der Editor, ob er neue vergeben soll (siehe [Meldungen und Rückfragen](messages.html)).
- *Duplizieren* legt eine Kopie des Abschnitts mit neuen IDs an.

![Das Abschnittsmenü im Erweiterten Modus](section-menu.png "Ein gewählter Abschnitt mit seinem Menü im Erweiterten Modus.")

## Dynamisches Layout und freie Anordnung

Ein neuer Abschnitt hat ein dynamisches Layout: Seine Elemente stehen in einem Raster aus Zeilen und Spalten, und der
Abschnitt wächst mit seinem Inhalt. Im Menü *Layout* lässt sich das einstellen:

- Mit *dynamische Höhe* (Zeilen) und *dynamische Breite* (Spalten) richten sich Zeilen und Spalten nach den Elementen.
  Ohne den Haken werden ihre Anzahl und ihre Größe festgelegt, in Bildpunkten oder in Anteilen (`fr`) des Platzes.
  Ein neuer Abschnitt hat eine Spalte, die die ganze Breite nimmt.
- Ohne *dynamisches Layout* sind die Elemente frei angeordnet: Jedes hat eine feste Lage in Bildpunkten, der Abschnitt
  eine feste *Höhe*, und Elemente können sich überlagern.

Wo ein Element im Raster oder auf der Fläche steht, wird im Reiter *Position & Maße* des
[Eigenschaftenfelds](properties-panel.html) eingestellt. Im Erweiterten Modus lässt es sich auch mit der Maus
verschieben; im einfachen Modus bleiben Elemente in einem dynamischen Layout an ihrem Platz.

![Das Menü Layout](section-layout.png "Das Menü Layout eines Abschnitts mit dynamischem Layout.")
