# Texte bearbeiten

## Der Textdialog

Längere Texte werden in einem eigenen Dialog geschrieben und gestaltet: der Text eines [Texts](text.html) mit
*Text bearbeiten* im Eigenschaftenfeld oder per Doppelklick, ebenso der Text eines [Lückentexts](cloze.html). Die
Assistenten und manche Beschriftungen nutzen denselben Editor in einer kleineren Fassung mit weniger Knöpfen. Erst
*Speichern* übernimmt den Text; *Abbrechen* lässt ihn, wie er war.

![Der Textdialog](text-dialog.png "Der Textdialog mit einem kurzen Lesetext.")

## Die Werkzeugleiste

Die Knöpfe sind nach Aufgaben gruppiert:

- *Schriftauszeichnung*: fett, kursiv, unterstrichen, hoch- und tiefgestellt, durchgestrichen.
- *Schrift*: Größe, Textfarbe und Texthintergrund.
- *Absatz*: Art des Absatzes, etwa eine Überschrift, und der Abstand nach neuen Absätzen.
- *Textausrichtung*: linksbündig, zentriert, rechtsbündig, Blocksatz.
- *Listen*: Aufzählung mit Punkten oder nummeriert, jeweils mit wählbarem Zeichen.
- *Einrückung*: einrücken, Einrückung verringern und hängende Einrückung.
- *Bild*: ein Bild in der Zeile, in einem eigenen Absatz oder links oder rechts vom Text, den es umfließt.
- *Sonderelemente*: Sonderzeichen wie nicht umbrechende Leerzeichen, Anführungszeichen und Striche, eine *Formel*,
  eine horizontale Linie, ein *Zitat*, ein *Tooltip*, also ein Wort, zu dem die Testperson eine Erklärung aufrufen
  kann, und *Bereich hervorheben*.

Im Lückentext steht über dem Text zusätzlich eine Reihe mit den Lücken, die eingefügt werden können; das Kapitel
[Lückentext](cloze.html) beschreibt sie.

## Bereiche zum Hervorheben

Mit *Bereich hervorheben* wird eine markierte Stelle im Text als Bereich ausgezeichnet, mit einer Farbe. Ein
[Knopf](button.html) oder ein [Auslöser](trigger.html) mit der Aktion *Textabschnitt hervorheben* lässt den Bereich im
Player in dieser Farbe aufleuchten, etwa die Textstelle, auf die sich eine Frage bezieht. Die Kennung des Bereichs
entsteht aus den markierten Wörtern.

Wird ein Bereich aus dem Text gelöscht, auf den ein Knopf oder Auslöser verweist, fragt der Editor beim Speichern
nach (siehe [Meldungen und Rückfragen](messages.html)).

## Leerzeichen, die nicht umbrechen

Ein nicht umbrechendes Leerzeichen hält zwei Wörter in einer Zeile zusammen, etwa „5 kg“. Mit *Nicht umbrechende
Leerzeichen hervorheben* unter dem Text werden sie sichtbar gemacht. Daneben zählt der Dialog Zeichen und Wörter.
