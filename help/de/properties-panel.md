# Eigenschaftenfeld

## Was es zeigt

Das Eigenschaftenfeld rechts zeigt die Einstellungen des gewählten Elements. Oben stehen die Art des Elements und seine
ID. Ist nichts gewählt, steht dort *Kein Element ausgewählt*.

Im einfachen Modus hat es einen Reiter, *Elementspezifische Eigenschaften* (Werkzeug-Symbol): die Einstellungen, die
für den Inhalt gebraucht werden. Was dort steht, beschreibt das Kapitel des jeweiligen Elements. Darunter steht
*Element löschen*.

## Die Reiter im Erweiterten Modus

Im Erweiterten Modus kommen zwei Reiter hinzu, wenn das Element die Einstellungen hat:

- *Position & Maße* (Symbol mit Rechteck): Breite und Höhe, auf Wunsch mit Mindest- und Höchstwerten, und der Platz
  des Elements. In einem Abschnitt mit dynamischem Layout ist das die Zelle (Zeile und Spalte, auf Wunsch über
  mehrere) mit den Außenabständen, in einem Abschnitt mit freier Anordnung die Lage in Bildpunkten. Dazu kommt die
  Ebene, die bei übereinanderliegenden Elementen entscheidet, welches oben liegt.
- *Gestaltung* (Paletten-Symbol): Farben und Schrift, bei manchen Elementen auch der Rahmen.

![Der Reiter Position und Maße](properties-position.png "Position und Maße eines Eingabefelds in einem Abschnitt mit dynamischem Layout.")

Unten kommen im Erweiterten Modus hinzu:

- *Elementinteraktion erlauben*: Das Element lässt sich auf der Arbeitsfläche bedienen wie im Player, etwa ein
  Schieberegler verschieben. Solange der Haken fehlt, wählt ein Klick das Element nur aus.
- *Element duplizieren*: legt eine Kopie mit eigener ID an. Das geht nur mit einem einzelnen Element.

![Der Reiter Gestaltung](properties-styling.png "Die Gestaltung eines Eingabefelds.")

## Die ID

Jedes Element hat eine ID, unter der der Player seine Antwort meldet und die Kodierung sie findet. Der Editor vergibt
sie beim Anlegen; geändert wird sie im Feld *ID*. Erlaubt sind Buchstaben ohne Umlaute, Ziffern, `_` und `-`, kein
Leerzeichen. Jede ID darf in der Aufgabe nur einmal vorkommen, wobei Groß- und Kleinschreibung nicht als Unterschied
zählen. Eine ID, die gegen eine dieser Regeln verstößt, nimmt das Feld nicht an und sagt darunter, warum.

Eine ID, die schon kodiert ist, besser nicht mehr ändern: Das Studio findet die Kodierung über die ID.

## Mehrere Elemente zugleich

Sind mit der Umschalttaste mehrere Elemente gewählt, steht oben *Mehrfachauswahl*. Das Eigenschaftenfeld zeigt die
Einstellungen, die alle gemeinsam haben, und eine Änderung gilt für alle. Wo die Elemente verschiedene Werte haben,
bleibt das Feld leer. Die ID lässt sich so nicht ändern, und duplizieren geht nicht.
