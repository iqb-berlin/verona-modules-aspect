# Sichtbarkeit von Abschnitten

## Wofür sie da ist

Ein Abschnitt kann im Player verborgen bleiben, bis eine Bedingung erfüllt ist, etwa bis eine Frage beantwortet oder
ein Audio gehört ist. Die Bedingungen gibt es nur im Erweiterten Modus; sie werden im
[Abschnittsmenü](sections.html) mit *Sichtbarkeit* bearbeitet. Ein Abschnitt ohne Bedingungen ist immer sichtbar. Der
Editor zeigt jeden Abschnitt, auch einen mit Bedingungen; was sie bewirken, zeigt erst die Vorschau.

## Der Dialog

Eine Bedingung besteht aus drei Teilen:

- *Variablen/Element-ID*: das Element oder die [Zustandsvariable](state-variables.html), nach dem oder der gefragt
  wird;
- *Operator*: etwa *ist beantwortet*, *wurde bearbeitet*, *Enthält* oder ein Vergleich wie = oder ≥;
- *Wert*: womit verglichen wird, wo der Operator einen braucht.

Was verglichen wird, hängt vom Element ab: bei einem Eingabefeld der Text, bei Optionsfeldern die Nummer der gewählten
Option, bei Audio und Video die Zahl der Durchläufe. Das Fragezeichen oben rechts im Dialog öffnet eine Tabelle dazu,
und unter dem *Wert* steht ein Hinweis für das gewählte Element.

Gibt es mehrere Bedingungen, legt *Logische Verknüpfung der Bedingungen* fest, ob eine genügt (*ODER*, zunächst
gewählt) oder alle erfüllt sein müssen (*UND*).

![Der Dialog für die Sichtbarkeit](visibility-rules-dialog.png "Eine Bedingung: Der Abschnitt erscheint, sobald das Kontrollkästchen angekreuzt ist.")

## Weitere Einstellungen

- *Erneutes Ausblenden erlauben, wenn die Bedingungen nicht mehr erfüllt sind*: Ohne diesen Haken bleibt ein einmal
  gezeigter Abschnitt sichtbar.
- *Einblenden mit Scroll-Animation*: Der Player scrollt den Abschnitt beim Erscheinen ins Bild.
- *Verzögerung beim ersten Einblenden (in ms)*: Der Abschnitt erscheint so viele Millisekunden, nachdem die Bedingungen
  zum ersten Mal erfüllt sind. Mit *Erneutes Ausblenden* lässt sich keine Verzögerung einstellen.

## Wenn das Ziel fehlt

Wird ein Element oder eine Zustandsvariable gelöscht, nach der eine Bedingung fragt, fragt der Editor vorher nach und
entfernt die Bedingung mit (siehe [Meldungen und Rückfragen](messages.html)). Fragt eine Bedingung nach etwas, das es
in der Aufgabe nicht gibt, ist sie nie erfüllt; die [Hinweise zur Aufgabe](unit-hints.html) zeigen solche Abschnitte.
