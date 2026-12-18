Player
======
## next
### Änderungen
- **Schnittstelle zur Testumgebung**
  - Der Player folgt der Player-Spezifikation 7.0 und läuft deshalb nur in einer Testumgebung, die diese Version kennt: im Studio ab Version 22.0.0 und in der Kodierbox ab Version 2.0.0-beta.4, im Testcenter noch nicht. Die Werte für Blättermodus, Druckmodus, Fortschritt und Navigation stehen in Großbuchstaben (etwa `CONCAT_SCROLL`, `COMPLETE`, `NEXT`), die Metadaten gehen als Text, der Zeitstempel als Datum, und die Meldung über den Fensterfokus entfällt. Gespeicherte Aufgaben ändern sich nicht ([#1623](https://github.com/iqb-berlin/verona-modules-aspect/issues/1623))

### Fehlerbehebungen
- **Eingabefeld, Lückentext, Tabelle**
  - Ist die Eingabe auf die Maximallänge begrenzt, wirken Tab, Pos1, Ende, Eingabe- und Escape-Taste sowie Tastenkürzel mit Strg oder Cmd auch in einem fast oder ganz vollen Feld. Bisher zählte der Player den Namen der Taste als Text: Bei einer Maximallänge von 3 führte Tab schon nach dem ersten Zeichen nicht mehr aus dem Feld ([#1928](https://github.com/iqb-berlin/verona-modules-aspect/issues/1928))
  - Text lässt sich nicht mehr über die Maximallänge hinaus in das Feld ziehen. Passt er nicht hinein, bleibt er, wo er war ([#1940](https://github.com/iqb-berlin/verona-modules-aspect/issues/1940))
- **Eingabehilfe**
  - In ein Feld mit *Bearbeitung anderer Zeichen verhindern* lässt sich kein Text mehr ziehen, so wie sich keiner einfügen lässt ([#1940](https://github.com/iqb-berlin/verona-modules-aspect/issues/1940))
- **Gespeicherter Bearbeitungsstand**
  - Lässt sich der gespeicherte Stand einer Aufgabe nicht lesen, zeigt der Player die Aufgabe nicht mehr hinter der Fehlermeldung an und meldet keinen Stand an die Testumgebung. Bisher meldete er einen neuen, ohne die gespeicherten Antworten und oft mit vollständigem Fortschritt, und die Testumgebung konnte damit den gespeicherten überschreiben ([#1929](https://github.com/iqb-berlin/verona-modules-aspect/issues/1929))
- **Klappliste**
  - Hat die Testperson eine vorbelegte Auswahl abgewählt, bleibt die Klappliste beim Fortsetzen der Aufgabe leer. Bisher stand wieder die Vorbelegung da, während als Antwort kein Wert gemeldet wurde ([#1922](https://github.com/iqb-berlin/verona-modules-aspect/issues/1922))
  - Eine Klappliste, deren Vorbelegung hinter der letzten Option liegt, bleibt leer und meldet keine Antwort. Bisher blieb die ganze Aufgabe leer. So eine Vorbelegung blieb im Editor zurück, wenn die vorbelegte Option entfernt wurde ([#1923](https://github.com/iqb-berlin/verona-modules-aspect/issues/1923))
- **Optionsfelder, Bild-Optionsfeld, Optionentabelle, Optionsfeld im Lückentext**
  - Eine Vorbelegung hinter der letzten Option zählt als keine: Es ist keine Option gewählt, es wird keine Antwort gemeldet, und mit *Pflichtfeld* muss eine Option gewählt werden. Bisher wurde die Vorbelegung als Antwort gemeldet, obwohl keine Option gewählt war, und ein Pflichtfeld galt als beantwortet. So eine Vorbelegung blieb im Editor zurück, wenn die vorbelegte Option entfernt wurde ([#1956](https://github.com/iqb-berlin/verona-modules-aspect/issues/1956))
- **Periodensystem, Molekül-Editor**
  - Wird der Knopf erneut gedrückt, solange das Widget noch offen ist, übernimmt der Player dessen Antwort trotzdem. Bisher ging sie verloren, wenn die Testumgebung das Widget nicht modal öffnet, wie das Testcenter ab Version 19.1 ([#1938](https://github.com/iqb-berlin/verona-modules-aspect/issues/1938))

## 3.2.0
### Neue Funktionen
- **Bedingungen zur Sichtbarkeit**
  - Ein Abschnitt kann davon abhängen, ob ein Element beantwortet ist oder ob es bearbeitet wurde, ohne dass man dafür einen Wert kennen muss: „ist beantwortet“, „ist nicht beantwortet“, „wurde bearbeitet“ und „wurde nicht bearbeitet“ ([#1718](https://github.com/iqb-berlin/verona-modules-aspect/issues/1718))

### Änderungen
- **Formelfeld**
  - Ist der Eingabemodus änderbar, öffnet die Tastatur auf dem Reiter des Modus und springt beim Drücken von Formel oder Text dorthin: bei Formel auf das erste Formellayout, bei Text auf „abc“. Bisher öffnete sie in beiden Modi auf dem ersten Reiter ([#1692](https://github.com/iqb-berlin/verona-modules-aspect/issues/1692))
- **GeoGebra**
  - Die Antwort enthält nur noch die Konstruktion, nicht mehr die ganze GeoGebra-Datei. Bilder, Einstellungen und Skript kommen beim Wiederherstellen aus der Aufgabe; eine Antwort eines früheren Players bringt sie weiter selbst mit. Jede Zustandsmeldung an die Testumgebung wird dadurch kleiner, bei einer Datei mit einem Bild von 1,4 MB von 1,9 MB auf wenige KB. Eine in coding-box heruntergeladene `.ggb`-Datei der Antwort enthält dadurch nur die Konstruktion, ohne die Bilder der Aufgabe ([#1650](https://github.com/iqb-berlin/verona-modules-aspect/issues/1650))
  - Das Werkzeug „Bild“ wird nicht mehr angeboten, auch nicht in der Standard-Werkzeugleiste, und ein Bild lässt sich nicht mehr in die Zeichnung ziehen oder einfügen. So gelangen keine Dateien vom Gerät und keine Kamerafotos in die Aufgabe ([#1700](https://github.com/iqb-berlin/verona-modules-aspect/issues/1700))
- **Metadaten**
  - Die Metadaten enthalten kein Feld `$schema` mehr, das die Spezifikation der Modul-Metadaten (3.1) nicht zulässt. Das Testcenter liest sie ab Version 19.1.0 ohne das Feld; ältere Versionen nehmen Kennung und Version wie bisher aus dem Dateinamen ([#1330](https://github.com/iqb-berlin/verona-modules-aspect/issues/1330))

### Fehlerbehebungen
- **Ablegeliste**
  - In Aufgaben aus der Zeit vor Editor 2.6, deren Optionen noch keinen eigenen Alias haben, meldet der Player für eine Option wieder ihre ID statt `null`. Beim Fortsetzen einer solchen Aufgabe bleibt die Seite nicht mehr leer ([#1729](https://github.com/iqb-berlin/verona-modules-aspect/issues/1729))
- **Audio, Video**
  - Der Punkt im Fortschrittsbalken läuft gleichmäßig bis ans Ende, auch bei kurzen Medien. Bisher rückte er in Sprüngen von 0,6 Sekunden vor und blieb je nach Länge davor stehen, bei einem Audio von 5 Sekunden bei 96 %. Zieht man den Punkt eines angehaltenen Mediums, folgt ihm die Zeitanzeige gleich; bisher erst beim Abspielen ([#1831](https://github.com/iqb-berlin/verona-modules-aspect/issues/1831))
  - Die Zeitanzeige verliert bei Medien über einer Minute keine Sekunde mehr. Bei vielen Längen in ganzen Sekunden fehlte eine, ein Audio von 61 Sekunden stand als „01:00“ da ([#1834](https://github.com/iqb-berlin/verona-modules-aspect/issues/1834))
  - Nach dem letzten erlaubten Durchgang steht der Punkt am Ende und die Restzeit auf „00:00“, auch bei Video, bei Wiederholung in Schleife und beim Fortsetzen einer Aufgabe. Bisher sprang er dort auf den Anfang. Sind noch Durchgänge übrig, steht er am Anfang mit voller Restzeit ([#1835](https://github.com/iqb-berlin/verona-modules-aspect/issues/1835))
  - Ein Audio ohne Wiederholung in Schleife, das mehrmals abgespielt werden darf, meldete nach dem letzten Durchgang selten einen Durchgang zu wenig. Zurück in der Aufgabe ließ es sich dann noch einmal abspielen. Geschätzt aus einer Messung in Chromium traf es etwa einen von 1000 bis 2000 letzten Durchgängen. Häufiger traf es Hosts, die den Player für die nächste Aufgabe behalten und jede Aufgabe mit eigener Sitzung starten: Dort fehlte nach dem Wechsel zur nächsten Aufgabe immer ein Durchgang, auch bei Video und Schleife, und wurde eine fortgesetzte Aufgabe verlassen, bevor ihr Medium geladen war, gingen alle gespielten Durchgänge verloren. Testcenter und Studio sind solche Hosts nicht ([#1835](https://github.com/iqb-berlin/verona-modules-aspect/issues/1835))
- **Bedingungen zur Sichtbarkeit**
  - Am Formelbereich prüft eine Bedingung den Text und die Formeln, wie sie dastehen, statt des gespeicherten Formats. „Minimale Länge 1“ ist erst nach einer Eingabe erfüllt statt sofort, „Enthält“ findet nur, was eingegeben ist, und steht nur eine Zahl da, greifen auch Größenvergleiche; „< 3“ ist wie beim Eingabefeld schon erfüllt, solange nichts eingegeben ist. Eine Bedingung, deren Wert `"value":` enthält (die Umgehung aus [#1716](https://github.com/iqb-berlin/verona-modules-aspect/issues/1716)), prüft weiter das gespeicherte Format ([#1718](https://github.com/iqb-berlin/verona-modules-aspect/issues/1718))
  - Am Rechenkästchen prüft eine Bedingung die Ergebniszeile, wie sie dasteht, statt des gespeicherten Formats; auch hier bleibt eine Bedingung mit `"value":` beim gespeicherten Format ([#1718](https://github.com/iqb-berlin/verona-modules-aspect/issues/1718))
  - Am Formelfeld zählen mehrere Zeilen als ein Text, durch Leerzeichen getrennt; ein Return nach der Antwort ändert am Vergleich nichts ([#1718](https://github.com/iqb-berlin/verona-modules-aspect/issues/1718))
  - „= false“ am Kontrollkästchen ist erfüllt, solange es nicht angekreuzt ist, und „≠ false“, sobald es angekreuzt ist; am Bild entsprechend für die Lupe. Bisher war „= false“ nie und „≠ false“ immer erfüllt ([#1718](https://github.com/iqb-berlin/verona-modules-aspect/issues/1718))
  - An der Ablegeliste zählen „Minimale Länge“ und „Maximale Länge“ die abgelegten Elemente statt der Zeichen ihrer IDs ([#1718](https://github.com/iqb-berlin/verona-modules-aspect/issues/1718))
  - Bei Größenvergleichen gilt ein Komma als Dezimaltrenner, in der Antwort wie in der Bedingung: „2,5“ ist größer als 2 ([#1718](https://github.com/iqb-berlin/verona-modules-aspect/issues/1718))
- **Bildschirmtastatur, Eingabehilfe**
  - Eine Taste direkt nach dem Wechsel in ein anderes Feld oder Kästchen eines Rechenkästchens geht nicht mehr an das vorige, sondern an das neue, wenn es diese Tasten annimmt; bisher geschah das bis zu einer Zehntelsekunde lang, im Lückentext konnte dabei eine Lücke die Taste einer anderen bekommen ([#1710](https://github.com/iqb-berlin/verona-modules-aspect/issues/1710))
  - Ein Feld, das auf die Zeichen seiner Eingabehilfe beschränkt ist, nimmt auf dem Tablet auch von der Bildschirmtastatur nur noch diese Zeichen an, ob sie mit der Eingabehilfe erweitert ist oder nicht, und ihre Rücktaste löscht keine Vorbelegung mehr. Bisher schrieb die Bildschirmtastatur jeden Buchstaben hinein ([#1710](https://github.com/iqb-berlin/verona-modules-aspect/issues/1710))
  - Ein schreibgeschütztes Feld öffnet keine Eingabehilfe mehr, wie schon keine Bildschirmtastatur. Bisher ließ es sich mit ihr ändern, und die Änderung wurde als Antwort gemeldet ([#1710](https://github.com/iqb-berlin/verona-modules-aspect/issues/1710))
- **Formelbereich**
  - Return auf der Bildschirmtastatur beginnt die neue Zeile sofort, und der Cursor steht darin; bisher erschien die Zeile erst mit der nächsten Taste ([#1011](https://github.com/iqb-berlin/verona-modules-aspect/issues/1011))
  - In Firefox steht der Cursor nach Enter in der neuen Zeile statt am Ende der vorigen ([#1011](https://github.com/iqb-berlin/verona-modules-aspect/issues/1011))
  - Die Rücktaste am Anfang einer weiteren Zeile in einem Text hinter einer Formel löscht nicht mehr auch die Formel ([#1011](https://github.com/iqb-berlin/verona-modules-aspect/issues/1011))
  - Mit der Bildschirmtastatur und der Eingabehilfe wird die letzte Eingabe wieder in der Antwort gespeichert; seit 2.11.3 und 2.12.1 fehlte sie, und ein gelöschtes Zeichen konnte zurückkehren ([#1710](https://github.com/iqb-berlin/verona-modules-aspect/issues/1710))
  - Die Rücktaste der Eingabehilfe löscht nach einer Eingabe über die Tastatur des Geräts sofort das Zeichen vor dem Cursor; bisher geschah beim ersten Druck nichts, und der zweite löschte das Zeichen davor ([#1710](https://github.com/iqb-berlin/verona-modules-aspect/issues/1710))
  - Eine Taste direkt nach dem Entfernen einer Formel mit der Rücktaste ersetzt nicht mehr den ganzen Text, und eine Taste direkt nach dem Antippen eines anderen Textteils schreibt nicht mehr den Text des vorigen hinein ([#1710](https://github.com/iqb-berlin/verona-modules-aspect/issues/1710))
  - Ein Klick in einen leeren schreibgeschützten Formelbereich meldet ihn nicht mehr mit einem leeren Text als bearbeitet (`VALUE_CHANGED`) ([#1710](https://github.com/iqb-berlin/verona-modules-aspect/issues/1710))
  - Wird eine Formel mit der Rücktaste (auch der Bildschirmtastatur oder der Eingabehilfe) oder mit Entf gelöscht, steht der Cursor danach an ihrer Stelle. Bisher sprang er ans Ende des folgenden Textes, und was man weiterschrieb, landete dort ([#1711](https://github.com/iqb-berlin/verona-modules-aspect/issues/1711))
- **Formelfeld**
  - Im Modus Text bleibt das Feld im Modus Text, auch nach einem Zeichen der Formeltastatur wie α, nach dem Punkt der Buchstabentastatur und wenn alles gelöscht wird. Bisher sprang es nach α und nach dem Punkt auf Formel, und weitere Buchstaben wurden zu Variablen ([#1692](https://github.com/iqb-berlin/verona-modules-aspect/issues/1692))
  - Ein Formelfeld mit Vorbelegung wird im Blättermodus „concat-scroll“ nicht mehr als bearbeitet gemeldet (`VALUE_CHANGED`), solange nichts eingegeben wurde, sondern als angezeigt ([#1734](https://github.com/iqb-berlin/verona-modules-aspect/issues/1734))
- **Klappliste**
  - Eine schreibgeschützte Klappliste lässt sich weder mit der Maus öffnen noch mit der Tastatur ändern, auch im Lückentext. Bisher ließ sie sich mit der Maus öffnen und ein anderer Eintrag wählen, Pfeiltasten wechselten die Auswahl, und die Änderung wurde als Antwort gemeldet ([#1799](https://github.com/iqb-berlin/verona-modules-aspect/issues/1799))
- **Kontrollkästchen**
  - Ein schreibgeschütztes Kontrollkästchen lässt sich weder mit der Maus noch mit der Leertaste ändern, auch im Lückentext. Bisher blieb das Kästchen nach einem Klick oder der Leertaste zwar leer, als Antwort wurde aber `true` gemeldet ([#1798](https://github.com/iqb-berlin/verona-modules-aspect/issues/1798))
- **Lückentext**
  - Ein Optionsfeld, in dem noch nichts gewählt wurde, wird nicht mehr als bearbeitet gemeldet (`VALUE_CHANGED`), sondern wie jedes unberührte Feld als angezeigt; ein schreibgeschütztes ebenso. Bisher griff in der Kodierung dafür etwa ein Restcode, obwohl nichts beantwortet war ([#1732](https://github.com/iqb-berlin/verona-modules-aspect/issues/1732))
  - Ein schreibgeschütztes Optionsfeld, das zugleich Pflichtfeld ist, zählt beim Antwortfortschritt nicht mehr als unbeantwortet. Bisher meldete der Player die Aufgabe deshalb nie als vollständig beantwortet ([#1735](https://github.com/iqb-berlin/verona-modules-aspect/issues/1735))
- **Optionentabelle, Optionsfelder, Optionsfelder mit Bild**
  - Ist das Element schreibgeschützt, ändern Pfeiltasten und Leertaste die Auswahl nicht mehr. Bisher war nur die Maus gesperrt; mit der Tastatur ließ sich eine andere Option wählen, und die Änderung wurde als Antwort gemeldet ([#1797](https://github.com/iqb-berlin/verona-modules-aspect/issues/1797))
- **Rechenkästchen**
  - Eine gelöschte Eingabe wird sofort an die Testumgebung gemeldet, auch beim Löschen über die Bildschirmtastatur; bisher erschien sie beim erneuten Öffnen der Aufgabe wieder, wenn danach nichts mehr eingegeben wurde ([#1712](https://github.com/iqb-berlin/verona-modules-aspect/pull/1712))
- **Schieberegler**
  - Ein Schieberegler, der noch nicht bewegt wurde, wird nicht mehr als bearbeitet gemeldet (`VALUE_CHANGED`), sondern als angezeigt; ein schreibgeschützter ebenso ([#1732](https://github.com/iqb-berlin/verona-modules-aspect/issues/1732))
  - Ein schreibgeschützter Schieberegler, der zugleich Pflichtfeld ist, zählt beim Antwortfortschritt nicht mehr als unbeantwortet. Bisher meldete der Player die Aufgabe deshalb nie als vollständig beantwortet ([#1735](https://github.com/iqb-berlin/verona-modules-aspect/issues/1735))
- **Scrollpfeil**
  - Hält man am Tablet den Pfeil zum Weiterscrollen gedrückt, markiert er sich nicht mehr ([#1841](https://github.com/iqb-berlin/verona-modules-aspect/issues/1841))
  - Hat man den Pfeil am Tablet mit zwei Fingern gedrückt, scrollt die Seite nach dem Loslassen nicht mehr von selbst weiter ([#1843](https://github.com/iqb-berlin/verona-modules-aspect/issues/1843))
  - Hält man den Pfeil mit der Maus gedrückt, scrollt die Seite weiter, auch wenn der Zeiger dabei vom Pfeil an den Rand des Knopfs rutscht ([#1844](https://github.com/iqb-berlin/verona-modules-aspect/issues/1844))
  - Beim einrastenden Blättern führt der gedrückt gehaltene Pfeil auch nach dem ersten Seitenwechsel weiter. In Browsern ohne das Ereignis `scrollend`, etwa Safari vor Version 26.2, blieb er danach bisher wirkungslos ([#1845](https://github.com/iqb-berlin/verona-modules-aspect/issues/1845))

## 3.1.2
### Fehlerbehebungen
- **Audio, Video**
  - In Firefox erscheinen Startknopf und Bild als Startknopf am Ende des letzten erlaubten Durchlaufs nicht mehr kurz wieder bedienbar; beim Video blitzte das Bild auf. Bei wiederholtem Abspielen (Loop) gilt das auch zwischen den Durchläufen, dort auch in Chrome und für die Startknöpfe anderer Audios und Videos ([#1655](https://github.com/iqb-berlin/verona-modules-aspect/issues/1655))
- **Formelbereich**
  - Beim Tippen mit der Bildschirmtastatur oder der Eingabehilfe springt die Seite nicht mehr zurück, und die Zeile mit dem Cursor bleibt ganz sichtbar ([#1661](https://github.com/iqb-berlin/verona-modules-aspect/issues/1661))
- **Zustandsmeldung an die Testumgebung (`vopStateChangedNotification`)**
  - Chrome und Edge führen das Browser-Ereignis `unload` nicht mehr aus, bei dem der Player seine letzte Zustandsmeldung schickte. Er schickt sie jetzt bei `pagehide`, sodass auch Änderungen unmittelbar vor dem Verlassen einer Aufgabe wieder bei der Testumgebung ankommen ([#1656](https://github.com/iqb-berlin/verona-modules-aspect/issues/1656))

## 3.1.1
Keine Änderungen gegenüber 3.1.0

## 3.1.0
### Neue Funktionen
- Audio, Video: Während ein Audio oder Video läuft, schaltet sich der Bildschirm nicht ab, sodass ein Tablet keinen Sperrbildschirm mit eigenen Wiedergabeknöpfen zeigt ([#251](https://github.com/iqb-berlin/verona-modules-aspect/issues/251))

### Änderungen
- Audio, Video: Der Fehlercode bei zu langem Laden heißt `MEDIA_TIMEOUT` statt `audio-timeout` ([#1526](https://github.com/iqb-berlin/verona-modules-aspect/issues/1526), [#1578](https://github.com/iqb-berlin/verona-modules-aspect/issues/1578))
- Fehlercodes: Die Fehlermeldungen an die Testumgebung tragen die Codes der Player-Spezifikation, etwa `GEOGEBRA_NOT_LOADING` statt `geogebra-not-loading` und `GEOGEBRA_TIMEOUT` statt `geometry-timeout` ([#1578](https://github.com/iqb-berlin/verona-modules-aspect/issues/1578))
- GeoGebra: Das Element meldet `VALUE_CHANGED` erst, wenn in der Zeichnung etwas verändert wird — ein Objekt gezogen, gesetzt, gelöscht oder umbenannt, ein Wert eingegeben —, und nicht mehr schon beim Anklicken, Zoomen oder Verschieben der Ansicht; auch seine verfolgten Variablen ändern sich vorher nicht ([#1460](https://github.com/iqb-berlin/verona-modules-aspect/issues/1460))
- Meldungen
  - Die Meldung „Aufgabendefinition kann nicht geladen werden“ zeigt ein Fehlersymbol ([#1520](https://github.com/iqb-berlin/verona-modules-aspect/issues/1520))
  - Die Fehlermeldungen beim Laden sprechen von „Aufgabe“ statt „Unit“ ([#1572](https://github.com/iqb-berlin/verona-modules-aspect/issues/1572))
  - Eine nicht lesbare Aufgabendefinition meldet „Aufgabendefinition konnte nicht gelesen werden!“ statt einer technischen Meldung ([#1578](https://github.com/iqb-berlin/verona-modules-aspect/issues/1578))

### Fehlerbehebungen
- Abschnitte mit animiertem Einblenden
  - Über dem eingeblendeten Abschnitt bleiben 100 px Abstand ([#1536](https://github.com/iqb-berlin/verona-modules-aspect/issues/1536))
  - Der Player scrollt nur im Moment des Erscheinens zum Abschnitt, nicht bei jeder weiteren Eingabe ([#1546](https://github.com/iqb-berlin/verona-modules-aspect/issues/1546))
- Abschnitte mit Einblendregel ohne „wieder ausblenden“: Der Abschnitt bleibt sichtbar, sobald er einmal erschienen ist. Aufgaben, die auf das bisherige Verhalten gebaut waren, verhalten sich jetzt anders ([#1547](https://github.com/iqb-berlin/verona-modules-aspect/issues/1547))
- Abschnitte mit Einblendregel: Ein Abschnitt ohne „dynamisches Layout“ erscheint mit seinem Inhalt, statt leer zu bleiben ([#1535](https://github.com/iqb-berlin/verona-modules-aspect/issues/1535))
- Automatische Abschnittsnummerierung links: Die Nummer steht wieder auf der Höhe der ersten Textzeile, etwa neben Lückentext, Wortkorrektur, Eingabefeld oder Text in anderer Schriftgröße; neben einem Bild bleibt sie an dessen Oberkante — in der Vorschau wie im Druck ([#1618](https://github.com/iqb-berlin/verona-modules-aspect/issues/1618))
- Formelbereich: Beim Antippen bleibt auf Android-Tablets die Bildschirmtastatur offen, und auf dem iPad ist der Cursor zu sehen, in Zeilen ohne Formel in normaler Höhe ([#1218](https://github.com/iqb-berlin/verona-modules-aspect/issues/1218))
- Formelfeld, Formelbereich
  - Am iPad bleibt die Formeltastatur beim Tippen offen und auf der gewählten Belegung, statt sich nach jedem Zeichen zu schließen ([#1600](https://github.com/iqb-berlin/verona-modules-aspect/issues/1600))
  - Am iPad bleibt die Umschalttaste (⇧) der Formeltastatur aktiv, bis ein Zeichen angetippt wurde, statt sofort zurückzuspringen ([#1607](https://github.com/iqb-berlin/verona-modules-aspect/issues/1607))
- GeoGebra
  - Verfolgte Variablen, die mit einem Editor vor 2.11.0 ausgewählt wurden, galten mit der ersten Meldung des Elements alle als geändert, weil zu ihnen kein Startwert gespeichert ist. Der Player vergleicht jetzt mit den Werten, die GeoGebra beim Laden berechnet ([#1460](https://github.com/iqb-berlin/verona-modules-aspect/issues/1460))
  - Tippen in die Zeichnung verschiebt die Seite nicht mehr ([#971](https://github.com/iqb-berlin/verona-modules-aspect/issues/971))
  - Die GeoGebra-Tastatur öffnet sich im Applet statt am Fensterrand, wo andere Elemente sie verdecken konnten. Ein GeoGebra-Element mit Eingabefeld sollte mindestens 400 Pixel hoch sein ([#1549](https://github.com/iqb-berlin/verona-modules-aspect/issues/1549))
  - Nach „neu anfangen“ meldet das Element seinen Stand erst, wenn die Zeichnung neu geladen ist, statt bei schnell wiederholtem Zurücksetzen die schon entfernte Zeichnung abzufragen ([#1625](https://github.com/iqb-berlin/verona-modules-aspect/issues/1625))
- GeoGebra, Bild: Kann GeoGebra oder ein Bild nicht geladen werden, nennt die Fehlermeldung an die Testumgebung, was fehlt ([#1456](https://github.com/iqb-berlin/verona-modules-aspect/issues/1456))
- iPad: Auf Seiten nach der ersten sind Cursor und Markierung in Eingabefeldern und -bereichen wieder zu sehen (iPadOS 26) ([#1082](https://github.com/iqb-berlin/verona-modules-aspect/issues/1082))
- Lückentext, Tabelle: Knöpfe mit der Aktion „Aufgabennavigation“ erscheinen nur, wenn die Testumgebung ihr Ziel erlaubt, statt umgekehrt ([#1583](https://github.com/iqb-berlin/verona-modules-aspect/issues/1583))
- Meldungen: Die Meldung „Aufgabendefinition kann nicht geladen werden“ schließt sich, sobald eine andere Aufgabe geladen wird, statt über ihr stehen zu bleiben ([#1581](https://github.com/iqb-berlin/verona-modules-aspect/issues/1581))
- Periodensystem: Eine leere Auswahl des Widgets wird als Antwort übernommen. Löschen lässt sich eine Antwort ab Widget 1.1.0 ([#1465](https://github.com/iqb-berlin/verona-modules-aspect/issues/1465))
- Seitennavigation der Testumgebung: Der Player meldet die Seiten erst, wenn er sie gezählt hat, statt zuerst eine leere Liste zu schicken ([#1462](https://github.com/iqb-berlin/verona-modules-aspect/issues/1462))
- Textmarkierung: Bei der Bereichsmarkierung schneidet die Markierungsfarbe den letzten Buchstaben kursiver Wörter nicht mehr an ([#1613](https://github.com/iqb-berlin/verona-modules-aspect/issues/1613))

## 3.0.1
### Fehlerbehebungen
- Pflichtfelder: Wird eine Antwort wieder gelöscht oder abgewählt, meldet der Player der Testumgebung wieder eine unvollständige Aufgabe. Bisher blieb sie ab dem ersten vollständigen Stand als vollständig gemeldet — die Testumgebung ließ das Blättern zu, und die Meldung „Eingabe erforderlich" blieb aus, weil der Player sie erst nach einer verweigerten Navigation zeigt ([#1354](https://github.com/iqb-berlin/verona-modules-aspect/issues/1354))
- Bildbereiche: Der im Editor gesetzte Schreibschutz sperrt jetzt alle Bereiche des Elements. Bisher blieben sie anklickbar; es wirkte nur der Schreibschutz, der für einen einzelnen Bereich gesetzt war ([#1051](https://github.com/iqb-berlin/verona-modules-aspect/issues/1051))
- Hervorgehobene Textstellen: Wird dieselbe Stelle ein zweites Mal hervorgehoben, läuft ihre Minute wieder von vorn. Bisher blieb der erste Zeitgeber stehen, blendete die Markierung früher aus als erwartet und meldete danach einen Fehler in der Konsole ([#1346](https://github.com/iqb-berlin/verona-modules-aspect/issues/1346))
- Lückentext, Pflichtfelder: Die Meldung „Eingabe erforderlich" steht jetzt direkt unter ihrer Lücke. Bisher lagen alle Meldungen eines Abschnitts auf derselben Höhe, unabhängig davon, in welcher Zeile ihre Lücke stand. Beim Kontrollkästchen erscheint sie außerdem in derselben Form wie bei den übrigen Lücken, mit Rahmen und deckendem Hintergrund ([#1052](https://github.com/iqb-berlin/verona-modules-aspect/issues/1052))
- Eingabebereich mit automatischer Höhe: Auf jeder Seite außer der zuerst gezeigten war das Feld auf eine Zeile zusammengeschrumpft, und in Firefox war beim Hineinklicken kein Textcursor zu sehen — er erschien erst mit dem ersten Zeichen ([#1335](https://github.com/iqb-berlin/verona-modules-aspect/issues/1335))
- Automatische Abschnittsnummerierung links: Steht ein Bild oder Video in der ersten Zeile eines Abschnitts, steht die Nummer wieder oben neben dem Element statt an dessen Unterkante — in der Vorschau wie im Druck ([#1021](https://github.com/iqb-berlin/verona-modules-aspect/issues/1021))
- Scroll-Knopf beim einrastenden Blättern: Hat die Testumgebung diesen Blättermodus eingestellt, führt der gedrückt gehaltene Scroll-Knopf am Fuß einer Seite auf die unmittelbar folgende. Bisher konnte er eine Seite überspringen, sobald eine weiter hinten liegende Seite einen Abschnitt mit Einblendregel enthielt ([#1383](https://github.com/iqb-berlin/verona-modules-aspect/issues/1383))

## 3.0.0
### Neue Funktionen
- Abwärtskompatibilität
  - Es können nun auch Aufgaben, die mit deutlich älteren Editor-Versionen erstellt wurden, im aktuellen Layout geladen und dargestellt werden
- Eingabefeld, Eingabebereich (auch in Tabellen und im Lückentext)
  - Die im Editor eingestellte Textausrichtung (linksbündig, zentriert, rechtsbündig) wird bei der Eingabe dargestellt
- Lückentext
  - Stellt Klapplisten als Lücke dar (neuer Lückentyp)
- Tabelle
  - Stellt die im Editor konfigurierte Kopfzeile (auch mehrzeilig) dar; optional bleibt sie beim Scrollen am oberen Rand des sichtbaren Bereichs fixiert
- Tooltip (Text und Knopf)
  - Stellt die im Editor eingestellte Formatierung des Tooltip-Textes dar
- Optionsfelder, Kontrollkästchen
  - Stellt die im Editor eingestellte vertikale Knopfausrichtung dar ("an der ersten Zeile" oder "zentriert")
- Widgets (Periodensystem, Molekül-Editor)
  - Das Element zeigt einen runden Knopf in den im Editor eingestellten Farben; ein Klick darauf lässt die Testumgebung das Widget öffnen. Was dort ausgewählt oder gezeichnet wurde, kommt zurück und wird als Antwort gespeichert
  - Beim Periodensystem stehen die ausgewählten Elementsymbole neben dem Knopf, sodass die Auswahl ohne erneutes Öffnen sichtbar ist

### Änderungen
- GeoGebra
  - Die Variablen eines Geometrie-Elements übernehmen den Status des Elements: Sie gelten als angezeigt, sobald das Element angezeigt wurde
  - Ein Geometrie-Element meldet eine Antwort erst, wenn tatsächlich mit ihm gearbeitet wurde (Klick, Tastendruck, Scrollen im Applet oder der Knopf "Zurücksetzen"). Bisher genügte dafür das Laden der Aufgabe, sodass eine unbearbeitete Aufgabe als bearbeitet gelten konnte

### Fehlerbehebungen
- Aufgaben aus älteren Editor-Versionen werden vollständiger dargestellt: Die Lücken eines Lückentexts sind wieder so breit wie im Editor eingestellt, und die Einstellungen der Medien-Elemente samt ihren Abständen bleiben erhalten — auch innerhalb einer Tabelle
- Optionsfelder, Kontrollkästchen
  - Der Knopf steht wieder auf der Höhe der ersten Zeile, auch wenn diese eine Formel enthält; bei einem Bruch stand er bisher neben dem Zähler. Besteht die Option nur aus einer Formel, steht er in deren Mitte. Auch bei einer anderen Schriftgröße saß er bisher nicht auf der ersten Zeile
- Ablegelisten, Optionentabelle, Bildoptionen
  - Eine Beschriftung, die aus mehreren Teilen eine Zeile bildet, bleibt in einer Zeile: Text mit einer Formel, mit einer Formatierung wie fett, kursiv, hoch- oder tiefgestellt, oder mit einem Bild. Bisher stand jeder Teil in einer eigenen Zeile — aus "15 cm²" wurden zwei Zeilen, obwohl das Feld breit genug war
- Ablegelisten
  - In der Ausrichtung "horizontal linksbündig" steht die Beschriftung eines gestreckten Ziehelements in seiner Mitte statt an seinem oberen Rand. Das gezogene Element und Ablegelisten in Lückentexten stellen sie genauso dar
  - Ein Zug mit dem Finger legt das Element in der Liste ab, über der er endet. Bisher konnte er stattdessen die Ausgangsliste umsortieren, wenn die erste Bewegung sofort ein Element der Zielliste traf. Betraf Tablets und andere Touch-Geräte
- Lange Sitzungen und wiederholte Aufgaben-Starts (z. B. beim Replay in der Kodierbox): Der Player bleibt flüssig. Bisher blieb jede verlassene Aufgabe im Speicher — besonders solche mit Wort- oder Bereichsmarkierung —, und er wurde mit der Zeit langsamer. Wird schnell mehrfach gewechselt, baut er nur noch die letzte Aufgabe auf
- Textmarkierung
  - Eine Formel in einem Text wird als Ganzes markiert. Bisher wurde jedes Zeichen einer Formel zu einem eigenen markierbaren Wort, sodass sich nur Teile einer Formel markieren ließen
  - **Folge für vorhandene Antworten:** In Texten mit Formeln verschieben sich Markierungen, die vor dieser Version gesetzt wurden und hinter einer Formel liegen — sie sind als Wortnummern gespeichert, und eine Formel zählt jetzt als ein Wort. Neu gesetzte Markierungen sind nicht betroffen
- Formelfeld, Formelbereich
  - Schreibschutz und Pflichtfeld wirken jetzt zuverlässig: Ein geschütztes Feld nimmt keine Eingabe an, und ein leeres Pflichtfeld zeigt den im Editor hinterlegten Hinweis
  - Lange Eingaben ohne Leerzeichen vergrößern das Feld bzw. den Bereich nicht mehr über den Bildschirmrand hinaus; überlange Formeln scrollen im Feld, im Formelbereich brechen Text und Formel-Segmente um
- Formeln in Texten, Beschriftungen und Optionen
  - Formeln aus älteren Aufgaben wurden in Chrome-basierten Browsern (auch im Safe Exam Browser) und auf iPads falsch dargestellt: Der Überstrich lag nur über dem ersten Zeichen, Brüche waren zu klein, Wurzeln verzerrt, während dieselbe Aufgabe in Firefox korrekt aussah. Die Darstellung sieht jetzt in allen Browsern gleich aus
  - **Folge für vorhandene Antworten:** In diesen Aufgaben verschieben sich Textmarkierungen, die vor dieser Version gesetzt wurden und hinter einer Formel liegen. Neu gesetzte Markierungen sind nicht betroffen
- Eingabefeld, Eingabebereich mit der Einstellung "nur Zeichen der Eingabehilfe zulassen"
  - Die Zeichenbeschränkung gilt ab dem Hineinklicken in das Feld. Bisher wurde sie erst wirksam, sobald die Eingabehilfe sichtbar war — wer in dieser kurzen Zeit tippte, konnte gesperrte Zeichen in das Feld schreiben und danach nicht mehr löschen
  - Bei der Eingabehilfe "französisch" zählen die Großbuchstaben der Shift-Ebene zu den erlaubten Zeichen. Ein so gesetztes "Â" ließ sich bisher nicht mehr entfernen, und mit ihm blieben auch die Zeichen davor stehen
  - Auf einem Touch-Gerät mit angeschlossener Tastatur, für das keine Eingabehilfe eingeblendet wird, bleibt die Eingabe frei; bisher blieb sie nach dem ersten Hineinklicken eingeschränkt, obwohl keine Eingabehilfe zu sehen war. Bei Zeichen aus zwei Tastendrücken (z. B. "^" und "e" zu "ê") springt der Cursor nicht mehr aus dem Feld
- In den Antwortdaten fehlte der Startwert eines Bildes mit Lupe, das in einer Tabelle, Optionentabelle oder einem Lückentext steckt: Statt "Lupe nicht benutzt" stand dort nichts. Sobald die Lupe benutzt wurde, war der Wert immer richtig
- Ist "Vollbild erlauben" eingeschaltet, lässt sich ein Bild in der Vollbildansicht wieder scrollen; bei Bildern, die größer als der Bildschirm sind, war der untere Teil nicht erreichbar
- Blättern zwischen Seiten
  - Eine neue Seite beginnt wieder oben. Bisher behielt der Player die Scrollposition der vorigen Seite bei: Wer unten auf einer langen Seite weiterblätterte, landete auf der neuen Seite mitten im Text. Betrifft die Modi mit getrennten Seiten und mit Blätterknöpfen

## 2.12.6
### Fehlerbehebungen
- Behebt die Touch-Erkennung im Safe Exam Browser: Auf Rechnern ohne Touchscreen wird die Bildschirmtastatur nicht mehr eingeblendet, wenn eine Hardware-Tastatur vorhanden ist ([#1122](https://github.com/orgs/iqb-berlin/projects/13?pane=issue&itemId=219008227&issue=iqb-berlin%7Cverona-modules-aspect%7C1122))

## 2.12.3
### Fehlerbehebungen
- Behebt Fehler beim Aktualisieren gespeicherter Daten (Problem in Version 2.12.2) 

## 2.12.2
### Änderungen
- Ablegeliste: PLatzhalter werden in der Ausgangsliste bei Kopierlisten nicht mehr angezeigt. So soll verdeutlicht werden, dass Elemente trotz Ablage dort verbleiben.

### Fehlerbehebungen
- Verhindert, dass der Status von Elementen durch einen niedrigeren Status überbeschrieben wird. (So kann ein einmal erreichtes VALUE_CHANGED nicht durch ein DISPLAYED verändert werden)

## 2.12.1
### Änderungen
- Eingabehilfe
  - Entfernt die Tasten 'Ò' und 'Ù' aus 'Französische Sonderzeichen' ([#933](https://github.com/orgs/iqb-berlin/projects/13/views/1?pane=issue&itemId=142815291&issue=iqb-berlin%7Cverona-modules-aspect%7C933))

## 2.12.0
### Änderungen
- Audio/Video
  - Bei nicht gewähltem Pause-Knopf wird der Abspielknopf während des Anspielens farblich hervorgehoben 
- Video
  - Videos können per Klick auf die Anzeigefläche abgespielt werden  

## 2.11.4
### Änderungen
- Ablegeliste: PLatzhalter werden in der Ausgangsliste bei Kopierlisten nicht mehr angezeigt. So soll verdeutlicht werden, dass Elemente trotz Ablage dort verbleiben.

## 2.11.3
### Änderungen
- Eingabehilfe
  - Entfernt die Tasten 'Ò' und 'Ù' aus 'Französische Sonderzeichen' ([#933](https://github.com/orgs/iqb-berlin/projects/13/views/1?pane=issue&itemId=142815291&issue=iqb-berlin%7Cverona-modules-aspect%7C933))

### Fehlerbehebungen
- Tabelle
  - Korrigiert fehlerhafte Schreibschutz-Einstellung für Kontrollkästchen ([#929](https://github.com/orgs/iqb-berlin/projects/13?pane=issue&itemId=142569164&issue=iqb-berlin%7Cverona-modules-aspect%7C929))
- Formel-Bereich
  - Korrigiert die Cursor- und Scrollposition bei der Eingabe von Text mit der IQB-Tastatur ([#936](https://github.com/orgs/iqb-berlin/projects/13/views/1?pane=issue&itemId=145272051&issue=iqb-berlin%7Cverona-modules-aspect%7C936))

## 2.11.0
### Fehlerbehebungen
- Eingabebereich
  - IQB-Tastatur/Eingabehilfe
    - Text wird zur aktuellen Cursorposition gescrollt
    - Behebt Fehler bei der automatischen Höhenanpassung
- Korrigiert die automatische Seitennummerierung beim Ändern der Seitendarstellung einer Aufgabe zur Laufzeit
- Tabelle
  - Implementiert die Darstellung von Validierungen für Kindelemente

### Änderungen
- Audio/Video
  - Speichert die bereits verstrichene Zeit von Hinweisen
- Eingabefeld
  - Ermöglicht das Einfügen von Text aus der Zwischenablage, wenn die zulässige Maximallänge eingestellt ist


## 2.10.1
### Fehlerbehebungen
- Audios und Videos
  - Korrigiert das Einblenden des Hinweises zum Starten
### Änderungen
- Textmarkierung
  - Hinweistext zur Auswahl des Endes einer Textmarkierung verwendet Weiß als Hintergrundfarbe

## 2.10.0
### Neue Funktionen
- Unterstützt den Print-Modus der Verona-Spezifikation 6.0
  - Wird der Player im Studio in der Druckvorschau aufgerufen, werden alle Seiten einer Unit
    gestapelt dargestellt. Das Ausblenden von Seiten und Seiten wird in dieser Ansicht unterdrückt.
    Optional kann in der Druckansicht der Alias der Elemente eingeblendet werden.

## 2.9.4
### Neue Funktionen
- Der Zustand von Abschnitten mit Regeln zur Sichtbarkeit wird in eigener Variable gespeichert
- Kennzeichnet die Elemente mit Datenattributen für ID und Alias, um sie im Replay der Kodierbox identifizieren zu können

## 2.9.2
### Fehlerbehebungen
- Schriftgröße von Kontrollkästchenbeschriftung hat den eingestellten Wert.

## 2.9.0
### Fehlerbehebungen
- Korrigiert bei Rechenkästchen die Position von schwebenden, hinten positionierten Eingabehilfen
- Behebt das Flackern vorhandener Markierungen beim Erstellen neuer Bereichs-Markierungen

## 2.8.0
### Neue Funktionen
- Beim Aufgabenwechsel wird der Zustand der aktuellen Aufgabe zur Sicherung an den Host (i. d. R. Testcenter) gesendet

## player/2.7.4
### Änderungen
- Reduziert die Verzögerung für das Senden von Änderungsmitteilungen

### Fehlerbehebungen
- "neu anfangen" aktualisiert den Wert von Geogebra-Variablen

## player/2.7.3
### Fehlerbehebungen
- Behebt Wiederherstellungsfehler von Geogebra-Variablen beim erneuten Öffnen einer Aufgabe

## 2.6.4
### Neue Funktionen
- Beim Seitenwechsel werden aktive Buttons zum Markieren von Texten zurückgesetzt

## Änderungen
- Beim Hervorheben von Textabschnitten durch Buttons werden andere Hervorhebungen zurückgesetzt

### Fehlerbehebungen
- Fasst aufeinanderfolgende markierte Wörter in den Antwortdaten von Texten zu Bereichen zusammen

## 2.6.0
### Neue Funktionen
- Unterstützt Verona API 6.0
  - Sendet Fehlermeldungen an den Host,
    - wenn Mediaelemente nicht geladen werden können
    - wenn die Dauer von Audio- und Video-Elementen nicht ermittelt werden kann
    - wenn die Ladezeit 20 Sekunden überschreitet
  - Ermöglicht dem Host das Ausblenden von Buttons zur Unitnavigation

### Fehlerbehebungen
- Korrigiert die Validierung von Eingabefeldern mit eingestellter maximaler Länge

### Änderungen
-  Ändert die Dauer von Texthervorhebung auf 60 Sekunden

## 2.5.0
- Unterstützung neuer Funktionen; siehe Allgemein

## 2.4.11
### Fehlerbehebungen
- Korrigiert das Markieren von Text, der Texthervorhebungen beinhaltet

## 2.4.7
### Fehlerbehebungen
- Behebt Fehler bei der Zurück-Navigation im Schaltflächen-Blätter-Modus

## 2.4.5
### Änderungen
- Markieren von Text
  - Verhindert unter Windows Mobile das Öffnen des Kontextmenüs

## 2.4.4
### Änderungen
- Textelement:
  - Markierte Bereiche werden innerhalb hervorgehobener Bereiche anzeigt

## 2.4.2
### Fehlerbehebungen
- Eingabefeld im Lückentest: Eingestellte Zeichenbegrenzung wird von IQB-Tastatur berücksichtigt

## 2.4.1
### Änderungen
- Stellt sicher, dass auch Audios/Videos mit langer Ladezeit nach dem Starten über ihre Statusänderung informieren

### Fehlerbehebungen
- Behebt Darstellungsfehler aud dem iPad beim Fortschrittsbalken und der Zeitanzeige von Audios/Videos
- Ermöglicht bei "Wort korrigieren" die Eingabe von Zeichen ohne zunächst das falsch geschriebene Wort durchstreichen zu müssen


## 2.4.0
### Neue Funktionen
- Unterstützt Tastatur und Eingabehilfe für Rechenkästchen
- Unterstützt neuen Verona API Modus zum Seitenwechsel 'Buttons'
- Unterstützt neues Auslöser-Element
- Unterstützt die Option des Ausblendens der Betriebssystem-Tastatur bei Eingabehilfen
- Unterbindet das Auswählen von Eingaben in Rechenkästchen
- Tastatur verfügt über Taste zum Schließen

### Änderungen
- Seiten, die ausschließlich ausgeblendete Abschnitte beinhalten, werden ausgeblendet und aus der Navigationsleiste des Testcenters und des Studios entfernt
- Beim Fokus-Wechsel zwischen Elementen mit Eingabehilfe oder Tastatur wird deren Animation unterbunden
- Zentriert den eingeblendeten Seiten-Scroll-Button in Bezug zur eingestellten Seitengröße
- Audios/Videos informieren nun unmittelbar nach dem Starten über ihre Statusänderung
- Überarbeitung der Postion und Dimension von Tooltips
- Überarbeitung der Positionierung von Eingabeelementen beim Öffnen der Tastatur

### Fehlerbehebungen
- Korrigiert die Anzeige der Anzahl der Durchläufe von Audios und Videos
- Stellt die bereits abgelaufene Zeit beim Einlenden von Abschnitten beim erneuten Aufruf einer Aufgabe wieder her
- Rechenkästchen: Verhindert auf Tablets das Öffnen des nativen Kontextmenüs für ausgewählten Text

## 2.3.0
### Neue Funktionen
- Unterstützt neue Funktionen für Geometrie und Rechenkästchen aus Editor 2.3.0
### Änderungen
- Eingestellte IQB-Tastatur erscheint wieder auf Windows-Devices mit Touchscreen

## 2.2.5
### Änderungen
- Für das Einblenden der IQB-Tastatur wird wie in den vorhergehenden Version (< 2.2.0)
  wieder auf die Überprüfung des Betriebssystem verzichtet

## 2.2.4
### Fehlerbehebungen
- Stellt die bereits abgelaufene Zeit beim Einlenden von Abschnitten beim erneuten Aufruf einer Aufgabe wieder her

## 2.2.3
### Fehlerbehebungen
- Behebt Fehler (in Version 2.2.2) beim Aufgabenwechsel im IQB-Studio bei geöffnetem Vorschau-Reiter

## 2.2.2
### Änderungen
- Verlängert bei "magnetischem Scroll-Verhalten" die einzelnen Seiten einer Unit,
  um Elemente an den Seitenenden besser erreichen zu können
### Fehlerbehebungen
- Unterbindet bei "magnetischem Scroll-Verhalten" das "Zurückspringen" von Seiten
  bei Benutzung des Scroll-Knopfes unter Firefox

## 2.2.1
Unterstützt Fehlerbehebungen aus Editor 2.2.1
### Verbesserung
- Verbessert das "magnetische" Scroll-Verhalten

## 2.2.0
Unterstützt neue Elemente und Einstellungen von Editor 2.2.0
### Änderungen
- Tastatur: Erscheint nicht auf nicht-mobil Geräten
- Font-Format ausgetauscht
### Fehlerbehebungen
- Positionierung von Eingabefeldern in Lückentexten (IPad)
- Checkbox in Lückentexten repariert

## 2.1.2
### Änderungen
- "Zurücksetzen"-Knopf des Geogebra-Elements
  - Position oberhalb des Elements
  - mit Beschriftung "neu anlegen"
  - neues Icon

## 2.1.1 deleted

## 2.1.0
### Neue Funktionen
- Der Player zeigt nur Unitdefinitionen an, die mit der gleichen Editor-Version erstellt wurden.
  Ältere Unitdefinitionen müssen daher zunächst mit einem Editor in der Version 2.1 geöffnet
  und gespeichert werden.

### Fehlerbehebungen
- Klappliste-Element repariert (ist wieder anklickbar)
- Optionsfelder: Textausrichtung bei mehrzeiligen Optionen orientiert sich wieder an der ersten Zeile
- Optionsfelder mit Bild: Optionen richten sich wieder nach unten aus

## 2.0.3
### Fehlerbehebungen
- Korrigiert Sichtbarkeitsregeln von Abschnitten mit undefinierten (leeren) Werten

## 2.0.2
### Fehlerbehebungen
- Korrigiert das automatische Haften von Markierknöpfen und den Kopfzeilen von Optionstabellen
  (Problem in Version 2.0.0 und 2.0.1)

## 2.0.1
### Änderungen
- Passt das Einbinden des Symbols für den Radiergummi an die Sicherheitseinstellungen des Testcenters an

## 2.0.0
### Neue Funktionen
- Unterstützt nur Unit-Definitionen, die mit der aktuellen Editor-Version erstellt wurden
- Umstellung der Schriftart von Roboto zu Nunito Sans
- Unterstützt die Anzeige von Tooltips innerhalb von markierbaren Texten
- Unterstützt die Anzeige von Tooltips bei Knopfelementen
- Ablegeelemente verfügen über einen optionalen Abspielknopf für Audios
- Beim Senden von "Presentation Complete" werden nur diejenigen Elemente berücksichtigt,
  die als "Relevant für 'Presentation Complete'" gesetzt sind
- Unterstützt die Regeln zur Sichtbarkeit von Abschnitten, indem die erreichten Werte
  von Elementen und Zustandsvariablen berücksichtigt werden.
  Die Funktionalität kann zur Darstellung von Text, nach dem Hören eines Audios und
  in Verbindung mit Zustandsvariablen zur Darstellung von Hypertexten verwendet werden
- Die virtuelle Tastatur des Players kann durch die ausgewählte Eingabehilfe erweitert werden
  Auf Tablets wird in diesem Fall lediglich die Tastatur nicht aber die Eingabehilfe eingeblendet
- Passt die Höhe von Eingabebereichen mit eingestellter "Automatischer Höhenanpassung" während der Eingabe an

### Verbesserungen
- Entfernt überflüssige leere Fläche von immer sichtbaren Seiten, wenn diese oben dargestellt werden
- Unterbindet das Öffnen eines Kontextmenüs für Videos
- Unterbindet den Bild in Bild Modus für Videos (Ausnahme: Firefox)
- Bei Eingabehilfen, die die virtuelle Tastatur erweitern, werden Zahlen ausgeblendet, da die Tastatur bereits über Zahlen verfügt
- Verbessert die Anzeige von Validierungsfehlern in Lückentextelementen
  Es können gleichzeitig Fehler von mehreren Elementen dargestellt werden, da
  keine Tooltipfunktionalität mehr verwendet wird.

### Fehlerbehebungen
- Korrigiert Haftfunktionalität von Markierknöpfen bei eingestelltem "Blätter-Modus"
- Behebt Fehler beim Ausblenden der Bildlaufknöpfe am unteren Bildrand

## 1.32.0
### Neue Funktionen
- Das Präfix "aspect" im Dateinamen wird durch "iqb" ersetzt.
  Der aktuelle Editor heißt "iqb-editor-aspect-1.32.0"
- Ändert die Metadaten entsprechend der Verona Interfaces Specification zu Version 5.0

### Verbesserungen
- Player stellt keine eigene Meldung mehr dar, wenn er vom Host die Meldung erhält,
  dass die Navigation verweigert wird. Diese Meldung ist Aufgabe des Hosts.

## 1.31.0
### Verbesserungen
- Verbessert die Positionsbestimmung für schwebende Eingabehilfen

### Fehlerbehebungen
- Korrigiert die Darstellung von Platzhaltern in Ablegelisten von Lückentexten
- Korrigiert die Position der Tasten in rechts positionierten Eingabehilfen

## 1.30.5
### Fehlerbehebungen
- Ablegelisten
  - Bilder in Ablegelisten tragen nun korrekt ihre ID und produzieren keine Fehler
  - Vorschau behält die größe des gezogenen Elements
  - Mauszeiger bleibt an der Position an der das Element angefasst wurde
  - Überarbeitete Regeln zur erkennung von validen Ablagen

## 1.30.4
### Fehlerbehebungen
- Korrigiert Tastatureingabefehler beim Tablet bei gleichzeitiger Verwendung von Tastatur und Eingabehilfe

## 1.30.3
### Fehlerbehebungen
- Ersetzt den temporären Platzhalter von Bilder in Ablegelisten, die Verdrängung erlauben
- Behebt Fehler beim Verdrängen von Elementen, die aus Kopierlisten stammen

## 1.30.2
### Verbesserungen
- Wenn ein Element ein anderes Element in einer Ablegeliste verdrängen soll,
  wird die Darstellung des zu verdrängenden Listenelements unterbunden, sobald der Platzhalter erscheint.

## 1.30.1
### Fehlerbehebungen
- Repariert die Indices von gezogenen Drag-and-Drop-Elementen bei dynamisch zentrierter Ausrichtung

## 1.30.0
### Fehlerbehebungen
- Behebt Probleme bei Lückentexten mit Knopfelementen
  Bei Lückentexten mit mehreren Elementen und mindestens einem Knopfelement,
  wurde den Elementen teilweise die Eigenschaften des Knopfelements zugeordnet

## 1.29.3
### Fehlerbehebungen
- Korrigiert die Position des Textes auf gezogenen Ablegelistenelementen

## 1.29.2
### Fehlerbehebungen
- Korrigiert die Warnmeldungsrahmenfarbe von als Pflichtfeld markierten Ablegelisten
- Korrigiert die Position von schließenden Zitatanführungszeichen in auf Chrome basierenden Browsern

## 1.29.1
### Verbesserungen
- Ändert die voreingestellte Hintergrundfarbe bei Ablegelisten für Ablegeankündigung
- Ändert die Rahmenfarbe für Eingabefelder, Eingabebereiche, Formeln und Optionsfelder in Lückentexten
- Überarbeitet Mauszeiger für Ablegelisten
  - Wird in der Ursprungsliste "Elemente kopieren" benutzt, wird der "Kopieren"-Mauszeiger verwendet
  - Ist ein Ablegen nicht erlaubt, wird der "Verboten"-Mauszeiger benutzt
  - In allen anderen Fällen (das beinhaltet alle Flächen außerhalb von Ablegelisten) wird der
    "Verschieben"-Mauszeiger verwendet
  - **Die Darstellung der Mauszeiger ist abhängig vom Betriebssystem**

### Fehlerbehebungen
- Speichert Änderungen an GeoGebra-Elementen, die durch Benutzung der
  Rückgängig- und Wiederherstellen-Knöpfe ausgelöst wurden
- Korrigiert die Ablegeankündigung für leere Ablegelisten
- Verhindert das Ablegen von Elementen, die nicht zu einer Ablegeliste gehören


## 1.29.0
### Verbesserungen
- Elemente von Ablegelisten, die nur ein Element zulassen, werden nur dann zentriert dargestellt,
  wenn die Ablegelisten innerhalb von Lückentexten angelegt sind
- Eingabehilfen bewegen sich innerhalb des sichtbaren Bereichs einer Seite mit,
  wenn die Seite gescrollt wird

### Fehlerbehebungen
- Stellt die erreichte Sichtbarkeit von Abschnitten mit eingestellter Verzögerung
  beim erneuten Laden einer Unit wieder her
  Folgendes ist zu beachten:
  - Abschnitte mit eingestellter Verzögerung dürfen nicht leer sein
  - Bereits verstrichene Zeit kann beim erneuten Laden berücksichtigt werden

## 1.28.4
### Fehlerbehebungen
- Korrigiert Darstellungsfehler von hervorzuhebenden Textbereichen, bei gleichzeitiger Markierung

## 1.28.3
### Verbesserungen
- Änderungen an hervorzuhebenden Textbereiche
  - Die Dauer der Anzeige beträgt 15 Sekunden
  - Es ist immer nur eine Hervorhebung aktiv

### Fehlerbehebungen
- Korrigiert das Scroll-Verhalten von versteckten Abschnitten mit unterschiedlichen Verzögerungen
- Korrigiert Darstellungsfehler von Eingabefeldern in Lückentexten in FireFox

## 1.28.2
### Verbesserungen
- Ermöglicht die Interaktion mit Elementen, die sich hinter einem Rahmenelement befinden
- Vereinheitlicht die vertikale Ausrichtung von Kindelementen von Lückentexten

### Fehlerbehebungen
- Behebt Fehler beim Hochladen von Aufgaben mit HTML-Sonderzeichen ins Testcenter

## 1.28.1
### Verbesserungen
- Darstellung und Verhalten der Warnmeldung von Formelelementen
  verhalten sich analog zu anderen Elementen
- Korrigiert die vertikale Ausrichtung von Ablegelisten in Lückentexten

### Fehlerbehebungen
- Behebt das versehentliche Löschen von Text beim Entfernen von
  Markierungen aus Textelementen (im Firefox-Browser)


## 1.28.0

### Neue Funktionen
- Macht das neue Element "Bildbereiche" im Player verfügbar
  "Aktive Bereiche" werden beim Anklicken durch den User mit der
  eingestellten Farbe gefüllt.
- Eingabebereiche mit "dynamischen Zeilen" passen die Anzahl
  ihrer Zeilen an das gegebene Seitenformat an
- Optionale Tastatursymbole von Eingabefeldern und -bereichen
  werden nach erster Benutzung der Elemente ausgeblendet
- Die neue Eingabehilfe "Eigene Zeichen" nutzt weitestgehend das Layout
  der Eingabehilfe "Französische Sonderzeichen"
- Ist die Texteingabe bei Eingabefeldern auf eine Maximallänge begrenzt, kann kein
  Text über die Zwischenablage eingefügt werden
- Vordefinierte markierte Bereiche in Texten können gezielt über vordefinierte Klicks auf
  Navigationsknöpfe für 30 Sekunden farblich hervorgehoben werden
- Aktiviert verborgene Abschnitten mit der angegebenen Verzögerung (in Millisekunden)

### Verbesserungen
- Verbessert die Performanz von GeoGebra-Elementen
- Ändert die Metadaten entsprechend der Verona Inferfaces Specification
- Zeigt Ladeanimationen während des Ladens von GeoGebra-, Video- und Audioelementen
- Wendet die angegebene Zeilenhöhe bei Optionsfeldern auch auf die Beschriftung an

### Fehlerbehebungen
- Zeigt Validierungsfehler ohne angegebene Warnmeldungen nur mit rotem Rahmen an
- Korrigiert fehlende Warnmeldungen beim Schieberegler/Zahlenstrahl
- Verhindert die Anzeige von Bildlaufleisten bei Geogebra-Elementen mit fester Größe


## 1.27.0
- Add new input assistance presets ('Space' and 'Comma').
  The preset 'Space' can be used to separate words.
  The preset 'Comma' can be used to add commas in texts.
- Add optional arrow keys to the input instance.
  This is useful for the 'Comma' and 'Space' presets.
- Add optional enter keys to the input instance of text areas.
- Improve placeholder behavior and styling of drop lists

## 1.26.3
- Support editor version 1.33.3

## 1.26.2
- Fix reading of old unit definition of likert options, radio-group-images image position and drop-list option with empty text

## 1.26.1
- Fix reading of old unit definition of likert-row, radio-group-images and drop-list
- Fix strike-through in toggle-button to only appear after a value is set

## 1.26.0
- Improve performance by reducing the frequency of change notifications to the host
- Display pages in scroll mode without generated spacing
- Add scroll buttons to pages that can be scrolled
- Display validation errors for children of cloze elements and for drop lists
- Fix reset option of dropdown element
- Improve setting of the height of placeholders in drop lists

## 1.25.2
- Fix the scroll position of input elements when
  opening the virtual keyboard in small browser views
  In small browser views elements are now scrolled
  to the top of the view instead of the middle of the view

## 1.25.1
- Fix sending unit state values to the backend

## 1.25.0
- Scroll page when opening the virtual keyboard
- Scroll to section after it is unlocked
- Fix initialisation problems of elements in hidden sections
- Resolve response status issues after re-entering a unit
- Fix problems with restoring drop-list, radio, radio-group-images,
  dropdown, toggle-button, likert-row values when re-entering the unit
- Reset the shift key after entering a capital letter
- Add software tests

## 1.24.0
- Fix display of empty dynamic drop lists on iOS 14

## 1.23.0
- Show virtual keyboard only on mobile devices. If a hardware keyboard is connected,
  the virtual keyboard is disabled after pressing the first hardware key.
- Scroll focused text element into the browser view, when using the virtual keyboard

## 1.22.1
- Fix reading of old radio button group options

## 1.22.0
- Fix drop list appearance
  Should no show up even without any contained items; shows outline etc.
- Implement ability to display sections depending on the status of audios/videos
- Fix delay of hints for audios and videos
-> Contains fixes and support for editor release 1.28.0

## 1.21.0
- Implement page navigation action for buttons
- Prevent pasting in text fields and areas with math keyboard
- Implement link variant of the button component
- Implement textfield option to restrict characters of the selected assistance
- Add support for reworked grid parameters
  Refer to Editor patch notes for 1.27.0 for additional info on reworked systems

## 1.20.1
- Fix styling issues with some elements in version 1.20.0

## 1.20.0
- Implement readonly for text fields of cloze elements
- Set the default language of the player to German
- Fix height of elements with dynamic positioning and fixed size
- Fix dimensions of image elements with dynamic positioning and fixed size
- Fix positioning of floating virtual keyboard for fixed size elements
- Fix positioning of floating marking bar when text element is dynamically positioned and has fixed size
- Fix display of fixed size dynamic elements on iPad
- Fix selecting and marking of text on iPad

## 1.19.0
- Remove border of slider rectangle in number line mode at position 0
- Set the minimum height of a page to the screen size
- Set background color of page
- Improves scroll snap behaviour for small pages

## 1.18.0
- Show arrow for slider in number line mode
- Center the position of slider rectangle in number line mode
- Color the slider rectangle in number line mode also in position 0
- Add a Unicode font to display squares, bars, and dots

## 1.17.0
- Add animation for fixed virtual keyboard
- Fix the display of dynamic elements with negative z-index
- Use dot instead of comma as thousands separator in slider
- Do not color the progress on the number line

## 1.16.0
- Start the valid value range for DropDown, Likert, RadioGroup, RadioGroupImages and ToggleButton at 1
  Attention! This can lead to incompatibilities when reloading units that were answered in IQB - TestCenter
  with AspectPlayer < 1.16.0. Already saved results are displayed incorrectly for these elements.
- Improve centering of layout
- Disable logs to console in production
- Enable autostart of audios/videos when reloading the unit
- Mark text without selecting first
- Show marking options as popup when text is selected
- Implement virtual keyboards for 'place value', 'numbers and basic operators', 'square, dash and dot'
- Show virtual keyboard optionally on the right side of the view

## 1.15.0
- Fix restoring of toggle buttons
- Prevent audio/video hint text from being displayed after reloading a played audio/video file
- Fix marking text when the selection is empty at the end
- Improve checking of responsesProgress of compound elements

## 1.14.0
- Specify the colors for marking in hexadecimal notation
- Improve  the determination of the ResponseProgress
- Change metadata for Verona Api 4.0
- Fix unstable behavior when marking text
- Fix disappearance of scrollable pages with dynamic content

## 1.13.0
 - Improve page snapping when scrolling when concat-scroll-snap property is selected
 - Color the disabled progress bar of the media player green
 - Fix the section from being placed in front of elements with negative z-index
 - Fix saving of drop list elements
 - Show warning messages of input fields at event 'NavigationDenied' only if reason "responsesIncomplete" is sent

## 1.12.0
- Use fixed size property for dynamic button, drop-list and text-field components
- Prevent scrollbars for static buttons with images
- Fix the playability of dependent audios and videos
- Fix storing/restoring of the playback time of audios and videos
- Fix disabling mute button of audios and videos
- Use z-index property for all elements
- Fix the response status when re-entering the unit
- Ignore blank pages when calculating the response progress
- Fix position of virtual keyboard for text areas
- Rename marking tag of text to 'aspect-marked'
- Restore the state of likert elements when re-entering a unit
- Change saving format of text markers

## 1.11.0
- For spelling element use the same font properties for input field and button
- Change cross out behaviour of spelling element. The button now behaves as
  toggle button and sets the focus to the input element only when it is crossed through.

## 1.10.0
 - Add virtual keyboard for comparison operators only
 - Fix volume setting of audios and videos
 - Fix page turning in Test Studio

## 1.9.0
 - Add support for new frame element

## 1.8.0
 - Fix reading of highlight properties of text elements
 - Add support for new elements: slider and spelling

## 1.7.0
 - Hint and autostart functionality of videos and audios is initialized only
   after dependencies to other audios and videos have been resolved
 - Remove minus sign if remaining time in audio/video player is 0
 - Fix playback option for videos
 - Disable mute control if wanted
 - Fix dependency resolving problems with audios and videos, when minRuns and maxRuns have the same value
 - Add rubber icon to delete text marks
 - Restrict the allowed inputs for the virtual keyboard (only numbers and numbers and operators).
   If these virtual keyboards are used, input via the normal keyboard is also restricted to these
   characters.
 - Allow or disallow scaling of videos and images. If the allowed, the video or image will be scaled as far as its
   container (static element or grid) allows, otherwise only up to its maximum native size.
 - Improve cursors of draggable items


## 1.6.0
 - Include audios and videos in presentationProgress. The presentation will not be completed until all audios and videos
   with the minRun property have been played.
 - Fix style and scroll behavior of marking buttons
 - Fix problem with truncated text in text components when using large font sizes
 - Hide audio and video control bar when no control is marked for display
 - Add the floating variant of the virtual keyboard for numbers and numbers + operators
 - Hide mute control if wanted
 - Use minimum volume value (value between 0 and 1)
 - Use default volume value  (value between 0 and 1)
 - Use minimal height setting for dynamic elements

## 1.5.0
 - Show the magnifier only when the mouse is over the image
 - Fix saving of inputs via the virtual keyboard
 - Show background color for dynamic sections
 - Set default volume of audios and videos to 80%
 - Play audios and videos depending on others. If an audio or video is defined as dependent on another, it
   cannot be played until the latter has played the minimum number of its runs
 - Make sure that settings of Boolean values are taken over from the editor to the player.
   The error occurred with the progress bar of the video element.

## 1.4.1
  - Make text underlinable
  - Fix marking of text

## 1.4.0
  - Add error-messages to DropList
  - Save values of DropList
  - Send responseProgress 'complete' when all required elements are valid
  - Prevent simultaneous media playback
  - Fix position of virtual keyboard when it appears above a text field

## 1.3.0
 - Add adjustable magnifier for images
 - Fix delay for hints in audio and video player
 - Fix delay for auto start in audio and video player
 - Send presentationProgress 'complete' when elements are displayed
 - Implement unit navigation for button elements
 - Show optional images for radio button groups

## 1.2.4
 - Support the possibility to set the display of the remaining runs

## 1.2.3
 - [Bug] Fix position of error warn message for radio buttons

## 1.2.2
 - Turn the display of the audio/video start button on and off
 - Turn the display of the audio/video pause button on and off
 - Turn the display of the audio/video progressbar on and off
 - Turn the display of the audio/video progressbar on and off
 - Turn the use of the audio/video progressbar on and off
 - Turn the display of the audio/video volume controls on and off
 - Turn the display of the audio/video remaining time display on and off
 - Change the display mode of the audio/videoAudio/video time by clicking on it
 - Display audio/video hint text below the control panel
 - Display audio/video hint text with delay (in milliseconds)
 - Start audio/video automatically when entering the unit
 - Start audio/video automatically when entering the unit with delay (in milliseconds)
 - Restart audio/player automatically
 - Allow a maximum number of playbacks
 - Display current playback and maximum playback when a maximum number of playbacks is set
 - Detect if elements are visible on the screen

## 1.2.1
- Apply audio and video appearance properties of the editor to the player
- Add space for hints beneath the control bar for audios and videos
- Save the current playback time of audio and videos

## 1.2.0
- Add custom control bar for audio and video elements
- Change background color and font size of virtual keyboard keys
- [bug] Solve problem with deleting text markers in Firefox

## 1.1.1
- Fix reading of existing elements

## 1.1.0
- Make texts markable
- Implements virtual keyboard for special characters
- Implements autosize for grid columns and grid
- Allow different positions for always visible page
- [bug] Remove unnecessary scrollbars from images in Firefox

## 1.0.11
- Disable autocomplete for text field and text area

## 1.0.10
- [bug] Center single column pages
- [bug] Allow aspect ratio for always visible side over 50%
- Display validation messages in small font size directly below the input line

## 1.0.9
- Allow loading of all aspect module unit definitions

## 1.0.8
- [bug] Don't show needless scrollbars for radio button group and validation messages
- [bug] Fix/Allow resizing of text area
- Support Roboto font
- [bug] Reset pages when loading a new unit definition
