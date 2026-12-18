# Zustandsvariablen

## Wofür sie da sind

Eine Zustandsvariable hält einen Wert, der zu keinem Element gehört: dass ein Hinweis aufgerufen wurde, welcher Weg
durch die Aufgabe gewählt ist, ob ein Teil schon bearbeitet wurde. Gesetzt wird sie von einem [Knopf](button.html)
oder einem [Auslöser](trigger.html) mit der Aktion *Zustandsvariable ändern*. Abgefragt wird sie in den
[Bedingungen zur Sichtbarkeit](visibility-rules.html) eines Abschnitts. So lässt sich etwa ein Abschnitt erst zeigen,
wenn ein Knopf gedrückt wurde.

Zustandsvariablen gibt es nur im Erweiterten Modus.

## Anlegen und bearbeiten

Der Knopf *Zustandsvariable* unter der [Elementleiste](element-bar.html) öffnet den Dialog *Zustandsvariablen
verwalten*; die Zahl am Knopf sagt, wie viele es gibt. Mit + kommt eine Zustandsvariable hinzu. Jede hat eine *ID* und
einen *Wert*, den sie zu Beginn hat. Für die ID gelten dieselben Regeln wie für Elemente (siehe
[Eigenschaftenfeld](properties-panel.html)); sie darf auch keine ID eines Elements sein. Nicht erlaubt ist außerdem eine
ID der Form `section-` mit zwei Zahlen, etwa `section-0-1`: Unter ihr merkt sich der Player, dass ein Abschnitt schon
gezeigt wurde; der Dialog meldet dann *ID ist dem Player vorbehalten*. Der Papierkorb löscht eine Zustandsvariable. Erst
*Speichern* übernimmt die Änderungen, *Abbrechen* verwirft sie. Solange eine eingegebene ID beanstandet ist, lässt sich
nicht speichern; eine schon gespeicherte ID, die beanstandet wird, sperrt das Speichern nicht.

![Der Dialog Zustandsvariablen verwalten](state-variables-dialog.png "Zwei Zustandsvariablen mit ihrem Anfangswert.")

Wird eine Zustandsvariable gelöscht, nach der ein Knopf, ein Auslöser oder eine Bedingung fragt, fragt der Editor vor
dem Speichern nach (siehe [Meldungen und Rückfragen](messages.html)).

## Was die Kodierung bekommt

Der Player meldet den Wert einer Zustandsvariable wie eine Antwort, unter ihrer ID. In der Variablenliste, die der
Editor dem Studio gibt, steht sie ohne Werttyp (`NO_VALUE`).
