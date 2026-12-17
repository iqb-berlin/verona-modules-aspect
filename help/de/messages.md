# Meldungen und Rückfragen

## Meldungen unten am Bildschirm

Kurze Meldungen erscheinen unten am Bildschirm und verschwinden nach einigen Sekunden von selbst. Eine Bestätigung wie
*Abschnitt in Zwischenablage kopiert* sagt nur, dass etwas geklappt hat. Warnungen und Fehler sagen, dass etwas nicht
übernommen wurde:

| Meldung | Was geschehen ist und was zu tun ist |
| --- | --- |
| *Eingabe ungültig* | Ein Wert wurde nicht übernommen, etwa eine leere Pflichtangabe oder eine Zahl außerhalb des Erlaubten. Das Feld zeigt darunter den Grund, etwa *Höchstens 100 – letzter gültiger Wert wiederhergestellt*. Es gilt der letzte gültige Wert. Da die meisten Felder schon beim Tippen übernehmen, ist das oft ein Zwischenstand: Wird in ein Feld bis 100 „150“ getippt, bleibt 15. |
| *ID ist bereits vergeben*, *ID enthält unerlaubtes Leerzeichen*, *ID enthält unerlaubte Zeichen* | Die neue ID wurde nicht übernommen (Regeln siehe [Eigenschaftenfeld](properties-panel.html)). |
| *Die Datei konnte nicht geladen werden. Es wurde kein Element angelegt.* | Die gewählte Datei für ein Bild oder Video ließ sich nicht lesen. Mit einer anderen Datei erneut versuchen. |
| *Diese Audiodatei lässt sich nicht lesen.* | Der Browser kann die gewählte Datei nicht als Audio lesen; es wurde nichts geladen. Die Datei in einem Audioprogramm neu speichern oder eine andere wählen. |
| *Dieser Browser kann Audiodateien nicht umwandeln. …* | Ein Audio wird beim Laden umgewandelt (siehe [Audio](audio.html)), und dieser Browser kann das nicht; es wurde nichts geladen. Ein aktueller Chrome, Edge oder Firefox kann es. |
| *Das Audio konnte nicht umgewandelt werden.* | Im Fenster *Audio importieren* ist das Umwandeln mit den gewählten Einstellungen gescheitert, und *Speichern* bleibt gesperrt. Jede geänderte Einstellung versucht es erneut; sonst *Abbrechen*. |
| *Dieses Bild ließ sich nicht verkleinern* | Die Bilddaten lassen sich nicht lesen. Das Bild in einem Grafikprogramm neu speichern und erneut hochladen. |
| *Der Abschnitt wurde nicht ersetzt …* | Beim Einfügen eines Abschnitts sollte ein Abschnitt ersetzt werden, und das Löschen wurde abgelehnt. Der einzufügende Abschnitt ist verworfen. |
| *Ein Inhalt der Aufgabe konnte nicht geladen werden.* | Ein Bild, Audio, Video oder eine Geometrie fehlt. *Anzeigen* öffnet die [Hinweise zur Aufgabe](unit-hints.html) mit Grund und Abhilfe. |

## Rückfragen vor dem Löschen

Bevor eine Seite, ein Abschnitt oder Elemente gelöscht werden, fragt der Editor nach, etwa *Elemente löschen?*; bei
Elementen listet er, welche es sind. *Abbrechen* ist vorausgewählt, damit die Eingabetaste nichts löscht.

Verweist anderes auf das, was gelöscht werden soll, zeigt die Rückfrage ein Warnsymbol und unter *Verweise auf* jede
Stelle, die betroffen ist. Verweise gibt es:

- von einer [Sichtbarkeitsbedingung](visibility-rules.html) auf ein Element oder eine Zustandsvariable;
- von einem Knopf oder Auslöser auf die [Zustandsvariable](state-variables.html), die er ändert;
- von einer Ablegeliste auf die Ablegelisten, mit denen sie Einträge tauscht;
- von einem Audio oder Video auf ein anderes, das vorher gelaufen sein muss;
- von einem Text auf die Textmarkierungen, deren Farben er anbietet;
- von einem Knopf oder Auslöser auf den Textabschnitt, den er hervorhebt; beim Löschen des Texts nennt die Rückfrage
  ihn *Textbereich*;
- von einem Knopf mit *Seitennavigation* auf die Seite, zu der er führt.

*Löschen und Verweise entfernen* löscht und nimmt die Verweise mit heraus; sie lassen sich danach nicht zurückholen.
Fällt eine Sichtbarkeitsbedingung weg, ändert sich, wann ihr Abschnitt erscheint; ein Abschnitt ohne Bedingungen ist
immer sichtbar. *Zum Element* und *Zum Abschnitt* brechen das Löschen ab und führen zu der Stelle, die verweist, damit
sie zuerst angesehen oder anders eingestellt werden kann.

![Rückfrage vor dem Löschen mit Verweisen](delete-references.png "Das Kontrollkästchen soll gelöscht werden; ein Abschnitt fragt in seiner Sichtbarkeitsbedingung danach.")

Dieselbe Rückfrage kommt in zwei weiteren Fällen:

- *Text ändern?*: Im [Textdialog](text-editing.html) wurde ein Bereich zum Hervorheben gelöscht, auf den ein Knopf
  oder Auslöser verweist. *Ändern und Verweise entfernen* übernimmt den Text.
- *Zustandsvariablen löschen?*: Im Dialog *Zustandsvariablen verwalten* wurde eine Zustandsvariable gelöscht, nach der
  noch etwas fragt. Abgelehnt, bleiben die Zustandsvariablen, nach denen gefragt wird; die übrigen Änderungen des
  Dialogs gelten trotzdem.

## Rückfragen beim Einfügen eines Abschnitts

Der Dialog *Seitenabschnitt einfügen* prüft den Abschnitt, bevor er eingefügt wird:

- *Doppelte IDs festgestellt. Weiter mit neu generierten IDs?* Elemente des Abschnitts tragen IDs, die die Aufgabe
  schon hat, etwa weil derselbe Abschnitt zum zweiten Mal eingefügt wird. Mit *Bestätigen* bekommen alle Elemente des
  eingefügten Abschnitts neue IDs.
- Tragen nur Einträge von Ablegelisten Namen, die es schon gibt, bekommen nur diese Einträge neue Namen.
- Soll ein Abschnitt ersetzt werden, der nicht leer ist, kommt die Rückfrage zum Löschen.

## Beim Laden einer Aufgabe

- *Aufgabendefinition wird aktualisiert*: Die Aufgabe wurde mit einer älteren Version des Editors gebaut und wird mit
  *Aktualisieren* auf den heutigen Stand gebracht. Ist sie danach gespeichert, können ältere Versionen des Editors und
  Players sie nicht mehr öffnen.
- *Aufgabenversion ist neuer als dieser Editor*: Die Aufgabe wurde mit einer neueren Version gebaut. Dieser Editor
  öffnet sie nicht; sie wird mit der neuesten Version des Editors geöffnet.
- *Aufgabenversion ist veraltet* oder *Aufgabendefinition konnte nicht gelesen werden*: Die Aufgabe lässt sich mit
  diesem Editor nicht öffnen. Eine sehr alte Aufgabe wird zuerst mit der Version 1.38 oder 1.39 aktualisiert.

## Unerwarteter Fehler

Geht im Editor etwas schief, womit er nicht gerechnet hat, erscheint der Dialog *Unerwarteter Fehler*. Danach kann
die Aufgabe in einem falschen Zustand sein; vor dem Speichern lohnt ein Blick in die Vorschau. Mit *Fehler melden*
entsteht ein Fehlerbericht, auf GitHub, als E-Mail oder in der Zwischenablage. Er hilft am meisten, wenn die Aufgabe
oder ein Link darauf beiliegt.
