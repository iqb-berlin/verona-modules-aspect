# Eingabefeld

## Wofür das Eingabefeld da ist

In ein Eingabefeld wird eine kurze Antwort in einer Zeile geschrieben: ein Wort, eine Zahl, ein kurzer Satz.

Im einfachen Modus entstehen Eingabefelder mit dem *Assistent: Antwortfeld(er)* und der *Antwortfeldgröße*
*Einzeilig*. Er legt die Frage als Text an und darunter die Felder; mit *Anzahl Antwortfelder* werden es mehrere, auf
Wunsch mit *Nummerierung*. *Länge der Antworten* bestimmt die Breite der Felder. Ein Eingabefeld gibt es außerdem in einer Zelle einer Tabelle. Im Erweiterten Modus steht
es einzeln in der Gruppe *Eingabe*. Für eine Lücke im Text gibt es das Eingabefeld des [Lückentexts](cloze.html), für
Formeln das [Formelfeld](math-field.html).

## So sieht es aus

![Der Assistent für Antwortfelder](text-field-assistant.png "Der Assistent: Antwortfeld(er) mit einer Frage und einem einzeiligen Antwortfeld.")

![Das Eigenschaftenfeld eines Eingabefelds](text-field-editor.png "Die Einstellungen eines Eingabefelds im einfachen Modus.")

## Wichtige Einstellungen

### Im einfachen Modus

- *ID*: der Name, unter dem die Kodierung die Antwort findet.
- *Beschriftung*: ein Text am Feld. Der Assistent lässt sie leer und stellt die Frage als eigenen Text darüber.
- *Schreibschutz* und *Vorbelegung*: ein Text, der zu Beginn im Feld steht.
- *Textausrichtung*: links, zentriert oder rechts.

### Zusätzlich im Erweiterten Modus

- *Minimallänge*, *Maximallänge* und *Muster*, jeweils mit einer Warnmeldung; mit *Eingabe auf Maximallänge
  begrenzen* lässt sich nicht mehr eingeben.
- *Aussehen* des Felds und *Knopf zum Leeren anzeigen*.
- *Tastatur*: *Tastatur einblenden* zeigt im Player eine Bildschirmtastatur, *Betriebssystem-Tastatur unterbinden*
  unterdrückt die des Tablets. Unter *Eingabehilfe* kommen Sonderzeichen dazu, etwa französische.
- *Pflichtfeld* mit *Warnmeldung*.
- Die Reiter für Position, Größe und Gestaltung.

## Was die Kodierung bekommt

Eine Variable unter der ID: der eingegebene Text. Mehrere Felder des Assistenten liefern je eine eigene Variable.

## Typische Fehler

- **Schreibweisen nicht bedacht.** Die Kodierung bekommt den Text so, wie er eingegeben wurde. „12,5“, „12.5“ und
  „ 12,5 “ sind verschiedene Texte; die Kodierung im Studio muss sie gleich werten, wenn sie gleich gemeint sind.
- **IDs nicht vergeben.** Der Assistent legt die Felder mit durchgezählten IDs an. Eine sprechende ID je Feld,
  vergeben bevor die Kodierung angelegt wird, macht die Kodierung lesbar.
- **Lange Antworten im Eingabefeld.** Für mehr als einen kurzen Satz ist der [Eingabebereich](text-area.html) da.
