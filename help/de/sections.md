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
  Element auf der Seite hervorgehoben; ein Klick wählt es. Die Teile eines Elements, etwa die Lücken eines
  Lückentexts, stehen eingerückt darunter und lassen sich hier nicht wählen. Ein leerer Abschnitt zeigt *Keine
  Elemente im Abschnitt*.
- *Von der Nummerierung ausnehmen*: Der Abschnitt bekommt keine Nummer, wenn die Abschnitte nummeriert werden (siehe
  [Aufgaben-Einstellungen](unit-settings.html)). Der Knopf schaltet um; seine Farbe zeigt, ob der Abschnitt
  ausgenommen ist. Er steht auch da, solange die Nummerierung aus ist.
- *Nach oben verschieben* und *Nach unten verschieben*: Über den Rand der Seite hinaus wandert der Abschnitt auf die
  vorige oder nächste Seite. Bliebe die alte Seite leer, bekommt sie einen leeren Abschnitt. Auf die dauerhaft
  sichtbare Seite und von ihr herunter wandert kein Abschnitt; am Anfang der ersten und am Ende der letzten Seite
  fehlt der Knopf.
- *Löschen* (✕), nach einer Rückfrage. Der einzige Abschnitt einer Seite lässt sich nicht löschen.

Im Erweiterten Modus kommen hinzu:

- *Hintergrundfarbe* (Paletten-Symbol): öffnet gleich die Farbauswahl des Systems; zunächst ist der Abschnitt weiß;
- *Sichtbarkeit*: Bedingungen, unter denen der Player den Abschnitt erst zeigt (siehe
  [Sichtbarkeit von Abschnitten](visibility-rules.html));
- *Layout*: dynamisches Layout oder freie Anordnung (siehe unten);
- *Abschnitt kopieren* legt den Abschnitt in die Zwischenablage und merkt ihn sich bis zum Schließen des Editors;
  unten erscheint *Abschnitt in Zwischenablage kopiert*.
- *Abschnitt einfügen* öffnet den Dialog *Seitenabschnitt einfügen*. *Gespeicherten Abschnitt einfügen* nimmt den
  zuletzt kopierten Abschnitt; ohne ihn ist die Wahl gesperrt. Mit *Abschnitt über Zwischenablage einfügen* wird ein
  Abschnitt in das Feld darunter eingefügt, etwa aus einer anderen Aufgabe; über dem Feld steht, ob er sich lesen ließ.
  *Bestätigen* erscheint, sobald ein lesbarer Abschnitt da ist. Der neue Abschnitt kommt über den gewählten; mit
  *Bestehenden Abschnitt ersetzen* tritt er an seine Stelle; ist der gewählte Abschnitt leer, ist das schon
  angekreuzt. Bringt der eingefügte Abschnitt IDs mit, die die Aufgabe schon hat, fragt der Editor, ob er neue
  vergeben soll (siehe [Meldungen und Rückfragen](messages.html)).
- *Duplizieren* legt eine Kopie des Abschnitts mit neuen IDs direkt darunter an und wählt sie.

![Das Abschnittsmenü im Erweiterten Modus](section-menu.png "Ein gewählter Abschnitt mit seinem Menü im Erweiterten Modus.")

## Dynamisches Layout und freie Anordnung

Ein neuer Abschnitt hat ein dynamisches Layout: Seine Elemente stehen in einem Raster aus Zeilen und Spalten, und der
Abschnitt wächst mit seinem Inhalt. Im Menü *Layout* lässt sich das einstellen:

- Unter *Zeilen* richten sich die Zeilen mit *dynamische Höhe* nach den Elementen. Ohne den Haken bekommt der
  Abschnitt eine feste *Höhe* (zunächst 400 px), und *Anzahl der Zeilen* legt fest, wie viele es gibt. Für jede Zeile
  steht dann ein Feld *Höhe 1*, *Höhe 2* … mit einer *Einheit*: *Bildpunkte* gelten fest, *Anteile* teilen sich den
  übrigen Platz. Eine neue Zeile bekommt 1 Anteil. Die Anzahl gilt, sobald das Feld verlassen oder die Eingabetaste
  gedrückt wird.
- Unter *Spalten* gilt dasselbe mit *dynamische Breite*, *Anzahl der Spalten* und *Breite 1*, *Breite 2* …, nur ohne
  feste Gesamtbreite. Solange *dynamische Breite* angekreuzt ist, richten sich auch die Spalten nach den Elementen.
- Ohne *dynamisches Layout* sind die Elemente frei angeordnet: Jedes hat eine feste Lage in Bildpunkten, der Abschnitt
  eine feste *Höhe* (zunächst 400 px), und Elemente können sich überlagern.

Ein Feld für den Abstand zwischen den Elementen gibt es nicht; er entsteht aus dem *Abstand*, den jedes Element im
Reiter *Position & Maße* hat.

Wo ein Element im Raster oder auf der Fläche steht, wird im Reiter *Position & Maße* des
[Eigenschaftenfelds](properties-panel.html) eingestellt. Im Erweiterten Modus lässt es sich auch mit der Maus
verschieben; im einfachen Modus bleiben Elemente in einem dynamischen Layout an ihrem Platz.

![Das Menü Layout](section-layout.png "Das Menü Layout eines Abschnitts mit dynamischem Layout.")
