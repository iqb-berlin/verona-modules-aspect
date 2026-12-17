# Hinweise zur Aufgabe

## Das Symbol über der Seite

Findet der Editor in der Aufgabe etwas, das die Testung oder die Kodierung stören würde, erscheint über der Seite neben
den Reitern ein Warnsymbol mit der Zahl der offenen Punkte. Ein Klick darauf öffnet den Dialog *Hinweise zur Aufgabe*.
Hat der Editor beim Laden nur etwas repariert und ist nichts mehr offen, steht dort ein Info-Symbol ohne Zahl. Gibt es
keine Hinweise, fehlt das Symbol.

Der Dialog ordnet die Hinweise nach ihrer Art. Bei jedem Eintrag steht, wo er sich findet, mit den Seiten gezählt wie
über den Seiten im Editor; eine dauerhaft sichtbare Seite zählt nicht mit und wird beim Namen genannt. *Zum Element*
und *Zum Abschnitt* schließen den Dialog und wählen die Stelle, damit sie gleich berichtigt werden kann.

![Der Dialog Hinweise zur Aufgabe](unit-hints-dialog.png "Zwei ungültige Variablennamen in einer erfundenen Aufgabe.")

## Was gemeldet wird

- **Ungültige Variablennamen.** Eine ID oder ein Name verstößt gegen die Regeln: erlaubt sind Buchstaben ohne Umlaute,
  Ziffern, `_` und `-`, und jeder Name darf nur einmal vorkommen, ohne Unterschied der Groß- und Kleinschreibung. Das
  kommt in älteren Aufgaben vor, die der Editor heute so nicht mehr anlegen ließe. Solange ein solcher Name offen ist,
  gibt der Editor dem Studio keine Variablenliste; das Studio behält die zuletzt gespeicherte. Berichtigt wird die ID
  im [Eigenschaftenfeld](properties-panel.html), bei einer Zustandsvariable mit *Zustandsvariablen bearbeiten*. Namen
  aus einer GeoGebra-Datei lassen sich nur in GeoGebra ändern.
- **Interne IDs, die doppelt vorkommen.** Sie halten die Variablenliste nicht zurück. *ID ersetzen* gibt dem Element
  eine neue ID, *Alle IDs ersetzen* allen betroffenen. Weil das Studio die Kodierung über die ID findet, muss sie für
  diese Variablen danach neu angelegt werden; erhobene Antworten bleiben erhalten. Der Editor sagt das vor dem
  Ersetzen.
- **Doppelte Namen von Einträgen.** Zwei Einträge von Ablegelisten tragen denselben Namen. Antworten speichern den Namen
  eines Eintrags, und der Player könnte die Einträge beim Wiederherstellen vertauschen. Umbenannt wird ein Eintrag in
  der [Ablegeliste](drop-list.html) über das Bearbeiten des Eintrags.
- **Sichtbarkeitsbedingungen ohne Ziel.** Eine [Bedingung](visibility-rules.html) fragt nach einem Element oder einer
  Zustandsvariable, die es nicht gibt. Sie ist nie erfüllt, der Abschnitt erscheint also nie. Der Editor lässt sie beim
  Laden stehen, weil sonst ohne Rückfrage geändert würde, wann der Abschnitt erscheint.
- **Beim Laden entfernte Verweise.** Ein Element verwies auf etwas, das es nicht gibt, etwa eine Ablegeliste auf eine
  gelöschte andere. Der Editor hat den Verweis beim Laden entfernt; der Eintrag sagt nur, dass es so war.
- **Nicht geladene Inhalte.** Ein Bild, ein Audio, ein Video oder eine Geometrie ließ sich nicht laden. Der Eintrag nennt
  den Grund und was zu tun ist, etwa das Bild neu hochzuladen oder eine im Browser aufgenommene Datei als MP3 oder MP4
  zu speichern. Dasselbe Problem tritt meist auch im Player auf. Beim ersten solchen Fehler meldet der Editor ihn
  zusätzlich unten am Bildschirm, mit *Anzeigen*, das diesen Dialog öffnet.
