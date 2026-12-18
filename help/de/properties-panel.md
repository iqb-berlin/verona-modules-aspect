# Eigenschaftenfeld

## Was es zeigt

Das Eigenschaftenfeld rechts zeigt die Einstellungen des gewählten Elements. Oben stehen die Art des Elements und seine
ID. Ist nichts gewählt, steht dort *Kein Element ausgewählt*.

Im einfachen Modus hat es einen Reiter, *Elementspezifische Eigenschaften* (Werkzeug-Symbol): die Einstellungen, die
für den Inhalt gebraucht werden. Was dort steht, beschreibt das Kapitel des jeweiligen Elements; was viele Elemente
gemeinsam haben, steht weiter unten. Darunter steht *Element löschen*.

## Die Reiter im Erweiterten Modus

Im Erweiterten Modus kommen zwei Reiter hinzu, wenn das Element die Einstellungen hat: *Position & Maße* (Symbol mit
Rechteck) und *Gestaltung* (Paletten-Symbol). Ihre Namen erscheinen als Tooltip. Welche Felder es dort gibt, steht in
den beiden folgenden Abschnitten; die Kapitel der Elemente nennen, was davon sie haben.

Unten kommen im Erweiterten Modus hinzu:

- *Elementinteraktion erlauben*: Das Element lässt sich auf der Arbeitsfläche bedienen wie im Player, etwa ein
  Schieberegler verschieben. Solange der Haken fehlt, wählt ein Klick das Element nur aus. Für Periodensystem und
  Molekül-Editor gilt der Haken nicht, auch nicht neben anderen Elementen: Sie öffnen sich nur in der Vorschau.
- *Element duplizieren*: legt eine Kopie mit eigener ID an. Das geht nur mit einem einzelnen Element. Für eine Lücke eines
  Lückentexts und ein Element in einer Tabelle sind *Element duplizieren* und *Element löschen* gesperrt; sie entstehen
  und verschwinden im Lückentext oder in der Tabelle selbst.

## Position & Maße

Was der Reiter zeigt, hängt vom Layout des Abschnitts ab (siehe [Abschnitte](sections.html)).

In einem Abschnitt mit **dynamischem Layout** steht das Element in einer Zelle des Rasters:

- *Raster*: *Zeile* und *Spalte* der Zelle, *Zeilenspanne* und *Spaltenspanne*, wenn es sich über mehrere erstreckt.
  Bleiben *Zeile* und *Spalte* leer, stellt der Player das Element an den nächsten freien Platz.
- *Abstand* *oben*, *unten*, *links* und *rechts*, jeweils mit einer *Einheit*, *Bildpunkte* oder *Prozent*. Den Abstand
  zwischen zwei Elementen ergeben ihre Abstände. Einige Elemente haben unten zunächst schon einen, etwa Text 10 und
  Bild 15 Bildpunkte.
- *Dimensionen*: Ohne *Feste Breite* füllt das Element die Breite seiner Zelle, mit dem Haken ist es genau *Breite*
  Bildpunkte breit und steht in der Mitte der Zelle. *Feste Höhe* und *Höhe* gelten ebenso für die Höhe. Ohne feste
  Maße lassen sich Grenzen setzen: *Mindestbreite setzen*, *Maximalbreite setzen*, *Mindesthöhe setzen* und
  *Maximalhöhe setzen*, jeweils mit einem Wert; 0 oder leer heißt keine Grenze.

In einem Abschnitt mit **freier Anordnung** hat das Element eine feste Lage und Größe: *X Position* und *Y Position*
in Bildpunkten von der linken oberen Ecke des Abschnitts, dazu *Breite* und *Höhe*. Verschieben mit der Maus ändert
die Lage ebenso.

In beiden Layouts gibt es unter *Stapelung* den *Z-Index*: Liegen Elemente übereinander, liegt das mit dem höheren
Wert vorn. Zunächst ist er 0, beim Rahmen -1, damit der Rahmen hinter den Elementen liegt. Sind mehrere Elemente
gewählt, richten die Knöpfe unter *Ausrichtung* sie nach links, rechts, oben oder unten aus; das wirkt bei freier
Anordnung.

Ausnahmen: Der Auslöser hat nur seinen Platz, keine *Dimensionen* und keinen *Z-Index*. Die Lücken eines Lückentexts
haben nur *Dimensionen*. Bei einem Element in einer Tabelle wird die Zelle in der Tabelle gewählt (siehe [Tabelle](table.html)).

![Der Reiter Position und Maße](properties-position.png "Position und Maße eines Eingabefelds in einem Abschnitt mit dynamischem Layout.")

## Gestaltung

- *Hintergrundfarbe* und *Schriftfarbe*: Eine Farbe wird als Name (`white`), als Hex-Wert (`#c9e0e0`) oder als
  `transparent` eingetragen; der Stift daneben öffnet eine Farbauswahl. Die meisten Elemente sind zunächst
  durchsichtig mit schwarzer Schrift.
- *Schriftgröße* in Bildpunkten, zunächst 20, und *Zeilenhöhe* in Prozent der Schriftgröße, bei den meisten
  Elementen zunächst 135, beim Lückentext 180, bei Eingabefeld und Optionsfeld in seinen Lücken 100.
- *Fett*, *Kursiv* und *Unterstrichen* für die Schrift des ganzen Elements.
- *Rahmen*, beim Knopf, beim Rahmen und bei der Tabelle: *Radius* der Ecken, *Farbe*, *Stil* (etwa `solid` für eine
  durchgezogene, `dashed` für eine gestrichelte Linie) und *Stärke* in Bildpunkten.

Einige Elemente haben eigene Farben: die Optionentabelle *Zeilenfärbung* mit *Zeilenfarbe* und *Färbung erster Zeile*
mit *Farbe erster Zeile*, die Ablegeliste *Hintergrundfarbe der Elemente*, das Optionsfeld eines Lückentexts die
*Auswahlfarbe* und das Rechenkästchen die *Farbe der Hilfszeile(n)*. Die Kapitel der Elemente nennen, welche Felder
sie haben. Bild, Geometrie, Bildbereiche, Textmarkierung und Auslöser haben keinen Reiter *Gestaltung*.

![Der Reiter Gestaltung](properties-styling.png "Die Gestaltung eines Eingabefelds.")

## Einstellungen, die viele Elemente haben

Im ersten Reiter kehren bei vielen Elementen dieselben Einstellungen wieder:

- *Beschriftung*, *Schreibschutz* (die Antwort lässt sich nicht ändern) und, im Erweiterten Modus, *Pflichtfeld* mit
  *Warnmeldung*: Bleibt ein Pflichtfeld leer, gilt die Aufgabe nicht als vollständig beantwortet. Verweigert das
  Testcenter deshalb das Weitergehen, zeigt der Player am Feld die Warnmeldung.
- *Maximalbreite setzen* mit *Maximalbreite*, nur im einfachen Modus: Das Element wird nicht breiter als dieser Wert;
  0 oder leer heißt keine Grenze. Im Erweiterten Modus steht dieselbe Grenze in einem Abschnitt mit dynamischem Layout im Reiter *Position & Maße*.
- *Relevant für "Presentation Complete"*, nur im Erweiterten Modus und zunächst angekreuzt: Die Aufgabe gilt erst als
  vollständig angezeigt, wenn das Element einmal im Bild war (siehe [Die Aufgabe im Player](player-pages.html)). Für
  viele Elemente zugleich geht das in der [Übersicht der Elemente](element-list.html).
- *Bild verkleinern* überall, wo ein Bild geladen wird, etwa bei Bildern, Bildbereichen, Knöpfen und Optionen mit Bild: Der Dialog *Bild komprimieren*, der sich auch
  beim Laden eines Bilds öffnet, zeigt Größe und Speicherbedarf des Bilds. Mit *Maximale Breite (px)* und *Maximale Höhe (px)*
  wird es kleiner, das Seitenverhältnis bleibt; *Qualität* und *In WebP konvertieren (spart Speicherplatz)* senken den
  Speicherbedarf weiter. *Originaldatei verwenden (keine Komprimierung)* übernimmt das Bild unverändert. Ein Bild, das
  schon in der Aufgabe steckt, verliert beim erneuten Verkleinern an Qualität; bei Bildbereichen wandern die Bereiche
  nicht mit.

## Die ID

Jedes Element hat eine ID, unter der der Player seine Antwort meldet und die Kodierung sie findet. Der Editor vergibt
sie beim Anlegen; geändert wird sie im Feld *ID*. Erlaubt sind Buchstaben ohne Umlaute, Ziffern, `_` und `-`, kein
Leerzeichen. Jede ID darf in der Aufgabe nur einmal vorkommen, wobei Groß- und Kleinschreibung nicht als Unterschied
zählen. Eine ID, die gegen eine dieser Regeln verstößt, nimmt das Feld nicht an und sagt darunter, warum.

Eine ID, die schon kodiert ist, besser nicht mehr ändern: Das Studio findet die Kodierung über die ID.

## Mehrere Elemente zugleich

Sind mit der Umschalttaste mehrere Elemente gewählt, steht oben ihr Typ, bei verschiedenen Typen *Mehrfachauswahl*. Das Eigenschaftenfeld zeigt die
Einstellungen, die alle gemeinsam haben, und eine Änderung gilt für alle. Wo die Elemente verschiedene Werte haben,
steht am Rand des Felds ein Strich mit dem Hinweis *Werte unterschiedlich*; ein Kästchen zum Ankreuzen zeigt ebenfalls
einen Strich. Die ID lässt sich so nicht ändern, und duplizieren geht nicht.
