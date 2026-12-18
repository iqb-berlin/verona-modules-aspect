# Sichtbarkeit von Abschnitten

## Wofür sie da ist

Ein Abschnitt kann im Player verborgen bleiben, bis eine Bedingung erfüllt ist, etwa bis eine Frage beantwortet oder
ein Audio gehört ist. Die Bedingungen gibt es nur im Erweiterten Modus; sie werden im
[Abschnittsmenü](sections.html) mit *Sichtbarkeit* bearbeitet. Ein Abschnitt ohne Bedingungen ist immer sichtbar. Der
Editor zeigt jeden Abschnitt, auch einen mit Bedingungen; was sie bewirken, zeigt erst die Vorschau.

## Der Dialog

Der Dialog heißt *Bedingungen zur Sichtbarkeit von Abschnitten bearbeiten*. Mit + kommt eine Bedingung hinzu, mit dem
Papierkorb daneben fällt sie weg. Eine Bedingung besteht aus drei Teilen:

- *Variablen/Element-ID*: das Element oder die [Zustandsvariable](state-variables.html), nach dem oder der gefragt
  wird;
- *Operator*: *ist beantwortet* (so beginnt eine neue Bedingung), *ist nicht beantwortet*, *wurde bearbeitet*, *wurde
  nicht bearbeitet*, die Vergleiche =, ≠, <, ≤, > und ≥, *Enthält*, *Muster*, *Minimale Länge* und *Maximale Länge*.
  Was zum gewählten Element nicht passt, ist ausgegraut;
- *Wert*: womit verglichen wird, wo der Operator einen braucht.

Gibt es weder ein Element, nach dem eine Bedingung fragen kann, noch eine Zustandsvariable, steht im Dialog nur
*Bitte zuerst Elemente oder Zustandsvariablen anlegen*. Nicht fragen kann eine Bedingung nach Knöpfen, Auslösern,
Rahmen und Textmarkierungen, nach einem Text nur, wenn sich in ihm markieren lässt, nach einem Bild nur mit Lupe und
nach einem Periodensystem nur, wenn sich darin etwas auswählen lässt.

Was verglichen wird, hängt vom Element ab: bei einem Eingabefeld der Text, bei Optionsfeldern die Nummer der gewählten
Option, bei Audio und Video die Zahl der Durchläufe. Das Fragezeichen oben rechts im Dialog öffnet eine Tabelle dazu,
und unter dem *Wert* steht ein Hinweis für das gewählte Element.

*Muster* ist ein regulärer Ausdruck, dem der ganze verglichene Wert entsprechen muss. Alternativen stehen in Klammern,
etwa `(ja|nein)`, wie beim [Eingabefeld](text-field.html) beschrieben. Ist das Muster kein regulärer Ausdruck, steht
unter dem *Wert* *Kein gültiges Muster*.

Sobald es eine Bedingung gibt, erscheinen darüber *Logische Verknüpfung der Bedingungen* und die weiteren
Einstellungen. Die Verknüpfung legt fest, ob eine Bedingung genügt (*ODER*, zunächst gewählt) oder alle erfüllt sein
müssen (*UND*).

![Der Dialog für die Sichtbarkeit](visibility-rules-dialog.png "Eine Bedingung: Der Abschnitt erscheint, sobald das Kontrollkästchen angekreuzt ist.")

## Weitere Einstellungen

- *Erneutes Ausblenden erlauben, wenn die Bedingungen nicht mehr erfüllt sind*: Ohne diesen Haken bleibt ein einmal
  gezeigter Abschnitt sichtbar, auch wenn die Aufgabe später wieder geöffnet wird.
- *Einblenden mit Scroll-Animation*: Der Player scrollt den Abschnitt beim Erscheinen ins Bild.
- *Verzögerung beim ersten Einblenden (in ms)*: Der Abschnitt erscheint so viele Millisekunden, nachdem die Bedingungen
  zum ersten Mal erfüllt sind. Der Player zählt dabei in ganzen Sekunden, 1500 wirkt also wie 2000. Mit *Erneutes Ausblenden* lässt sich keine Verzögerung einstellen.

## Wenn das Ziel fehlt

Wird ein Element oder eine Zustandsvariable gelöscht, nach der eine Bedingung fragt, fragt der Editor vorher nach und
entfernt die Bedingung mit (siehe [Meldungen und Rückfragen](messages.html)). Fragt eine Bedingung nach etwas, das es
in der Aufgabe nicht gibt, ist sie nie erfüllt; die [Hinweise zur Aufgabe](unit-hints.html) zeigen solche Abschnitte.

## Seiten mit verborgenen Abschnitten

Sind alle Abschnitte einer Seite verborgen, zählt die Seite nicht mit: Sie wird nicht angeboten und beim Blättern und
Scrollen übersprungen, bis einer ihrer Abschnitte erscheint. Mindestens eine Seite muss immer sichtbar bleiben, der Editor prüft das
nicht; sind die Abschnitte aller Seiten verborgen, zeigt der Player eine leere Seite.

Was der Player sonst mit verborgenen Abschnitten tut, steht in [Die Aufgabe im Player](player-pages.html).
