# Knopf

## Wofür der Knopf da ist

Ein Knopf löst beim Anklicken eine Aktion aus: zur nächsten Seite oder Aufgabe wechseln, einen Textabschnitt
hervorheben oder eine Zustandsvariable ändern. Er kann auch nur einen Hinweis zeigen.

*Knopf* gibt es im Erweiterten Modus, in der Gruppe *Sonstige*. Im einfachen Modus legt der *Assistent: Markieren*
mit *Bild mit Hilfstext anfügen* einen Knopf als Hilfe-Symbol an.

## So sieht er aus

![Das Eigenschaftenfeld eines Knopfs](button-editor.png "Ein Knopf mit der Aktion Seitennavigation.")

## Wichtige Einstellungen

- *Beschriftung* und *Darstellung*: als *Knopf*, als *Bild* oder als *Hyperlink*.
- *Tooltip*: ein Text, der beim Zeigen auf den Knopf erscheint, mit *Tooltip-Position*.
- *Aktion* mit *Aktionsparameter*:
  - *Aufgabennavigation*: *Vorherige Aufgabe*, *Nächste Aufgabe*, *Erste Aufgabe*, *Letzte Aufgabe* oder *Beenden*;
    ausgeführt wird sie vom Testcenter.
  - *Seitennavigation*: eine Seite der Aufgabe.
  - *Textabschnitt hervorheben*: ein Abschnitt, der im Text dafür ausgezeichnet ist (siehe
    [Texte bearbeiten](text-editing.html)).
  - *Zustandsvariable ändern*: eine [*Zustandsvariable*](state-variables.html) der Aufgabe bekommt einen Wert;
    zuerst müssen Zustandsvariablen angelegt sein.
- Die Reiter für Position, Größe und Gestaltung.

## Was die Kodierung bekommt

Ein Knopf liefert keinen Wert. Was er bewirkt, zeigt sich in dem, was er ändert, etwa in einer Zustandsvariable.

## Typische Fehler

- **Navigation doppelt.** Das Testcenter hat eigene Knöpfe zum Blättern. Ein Knopf *Nächste Aufgabe* auf der Seite
  ist nur sinnvoll, wenn das so gewollt ist.
- **Seitennavigation ins Leere.** Wird die Zielseite gelöscht, nennt die Rückfrage den Knopf, und er verliert sein
  Ziel. Werden Seiten verschoben, geteilt oder zusammengelegt, führt der Knopf weiter zu derselben Seite, auch wenn
  sich ihre Nummer ändert.
