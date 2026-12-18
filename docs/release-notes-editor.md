Editor
======
## next
### Neue Funktionen
- **Audio**
  - Audios werden beim Laden in ein einheitliches Format umgewandelt, das alle unterstützten Browser mit korrekter Dauer abspielen. Ein Dialog davor bietet Anhören, Zuschneiden, Qualität, Mono und ein optionales Grundrauschen ([#1688](https://github.com/iqb-berlin/verona-modules-aspect/issues/1688))
  - Kann der Browser nicht umwandeln, wird kein Audio geladen ([#1688](https://github.com/iqb-berlin/verona-modules-aspect/issues/1688))
  - Ein Audio in der Aufgabe, das noch nicht im neuen Format vorliegt, lässt sich mit „Audio anpassen“ durch den Dialog schicken, im Eigenschaftenbereich (auch in Tabellenzellen) und bei Optionen der Ablegeliste ([#1784](https://github.com/iqb-berlin/verona-modules-aspect/issues/1784))
- **Hilfe für Autorinnen und Autoren**
  - Zu jeder Version des Editors erscheint eine Hilfe auf Deutsch und Englisch, unter https://iqb-berlin.github.io/verona-modules-aspect/help/ mit der Versionsnummer und der Sprache (zum Beispiel `help/3.2.1/de/`). Sie hat ein Kapitel zu jedem Element, für den einfachen und den erweiterten Modus, und Anleitungen zur Bedienung: Elementleiste, Eigenschaftenfeld, Seiten, Abschnitte, Sichtbarkeit, Zustandsvariablen, Übersicht der Elemente, Einstellungen, Texte, Hinweise und Meldungen. Die Elemente stehen dort in denselben Gruppen wie in der Elementleiste ([#1852](https://github.com/iqb-berlin/verona-modules-aspect/issues/1852), [#1854](https://github.com/iqb-berlin/verona-modules-aspect/issues/1854), [#1855](https://github.com/iqb-berlin/verona-modules-aspect/issues/1855), [#1856](https://github.com/iqb-berlin/verona-modules-aspect/issues/1856), [#1857](https://github.com/iqb-berlin/verona-modules-aspect/issues/1857), [#1858](https://github.com/iqb-berlin/verona-modules-aspect/issues/1858), [#1865](https://github.com/iqb-berlin/verona-modules-aspect/issues/1865))

### Fehlerbehebungen
- **Übersicht der Elemente**
  - Der Knopf „Löschen“ ist ganz zu sehen, bisher war seine Beschriftung abgeschnitten. „ID ändern“ und „Löschen“ sind gleich gestaltet ([#1869](https://github.com/iqb-berlin/verona-modules-aspect/issues/1869))
  - Ein Abschnitt im Filter, den die gewählten Seiten nicht haben, fällt beim Wechsel der Seite aus dem Filter. Bisher filterte er weiter, und die Tabelle blieb mit „Keine Daten vorhanden“ leer ([#1943](https://github.com/iqb-berlin/verona-modules-aspect/issues/1943))
  - Ein Klick auf eine Zeile ändert auch das Kästchen im Kopf der Tabelle. Bisher zeigte es weiter „alle“ ([#1944](https://github.com/iqb-berlin/verona-modules-aspect/issues/1944))
- **Seitenansicht untereinander**
  - Der Reiter mit den Seiten heißt bei einer Seite „1 Seite“ statt „1 Seiten“ ([#1867](https://github.com/iqb-berlin/verona-modules-aspect/issues/1867))
- **Löschen und Text ändern mit Verweisen**
  - Die Rückfrage verweist nicht mehr auf ein „Schritt rückgängig“, das es im Editor nicht gibt. Sie sagt, dass sich die Verweise, die dabei entfernt werden, nicht wiederherstellen lassen ([#1867](https://github.com/iqb-berlin/verona-modules-aspect/issues/1867))
- **Kontrollkästchen**
  - Ein Bild statt der Textbeschriftung lässt sich mit „Bild entfernen“ wieder herausnehmen. Danach zeigt das Kontrollkästchen wieder seine Beschriftung ([#1887](https://github.com/iqb-berlin/verona-modules-aspect/issues/1887))
  - Mit Bild wird „Vertikale Knopfausrichtung“ nicht mehr angeboten: Das Kästchen steht dann unter dem Bild, die Einstellung wirkte nicht ([#1899](https://github.com/iqb-berlin/verona-modules-aspect/issues/1899))
- **Auslöser**
  - „Maximalbreite setzen“ wird nicht mehr angeboten. Der Player zeichnet den Auslöser nicht, die Maximalbreite begrenzte also nichts ([#1899](https://github.com/iqb-berlin/verona-modules-aspect/issues/1899))
- **Lückentext**
  - Die „Hintergrundfarbe“ wird nicht mehr angeboten, sie wirkte nicht. Ein gespeicherter Wert entfällt beim Laden ([#1882](https://github.com/iqb-berlin/verona-modules-aspect/issues/1882))
- **Lückentext und Tabelle**
  - Was der Player in einer Lücke oder Zelle nicht beachtet, wird dort nicht mehr angeboten: die „Beschriftung“ von Klappliste, Eingabefeld und Eingabebereich, die Nummerierung der Ablegeliste und Bilder in den Optionen des Optionsfelds. In der Tabelle fehlen außerdem „Aussehen“ bei Eingabefeld und Eingabebereich, „Knopf zum Leeren anzeigen“ beim Eingabefeld und der Reiter „Position & Maße“. Die Beschriftung eines Kontrollkästchens bleibt, denn sie geht in die Kodierung ein ([#1895](https://github.com/iqb-berlin/verona-modules-aspect/issues/1895))
- **Ausrichtung mehrerer Elemente**
  - Die Knöpfe für rechts und unten unter „Ausrichtung“ (Reiter „Position & Maße“) richten die rechten bzw. unteren Kanten aus. Bisher bekamen alle Elemente die größte X- bzw. Y-Position, gleich lagen damit die linken bzw. oberen Kanten ([#1883](https://github.com/iqb-berlin/verona-modules-aspect/issues/1883))
- **Eingabehilfe**
  - Bei „Reaktionsgleichung Chemie“ ist „Löschtaste hinzufügen“ nicht mehr angehakt, denn diese Eingabehilfe hat keine Löschtaste ([#1884](https://github.com/iqb-berlin/verona-modules-aspect/issues/1884))
- **Aufgaben mit dauerhaft sichtbarer Seite**
  - Die Elementliste, die Hinweise zur Aufgabe und die Rückfrage beim Löschen zählen die Seiten wie die Beschriftung über den Seiten, ohne die dauerhaft sichtbare Seite. Diese heißt dort „Dauerhaft sichtbare Seite“ ([#1896](https://github.com/iqb-berlin/verona-modules-aspect/issues/1896))
- **Geometrie**
  - Im einfachen Modus erscheint kein leerer Rahmen „Kopfzeile“ mehr ([#1897](https://github.com/iqb-berlin/verona-modules-aspect/issues/1897))
- **Tabelle**
  - Wird das Komprimieren eines Bildes für eine Zelle abgebrochen, bekommt die Zelle kein leeres Bild mehr ([#1901](https://github.com/iqb-berlin/verona-modules-aspect/issues/1901))
- **Eingabefeld, auch im Lückentext**
  - Mit „Minimallänge“ oder „Muster“ lässt sich die „Warnmeldung“ von „Pflichtfeld“ auch ohne „Pflichtfeld“ ändern. Der Player zeigt sie in diesem Fall bei einem leeren Feld, bisher war ihr Text dann nicht zu ändern ([#1893](https://github.com/iqb-berlin/verona-modules-aspect/issues/1893))
  - Der Tooltip am „Muster“ sagt, dass Alternativen in Klammern stehen, etwa `(ja|nein)` ([#1933](https://github.com/iqb-berlin/verona-modules-aspect/issues/1933))
- **Optionsfelder mit Bild, Optionentabelle, Assistent Drag & Drop**
  - Eine Option aus „Option mit Bild hinzufügen“ und ein Wert mit Bild aus „Zuordnung (2-seitig)“ bekommen die „Bildposition“ „links“, so wie sie schon angezeigt wurden. Fehlt die Bildposition bei einem Bild, zeigt der Dialog „links“ statt eines leeren Felds ([#1898](https://github.com/iqb-berlin/verona-modules-aspect/issues/1898))
- **Optionen: Klappliste, Optionsfelder, Bild-Optionsfeld, Optionentabelle, Optionsfeld im Lückentext**
  - Wird eine Option entfernt oder verschoben, folgt ihr die „Vorbelegung“: Sie wandert mit oder entfällt. Bisher blieb sie an ihrer Stelle; nach dem Verschieben war eine andere Option vorbelegt, nach dem Entfernen wählten Optionsfelder keine Option und meldeten trotzdem eine Antwort, und eine Klappliste führte im Editor zu einem Fehlerdialog. So eine Klappliste bleibt jetzt leer ([#1923](https://github.com/iqb-berlin/verona-modules-aspect/issues/1923))
- **Ablegeliste**
  - Die möglichen Werte, die der Editor für die Kodierung angibt, enthalten die Einträge der Liste selbst, auch wenn nichts in sie gezogen werden kann, und die Einträge, die über eine andere Liste hineinkommen. Bisher fehlten sie, obwohl die Werte als vollständig angegeben waren ([#1925](https://github.com/iqb-berlin/verona-modules-aspect/issues/1925))
- **Bedingungen zur Sichtbarkeit**
  - Ein „Muster“, das kein regulärer Ausdruck ist, steht unter dem „Wert“ als „Kein gültiges Muster“, auch in einer schon gespeicherten Bedingung. Im Player erschien ein Abschnitt mit einem solchen Muster sofort oder nie ([#1927](https://github.com/iqb-berlin/verona-modules-aspect/issues/1927))
  - Die Tabelle der Hilfe im Dialog nennt für Eingabefeld, Eingabebereich und Wort korrigieren als „ist beantwortet“ „mehr als Leerzeichen“ statt „nicht leer“ ([#1947](https://github.com/iqb-berlin/verona-modules-aspect/issues/1947))
  - Ein Periodensystem, in dem sich nichts auswählen lässt, wird für eine neue Bedingung nicht mehr angeboten. Es meldet nie eine Bearbeitung, „wurde bearbeitet“ traf also nie zu ([#1959](https://github.com/iqb-berlin/verona-modules-aspect/issues/1959))
- **Zustandsvariablen**
  - Eine ID aus `section-` und zwei Zahlen, etwa `section-0-1`, wird abgelehnt. Unter ihr merkt sich der Player, dass ein Abschnitt gezeigt wurde, und eine Zustandsvariable dieses Namens ließ den Abschnitt beim Fortsetzen der Aufgabe wieder verschwinden. Eine Meldung unter der ID ist ganz zu lesen, auch die zu unerlaubten Zeichen; ihre zweite Zeile verschwand bisher hinter dem Knopf + ([#1926](https://github.com/iqb-berlin/verona-modules-aspect/issues/1926))
  - „Speichern“ ist gesperrt, solange eine eingegebene ID beanstandet ist. Bisher wurde die letzte zulässige Zwischenstufe gespeichert, aus „Lösung“ etwa „L“ ([#1939](https://github.com/iqb-berlin/verona-modules-aspect/issues/1939))
- **Periodensystem**
  - „Max. Anzahl Auswahlen“ nimmt nur ganze Zahlen an; unter dem Feld steht sonst „Nur ganze Zahlen“ ([#1958](https://github.com/iqb-berlin/verona-modules-aspect/issues/1958))
- **Periodensystem, Molekül-Editor**
  - Der Haken „Elementinteraktion erlauben“ gilt nicht mehr für sie: Sind nur sie ausgewählt, wird er nicht angeboten, neben anderen Elementen wirkt er nur auf diese. Beide öffnen sich nur in der Vorschau, auf der Arbeitsfläche tat ein Klick auf den Knopf nichts ([#1964](https://github.com/iqb-berlin/verona-modules-aspect/issues/1964))
- **Felder für Anzahlen und Stellen im Raster**
  - Die Anzahl der Zeilen und Spalten in Abschnitt und Tabelle, Zeile, Spalte, Zeilen- und Spaltenspanne und Z-Index eines Elements, die Anzahl der Spalten von Text und Lückentext, Minimal- und Maximallänge, Zeilen und erwartete Zeichenanzahl, die Durchläufe von Audio und Video sowie in den Assistenten Bilder je Zeile, Anzahl Antwortfelder und erwartete Zeichenanzahl nehmen nur ganze Zahlen an. Bisher führte etwa eine Zeilenzahl von 2,5 zu einer Fehlermeldung, und ein Element in Zeile 2,5 stand an anderer Stelle als eingestellt ([#1967](https://github.com/iqb-berlin/verona-modules-aspect/issues/1967))

## 3.2.0
### Neue Funktionen
- **Bedingungen zur Sichtbarkeit**
  - Neue Bedingungen ohne Wert: „ist beantwortet“, „ist nicht beantwortet“, „wurde bearbeitet“ und „wurde nicht bearbeitet“. Eine neue Bedingung beginnt mit „ist beantwortet“ ([#1718](https://github.com/iqb-berlin/verona-modules-aspect/issues/1718))
  - Ein ?-Knopf im Dialog öffnet eine Hilfe: was bei jedem Element verglichen wird, welche Vergleiche es gibt, Beispiele und was ODER, UND und die Verzögerung bewirken. Unter jeder Bedingung steht in einer Zeile, womit verglichen wird ([#1718](https://github.com/iqb-berlin/verona-modules-aspect/issues/1718))
- **Formelfeld**
  - Ist der Eingabemodus änderbar, weist im erweiterten Modus ein Hinweis bei den Formeleingabelayouts darauf hin, wenn sowohl „Lateinische Buchstaben“ als auch „Deutsche Buchstaben“ fehlen oder alle Formellayouts; die Auswahl bleibt frei ([#1692](https://github.com/iqb-berlin/verona-modules-aspect/issues/1692), [#1691](https://github.com/iqb-berlin/verona-modules-aspect/issues/1691))
- **Formelfeld, Formelbereich**
  - Im erweiterten Modus weist ein Hinweis bei den Formeleingabelayouts darauf hin, wenn „Lateinische Buchstaben“ und „Deutsche Buchstaben“ beide ausgewählt sind: Beide erscheinen als Reiter „abc“ ([#1691](https://github.com/iqb-berlin/verona-modules-aspect/issues/1691))
- **Studio**
  - Der Editor meldet dem Studio, welche Pakete und Widgets eine Aufgabe braucht: GeoGebra für das Geometrie-Element (zum Abspielen und zum Bearbeiten), das Periodensystem und den Moleküleditor (zum Abspielen). Bei bestehenden Aufgaben geschieht das mit der nächsten Änderung ([#1709](https://github.com/iqb-berlin/verona-modules-aspect/issues/1709))

### Änderungen
- **Bedingungen zur Sichtbarkeit**
  - Operatoren, die nicht zum gewählten Element passen, sind ausgegraut. Passt der Operator nach einem Elementwechsel nicht mehr, springt er auf den ersten passenden. Eine gespeicherte Bedingung behält ihren Operator, auch wenn er ausgegraut ist ([#1718](https://github.com/iqb-berlin/verona-modules-aspect/issues/1718))
  - Die Elementauswahl bietet Knopf, Auslöser, Rahmen und Textmarkierung nicht mehr an, Text nur mit Markiermöglichkeit und Bild nur mit Lupe. Ein Element, auf das eine Bedingung des Abschnitts schon zeigt, bleibt wählbar ([#1718](https://github.com/iqb-berlin/verona-modules-aspect/issues/1718))
- **Bild komprimieren**
  - Der Dialog nennt beim Original neben der Dateigröße auch den Platz, den das Bild in der Aufgabe belegt, und bei der neuen Größe nur noch diesen Platz. In der Aufgabe steht ein Bild als Base64-Text und braucht dort rund ein Drittel mehr als die Datei; bisher nannte der Dialog nur die Dateigröße ([#1758](https://github.com/iqb-berlin/verona-modules-aspect/issues/1758))
- **GeoGebra**
  - Das Werkzeug „Bild“ wird auch in der Vorschau nicht mehr angeboten, wie im Player. Steht es im Feld „Anpassung Werkzeugleiste“ (26), weist ein Hinweis am Feld darauf hin ([#1700](https://github.com/iqb-berlin/verona-modules-aspect/issues/1700))
- **Metadaten**
  - Die Metadaten enthalten kein Feld `$schema` mehr, das die Spezifikation der Modul-Metadaten (3.1) nicht zulässt. Das Studio liest sie unverändert ([#1330](https://github.com/iqb-berlin/verona-modules-aspect/issues/1330))
- **Studio**
  - Der Editor folgt der Editor-Spezifikation 5.0 und braucht deshalb ein Studio ab Version 22.0.0. Seine Metadaten schickt er jetzt als Text, wie es die Spezifikation verlangt ([#1623](https://github.com/iqb-berlin/verona-modules-aspect/issues/1623))
- **Texteditor**
  - Der Texteditor läuft auf Tiptap 3. Gespeicherte Texte und Lückentexte liest und schreibt er wie bisher ([#1624](https://github.com/iqb-berlin/verona-modules-aspect/issues/1624))
  - Am Anfang eines Absatzes eingefügt, hinterlässt eine kurze Linie oder ein Bild (in eigenem Absatz, links, rechts) davor keinen leeren Absatz mehr ([#1624](https://github.com/iqb-berlin/verona-modules-aspect/issues/1624))

### Fehlerbehebungen
- **Ablegeliste**
  - In Aufgaben aus der Zeit vor Editor 2.6 behalten Optionen ohne eigenen Alias ihre ID als Alias. Bisher bekamen sie beim Laden fortlaufende neue Kennungen; waren früher Optionen gelöscht worden, verschoben sich diese gegenüber den IDs, und Kodierungen, die sich auf die alten IDs beziehen, passten nicht mehr. Aufgaben, die seit Editor 3.0 so gespeichert wurden, behalten die verschobenen Kennungen ([#1729](https://github.com/iqb-berlin/verona-modules-aspect/issues/1729))
  - Sind mehrere Ablegelisten ausgewählt, wird die Vorbelegung nicht mehr angeboten, denn jeder Eintrag hat eine eigene ID und einen eigenen Namen. Bisher bekamen alle ausgewählten Listen denselben Eintrag mit derselben ID und demselben Namen. Wurde er in einer Liste gelöscht, konnte ein neuer Eintrag denselben Namen bekommen, und eine verbundene Zielliste führte dann zwei Einträge unter einem Wert ([#1740](https://github.com/iqb-berlin/verona-modules-aspect/issues/1740))
  - Tragen Einträge von Ablegelisten denselben Namen, zeigt der Editor sie unter „Hinweise zur Aufgabe“: Der Player stellt eine Antwort über den Namen wieder her und kann die Einträge dabei vertauschen. Ein eingefügter Abschnitt bekommt für Einträge, deren Namen die Aufgabe schon vergibt, neue Namen. Bisher blieben solche Namen unbemerkt ([#1741](https://github.com/iqb-berlin/verona-modules-aspect/issues/1741))
- **Bildbereiche**
  - Sind mehrere Bildbereiche-Elemente mit unterschiedlichen Bereichen ausgewählt, werden die Bereiche nicht mehr angeboten. Bisher meldete der Editor beim Hinzufügen eines Bereichs einen Fehler ([#1739](https://github.com/iqb-berlin/verona-modules-aspect/issues/1739))
- **Eingabebereich**
  - Sind „Automatische Höhenanpassung“ und „Dynamische Zeilen“ beide angehakt – das kann über eine Mehrfachauswahl geschehen, etwa mit einem Formelbereich –, lässt sich jede der beiden wieder abwählen. Bisher sperrten sich die beiden Kästchen gegenseitig ([#1703](https://github.com/iqb-berlin/verona-modules-aspect/issues/1703))
- **Formelfeld**
  - Ein Formelfeld mit Vorbelegung auszuwählen ändert die Aufgabe nicht mehr. Bisher meldete der Editor sie dabei dem Studio als geändert, und kam man von einem Formelfeld mit Moduswechsel, dessen Vorbelegung auf Text endet, wurde die Formel als Text gespeichert ([#1734](https://github.com/iqb-berlin/verona-modules-aspect/issues/1734))
  - Nach einem Formelfeld mit Moduswechsel, dessen Vorbelegung auf Text endet, zeigt das Feld „Vorbelegung“ die Formel des nächsten gewählten Formelfelds wieder als Formel und im Modus Formel. Bisher stand sie dort als Text, und wer weiterschrieb, speicherte sie so ([#1736](https://github.com/iqb-berlin/verona-modules-aspect/issues/1736))
  - Eine Vorbelegung, die auf Text endet, steht auf der Arbeitsfläche als Text, auch während sie eingegeben wird. Bisher zeigte das Formelfeld dort den LaTeX-Code ([#1724](https://github.com/iqb-berlin/verona-modules-aspect/issues/1724))
  - Sind mehrere Formelfelder mit unterschiedlichen Formeleingabelayouts ausgewählt, öffnet ein Klick in die Vorbelegung die Formeltastatur mit allen Layouts. Bisher meldete der Editor dabei einen Fehler ([#1721](https://github.com/iqb-berlin/verona-modules-aspect/issues/1721))
- **GeoGebra**
  - Sind mehrere GeoGebra-Elemente mit unterschiedlichen erwarteten Variablen ausgewählt, ist das Feld zum Eintragen gesperrt. Bisher meldete der Editor beim Eintragen einen Fehler ([#1739](https://github.com/iqb-berlin/verona-modules-aspect/issues/1739))
- **Optionentabelle**
  - Sind mehrere Optionentabellen ausgewählt, werden die Zeilen nicht mehr angeboten, denn jede Zeile hat eine eigene ID. Bisher kam eine neue Zeile als dieselbe Zeile mit derselben ID in alle ausgewählten Tabellen, und bei verschiedenen Spalten meldete der Editor einen Fehler. Aufgaben, in denen das schon geschehen ist, zeigt der Editor unter „Hinweise zur Aufgabe“ ([#1740](https://github.com/iqb-berlin/verona-modules-aspect/issues/1740))
- **Rechenkästchen**
  - Sind mehrere Rechenkästchen mit unterschiedlichen Termzeilen ausgewählt, werden die Termzeilen nicht mehr angeboten. Bisher meldete der Editor bei „Termzeile hinzufügen“ einen Fehler ([#1739](https://github.com/iqb-berlin/verona-modules-aspect/issues/1739))
- **Variablennamen**
  - Wird ein Element oder ein Eintrag umbenannt oder gelöscht, dessen Namen noch ein anderes trägt, bleibt der Name vergeben. Bisher bekam ihn das nächste neue Element ein zweites Mal ([#1741](https://github.com/iqb-berlin/verona-modules-aspect/issues/1741))

## 3.1.2
Keine eigenen Änderungen gegenüber 3.1.1

## 3.1.1
### Änderungen
- Audio, Video
  - „Lautstärkeregelung anzeigen“ trägt nicht mehr den Zusatz „ungeeignet für iPad“, denn seit iPadOS 26 lässt sich die Lautstärke auch am iPad regeln ([#858](https://github.com/iqb-berlin/verona-modules-aspect/issues/858))
- Lückentext
  - Beim Optionsfeld schließen sich „Nicht gewählte Optionen durchstreichen“ und „Gewählte Option durchstreichen“ aus. Ist eine der beiden gesetzt, ist die andere deaktiviert und nennt im Tooltip den Grund. Bei „Gewählte Option durchstreichen“ ist auch die Auswahlfarbe deaktiviert, die dann nicht verwendet wird ([#1637](https://github.com/iqb-berlin/verona-modules-aspect/issues/1637))

### Fehlerbehebungen
- Ablegeliste
  - Das Ausprobieren über „Elementinteraktion erlauben“ verändert die Vorbelegung nicht mehr, auch im Lückentext und in der Tabelle; nach dem Ausschalten zeigt die Liste wieder die Vorbelegung ([#1635](https://github.com/iqb-berlin/verona-modules-aspect/issues/1635))
- Abschnitte
  - Ein Abschnitt, der auf die vorige oder nächste Seite verschoben wird, gibt das Speichern im Studio frei, und die Abschnittsnummern stimmen sofort ([#1633](https://github.com/iqb-berlin/verona-modules-aspect/issues/1633))
  - Der erste Abschnitt nach der dauerhaft sichtbaren Seite bietet kein „Nach oben verschieben“ mehr an. Der Abschnitt landete sonst auf dieser Seite und ließ sich nicht zurückschieben ([#1634](https://github.com/iqb-berlin/verona-modules-aspect/issues/1634))
  - Beim Bearbeiten der Sichtbarkeitsbedingungen verwirft „Abbrechen“ auch Änderungen an bestehenden Bedingungen ([#1633](https://github.com/iqb-berlin/verona-modules-aspect/issues/1633))
- Elementliste (Übersicht Elemente)
  - Eine dort geänderte ID gibt das Speichern im Studio frei ([#1633](https://github.com/iqb-berlin/verona-modules-aspect/issues/1633))
- Kontrollkästchen, Optionsfelder, Schieberegler
  - Der Schieberegler steht nach einer Änderung der Vorbelegung sofort an der neuen Stelle, nicht erst nach dem Wechsel in die Vorschau und zurück ([#1642](https://github.com/iqb-berlin/verona-modules-aspect/issues/1642))
  - Kontrollkästchen und Optionsfelder mit eingestelltem Durchstreichen streichen nach einer Änderung der Vorbelegung sofort durch ([#1642](https://github.com/iqb-berlin/verona-modules-aspect/issues/1642))
- Lückentext
  - Optionsfeld und Kontrollkästchen zeigen eine im Eigenschaftenbereich geänderte Vorbelegung sofort auf der Arbeitsfläche, nicht erst nach dem Wechsel in die Vorschau und zurück ([#1642](https://github.com/iqb-berlin/verona-modules-aspect/issues/1642))
- Optionentabelle
  - Ist „Zeilenfärbung“ bzw. „Färbung erster Zeile“ aus, ist auch der Stift neben der Farbe deaktiviert. Über ihn ließ sich die Farbe bisher trotzdem ändern ([#1639](https://github.com/iqb-berlin/verona-modules-aspect/issues/1639))

## 3.1.0
### Neue Funktionen
- Assistent „Kontrollkästchen“: Angelegte Optionen lassen sich wie in den anderen Assistenten über den Schraubenschlüssel bearbeiten ([#1604](https://github.com/iqb-berlin/verona-modules-aspect/issues/1604))
- Hinweise zur Aufgabe
  - Neuer Dialog listet ungültige Variablennamen mit Fundstelle und „Zum Element“. Er ist über ein Warnzeichen im Kopf der Seitenansicht erreichbar ([#1129](https://github.com/iqb-berlin/verona-modules-aspect/issues/1129))
  - Ungültige interne IDs aus Units vor Editor 2.6.0 lassen sich ersetzen. Die Kodierungen der betroffenen Variablen müssen danach im Studio neu angelegt werden ([#1508](https://github.com/iqb-berlin/verona-modules-aspect/issues/1508))
  - Der Dialog zeigt auch Sichtbarkeitsbedingungen ohne Ziel und die beim Laden entfernten Verweise ([#1520](https://github.com/iqb-berlin/verona-modules-aspect/issues/1520))
  - Der Dialog zeigt auch Bilder, Audios, Videos und Geometrie-Elemente, die nicht geladen werden können, mit Ursache und Abhilfe ([#1537](https://github.com/iqb-berlin/verona-modules-aspect/issues/1537))
- Texteditor: Ein Schalter hebt nicht umbrechende Leerzeichen farbig hervor ([#1476](https://github.com/iqb-berlin/verona-modules-aspect/issues/1476))

### Änderungen
- Assistent „Markieren“: Die angelegte Textmarkierung hat 10 px Abstand nach unten ([#1057](https://github.com/iqb-berlin/verona-modules-aspect/issues/1057))
- Bezeichnungen: Die Oberfläche spricht von „Aufgabe“ statt „Unit“, etwa bei „Aufgabennavigation“ und „Hinweise zur Aufgabe“ ([#1572](https://github.com/iqb-berlin/verona-modules-aspect/issues/1572))
- Bilder verkleinern: Bei einem WebP-Bild zeigt der Qualitätsregler auf 100 % „verlustfrei“ an, denn dort speichert der Browser das Bild ohne Verlust, was bei Fotos sehr groß und bei Grafiken mit wenigen Farben oft am kleinsten wird ([#1603](https://github.com/iqb-berlin/verona-modules-aspect/issues/1603))
- Eigenschaftenbereich: Die Felder unter „Dimensionen“ und „Z-Index“ nutzen die volle Breite
- Eingabeprüfung: Abgelehnte Eingaben in ID- und Zahlenfeldern werden am Feld begründet ([#1523](https://github.com/iqb-berlin/verona-modules-aspect/issues/1523))
- Einstellungen: Die Knöpfe für Aufgaben-Einstellungen und Arbeitsmodus haben einen Tooltip ([#1517](https://github.com/iqb-berlin/verona-modules-aspect/issues/1517), [#1551](https://github.com/iqb-berlin/verona-modules-aspect/issues/1551))
- Elementnamen: Das Markierungselement heißt jetzt überall Textmarkierung, das Feld „Markierungselemente“ am Textelement entsprechend „Textmarkierungen“ ([#1553](https://github.com/iqb-berlin/verona-modules-aspect/issues/1553))
- GeoGebra: Objektnamen mit unerlaubten Zeichen lassen sich nicht als verfolgte Variable wählen ([#1129](https://github.com/iqb-berlin/verona-modules-aspect/issues/1129))
- Löschen: Die Löschrückfrage bietet an jedem Verweis „Zum Element“ bzw. „Zum Abschnitt“ ([#1520](https://github.com/iqb-berlin/verona-modules-aspect/issues/1520))
- Lückentext: Knöpfe und Kontrollkästchen werden wie die übrigen Lücken mit einer festen Höhe von 30 px eingefügt ([#1619](https://github.com/iqb-berlin/verona-modules-aspect/issues/1619))
- Meldungen
  - Fehler- und Warnmeldungen sehen einheitlich aus ([#1520](https://github.com/iqb-berlin/verona-modules-aspect/issues/1520))
  - Der Dialog „Unerwarteter Fehler“ zeigt die Fehlermeldung als technische Angabe ([#1537](https://github.com/iqb-berlin/verona-modules-aspect/issues/1537))
  - Eine nicht lesbare Aufgabendefinition meldet „Aufgabendefinition konnte nicht gelesen werden!“ statt einer technischen Meldung ([#1578](https://github.com/iqb-berlin/verona-modules-aspect/issues/1578))
- Texteditor
  - Dialoge mit Texteditor nutzen die Höhe des Fensters ([#1006](https://github.com/iqb-berlin/verona-modules-aspect/issues/1006))
  - Die Werkzeugleiste ist einfarbig hellgrau ([#1493](https://github.com/iqb-berlin/verona-modules-aspect/issues/1493))
  - Die Tab-Taste macht einen Listenpunkt zum Unterpunkt des vorigen, mit dem nächsten Aufzählungszeichen (● ○ ▪, 1. a. i.), Umschalt+Tab stuft ihn wieder hoch ([#1602](https://github.com/iqb-berlin/verona-modules-aspect/issues/1602))
- Variablenliste
  - Der Editor meldet die Variablen nach VariableInfo 2.0. Erfordert Studio 20.1.0 ([#1150](https://github.com/iqb-berlin/verona-modules-aspect/issues/1150))
  - Die Antworten von Periodensystem und Molekül-Editor tragen das Format `CHEM_ELEMENT_SYMBOLS` bzw. `CHEM_MOLECULE` (VariableInfo 2.1) ([#1471](https://github.com/iqb-berlin/verona-modules-aspect/issues/1471))
- Variablennamen
  - Namen, die sich nur in Groß- und Kleinschreibung unterscheiden, werden abgelehnt. Bestehende Units bleiben unverändert, solche Paare werden gemeldet ([#1129](https://github.com/iqb-berlin/verona-modules-aspect/issues/1129))
  - Enthält eine Unit korrigierbare ungültige Namen, meldet der Editor dem Studio keine Variablenliste. Bisher gingen dabei im Studio Kodierungen verloren ([#1129](https://github.com/iqb-berlin/verona-modules-aspect/issues/1129))
  - Geprüft wird mit `@iqbspecs/variable-info` 2.1.0 ([#1504](https://github.com/iqb-berlin/verona-modules-aspect/issues/1504))

### Fehlerbehebungen
- Ablegelisten: IDs der Optionen werden nach dem Laden nicht mehr doppelt vergeben ([#1506](https://github.com/iqb-berlin/verona-modules-aspect/issues/1506))
- Assistent „Drag & Drop“: Ein mit dem Schraubenschlüssel bearbeitetes Element zeigt im Assistenten seinen Text statt HTML-Code. Bearbeiten und Verschieben bei den Ziel-Ablagen verändert nicht mehr die Elementliste ([#1595](https://github.com/iqb-berlin/verona-modules-aspect/issues/1595))
- Assistenten „Drag & Drop“ und „Kontrollkästchen“: Wer nach angelegten Texten auf Bilder umschaltet, bekommt keine Elemente mit ungültigem Bild mehr, und beim Zurückschalten sind die Texte wieder da ([#1610](https://github.com/iqb-berlin/verona-modules-aspect/issues/1610))
- Farbauswahl: Ohne gesetzte Farbe öffnet der Farbdialog auf Grau statt Schwarz ([#1532](https://github.com/iqb-berlin/verona-modules-aspect/issues/1532))
- GeoGebra
  - Nach dem Austausch der Datei lassen sich nicht mehr vorhandene verfolgte Variablen abwählen ([#1505](https://github.com/iqb-berlin/verona-modules-aspect/issues/1505))
  - Breite und Höhe werden am laufenden Applet geändert, statt es bei jedem Schritt neu aufzubauen; eine Konstruktion mit eigenem Skript löst dabei keine Fehlermeldung „app was already removed“ mehr aus ([#1625](https://github.com/iqb-berlin/verona-modules-aspect/issues/1625))
  - Wird das Applet direkt nach dem Laden neu aufgebaut, etwa beim Umschalten der Werkzeugleiste, wartet der Neuaufbau die Arbeit ab, die das Skript der Konstruktion beim Start sofort einplant, statt dass sie am entfernten Applet mit „app was already removed“ scheitert ([#1627](https://github.com/iqb-berlin/verona-modules-aspect/issues/1627))
- Löschdialog: Mit einer dauerhaft sichtbaren Seite stimmt die Seitennummer in der Rückfrage ([#1513](https://github.com/iqb-berlin/verona-modules-aspect/issues/1513))
- Meldungen: Die Meldung „Aufgabendefinition kann nicht geladen werden“ schließt sich, sobald eine andere Aufgabe geöffnet wird, statt bis zum Neuladen der Seite stehen zu bleiben ([#1581](https://github.com/iqb-berlin/verona-modules-aspect/issues/1581))
- Neue Elemente ziehen
  - Das Vorschaubild beim Ziehen eines Knopfs aus der linken Leiste zeigt in Chrome nur noch den Knopf, nicht mehr die Knöpfe darüber und darunter ([#437](https://github.com/iqb-berlin/verona-modules-aspect/issues/437))
  - Nach dem Ziehen eines Optionsfelds aus der linken Leiste lassen sich Rahmen in dynamischen Abschnitten wieder anklicken. Bisher blieben sie unerreichbar, bis ein anderer Knopf gezogen oder der Editor neu geladen wurde ([#1590](https://github.com/iqb-berlin/verona-modules-aspect/issues/1590))
- Optionentabelle: Die ID einer neuen Zeile mit Bild wird auf Doppelvergabe geprüft ([#1507](https://github.com/iqb-berlin/verona-modules-aspect/issues/1507))
- Seitennavigation: Knöpfe führen nach dem Löschen, Verschieben oder Einfügen von Seiten weiter zur selben Seite ([#1511](https://github.com/iqb-berlin/verona-modules-aspect/issues/1511))
- Texteditor: Geschlossene Texteditoren geben ihren Speicher frei, der Editor wird bei langer Arbeit nicht mehr langsamer ([#1516](https://github.com/iqb-berlin/verona-modules-aspect/issues/1516))
- Variablenliste: Die Antworten von Periodensystem und Molekül-Editor werden als Variable mit Wert gemeldet und sind damit kodierbar ([#1463](https://github.com/iqb-berlin/verona-modules-aspect/issues/1463))
- Verweise auf Gelöschtes: Beim Löschen werden alle Verweise genannt und entfernt ([#1509](https://github.com/iqb-berlin/verona-modules-aspect/issues/1509))
- Verweise beim Laden: Verwaiste Verweise werden beim Laden entfernt und gemeldet, Sichtbarkeitsbedingungen nur gemeldet ([#1509](https://github.com/iqb-berlin/verona-modules-aspect/issues/1509))
- Zustandsvariablen: Ein abgebrochener Dialog verwirft auch eine Umbenennung ([#1129](https://github.com/iqb-berlin/verona-modules-aspect/issues/1129))

## 3.0.1
### Neue Funktionen
- Bilder lassen sich nachträglich verkleinern: Der Dialog zum Verkleinern, den bisher nur das Hochladen öffnete, ist jetzt auch für ein Bild erreichbar, das schon in der Aufgabe steckt — über einen eigenen Knopf neben dem Bild. Es gibt ihn bei Bild und Bildbereichen im Eigenschaftenbereich, bei Knopf und Kontrollkästchen mit Bild, beim Startbild der Abspielsteuerung und in jedem Dialog, in dem eine Beschriftung mit Bild bearbeitet wird (Optionsfelder, Klappliste, Ablegelistenoption, Zeilen und Spalten der Optionentabelle). Der Dialog weist dabei darauf hin, dass das Bild neu berechnet wird und ein JPEG oder WebP dabei ein zweites Mal an Qualität verliert. Bei Bildern, die sich gar nicht verkleinern lassen — etwa SVG —, ist der Knopf gesperrt und nennt den Grund ([#1378](https://github.com/iqb-berlin/verona-modules-aspect/issues/1378))
- Der Qualitätsregler im Verkleinern-Dialog wirkt jetzt auch dann, wenn die Maße unverändert bleiben. Bisher gab der Dialog ein Bild unverändert zurück, sobald weder Breite noch Format geändert wurden — der Regler entschied dann nichts. Ein Bild, das nur zu groß in Bytes, aber richtig in den Maßen ist, lässt sich damit erstmals verkleinern. Ein Upload, den man nur bestätigt, ohne den Regler anzufassen, wird weiterhin unverändert übernommen ([#1398](https://github.com/iqb-berlin/verona-modules-aspect/issues/1398))
- Bildbereiche: Werden beim Verkleinern die Maße geändert, warnt der Dialog — die Bildbereiche liegen an festen Positionen im Bild und wandern nicht mit. Nur die Dateigröße zu senken, ohne die Maße anzufassen, lässt sie unberührt ([#1399](https://github.com/iqb-berlin/verona-modules-aspect/issues/1399))

### Änderungen
- Zahlenfelder, in denen eine eingegebene 0 nicht "keins" bedeutet, sagen es jetzt in einem Hinweis unter dem Feld: minimale und maximale Anzahl der Durchläufe im Dialog "Abspielsteuerung" (kein Durchlauf verpflichtend bzw. unbegrenzt oft abspielbar), Minimal- und Maximallänge bei Eingabefeld und Eingabebereich sowie Mindest- und Maximalbreite und -höhe (keine Begrenzung, wie ein leeres Feld). Beim Periodensystem sagt "Max. Anzahl Auswahlen" jetzt, dass 0 unbegrenzt viele Auswahlen erlaubt. Die Beschriftung "Minimale Anzahl der Durchläufe (verpflichtend)" sagte das Gegenteil dessen, was eine 0 dort bewirkt, und heißt jetzt "Minimale Anzahl der Durchläufe" ([#1350](https://github.com/iqb-berlin/verona-modules-aspect/issues/1350))

### Fehlerbehebungen
- Bilder verkleinern: Das verkleinerte Bild ist feiner. Bisher überließ das Modul das Verkleinern dem Browser, und der las dafür nur vier Quellpixel je Zielpixel — bei einer Verkleinerung auf ein Drittel trug damit rund jeder zehnte Bildpunkt zum Ergebnis bei, der Rest fiel weg. Dünne Linien und kleine Schrift verloren dadurch mehr als nötig, und das Ergebnis wirkte im Vergleich zu einem Bildbearbeitungsprogramm ausgefranst. Das Modul rechnet das Verkleinern jetzt selbst, sodass Chrome, Firefox und Safari praktisch dasselbe Ergebnis liefern — bisher rechnete Safari deutlich gröber als die beiden anderen, und je stärker verkleinert wurde, desto größer war der Abstand. Außerdem werden die Zielmaße gerundet: Ergab die Rechnung eine gebrochene Höhe, wurde das Bild um einen halben Bildpunkt versetzt gezeichnet und die unterste Zeile abgeschnitten. Die Dateigröße ändert sich dabei kaum — gemessen unter 5 % in beide Richtungen. Was das Modul nicht ausgleichen kann: Ein Bild, das genau auf seine Anzeigebreite verkleinert wird, hat keine Pixelreserve und wird auf einem hochauflösenden Bildschirm wieder hochgerechnet; wer es dort scharf braucht, wählt eine größere Breite als die Anzeigefläche ([#1434](https://github.com/iqb-berlin/verona-modules-aspect/issues/1434))
- Zahlenfelder, deren Wert erst beim Verlassen übernommen wird, übernehmen ihn jetzt auch, wenn er über die kleinen Pfeile am Feld verändert wurde: Zeilen- und Spaltenanzahl von Tabelle und Abschnitt, die Felder für Zeilenhöhen, Spaltenbreiten und Ränder sowie die Anzahl der Antworten im Assistenten. Bisher änderte sich nur die Zahl im Feld; in Firefox wurde sie gar nicht übernommen, weil dort der Klick auf die Pfeile den Schreibfokus nicht in das Feld setzt und die Übernahme auf das Verlassen des Feldes wartete ([#1433](https://github.com/iqb-berlin/verona-modules-aspect/issues/1433))
- Texteingabe in Dialogen: Der Editor wächst nicht mehr mit jeder Zeile über den Dialog hinaus. Der Textbereich hält jetzt seine Höhe und scrollt, sodass Werkzeugleiste und die Felder darunter erreichbar bleiben. Der Dialog "Ablegelistenoption anpassen" öffnet außerdem breit genug, dass die Werkzeugleiste vollständig sichtbar ist ([#1347](https://github.com/iqb-berlin/verona-modules-aspect/issues/1347))
- Absatzabstand: Der Abstand lässt sich wieder einstellen. Bisher erschien stattdessen eine Fehlermeldung und der Abstand blieb, wie er war — bei einem Absatz, in dem der Cursor steht, ebenso wie bei einer Auswahl über mehrere ([#909](https://github.com/iqb-berlin/verona-modules-aspect/issues/909))
- Die Quellenangabe, die der Assistent für einen GeoGebra-Abschnitt einfügt, endet jetzt mit einem Punkt: "Erstellt mit GeoGebra, https://www.geogebra.org/ (es gelten die GeoGebra-Lizenzbedingungen)." ([#1365](https://github.com/iqb-berlin/verona-modules-aspect/issues/1365))

## 3.0.0
### Neue Funktionen
- Neuer Dialog zum Upload von Bildern
  - Ein Bild kann beim Hochladen automatisch verkleinert werden, um die Dateigröße zu senken
  - Breite und Höhe sind fest gekoppelt: Die eine Angabe rechnet die andere mit, das Seitenverhältnis bleibt immer erhalten. Beide Felder zeigen von Anfang an die Größe, mit der das Bild eingefügt wird
  - Das Bild wird auch dann nach WebP umgewandelt, wenn die Maße unverändert bleiben — allein das Format spart Dateigröße
- Eingabefeld, Eingabebereich (auch in Tabellen und im Lückentext)
  - Neue Eigenschaft "Textausrichtung" (linksbündig, zentriert, rechtsbündig) für den eingegebenen Text
- Tabelle
  - Neue optionale Kopfzeile: je Spalte ein Text mit einstellbarer Ausrichtung (linksbündig, zentriert, rechtsbündig); Bearbeitung im Dialog "Elemente anpassen", dort können auch weitere Kopfzeilen hinzugefügt und entfernt werden
  - Neue Eigenschaft "Haftende Kopfzeile" (fixiert die Kopfzeile beim Scrollen)
- Lückentext
  - Der neue Knopf "Klappliste" im Texteditor fügt eine Klappliste als Lücke ein — neben den bisherigen Lückentypen Eingabefeld, Ablegeliste, Optionsfeld, Kontrollkästchen und Knopf. Ihre Optionen und die Vorbelegung werden wie bei einer freistehenden Klappliste im Eigenschaftenbereich eingestellt
- Tooltip (Text und Knopf)
  - Der Tooltip-Text kann jetzt formatiert werden (Fett, Kursiv, Unterstrichen, Hoch-/Tiefstellung, Schrift- und Hintergrundfarbe, Sonderzeichen); der Dialog enthält dafür den reduzierten Texteditor
  - Der Tooltip eines Knopfes wird über die neue Schaltfläche "Tooltip bearbeiten" im Eigenschaftenbereich im selben Dialog bearbeitet (Text, Position und Löschen)
- Neue Elementgruppe "Widgets" im Werkzeugkasten
  - Neues Element "Periodensystem": einstellbar sind die angezeigten Informationen (Ordnungszahlen, Elektronegativität, mittlere relative Atommasse), das Schließen bei Auswahl und die maximale Anzahl der Auswahlen
  - Neues Element "Molekül-Editor": einstellbar ist die Darstellungsart (Valenzstrichformel oder Elektronenformel)
- Optionsfelder, Kontrollkästchen
  - Neue Eigenschaft "Vertikale Knopfausrichtung": "an der ersten Zeile" (Voreinstellung, bisheriges Verhalten) oder "zentriert" (Knopf in der Mitte der gesamten Beschriftung). Die Optionentabelle hat diese Einstellung schon je Zeile

### Änderungen
- Element-IDs dürfen jetzt beliebig lang sein; die Begrenzung auf 20 Zeichen ist entfallen. Die übrigen Regeln (Buchstaben, Ziffern, Unterstrich und Bindestrich, keine Leerzeichen) gelten unverändert
- Diese Regeln werden jetzt überall geprüft, wo eine ID oder ein Alias eingegeben wird — auch bei Zustandsvariablen, den Ziehelementen einer Ablegeliste, den Zeilen der Optionentabelle und den verfolgten Variablen eines Geometrie-Elements. Eine unerlaubte Eingabe wird nicht übernommen, und der Editor nennt die erlaubten Zeichen. Bringt eine geladene Aufgabe unerlaubte Namen mit, nennt ein Hinweis sie: Für die Kodierung stehen diese Variablen nicht zur Verfügung
- Drei Einstellungen sind aus dem Eigenschaftenbereich entfernt, weil sie nie eine Wirkung hatten: "Beschriftung" bei Bildbereichen (der eingegebene Text erschien nirgends), die Hintergrundfarbe bei "Optionsfelder mit Bild" (dort wirken nur die Schrift-Einstellungen) und im Expertenmodus "Knopf zum Leeren anzeigen" beim Eingabefeld im Lückentext (einen solchen Knopf hat es nie gezeigt). An vorhandenen Aufgaben ändert sich dadurch nichts
- Sind Elemente unterschiedlichen Typs gemeinsam markiert, bietet der Eigenschaftenbereich nur noch Einstellungen an, die alle von ihnen haben. Bisher konnte eine Einstellung erscheinen, die nur zu einem der markierten Elemente gehörte — und nur dort wirkte. Bei Knopf und Auslöser gemeinsam gibt es deshalb keine Aktionsauswahl mehr: Die beiden haben verschiedene Aktionen
- Assistent "Geometrie": Der erzeugte Quellenhinweis nennt nur noch GeoGebra samt Lizenzbedingungen, der IQB-Teil entfällt
- Formelfeld
  - Die Vorbelegung lässt sich als Formel oder als LaTeX-Quelltext eingeben; ein Knopf schaltet zwischen beiden Ansichten um
- Texteditor
  - Beim Einfügen und Ablegen (Drag & Drop) von Text wird keine Formatierung mehr übernommen; mehrzeilige Inhalte werden in einzelne Absätze aufgeteilt

### Fehlerbehebungen
- IDs und Aliase: Behebt Fehler bei der Vergabe, insbesondere beim Duplizieren und beim Einfügen von Abschnitten. Die ID eines gelöschten Elements lässt sich wieder vergeben — auch die von Elementen in einem Lückentext, einer Tabelle oder einer Optionentabelle und die eines Abschnitts, dessen Einfügen man abgelehnt hat; bisher galt sie bis zum Neuladen als belegt. Zustandsvariablen können nicht mehr die ID oder den Alias eines Elements bekommen
- Aufgabenwechsel im Studio: Beim schnellen Wechsel zwischen Aufgaben erscheint keine Fehlermeldung über doppelte IDs mehr. Ein Hinweis oder eine Rückfrage, die beim Wechsel noch offen steht, wird mit der alten Aufgabe verworfen und kann die neue nicht mehr verändern. Und verwirft man eine Aufgabe, die noch nie einen Inhalt hatte, erscheint kein Fehlerdialog mehr
- Auswahl: Gelöschte Elemente sind nicht mehr ausgewählt, auch nicht die eines gelöschten Lückentexts oder einer Tabelle. Bisher bot der Eigenschaftenbereich weiter deren Einstellungen an: Wer dort etwas änderte, änderte nichts mehr, die Aufgabe galt aber als bearbeitet
- Löschen: Die Entf-Taste löscht kein ausgewähltes Element innerhalb eines Lückentexts oder einer Tabelle mehr — solche Elemente werden weiterhin im Bearbeitungsdialog des Lückentexts bzw. der Tabelle entfernt. Ist eines davon mitmarkiert, ist Löschen gesperrt, unabhängig von der Reihenfolge der Klicks; im Übersichtsdialog ist die Schaltfläche in diesen Zeilen ebenfalls gesperrt und ein Hinweis sagt, warum
- Abschnitt einfügen: Der eingefügte Abschnitt ist ausgewählt, auch beim Ersetzen. Ist der bestehende Abschnitt leer, wird nicht mehr nachgefragt; lehnt man die Rückfrage ab, sagt ein Hinweis, dass der einzufügende Abschnitt verworfen wurde
- Übersichtsdialog: Löscht man eine angekreuzte Zeile, ist sie auch aus der Auswahl heraus. Eine anschließende "Mehrfachänderung" wirkte bisher noch auf das gelöschte Element
- Elementliste: Das Überfahren der Zeile einer Optionentabelle oder einer Tabellenzelle löst keinen Fehler mehr aus; solche Zeilen sind jetzt sichtbar gesperrt und eingerückt. Eine Hervorhebung auf der Arbeitsfläche bleibt nicht mehr stehen, wenn die Liste geschlossen wird
- Ausrichtung: Die vier Knöpfe richten mehrere markierte Elemente jetzt tatsächlich aneinander aus (links, rechts, oben, unten). Bisher bewirkte ein Klick nichts
- Elementinteraktion: Der Schalter wirkt jetzt auch innerhalb von Lückentext und Tabelle — ein Klick dorthin wählt das Element aus, statt in das Eingabefeld zu springen. In statisch positionierten Abschnitten ist die Auswahl am gestrichelten Rahmen zu erkennen
- Seiten: "Seitenumbruch entfernen" ist auf der ersten regulären Seite gesperrt, solange es eine dauerhaft sichtbare Seite gibt — bisher verschwand die Seite dabei in der dauerhaft sichtbaren, und ihre Abschnitte standen von da an neben jeder Seite. "Seitenumbruch ab gewähltem Abschnitt" ist nur bedienbar, wenn der gewählte Abschnitt auf dieser Seite liegt; der Knopf einer anderen Seite legte bisher eine Seite ohne Abschnitte an. Die Seitenliste zeigt die Vorschau des Navigationsknopfes zur nächsten Unit auch dann auf der letzten Seite, wenn es eine dauerhaft sichtbare Seite gibt
- Datei-Import: Schlägt das Laden der Datei fehl (Bild, Audio, Video, Bildbereiche, Geometrie), wird kein Element angelegt und eine Meldung gezeigt. Bisher entstand ein Element ohne Datei, das erst gelöscht werden musste
- Duplizieren: Kopie und Original sind jetzt vollständig voneinander unabhängig. Bearbeitete man in der Kopie z. B. die Optionsliste einer Klappliste, änderte sich bisher unbemerkt auch das Original — und rückgängig machen ließ sich das nicht. Die Ziehelemente einer duplizierten Ablegeliste bekommen wieder eigene IDs
- Ältere Aufgaben werden beim Laden vollständiger übernommen: Die Größen von Elementen in Tabellen, Optionentabellen und Lückentexten bleiben erhalten, ebenso die Einstellungen der Medien-Elemente und ihre Abstände
- Beschriftungen (Ablegeliste, Optionentabelle, Bildoptionen): Was zusammen eine Zeile bildet — Text mit einer Formel, mit Hoch- oder Tiefstellung, mit einem Bild —, bleibt in einer Zeile; bisher stand jeder Teil in einer eigenen ("15 cm²" wurde zweizeilig). Die Beschriftung eines gestreckten Ziehelements steht in der Mitte statt an seinem oberen Rand
- Tabelle
  - Der Fokusrahmen von Texteingaben bleibt innerhalb der Zelle
  - Kontrollkästchen zeigen auf der Arbeitsfläche die im Eigenschaftenbereich eingestellte Vorbelegung
  - Der Dialog "Elemente anpassen" arbeitet auf einer Kopie: "Abbrechen" nimmt jetzt zurück, was darin geändert wurde — eine entfernte Zelle war bisher sofort weg, eine hinzugefügte blieb stehen
- Assistenten
  - Nach dem Einfügen einer zweiseitigen Abschnittsvorlage ist ein Element der eingefügten Vorlage ausgewählt, nicht eines aus dem Abschnitt darunter
  - In der Variante "Sortieren" wird die eingegebene Überschrift der Elementliste jetzt angelegt
  - Im französischen Stimulus "E-Mail" steht vor den Doppelpunkten ein schmales geschütztes Leerzeichen
- Formelfeld, Formelbereich: Lange Eingaben ohne Leerzeichen vergrößern das Element auf der Arbeitsfläche nicht mehr über den Abschnittsrand hinaus
- Zahlenfelder: Eine unerlaubte oder geleerte Eingabe wird nicht mehr gespeichert — das Feld zeigt beim Verlassen wieder den gespeicherten Wert, dazu erscheint der Hinweis "Eingabe ungültig". Das gilt im Eigenschaftenbereich, im Seiten- und Abschnittsmenü, in den Dialogen und in den Assistenten, und beim Bestätigen mit Enter genauso wie beim Verlassen des Feldes; bisher gingen dabei Zeilen, Spalten oder Antwortfelder samt ihrem Inhalt verloren. Wo ein leeres Feld etwas bedeutet (Ober- und Untergrenzen), bleibt es erlaubt. "Zeilenspanne" und "Spaltenspanne" nehmen keine 0 mehr an, und "Stärke" im Bereich "Rahmen" setzt nicht mehr den Radius zurück
- Voreinstellungen neuer Elemente: Werte, die gegenüber der Version 2.12.5 verlorengegangen waren, sind wiederhergestellt — unter anderem die Bildschirmtastatur der Eingabefelder, die Maße von Optionsfeldern, Audio-Element und Lückentext-Feldern, der untere Abstand einer neuen Tabelle sowie die Zeilenhöhe des Schiebereglers, deren Beschriftungen sich überlappten. Bereits gespeicherte Aufgaben behalten ihre Werte. Beim Schieberegler sind "Balken-Darstellung" und "Werteanzeige am Griff" wieder ausgeschaltet; in den 3.0.0-Betas waren sie versehentlich an
- Mehrfachauswahl
  - Unterschiedliche Werte sind jetzt erkennbar: Betroffene Felder tragen den Hinweis "Werte unterschiedlich" statt leer zu erscheinen — Zahlen-, Text-, Farb- und Auswahlfelder, die Maßangaben samt Einheit und die Vorbelegung
  - Sechs Felder verschwanden bei unterschiedlichen Werten ganz und ließen sich damit nicht gemeinsam bearbeiten (u. a. "Anzahl der Spalten", "Ausrichtung", "Verbundene Ablagelisten"); sie lassen sich jetzt für die ganze Auswahl setzen
  - Bei Grenzen (Mindest- und Maximalbreite, Mindest- und Maximalhöhe, "Elemente je Zeile begrenzen", Vorbelegung des Schiebereglers) ist zu erkennen, ob es keine Grenze gibt oder verschiedene. Das Feld ist sofort bedienbar; bisher musste man erst das Kästchen anhaken, was die vorhandenen Werte mit einem Standardwert überschrieb
  - Medienelemente mit unterschiedlichen Dateien lassen sich wieder gemeinsam austauschen
  - Am Größengriff wächst oder schrumpft jedes Element um denselben Betrag, statt die Größe des gezogenen Elements zu übernehmen — ein Bild wurde so schon auf die Größe eines kleinen Rahmens gestaucht, und der Editor kennt kein Rückgängig
  - Bei unterschiedlichen Optionslisten wird die Vorbelegung nicht mehr angeboten, und "Medienquelle ändern" nicht bei Elementen unterschiedlichen Typs — ein Klick darauf löschte dort Bild und Dateiname bei allen markierten Elementen. Behoben ist auch, dass der Eigenschaftenbereich nach einer solchen Markierung die Werte der zuvor markierten Elemente zeigte und beim Bearbeiten auf die neuen schrieb
- Fehlerdialog "Unerwarteter Fehler": Ein Fehler, der beim Aufbau der Arbeitsfläche immer wieder auftritt, öffnete den Dialog endlos neu — der Editor war nicht mehr bedienbar und die Aufgabe nicht mehr zu speichern. Jeder Fehler wird jetzt höchstens einmal je geladener Aufgabe gemeldet
- Duplizieren, Verschieben und die Positionsfelder wirken auf den Abschnitt, in dem das ausgewählte Element liegt. Bisher konnten sie einen anderen treffen: Ein Duplikat landete im falschen Abschnitt, und der Eigenschaftenbereich zeigte Rasterfelder für ein Element, das gar nicht in einem Raster liegt
- Entfernt man in einem Text oder Lückentext etwas, worauf andere Elemente verweisen, fragt der Editor nach — nach dem Bestätigen wird die Änderung jetzt auch gespeichert. Bisher konnte sie beim nächsten Speichern wieder verschwinden
- Ein Element, das ein Assistent oder eine Abschnittsvorlage anlegt, behält die Voreinstellungen, die die Vorlage nicht selbst festlegt — Größe und Position eingeschlossen

## 2.12.4
### Fehlerbehebungen 
- Eingabefeld
  - Unterbindet, dass konfigurierte Muster zur Validierung anderer Eingabefelder übernommen werden
## 2.12.1
### Fehlerbehebungen
- Dialog: Elementliste
  - Korrigiert Fehler beim Speichern der Änderungen

## 2.12.0
### Änderungen
- Medienoptionen
  - Überarbeitet die Zuordnung und Sortierung der Einstellungsoptionen
- Eingabehilfe & Tastatur
  - Überarbeitet die Darstellung der Einstellungsoptionen

## 2.11.3
### Fehlerbehebungen
- Dialog: Elementliste
  - Korrigiert Fehler beim Speichern der Änderungen

## 2.11.1
### Änderungen
- Fehlerberichterstattung
  - Die Versionsnummer des Editors wird in den Fehlerbericht übernommen 

### Fehlerbehebungen
- Elementliste
  - Entfernt die Auswahlmöglichkeit der angezeigten Verbundkinder per Klick. Verbundkinder müssen über den Umweg der Auswahl ihrer Elternelemente ausgewählt werden.

## 2.11.0
### Neue Funktionen
- Neuer Dialog: Elementliste
  - Hier werden alle Elemente der Unit tabellarisch aufgelistet. Es kann nach Abschnitten und Seiten gefiltert werden. IDs einzelner Elemente können geändert werden und es kann die Einstellung "Relevant für 'Presentation Complete'" für mehrere Elemente gemeinsam angepasst werden.
- Eingabefeld
  - Muster wird validiert
### Änderungen
- Eingabefeld/Eingabereich
  - Entfernt Option "Tastatursymbol anzeigen"
- Audio/Video
  - Entfernt Option "Autostart" und "Autostart Verzögerung"
- Elementliste von Abschnitten zeigt auch Verbundkinder an
- TextEditor
  - Beim Einfügen von Text aus der Zwischenablage wird die Formatrierung nicht übernommen.
- Verbesserte Fehlerberichterstattung
  - Fehler können per E-Mail oder via GitHub gemeldet werden.
- Assistent "Rechenkästchen"
  - Tooltiptext angepasst
- Optionsfelder mit Bild
  - Schriftgröße der Beschriftung kann eingestellt werden.
### Fehlerbehebungen
- Medienoptionen von duplizierten Medienelementen repariert

## 2.10.1
### Fehlerbehebungen
- Schriftgröße in Textelementen wird, wenn unverändert, als "Standard" angezeigt und kann auf Standard zurückgestellt werden.
  Das soll Verdeutlichen, dass die allgemeine Schriftgröße des Elements verwendet wird (Tab Gestaltung). Durch das Einstellen von Standard kann man die allgemeine Einstellung wieder greifen lassen, was vorher nicht ging, sobald man einmal die Größe verändert hatte.
- Assistent "Stimulus - Instruktion und Hörtext getrennt": Textformat und Inhalt korrigiert

## 2.10.0
### Änderungen
- Die Fläche zur Anzeige eines Hinweises bei Audio-/Video-Elementen wird nur dargestellt, wenn ein Hinweis eingetragen wird

## 2.9.3
### Fehlerbehebungen
- Abschnittsnummerierung
  - Behebt Darstellungsfehler der Option "vertikale Ausrichtung"

## 2.9.2
### Änderungen
- Markierassistent: Generierte Texte von Knopf auf Symbol geändert.
### Fehlerbehebungen
- Liest den Wert von "Navigationsknopf zur nächsten Unit anfügen" korrekt ein.
- Liest den Wert der Ausrichtung der Abschnittsnummerierung korrekt ein.
- Es können keine doppelten Aliase mehr vergeben werden bei verschiedenen Elementtypen

## 2.9.0
### Neue Funktionen
- Kontrollkästchen:
  - Können jetzt mit Bildern versehen werden. Dadurch ändert sich automatisch die Anordnung auf vertikal. Außerdem kann auf das Bild geklickt werden, um eine Auswahl vorzunehmen. Wenn einmal auf Bilder umgeschaltet wurde, gibt es keinen Weg zurück zu Texten. Dafür müsste ein neues Element angelegt werden.
- Texteditor:
  - Die Schaltflächen der Editoroptionen (sind an den meisten Stellen versteckt und) können ein- und ausgeklappt werden.
  - Neues Feature: Wortzähler
    - Wird beim Bearbeiten von normalen Textelementen angezeigt
  - Neues Feature: horizontale Linie
    - 2 Varianten: ganze Breite oder 20% der Textbreite
- Assistenten:
  - Überarbeitete Anordnung: Einige Assisten wurden in einen Dialog zusammengefasst, z.B. MC. Die Auswahl der konketen Variante wurde überarbeitet und passiert jetzt über einfache Knöpfe.
  - Aussehen der Dialog überarbeitet
  - Neue Assistenten: Stimulus Email, Stimulus Mobiltelefon, Kontrollkästchen, Aufgabenidee
  Die Stimulusassistenten funktionieren anders als alle anderen und bieten keine Eingabemöglichkeiten für alle Felder an. Sie fragen lediglich die Sprache ab und generieren dann den Abschnitt mit Platzhalten, die dann geändert werden müssen. Das bietet den Vorteil, dass man direkt sieht welchen Teil der Vorlage man bearbeitet.
  - MC kann zusätzlich ein Begründungsfeld anhängen
  - Drag and Drop:
    - verwendet überall wo es sinnvoll ist die neue Platzhaltereinstellung. Nicht bei Bildern.
    - Neue Variante: 2-seitig. Funktioniert ähnlich der 1-seitigen Variante, aber hat einige weitere Anordnungsoptionen und kann Bilder verwenden.
  - Markieren hat 2 Varianten: "Wortweise Markieren" und "Bereichsweise Markieren"
  - Markieren kann nun ein bestehendes Textelement referenzieren und das generierte Markierungselement wird automatisch am Text hinterlegt.
  - Antwortfelder können zusätzlich zur Nummerierung Texte enthalten. Außerdem können Mathe-Eingabefelder verwendet werden.
### Änderungen
- Anfändermodus: Maximalbreite für Ablegelisten einstellbar
### Fehlerbehebungen
- Export von Abschnitten enthält weniger unnötige Daten
- Formelfeld ist standardmäßig nicht interagierbar

## 2.8.0
### Änderungen
- Ablegelisten - Ausrichtung:
  - "Dynamisch zentriert" heißt jetzt "horizontal zentriert"
  - "horizontal" heißt jetzt "horizontal linksbündig"
- kleinere Verbesserungen im Layout, sodass es weniger unnötige Scrollbars, Zeilenumbrüche und überfließende Bilder in Chromium-Browsern gibt


## 2.7.0
### Neue Funktionen
- Elemente, die keine auswertbaren Werte annehmen können, erscheinen nun in der Liste der Variablen für die Kodierung mit dem type "no-value".
  Dies gilt auch für Zustandsvariablen.

## 2.6.3
### Fehlerbehebungen
- Korrigiert beim Upgrade von Aufgaben das initiale Setzen des Alias von Drag-and-Drop-Optionen

## 2.6.0
### Neue Funktionen
- Alternativer Ansichtsmodus:
  - kann über das Optionsmenu in der oberen rechten Ecke eingestellt werden
  - alle Seiten werden untereinander anzeigt
  - Funktion um Seiten am gewählten Abschnitt einzufügen
  - Funktion um Seite zu entfernen und enthaltene Abschnitte in die vorhergehende zu integrieren
- Bild-, Audio-, Video- und Geogebra-Elemente zeigen im Eigenschaftsfenster den ursprünglichen Dateinamen an, aus denen ihr Inhalt kopiert wurde.
- Elemente werden hervorgehoben bei Berührung in der Elementliste des Abschnitts
- in Texte und andere Elemente mit erweiterten Textoptionen (RichText) können Formeln eingefügt werden. Akzeptiert Latex-Notation.
- Unerwartete Fehler erscheinen als Meldung. Die Meldung enthält Details zur Fehlerursache, die  kopiert und zum Anreichern von Bug-Reports verwendet werden können.

### Änderungen
- Lückentext: Standardwert für Zeilenhöhe auf 180 gesetzt (vorher 150)
- Tabelle:
  - Tabellendialog benutzt feste Maße für die Vorschautabelle (300px Spaltenbreite, 250px Zeilenhöhe)
  - Reduktion von Zeilen-oder Spaltenanzahl wird unterbunden, wenn dadurch Elemente verschwinden würden. Elemente müssen erst manuell gelöscht werden. Eine entsprechende Warnung wird angezeigt.
- Assistent "Stimulus: Audio":
  - Variante mit 2 Audios setzt "Abspielbar nach" des zweiten Audios auf das erste Audio
  - mit einem Textfeld für die Quelle erweitert
  - automatisch ersteller Text auf französisch verwendet Apostroph statt Hochkomma
- Optionentabelle: "Haftende Kopfzeile" wird im einfachen Modus ausgeblendet

### Fehlerbehebungen
- IDs werden beim Einfügen kopierter Abschnitte registriert
- Abschnittsnummerierung wird korrekt eingelesen beim Laden einer Unit
- Leer gelassene Felder in Assistenten produzieren keine Standardwerte mehr (z.B. Beschriftung)
- Eigenschaften für Texte ohne Inhalt werden angezeigt
- Elemente Tabellendialog fließen nicht mehr über Zellenberenzung
- IDs gelöschter Lückentextelemente werden wieder freigegeben
- Löschen einer Seite, wenn keine weitere existiert wird unterbunden ebenso wie das Löschen der einzigen nicht dauerhaften Seite


## 2.5.0
### Neue Funktionen
- Assistenten
  - Mit Assistenten können Elementgruppen vorkonfiguriert als Abschnitt eingefügt werden. Es werden lediglich die nötigsten Einstellungen ermöglicht.
  - Assistenten in Kombination mit dem eingeschränkten Editier-Modus sollen fehlerhaft (im Sinne der IQB-Empfehlungen) konfigurierte Abschnitte verhindern.
- Expertenmodus
  - Über die Verona-Schnittstelle (Studio -> Editor) kann der Editor angewiesen werden eingeschränkte Editierrechte zu verwenden. In diesem Modus können viele Elemente und Einstellungen nicht verwendet werden.
- Neues Element: Tabelle
  - Funktioniert ähnlich wie ein Lückentext: Elemente werden in einem Dialog festgelegt, können dann als Sub-Elemente selektiert und angepasst, aber nicht re-positioniert werden.
  - Das Raster der Tabelle kann ähnlich wie Seitenabschnittsraster angepasst werden, allerdings muss die Rastergröße (Zeilen, Spalten) explizit definiert werden.
- Neue Elementgruppe: "Verbund" mit den Elementen Tabelle und Lückentext
- Dialog "Seitenabschnitt einfügen" überarbeitet und mit neuen Funktionen erweitert.
  - Es kann nun ein vorher kopierter Abschnitt direkt eingefügt werden, auch wenn er sich nicht mehr in der Zwischenablage befindet. Dies funktioniert nur innerhalb einer Bearbeitungssitzung und nur innerhalb der selben Aufgabe.
  - Der ausgewählte Abschnitt wird standardmäßig nicht mehr ersetzt (außer er ist leer), sondern der neue Abschnitt unterhalb eingefügt. Der Modus kann ausgewählt werden.

## Änderungen
- Neu angelegte Elemente bekommen Rasterkoordinaten (auch sie nicht direkt in eine Rasterspalte gelegt wurden). Die Element werden in der ersten Spalte zeilenweise angelegt.
- Zeilen-Spalten-Reihenfolge bei Rasterkonfiguration korrigiert ("Zeile zuerst, Spalte später")
- Einige Texteigenschaften (z.B. Beschriftung) können in Eingabebereichen definiert werden. Das sollte die Arbeit mit längeren Texten vereinfachen.
- Seitenmenu überarbeitet (Gruppierung, keine erscheinenden Eingaben etc.)
- Elemente können direkt in Raster-Zellen gelegt werden, in denen sich bereits ein Rahmen-Element befindet
- Optionsfelder in Lückentexten: Auswahl von 'Gewählte Option durchstreichen' setzt die Selektionsfarbe auf transparent
- Standardwerte:
  - Seitenabschnitte haben nicht mehr 2 Spalten als Standardwert (bei festen Spaltenbreiten)
  - Text: Farbauswahl-Popup nicht mehr standardmäßig eingeschaltet
  - Eingabefeld, Eingabebereich: Eingabehilfen standardmäßig eingeschaltet
  - Eingabebereich: dynamische Zeilen und 135 Zeichen eingeschaltet
  - Lückentext: Abstand unten 35px
  - Bild, Audio, Video:
    - Abstand unten 15px
  - Audio, Video:
    - Minimale Lautstärke: 0,2
    - Aufforderungstext zum Starten: "Bitte starten"
    - Verzögerung Aufforderungstext (ms): 5000
    - Maximale Anzahl der Durchläufe: 1
  - Text: Abstand unten 10px
  - Ablegelisten in Lückentexten: Nur-ein-Element, Verdrängen und Hervorhebung eingeschaltet
  - Optionsfelder in Lückentexten: Selektionsfarbe #c9e0e0
  - Geometrie: "Bewegen und Zoom", "Zoom-Knöpfe anzeigen" und "Vollbild-Knopf anzeigen" ausgeschaltet
- Kleinere Oberflächenänderungen (zur Verbesserung von Übersicht und Verständnis):
  - Gruppiering von Element-Eigenschaften, z.B. Eingabehilfeoptionen
  - mehr Hinweise via Tooltip
  - Elementlisten (an verschiedenen Stellen) zeigen zusätzlich noch Bezeichner und Icons neben der ID
  - kleine Verbesserungen von Layout, Schrift, Farbe und Formulierungen

### Fehlerbehebungen
- IDs von Elementen auf gelöschten Seiten werden freigegeben
- Z-Indizes werden bei der Darstellung und Auswahl von Elementen beachtet (Verdeckte Elemente können weiterhin über die Elementliste des Seitenabschnitts gefunden und ausgewählt werden.)
- Rahmen: Hat jetzt korrekt -1 als z-Index-Standardwert
- Ablegelisten, Optionsfelder in Lückentexten, Eingabefelder in Lückentexten haben die nutzlose Eigenschaft "Beschriftung" nicht mehr.
- Duplizierte Optionsfelder haben neue Optionsreferenzen (verändert nicht mehr das Original, wenn man an der Kopie Optionen editiert)
- Ausgewählte Seite und Seitenabschnitt werden bei Laden einer Unit zurückgesetzt. Dadurch sollte es nicht mehr zu Fällen kommen, in denen man auf eine nicht-existente Seite gerät beim Wechseln, Verwerfen o.Ä. von Units im Studio.
- Rechenkästchen: Termeingaben ausgehend von leeren Feldern übertragen sich nicht mehr auf das nächste Feld

## 2.4.6
### Änderungen
- kleine Gestaltungsverbesserungen bei Textelementeigenschaften und an der Bildvorschau in Dialogen


## 2.4.4
### Änderungen
- Texteditor:
  - Ändert die Voreinstellung der Farbe zur Hervorhebung von Bereichen
  - Ändert Tooltip zu "Bereich hervorheben"


## 2.4.2
### Fehlerbehebungen
- Korrigiert die Anzeige der Vorbelegung für Klapplisten und Optionsfelder im Eigenschaftenbereich


## 2.4.1
### Änderungen
- Fügt in den Medienoptionen den Hinweis hinzu, dass die Lautstärkeregelung nicht auf iPads funktioniert
- Ablegeliste:
  - Ursprungsliste wird nicht mehr als valide Zielliste hervorgehoben (außer bei Sortierlisten)

### Fehlerbehebungen
- Eingabefeld & Eingabebereich:
  - Korrigiert den Bereich der Hintergrundfarbe (bei entfernter Beschriftung)
- Ablegeliste
  - Listen mit nur einem erlaubten, aber ersetzbaren Element, bei denen das zu ersetzende
    Element bereits in seiner Ursprungsliste liegt, können nicht mehr mit weiteren
    Elementen befüllt werden.
  - Listen in die Elemente verdrängt wurden, die aber nicht mit der Ursprungsliste
    des Dragvorgangs verbunden sind, werden korrekt aktualisiert.
- Lückentext:
  - Ablegelisten innerhalb von Lückentexten können nicht mehr dupliziert oder gelöscht
    werden (Knöpfe sind deaktiviert)
  - IDs von Ablegelistenoptionen werden beim Einfügen registriert und können nicht mehr
    zu doppelten IDs führen
  - IDs von Ablegelistenoptionen werden beim Duplizieren korrekt neu vergeben und
    können nicht mehr zu doppelten IDs führen


## 2.4.0
### Neue Funktionen
- Rechenkästchen:
    - Tastatur und Eingabehilfe (Ziffern / Ziffern & Basis-Operatoren / Ziffern & Operatoren & '=') können hinzugefügt werden
    - Pfeiltastennavigation zwischen den einzelnen Kästchen ist möglich
- Ablegeliste:
  -  ID der Optionen wird im Eigenschaftenbereich angezeigt
  -  Knopf zum Verbinden aller verfügbaren Ablegelisten
- Neues Element: Auslöser
  - Element ist nur im Editor sichtbar
  - Eingestellte Aktion wird bei der Ankunft des unsichtbaren Elements im Bildbereich des Browsers ausgelöst
- Auf mobilen Geräten kann bei Eingabehilfen das zusätzliche Einblenden der Betriebssystem-Tastatur ausgeschaltet werden

### Fehlerbehebungen
- Legt für Kinderelemente von Optionstabellen und Lückentexten beim Einfügen von kopierten Abschnitten neue IDs an. verhindert damit den Fehler "Doppelte Ids"
- Korrigiert die Vorauswahl bei Optionstabellen
- Hintergrundfarbe von Eingabefeldern verdeckt nicht länger den eingegebenen Text
- Korrigiert bei doppelter Eingabe die Darstellung von Rechenzeichen bei Rechenkästchen

### Änderungen
- Die voreingestellte Schriftfarbe im Text-Editors ist schwarz
- Überarbeitung des Optionsdialogs für Ablegelisten


## 2.3.0
### Neue Funktionen
- Geometrie: Es können nun Variablen der Aufgabe ausgewählt werden, welche in den Ergebnisdaten
  gesondert ausgewiesen werden.
- Rechenkästchen:
  - neue Operation: "variables Layout". Mit dieser Einstellung wird keine Rechenoperation vorgegeben.
    Weitere Einstellungen sind via Menu auswählbar.
  - Die untere Hilfszeile kann analog zu Term- und Ergebniszeilen vorbelegt werden
### Fehlerbehebungen
- Zeigt HTML-Formatierungen der Optionen von Klapplisten korrekt an

## 2.2.1
### Fehlerbehebungen
- Rechenkästchen: Fehlende Helferzeilen bei Addition und Subtraktion hinzugefügt
- Rechenkästchen: Minuend statt Subtrahend durchstreichbar
- Lückentext: Eingabefeld hat den gleichen Font wie alle Elemente drumherum (NunitoSans)
- Lückentext: Als durchgestrichen formatierter Text erscheint jetzt als solcher

## 2.2.0
### Neue Funktionen
- Rechenkästchen: Nachbildung von schriftlichem Rechnen
  - Einträge können via Doppelklick durchgetrichen werden. Das gilt für Helferzeilen und Minuenden.
  - Terme und das Ergebnis können durch Leerzeichen oder Unterstriche mit editierbaren Lücken versehen werden.
- Formel-Bereich: Eingabebereich mit der Möglichkeit Formeln einzubetten
- Optionentabelle: Neue Gestaltungsoption: Färbung erster Zeile
### Änderungen
- Optionentabelle: Zeilenhöhe bezieht sich nur noch auf die Zeilen und nicht die Überschriften
- Font-Format ausgetauscht
### Fehlerbehebungen
- Optionentabelle: Auswahlelement zur Vorbelegung von Zeilen (Dialog) zeigt nun korrekt den gewählten Wert an
- Eingabefeld: Aussehen 'ausgefüllt' repariert
- Formeleditor: Klammern werden nicht mehr automatisch geschlossen

## 2.1.1
### Änderungen
- Duplizierte Elemente verlieren ihren Wert für Spalte/Zeile (Raster - dynamisches Layout)
  Damit liegen duplizierte Elemente nicht mehr deckungsgleich übereinander.
  (Gilt nicht für Elemente duplizierter Seitenabschnitte.)
- "Zurücksetzen"-Knopf des Geogebra-Elements
  - Position oberhalb des Elements
  - mit Beschriftung "neu anlegen"
  - neues Icon
### Fehlerbehebungen
- Sichtbarkeitseinstellungen duplizierter Abschnitte repariert
  Einstellungen an Kopien werden nicht mehr auf das Ursprungselement angewendet.

## 2.1.0
### Neue Funktionen
- Für die Bedingungen zur Sichtbarkeit von Abschnitten kann nun die
  logische Verknüpfung festgelegt werden: UND / ODER

### Fehlerbehebungen
- Element-IDs gelöschter Abschnitte werden korrekt verfügbar gemacht
  Damit können Abschnitte die kopiert und direkt gelöscht werden, eingefügt werden und
  die IDs bleiben erhalten.
- Klappliste-Element repariert
  Wird nun im Editor angezeigt und ist im Player anklickbar.
- Optionsfelder: Textausrichtung bei mehrzeiligen Optionen orientiert sich wieder an der ersten Zeile
- Optionsfelder mit Bild: Optionen richten sich wieder nach unten aus

## 2.0.2
### Änderungen
- Passt das Einbinden des Symbols für den Radiergummi an die Sicherheitseinstellungen des Testcenters an


## 2.0.1
### Fehlerbehebungen
- Element-IDs eingefügter Abschnitte werden korrekt registriert

## 2.0.0
### Neue Funktionen
- Versionshandhabung
  - keine Unterstützung für Unit-Definitionen, die Editorversionen vor 1.37 erstellt wurden
  - Warnung, wenn alte Unit-Defintion geladen wird.
- Umstellung der Schriftart von Roboto zu Nunito Sans
  Zugehöriges Eigenschaftsfeld entfernt.
- alle Elemente haben haben nun folgende Dimensionseigenschaften:
  - Mindesthöhe
  - Maximalhöhe
  - Mindestbreite
  - Maximalbreite
- Elementabstände haben eine Einheit (Pixel oder Anteile)
- Bildelemente haben einen Alternativtext, der angezeigt wird, wenn das Bild nicht geladen wird
- Optionentabelle: neue Eigenschaft "Haftende Kopfzeile"
  Wenn gesetzt, wandert die Kopfzeile beim Scrollen mit und bleibt immer sichtbar, solange die Tabelle im Sichtbereich ist
- Ablegeoptionen können eine Audioquelle beinhalten
- Knopf:
  - Tooltip kann hinzugefügt werden
  - Randeigenschaften hinzugefügt (ähnlich dem Element "Rahmen")
  - neue Aktion: "Zustandsvariable ändern"
- Text:
  - Textabschnitte können ausgewählt und mit einem Tooltip versehen werden
- Kontrollkästchen:
  - Kann jetzt den Text durchgestrichen darstellen, wenn ausgewählt.
- Lückentext:
  - Kann jetzt Kinder vom Typ Kontrollkästchen beinhalten. Diese werden ohne Kasten dargestellt und
    "Auswahl durchstreichen" ist vorausgewählt.
- Regeln zur Sichtbarkeit von Seitenabschnitten wurden überarbeitet
  - Werte von Zustandsvariablen und Elementen bestimmen die Sichtbarkeit
  - Knopfelemente verändern die Werte von Zustandsvariablen
- alle Elemente haben Eigenschaft "Relevant für 'Presentation Complete'"
- Ersetzt die Einstellung "Tastatur: Französische Sonderzeichen" durch "Tastatur mit Eingabehilfe erweitern"
- Neue Einstellungsmöglichkeit für Eingabebereiche: "Automatischer Höhenanpassung"

### Verbesserungen
- Referenzüberprüfung beim Löschen von Elementen, die mögliche Verweisziele sind
  - Werden entsprechende Elemente (betrifft im Moment: Ablegelisten, Audio/Video und Knöpfe)
    oder Seiten/Seitenabschnitte, die diese beinhalten, gelöscht, wird überprüft, ob auf sie verwiesen wird.
    Wenn das der Fall ist, wird in einem Dialog darauf hingewiesen. Es gibt die Option, die Verweise zu entfernen
    (und damit die verweisenden Elemente evtl. unbrauchbar zu machen) oder abzubrechen. Bei Abbruch wird eine Liste
    der betreffenden Elemente dargestellt, damit manuell korrigiert werden kann.
  - Überprüfung findet auch beim Laden von Units statt. Hier werden fehlerhafte Verweise direkt entfernt.
- Abschnittselemente werden so angelegt/sortiert, dass die Tabulatorreihenfolge
  (bei der Anzeige im Player) sich an der optischen Reihenfolge orientiert
- Element-IDs auf 20 Zeichen limitiert und keine Leerzeichen erlaubt
- Feste Seitenbreite mit 750px als Voreinstellung
- Optionsfeld im Lückentext hat als Voreinstellung 2 Optionen
- Eingabehilfe: "Bearbeitung anderer Zeichen verhindern" ist nicht mehr voreingestellt
- neues Sonderzeichen im TextEditor: geschützter Bindestrich
- Lückentext-Optionsfeld: durchgestrichener Text hat breitere Linie
- Verbesserte Oberflächengestaltung:
  - Seitenabschnittsmenu
  - TextEditor
  - Dialog für Medienelemente
- Als Tooltip gekennzeichnete Bereiche werden im Textbearbeitungsdialog hellgrau hinterlegt
- Zeigt den Zurücksetzenknopf von GGB-Elementen unterhalb des Elements an
- Verhindert in den Einstellungsmöglichkeiten von Elementen das Löschen von Zahlwerten aus Zahleingabefeldern

### Fehlerbehebungen
- Geometrie: customToolbar wird korrekt gespeichert
- Selektionsrahmen für Lückentext-Elemente verbessert
- Behebt Fehler beim Duplizieren von Lückentext-Elementen
- Behebt Fehler beim Laden von GGB-Elementen, die sich nicht auf der ersten Seite einer Unit-Definition befinden

## 1.39.0
### Neue Funktionen
- Das Präfix "aspect" im Dateinamen wird durch "iqb" ersetzt.
  Der aktuelle Editor heißt "iqb-editor-aspect-1.39.0"
- Ändert die Metadaten entsprechend der Verona Interfaces Specification zu Version 4.0


## 1.38.0
### Fehlerbehebungen
- Korrigiert das Setzen der Seitennavigation im Knopfelement

## 1.37.5
- Unterstützt die aktuelle Fehlerbehebung im Player

## 1.37.4
- Unterstützt die aktuelle Fehlerbehebung im Player

## 1.37.3
- Unterstützt die aktuellen Fehlerbehebungen im Player

## 1.37.2
### Verbesserungen
- Erlaubt das Setzen von "Verdrängen erlauben" für Ablegelisten nur in Verbindung mit der Option "Nur ein Element"

## 1.37.1
### Fehlerbehebungen
- Repariert die Indices von gezogenen Drag-and-Drop-Elementen bei dynamisch zentrierter Ausrichtung

## 1.37.0
### Verbesserungen
- Erneute Überarbeitung von Ablegelisten
  - Unterscheidung zwischen Sortierlisten und normalen Ablegelisten existiert nicht mehr.
      Alle Listen lassen Umsortieren zu.
  - Zurücklegen in Listen mit kopierenden Elementen ist nun standardmäßiges, unabänderliches Verhalten.
  - 'Verdrängen erlauben' ist nun eine Einstellung für Listen, anstatt für einzelne Optionen
  - Platzhalter übernehmen die Größe der bewegten Elemente
  - Verbesserte Ausrichtung in Lückentexten

## 1.36.2
- Setzt für Eingabe- und Optionsfelder in Lückentexten den voreingestellten Wert für die Zeilenhöhe auf 100%

## 1.36.1
### Verbesserungen
- Unterstützt neue Darstellungen (s. Player Version 1.29.1)


## 1.36.0
### Neue Funktionen
- Bietet unterschiedliche Startpositionen für schwebende Eingabehilfen an

## 1.35.3
### Verbesserungen
- Ändert Symbol und Tooltip-Namen für Knopf als Lückentextelement
- Erweiterung der Möglichkeiten für hervorzuhebende Textbereiche im TextEditor
  - Die hervorzuhebenden Textbereichen können mit einer Farbe belegt werden
  - Innerhalb eines Textbereichs können weitere Textbereiche mit anderen Farben definiert werden
    - Eine noch tiefere Verschachtelung ist nicht möglich
- Überarbeitet die Variablenliste zur Codierung für Geometrie-, Bildbereiche- und Textelemente

## 1.35.2
### Verbesserungen
- Wendet die Eigenschaft "Schreibgeschützt" auf Formel Elemente an
- Auswahllisten, die nur ein Element zulassen, werden von diesem Element komplett ausgefüllt
- Vereinheitlicht das Verhalten von Kindelementen von Lückentexten bei Änderung ihrer Höhe
  Bei Veränderung des Wertes ändert sich die Höhe aus der Mitte heraus
- Setzt bei allen Kindelementen von Lückentexten die Vorbelegung der Höhe auf 30

## 1.35.1
### Verbesserungen
- Das Aussehen von Formelelementen kann im Eigenschaftsfenster geändert werden

## 1.35.0
### Neue Funktionen
- "Bildbereiche" als neues Element
  Auf einem Hintergrundbild können durch den User ausfüllbare und
  nicht ausfüllbare (schreibgeschützte) "aktive Bereiche" platziert werden.
  Die Bereiche können als Ellipsen, Rechtecke und Dreiecke angelegt werden.
  Ihre Position, Größe, Drehung, Farbe und Rahmenbreite kann eingestellt werden.
  Das Element kann als Pflichtfeld ausgezeichnet werden.
- Neues Element "Formel"
  Ermöglicht Formeleingabe in vergleichbarer Form zu einem Eingabefeld.
  In der Standardeinstellung lassen sich nur Formeln eingeben. Wenn "Eingabemodes änderbar"
  ausgewählt ist, erscheinen Knöpfe über dem Feld und der Eingabemodus kann auf 'Text'
  umgestellt werden. Das Einfügen von Formeln funktioniert nur im Formel-Modus!
  Für die Vorbelegung ist der duale Modus permanent aktiv.
- Knöpfe können nun als Lückentextelemente verwendet werden.
  Sie haben als Vorbelegung die Einstellung "als Hyperlink-Text darstellen".
- "Elementinteraktion erlauben"-Schalter ermöglicht mit Elementen
  bereits im Editor zu interagieren und deren Verhalten zu überprüfen.
  Das kann hinderlich beim Bewegen von Elementen sein und bleibt standardmäßig
  deaktiviert.
  - Dies hat keinen Einfluss auf das Verhalten im Player und wird beim Verlassen
    des Editors zurückgesetzt.
  - Interaktion mit den Elementen hat keinen Einfluss auf deren Vorbelegung. Diese
    ist weiterhin ggf. im Eigenschaftsfenster zu setzen.
- Möglichkeit, die maximale Zeichenanzahl von Eingabefeldern zu begrenzen
- Neue Kontrollelemente im Texteditor
  - Im TextEditor können nun Bereiche markiert werden, die dann im Navigationsknopf
    über die Aktion "Textabschnitt hervorheben" ausgewählt werden können.
  - Bilder können nun zusätzlich in voller Größe, in eigenem Absatz sowie mit rechts
    oder links umlaufendem Text angelegt werden.
- Ermöglicht die Angabe einer Verzögerung (in Millisekunden)
  für Aktivieren von verborgenen Abschnitten
- Runderneuerte Ablegelisten
  - Neuer Schalter "Sortierliste". Sortierlisten ermöglichen das Umsortieren der
    Elemente und haben einen dynamischen Platzhalter.
    Normale Listen haben einen unbewegten, versteckten Platzhalter und die gesamte Liste
    wird farbig markiert beim *mouseover*.
  - Neuer Schalter "Gleiche abgelegte Elemente löschen"
    Ist dieser gesetzt und es wird ein Element mit gleicher ID in das Feld zurückgelegt, so verschwindet dieses.
  - Neuer Schalter für Optionselemente "Verdrängen erlauben"
    Elemente mit gesetztem Schalter werden zurück in ihre Ursprungsliste verschoben, wenn
    ein anderes Element in ihre Liste gezogen wird.
  - "Potentielle Ablagen hervorheben" bezieht sich nun auf alle verbundenen
    Ablegelisten und muss nicht mehr in der Zielliste gesetzt werden.
  - Verbesserte Formatierierung des gezogenen Elements

### Verbesserungen
- Ermöglicht für Eingabebereiche die dynamische Anpassung der Anzahl von Zeilen
  Auf Grundlage der Angabe der erwarteten Zeichen für die Antwort des Users wird
  für das gegebene Seitenformat die Anzahl der Zeilen berechnet.
- Darstellung eines optionalen Tastatursymbols bei Eingabefeldern und -bereichen
- Validierungen ohne Warnmeldungen
  Warnmeldungen können nun ohne Zeichenketten abgespeichert werden.
- Definition eigener Zeichen für die Eingabehilfe
  Durch Auswahl der Option "Eigene Zeichen" öffnet sich ein Textfeld,
  in das die gewünschten Zeichen als ein Wort eingegeben werden können.
- Shortcuts und *Rückgängig machen* im TextEditor re-aktiviert. Das automatische
  Generieren von Listen bleibt deaktiviert.
- GeoGebra-Elemente können nun auch durch Hochladen einer .ggb-Datei angelegt werden.
- Die Erweiterung der Aktionsmöglichkeit eines Navigationsknopfs
  führt zur Umbenennung in "Knopf"
- Zeigt Ladeanimation bei GeoGebra-, Video- und Audioelementen
- Wendet die angegebene Zeilenhöhe bei Optionsfeldern auch auf die Beschriftung an

### Fehlerbehebungen
- "Verbundene Ablegelisten"-Menu öffnet sich beim ersten Click und zeigt immer die
  Anzahl der verbundenen Listen.
- Fehler bei leerer Unit-Definition behoben
- Falls eine Unit-Definition nicht gelesen werden konnte erscheint eine Fehlermeldung
  und der Editor startet mit einer leeren Unit.
  Es soll möglich sein alle (alten) Unit-Definitionen zu laden, andernfalls ist es ein Bug.
  Dieses Verhalten verhindert, dass in diesem Ausnahmefall der Editor in einen unbenutzbaren
  Zustand gerät.
- Felder zur Größenanpassung aus den elementspezifischen Einstellungen entfernt.
- Verhindert die Anzeige von Bildlaufleisten bei Geogebra-Elementen mit fester Größe
- Korrigiert Initialisierungs-Fehler von GeoGebra-Elementen beim wiederholten Laden von
  Aufgaben

## 1.34.0
- Implement GeoGebra applet element
  This needs a base64 representation of a unit.
  CustomToolbar setting as text-field is a temporary solution as a nice UI would
  be rather complicated to implement.
  Reference list of possible values can be found here:
  https://wiki.geogebra.org/en/Reference:Toolbar
- Add background color setting to text-field in cloze
- Fix frame border initialization
- Fix visual issue with double borders in TextEditor
- Fix DropList duplication
- Fix likert-row preset to show rich text
- Fix frame border switch translation (top and bottom were mixed up)

## 1.33.3
- Enable reading of duplicate IDs
  IDs will be generated and a warning is shown.

## 1.33.2
- Fix reading of old unit definition of likert options, radio-group-images image position and drop-list option with empty text

## 1.33.1
- Fix reading of old unit definition of likert-row, radio-group-images and drop-list
- Fix strike-through in toggle-button to only appear after a value is set

## 1.33.0
- Provide response schemes for elements; They are used by the "verona schemer"
- Implement changing media source for image, audio, video (also improve layout+styling)
- Add option to hide borders of frame element
  This way line-like elements are possible.
- Implement strike-through for selected value of toggle-button
- Make popup for selecting marker colors for text elements optional
- Implement read-only for elements still missing it
- Rework option elements
  - All have "Options"
    - Likert has "Rows" additionally
  - All, except dropdown, can have rich text
  - Improve properties panel layout and styling
- Rework radio-group-images element layout
  Add new parameter 'itemsPerRow'. This limits the grid columns used, making items move to the next row if overextending.
- Add new special character to TextEditor: thin non-breaking space
- Add primary and secondary label to likert
- Fix setting of background color of pages
- Fix shown position properties of elements created in static section
- Fix input field (text+area) validation inputs (to actually show :))
  - Also don't hide fields when unusable, but disable them. This way the UI should be less jumpy.
    This is a general philosophy for the editor from now on.
- Fix drop-list cursor when grabbing
- Fix save/read of images within text elements
- Fix button actions (was broken in several ways)
- Fix duplication issues with radio-group-images and drop-list within cloze
- Fix dynamic height of TextEditor dialog
- Fix empty line in cloze text (no longer destroys the element)
- Fix text field within cloze to have the same hover and focus styling as normal inputs
- Fix properties panel Delete and Duplicate buttons to not work with cloze sub-elements
- Improve several dialog layouts (mainly for labels and likert)
- Fix several missing translations

## 1.32.0
- Fix likert row generation
- Overhaul new element panel
  Some new icons and element reordering. Button is now called
  navigation button, because that is it's only purpose.
- Fix dropList element to read and register existing value IDs
- Disable autocomplete in TextEditor
  This 'fixes' issues with wrong formatted lists.
- Add more quoting characters to TextEditor special characters menu
- Fix spaces around sub and sup elements in cloze

## 1.31.1
- Fix drag and drop with images
- Fix drag and drop out of cloze children

## 1.31.0
- Add section copy&paste functionality
  Add 2 new menu buttons to the section menu.
  One simply copies the selected section to the clipboard.
  The other opens a dialog where a copied section can be pasted. The
  section element's IDs are checked for availability and a warning may be
  shown.
  This feature has one caveat: When pasting a section into one that already
  has elements in it, it will warn about duplicate IDs even though the IDs
  would be free again when the old section is replaced.
- Implement 'copy on drop' for dropLists
  With this setting elements are copied when being dropped to another list.
  On drop, it is now also checked if the item ID is already present in the
  target list. If it is, the drop event is silently discarded. This allows
  putting items back in the list without creating duplicate IDs.
  Lists with this setting:
  - do show a placeholder of the items being dragged. This way it is
  conveyed that the item will remain there after being dropped.
  - don't show a placeholder when foreign items are hovered over them, to
  avoid confusion with duplicate items.
- Add dynamic selection menu for connected drop lists
  This shows all available drop lists (including cloze children).
  This is pure QOL feature. Everything works the same as before, you just
  do not have to enter the target drop list ID manually.
- Rework new element panel
  No longer uses tabs but but a single column of grouped elements.
  The grouping is supposed to reflect logical meaning of elements for
  creating units instead of the system (ascending by technical
  complexity) used before.
  (This classification has been criticized heavily already and will probably
  change again in the future. It still is an improvement and will be used
  until better ideas are submitted.)
- Add tooltips to section menu
  This is supposed to help finding the right one, as there are quite a lot
  of buttons on there already. Also some icons are sub optimal.
  This whole panel needs a rework.
- Improve properties panel style and layout
  For example, add property groups (field sets) for some elements.
  The image control of buttons is has a fixed size, scales properly
  and show buttons only on hover.
  Addes tooltip to action parameter of dropdown: When having selected
  pageNav it shows a tooltip to get across that only valid pages can show up.
  Increase the panel width slightly (by 20px).
- Move dynamic width parameter of toggle buttons to dimension properties panel
- Fix Frame element not saving changed properties
- Fix line height property of cloze element
- Improve alignment of all cloze child elements
- Fix cloze element and section containing cloze elements duplication
  (IDs of children)
- Fix unclickable radio button label

## 1.30.0
- Improve aligmnent of elements within cloze
- Re-Add line-height property to radio button group
- Change default values for various fields
  - sections start in dynamic layout mode
  - default width of most elements to 180
  - cloze now uses default width
  - cloze line-height to 150
  - text element default paragraph margin to 0
  - drop list ion cloze context:
    background color to #f4f4f2; itemBackgroundColor to #c9e0e0
  - radio button group height to 100
  - radio button group margin-bottom to 40
  - text field dimensions to width: 180, height: 120
- Fix cloze text to not show sub- and superscript twice
- Fix (cloze element's) toggle button styling

## 1.29.0
- Extend likert rows to have text and/or an image
- Add switch likert row label to set the image postion relative to the text
- Rework software keyboard settings
  To enable the virtual software keyboard on mobile devices, the use of the
  read-only field is no longer required.
- Add input assistance and virtual software keyboard to spell-correct element
- Fix frame initialisation
- Fix section menu disappearing on short sections
  The solution is to always show the section menu of the selected section.
- Fix droplist item background color initialization

## 1.28.1
- Fix reading of old radio button group options

## 1.28.0
- Add rich text functionality for radio button group and likert
  When editing option items a reduced variant of the TextEditor is used.
- Add new property column count to text elements
- Add section menu element for new section parameter "activeAfterID"
- Implement subscript and superscript text formatting in cloze elements
- Show selected element type and ID on top of properties panel
- Keep selection on moved section
- Fix likert element
  There were several issues with this element. Now it should be possible again
  to change properties and show the line colouring.
- Fix toolbar to top of the TextEditor dialog
  This way it does not scroll out of view when editing very long texts.
- Show only number input for slider default value
  Was mistakenly showing an additional text area.
- Fix initial position parameters for dropdown, frame and drop list
- Fix alignment of toggle buttons in cloze element
- Fix styling issues with drop list
  Missing item color; half hidden outline etc.
- Add some missing translations

## 1.27.0
- Implement page navigation action for buttons
- Improve wording for page width setting and show actual resulting page width
- Add link variant to button
  This makes the button look like a text element.
- Add textfield option that restricts input to chars of the selected assistance
- Fix and Rework dynamic grid view
  Dynamically layouted sections with dynamic row and columns sizes no longer
  mistakenly show a predefined grid. (For a grid to be shown, info about either
  existing elements within or explicit column/row sizes is needed. So the
  dynamic grid can only be built after there are elements (with coordinates)
  within.)
  New elements no longer have initial grid coordinates and are therefore placed
  outside (i.e. under) the grid.
  Setting and manipulating element grid coordinates now has to be done mainly in
  the properties panel.
  The upside of this slight usability reduction is that it is now possible
  to see an appropriate representation of the layout as it will appear in the
  player.

  The grid coordinates have been simplified. Instead of defining the grid end
  column/row you can now directly enter the column/row span.

  Drag-and-Drop-Resizing of grid elements was bugged beyond redemption and is
  removed (for now).
- Fix text element's sub- and superscript to not implicitly increase line height
- Fix element selection to also select underlying section
- Make section menu only appear on selected sections
- Add option to show a software keyboard for text fields and text areas
  This is an intermediary solution for mobile devices where the system keyboard
  is not used. Note that setting this option does NOT automatically set the
  field to read-only, which would be necessary to prevent the system keyboard
  from appearing.

  There is an additional setting for showing french special characters on the
  keyboard as well. This is to remove the necessity of using the keyboard AND
  input assistance overlays. This might be extended to other character groups in
  the future.
- Fix text fields within cloze elements to support all properties normal
  text fields have, including input assistance and software keyboard.

## 1.26.1
- Fix styling issues with some elements in version 1.26.0

## 1.26.0
- Set the default language of the editor to German
- Add handling of empty and invalid unit definitions
  Show error but continue on with empty unit.
- Remove TextEditor window scaling (this makes unwanted scrollbars go away)
- Fix height of elements with dynamic positioning and fixed size
- Fix dimensions of image elements with dynamic positioning and fixed size

## 1.25.0
- Remove border of slider rectangle in number line mode at position 0
- Fix coloring of the slider rectangle in number line mode at position 0

## 1.24.0
- Show arrow for slider in number line mode
- Center the position of slider rectangle in number line mode
- Color the slider rectangle in number line mode also in position 0
- Add a Unicode font to display squares, bars, and dots

## 1.23.0
 - Fix setting of the default z-index for frames
 - Use dot instead of comma as thousands separator in number line
 - Rename option "Balken statt Kreis" of slider to "Zahlenstrahl-Modus"
 - Rename virtual keyboards for mathematics
 - Do not color the progress on the number line

## 1.22.0
- Rework cloze element
  No longer uses 'backslash-markers'. Instead inserts and renders
  elements directly. It is also able to read sub element properties,
  though some things like alignment and default values might not work.
  Also a lot of small improvements, like better sub element selection
  and support for all TextEditor features. There is a known visual
  issue with blockquotes though, where sub elements don't respect
  it's indentation.
  Also removed some useless properties from cloze child elements,
  like label.
  Cloze duplication now works.
- Cloze toggle-buttons now can have a manually set width and have a
  second optional vertical layout. The vertical layout is not very
  useful within a text but might come in handy in the future.
  The buttons on the element automatically stretch to meet the
  set width (or height).
- Fix file upload dialog appearing twice in Chrome
- Improve TextEditor layout
  Now widens to meet the set page width.
  All input controls are grouped in fieldsets.
- Make frame elements start with a z-index of -1
  Frames are supposedly used to group other elements and therefore
  need to be behind them.
- Slightly improve all menu elements to not close when clicking on them
- Fix sub- and superscript to not affect line height
- Disable font field
  Since we can't safely assume any other font than the one we ship is
  available, it is better to not allow changing this.
  The field is not removed completely as in the future more than one font
  might be available. So for now you just can't choose a different one.

## 1.21.0
- Fix multiselect of elements with array values (i.e. dropList)
  This includes correctly showing them and saving the changes properly
  so that other elements are not affected.
- Extend default width of some elements
  So the example text is completely visible.
  Affects: checkbox, text field, text area, dropdown
- Add default text to empty likert element
  This makes the element visible before content is defined.
- Fix cloze element to also save the actual HTML text
  This allows future versions to correctly restore the element

## 1.20.0
- Use shorter dash in TextEditor special chars
- Add top-99-double quote to TextEditor special chars
- Use font 'PT Sans' for blockquote quotes
- Set blockquote margins (top and bottom) to 20px
- Fix positioning values when duplicating elements
- Fix changing element IDs

## 1.19.0
- Implement fixedSize for all elements
- Add long dash to TextEditor special characters
- Remove border style 'hidden' from frame element
  This makes styling the element harder and the same can be achieved by
  setting the border width to 0.
- Add TextEditor button for toggle-button in cloze element
  And improve tooltips for the cloze buttons.
- Make dropLists always start with a min-height
  This makes the list not collapse when used in dynamic context.
- Fix element multiselection
 - Selecting multiple elements in dynamic mode no longer bugs out making
   further editing impossible.
 - Now correctly keeps the selection after moving multiple elements on
   the (static) canvas.
 - Fix element alignment
- Fix sizing property panel
 - Always show z-index
 - Only show alignment buttons in static mode
- Change color defaults:
  dropList elements: #c9e0e0
  dropList background: #f4f4f2
  dropList highlight: #006064
  likert line color: #c9e0e0

## 1.18.0
- Add image feature to TextEditor
  Images are always inline and scaled down to the font size (of the text
  element as a whole).
- Add blockquote feature to TextEditor
  This creates a special quote text, which is indented and has quote marks
  x2.5 the font size.
- Add new position property fixedSize ('Feste Abmessungen')
  This allows elements in dynamic sections to have fixed dimensions.
  (Some modifications to property panel logic, to show dimension fields and
  proper labels.)
  Only implemented for dropList and button elements!
- Add flex orientation for dropList
  This new setting makes child items space around in a row with line
  break.
  Images in vertical alignment now always reserve the whole row and don't
  appear next to each other.
- Allow negative values for z-index and margins
- Rework color inputs
  Use a suffix button to activate color picker instead of having an extra
  form field. This makes for a cleaner layout and also has the additional
  benefit of saving vertical space, reducing the need for scrolling.
  Also add direct input for likert line coloring color.
- Change/Fix radio button and checkbox color to dark green
  Affects all elements using radio buttons (likert, images...).
- Fix radio button without label
  Options still had a margin-top, when there is no label above.
  (Which produced the all-time favorite bug of unwanted scrollbars))
- Improve item duplication
  There are still some issues with duplication (and multiselect).
  Will be fixed soon™.

## 1.17.0
- Rework text field and text area styling
  The other variants are basically the same as filled. The only
  difference is the background color, which we are manipulating anyway.
  So there is no reason to keep them.
  The selected nackground color is now correctly applied to both
  remaining appearance variants.
- Add coloring options to toggle-button
  Now correctly sets the chosen background color and additionally sets
  another (configurable) color to the selected value
- Revert radio button color to default when not selected
- Add special character 'apostrophe' to TextEditor

## 1.16.0
- Fix text with background and font color
- Fix line-height property for radio button group
- Set default line height of 135 for likert and text
- Fix dropList values in player
- Allow indentation with individual sizes
- Move radio button label 1px (!) to the top
- Change radio button color to dark green
  For all elements using radio buttons.
- Fix missing translation for "Andere Optionen durchstreichen"
- Add section element list
  It is part of the section menu (appearing to the left of the hovered section)
  This allows to select elements without clicking them on the canvas, as
  elements may be obstructed or not visible for some reason.
  Also when an elements is selected it briefly gets z-index 100 so it is
  moved to the front and visible and manipulatable.
- New element for cloze: toggle-button
  This is a replacement for actual radio button groups. Will be extended
  with colors in the next release.

## 1.15.0
- New element frame ("Rahmen")
  (Tested and working for static layouts. Usage in dynamic layouts at one's
  own risk.)
- TextEditor: New functionality to create hanging indent
  It now also possible to set the indent size. It will be used for hanging
  and normal indents.
- Fix reading of droplist element IDs
  Should now correctly recognize already given (/read) IDs and refuse.
- Fix creating elements in empty (i.e. newly created) dropLists
- Improve property panel layout
  Delete and duplicate buttons are no longer part of the tab view. They are
  always visible below it.
- Fix min-height showing up before being checked
- Make text elements no longer start with a margin
- Fix image scaling for radio-image element
  Images are scaled down when needed. Small images do not scale up.
- Improve drop list item margins
  Horizontal orientation no longer has a wrong bottom-margin on the last
  element but elements now have a margin sideways (5px).
- Reduce unused space in textarea

## 1.14.0
- Fix reading of existing drop lists
- Fix reading of highlight properties of text elements
- New elements:
- Slider
- Spelling
- Text elements have a general font size again
  Specific parts of the text can still have a different font size
  applied to them.

## 1.13.0
- Remove underlinable option for text
- Offer a choice of colors for marking text
- Fix text element with background color and font color at the same time
- Add proper label to textarea and reduce vertical space around text
- Add 30px default bottom-margin to likert and radio
- Rework dropList items to have an ID and allow images references
  To use images a text option has to be created like before. The image
  can be set afterwards. When an option has both a text and an image, the
  text is ignored and the image is shown.
- Improve ID-Service to free up IDs when elements are deleted
- Improve cloze element all around - most importantly allowing to manually
 size sub-elements

## 1.12.0
- Add new element cloze ("Lückentext")
  Similar to a text element but parses the text on change and replaces
  markers with actual ui elements.
  The text is then displayed in line with the elements.
  Allowed markers are presented by buttons in the text editor but can
  also be entered manually. Implemented by now are "\i" for inputs
  and "\z" for drop Zones.
  It is now possible to select sub-elements (in addition to the parent cloze element)
  to alter element properties as usual.
  This element is still in development and contains functional and visual issues.
  Known issues:
  - To generate the text and elements you have to open the TextEditor at least once.
  - Elements are regenerated everytime the text is changed. This means they get a
    new ID and lose changed property values.
  - Text styling (like bold) does not continue after an inserted sub-element.
    To work around that, the style has to be applied separately to the text before
    and after inserted elements.
  - Changing dimension properties of sub-elements does not work.
- Add typographic quotes to TextEditor's special characters
- Fix radio button alignment
  Should now always correctly line up with the text on different line
  heights.
- Allow element deletion regardless of the selected section
  This has the additional benefit of allowing to delete multiple selected
  elements in different sections.
- Setting list style in TextEditor now also toggles the list (when not set)
- Setting list style in TextEditor applies the selected font size to the list counter
  It takes the selected font size, which is indepent of the font size of the items
  in the list. If you change the font size you may have to re-apply the font size
  to the list. This can be done by selecting the wanted style again.
- Changed default values:
 - font size: 20px
 - likert and text: line-height: 135px
 - likert and audio: width: 250px
 - page: margin: 30px
- Revert likert heading with images to not scale the images
- Improve visuals of radio-button-image elements
  Images are scaled again but behave a little better.
- Make min-height optional

## 1.11.0
- New DropList feature: highlightReceivingDropList ("Potentielle Ablagen hervorheben")
  When set eligible dropLists display a highlight effect. Currently with
  a colored border. The color is adjustable.
  This needs to be set on the target list, NOT on the list items are being
  dragged from.
- Refactor likert layout and add first column ratio property
  Images now scale depending on the available space.
  The new property controls the first (column) size parameter for the
  grid. The others are fixed at 1. Decimal values are allowed for
  fine-tuned control.
- Improve TextEditor toolbar layout and functionality
  Reordered the controls to make it look nicer. The sub menu no longer exists.
  Improve layouting to prevent elements from moving unexpextedly on different
  window sizes.
  Changed color and list inputs to split-buttons. Those combine a button
  with a dropdown allowing to specify the action of the button.
  For lists this does not actually toggle the list. The button needs to be used
  after setting the style. For colors the color is set immediately after using
  the dropdown/color picker.
  Now saves the set color and it can be applied to subsequent selections as well.
- Change dropList styling
  (Item margins and dropList border radius)
- Improved cursors everywhere
  Notice how the cursor changes to the grabbing hand on click before
  actually dragging canvas elements!
  The resizing preview in dynamic mode is no longer obstructed by the
  element itself. It is now hidden while resize-dragging.
  Color inputs now have the pointer cursor.
- Fix TestEditor (console) error when using the bullet-lists
- Fix likert column-edit dialog to set values on save
- Move some styling properties to the styling tab
  Applies to: borderRadius, itemBackgroundColor

## 1.10.0
- Fix reading of existing likert element row values
- Fix reading of existing dropList elements
  (This element was internally reworked and no longer has the 'options' property.
  To remain backwards compatible old 'option' lists are now correctly transformed to 'value' lists.)
- Fix textarea edit dialog to use multiline dialog
- Improve dialog sizing and styling

## 1.9.1
- Make text underlinable
- Fix marking of text

## 1.9.0
- Fix dropList element 'connectedTo' property renaming
- Implement 'readOnly' setting for dropList element
  This prevents reordering items.
- Add 5px margin between 'radio-group-image' images
- Improve dropList styling
  (background of draggable items, drop-preview, animations etc.)
- Add property 'itemBackgroundColor' to dropList
- Replace text element 'highlightable' with 'interaction' dropdown
  Multiple interaction themes are possible but mutually exclusive (for now).
  Player support will follow soon.
- Implement setting 'likert' preset value

## 1.8.1
- Add index indicator to option-list preset value
- Add alternative radio button group with images
  Automatically aligned horizontally with a vertical label on top.
  The label can contain text and/or an image. The label is clickable
  to select a value.
  Images are not scaled at all.
- Add small preview images to option list for radios with images
- Remove image scaling from likert
- Rename likert to 'Optionentabelle'
- Fix value of button actions to refer to unit instead of page
- Fix hidden autoStartDelay property
- Add magnifier properties to properties panel
- New element DropList ('Ablegeliste')
  This element has a list of strings as editable options. Those strings
  form draggable elements which may be reordered or moved between
  different DropList elements.
  To be able to move elements the DropLists need to be configured with
  the ID of the target DropList.
  There is an additional switch to allow only one item in a list.

## 1.7.2
- Add showRestRuns property to player-elements
- Fix (several problems with) likert element
  - Headings with Images should also work better now
- Fix radio-button-group label margin
  (Was accidentally removed in the last release)
- Fix editing properties of multiple selected elements
- Fix disappearing style properties when deleting the value

## 1.7.1
- Add radio-button-group property for strike-through of unselected options
- Allow setting 'first' and 'last' as button actions
- TextEditor: Add whitespace to special characters menu
  This allows multiple whitespaces after one another. Also keeps word groups
  from 'linebreaking'.
- [bug] TextEditor: Show empty paragraphs outside of the TextEditor
- Add extra field for manual background color selection
  Before it was not possible to switch back to transparent, since the color
  picker does not allow alpha channel settings. This also should make it easier
  to put the wanted color without having to navigate the picker.
  NOTE: The color picker does not recognize 'transparent' or any other color
  notation but hexadecimal. The preview is then always black.
- Make radio button and first line of the option text (in case there is a line
  break) appear at the same height
- Audio-/Video-Player: Use steps (of 1000) for timer fields
- Remove 'underlinable' property from text elements
  This feature will have to be reworked from scratch and will be re-introduced
  in a different form later.

## 1.7.0:
- [bug] Fix resize (drag and drop) in dynamic sections
- Replace element selection indicator from border to outline
  This makes element contents not move when selected.
- Allow deselection of elements
  Clicking anywhere (but the side panels) will deselect elements. This makes
  it easier to get an impression of how it will look like.
- Add 'line-height' property to all elements which have a font
- Add 'rows' property to text areas
- Change text property input to textarea
  This allows to properly enter longer default texts in text areas. (This is
  also active for text-field elements, where it makes little sense but makes
  it technically simpler to not differentiate).
- Fix lables on text fields
  Now correctly uses a proper label instead of a placeholder.
- Change text field appearance depending on label existence
  When the label text is empty the field will be rendered a lot smaller (and
  without any label obviously)
- Change font-size property to number field
- Improve radio-button-group styling
  Add 10px margin between label and options.
- Fix likert elements sizing
  This should make the selected background color cover the whole element instead
  of just the upper 100 pixels.
- Improve bold text style to be less bold and have letter spacing
- Add read-only property to all input elements and likert
- Allow changing the line-coloring color for likert elements
  (not to be mistaken for background color)
- Add 'underlinable' property to text elements
  This is to allow different purpose markers on text. Does NOT work in the
  aspect-player yet.

## 1.6.1:
- Allow styling of "Likert" element
- Set Roboto as app-wide font
- [bug] Fix selected page when deleting sections
- [bug] Fix duplicated section elements not getting new ID
- TextEditor: Improve list style
- TextEditor: Add more font sizes
- Improve radio button group style (margins)
- Allow editing text option properties (via overlay menu)

## 1.6.0:
- Add Likert-Element (looking for better name)
- Add Player-Element property controls

## 1.5.1:
- Fix reading of existing elements

## 1.5.0:
- Show scroll bars on element overflow
- Allow images for buttons
- Add border-radius setting to buttons
- [bug] Fix properties panel not always showing the appropriate inputs
  (especially when selecting multiple elements)
- Allow editing of option list for multiple (selected) elements IF they
  contain the same values
- Reduce delay of section menu hide-effect
- Add grid settings automatic sizing
- Improve deleting elements via Delete key
- Add Input Assistance property to input elements
  This can be activated by selecting one of the presets, which are mutually
  exclusive for now.
- Add "clearable" property to text field element
  When set, a button at the end of the field appears which allows deleting the
  field's content.
- Add "position" property to "always-visible" pages
- [bug] Fix option elements saving value index instead of actual option string
  This allows duplicate (or empty) options.
- Fix TextEditor indent setting to persist when re-opening text element
- Improve TextEditor margin logic
  Default margin of paragraphs is 0px. It can now read existing margin
  settings.
- Make all elements non-interactable. Only the overlay can be moved and resized.

## 1.4.0
- New Text-Editor (based on TipTap/ProseMirror)

## 1.3.1
- Fix background color of input fields
- Remove font size property from text elements
- Add 16px as font size option
- Textfield and Textarea have transparent background by default

## 1.3.0
- Use Roboto as default font
- [bug] Fix selection after adding/deleting pages/sections
- [bug] Fix deselection of maximum page width. Default design page width is always 900px.
- [bug] Fix reset default value (to undefined) for dropdown and radio button group
- Improve section highlighting
- Make enter key add options to option list of dropdown and radio button group
- [bug] Allow dragging of the whole button instead of just the text (in element toolbox)
- Allow section duplication
- Add new button properties for navigation actions
- [bug] Fix properties panel showing wrong properties when selecting multiple elements
