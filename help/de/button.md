# Knopf

## Wofür der Knopf da ist

Ein Knopf löst beim Anklicken eine Aktion aus: zur nächsten Seite oder Aufgabe wechseln, einen Textabschnitt
hervorheben oder eine Zustandsvariable ändern. Er kann auch nur einen Hinweis zeigen.

*Knopf* gibt es im Erweiterten Modus, in der Gruppe *Sonstige*. Im einfachen Modus legen Assistenten einen Knopf als
Hilfe-Symbol an, ein Bild mit einem Tooltip: der *Assistent: Markieren* mit *Bild mit Hilfstext anfügen*, der
*Assistent: GeoGebra* mit *Bild mit Hilfstext für Zeichenaufgaben anfügen* und der *Assistent: Rechenkästchen* bei
einer Subtraktion.

## So sieht er aus

![Das Eigenschaftenfeld eines Knopfs](button-editor.png "Ein Knopf mit der Aktion Seitennavigation.")

## Einstellungen

### Im einfachen Modus

Ein Knopf, etwa das Hilfe-Symbol eines Assistenten oder eine Lücke in einem [Lückentext](cloze.html), zeigt im
einfachen Modus:

- *Beschriftung*: der Text auf dem Knopf.
- *Darstellung*: *Knopf* zeigt die Beschriftung auf einem Knopf, *Hyperlink* als Link. Mit *Knopf* gibt es
  außerdem *Hochgestellt* und *Tiefgestellt*, die sich gegenseitig ausschließen: Die Beschriftung steht dann kleiner über
  oder unter der Grundlinie, etwa als Verweis in einem Lückentext. *Bild* lädt ein Bild, das an
  die Stelle des Knopfs tritt. Ein geladenes Bild wird mit *Bild ändern* ersetzt, mit *Bild entfernen* entfernt und
  mit *Bild verkleinern* kleiner gemacht, wie im [Eigenschaftenfeld](properties-panel.html) beschrieben.
- *Tooltip*: *Tooltip bearbeiten* öffnet den Dialog *Tooltip-Text* mit einem Texteditor und der *Tooltip-Position*,
  *links*, *rechts*, *oberhalb* oder *unterhalb* des Knopfs, zunächst *unterhalb*. Der Text erscheint, wenn auf den
  Knopf gezeigt oder getippt wird. Mit *Löschen* im Dialog verliert der Knopf seinen Tooltip wieder.
- *Maximalbreite setzen*, wie im [Eigenschaftenfeld](properties-panel.html) beschrieben.

### Zusätzlich im Erweiterten Modus

- *Aktion* mit *Aktionsparameter*, zunächst *keine*:
  - *Aufgabennavigation*: *Vorherige Aufgabe*, *Nächste Aufgabe*, *Erste Aufgabe*, *Letzte Aufgabe* oder *Beenden*;
    ausgeführt wird sie vom Testcenter.
  - *Seitennavigation*: eine Seite der Aufgabe, *Seite 1*, *Seite 2* und so fort. Angeboten werden nur die Seiten,
    zu denen geblättert werden kann, ohne die Seite des Knopfs selbst.
  - *Textabschnitt hervorheben*: ein Abschnitt, der im Text dafür ausgezeichnet ist (siehe
    [Texte bearbeiten](text-editing.html)).
  - *Zustandsvariable ändern*: Die [*Zustandsvariable*](state-variables.html) mit der gewählten *ID* bekommt den
    *Wert*. Gibt es noch keine, steht dort *Bitte zuerst Zustandsvariablen anlegen*.
- *Relevant für "Presentation Complete"*, wie im [Eigenschaftenfeld](properties-panel.html) beschrieben.
- *Position & Maße* wie im [Eigenschaftenfeld](properties-panel.html).
- *Gestaltung*: *Hintergrundfarbe*, zunächst `lightgrey`, *Schriftfarbe*, *Schriftgröße*, *Fett*, *Kursiv* und
  *Unterstrichen*, dazu unter *Rahmen* *Radius*, *Farbe*, *Stil* und *Stärke*. Die *Stärke* ist zunächst 0, der Knopf
  hat also keinen Rahmen. Als *Hyperlink* wird kein Rahmen gezeichnet, als *Bild* gilt keines dieser Felder.

## Was die Kodierung bekommt

Ein Knopf liefert keinen Wert. Was er bewirkt, zeigt sich in dem, was er ändert, etwa in einer Zustandsvariable.

## Typische Fehler

- **Navigation doppelt.** Das Testcenter hat eigene Knöpfe zum Blättern. Ein Knopf *Nächste Aufgabe* auf der Seite
  ist nur sinnvoll, wenn das so gewollt ist.
- **Seitennavigation ins Leere.** Wird die Zielseite gelöscht, nennt die Rückfrage den Knopf, und er verliert sein
  Ziel. Werden Seiten verschoben, geteilt oder zusammengelegt, führt der Knopf weiter zu derselben Seite, auch wenn
  sich ihre Nummer ändert.
