# Lückentext

## Wofür der Lückentext da ist

Ein Lückentext ist ein Text, in dessen Zeilen Eingabeelemente stehen, die Lücken. Der Text läuft um die Lücken herum
wie ein Satz auf Papier. Als Lücke lassen sich ein *Eingabefeld*, eine *Ablegeliste*, ein *Optionsfeld*, ein *Knopf*,
ein *Kontrollkästchen* und eine *Klappliste* einfügen. Jede Lücke ist ein Element mit eigener ID und eigenen
Einstellungen.

Der Lückentext steht in beiden Modi in der Elementleiste in der Gruppe *Verbund*.

## So sieht er aus

![Der Editor mit einem Lückentext](cloze-editor.png "Ein Lückentext mit einem Eingabefeld und einer Ablegeliste. Darüber steht eine Wortliste, aus der in die Ablegeliste gezogen wird.")

Bearbeitet wird der Text mit *Text und Elemente editieren* im Eigenschaftenfeld. Über dem Text zeigt der Dialog die
Lücken, die sich einfügen lassen; eine Lücke wird an der Schreibmarke eingefügt. Mit *Speichern* wird der Text
übernommen.

![Der Textdialog des Lückentexts](cloze-text-dialog.png "Über dem Text stehen die Lücken, die sich einfügen lassen.")

Wird eine Lücke auf der Seite angeklickt, zeigt das Eigenschaftenfeld ihre Einstellungen und nicht die des
Lückentexts.

![Die Ablegeliste im Text ist gewählt](cloze-drop-list.png "Die Ablegeliste im Text ist gewählt. Das Eigenschaftenfeld zeigt, was im einfachen Modus an ihr einstellbar ist: ID, Schreibschutz, Vorbelegung, Verbundene Ablegelisten, Ausrichtung und Breite.")

## Einstellungen

Der Lückentext selbst hat nur seinen Text und dessen Gestaltung. Alles, was die Antwort betrifft, wird an der
einzelnen Lücke eingestellt. Eine Lücke hat die Einstellungen ihres Elements; was im Lückentext anders ist, steht hier.

### Im einfachen Modus

- **Lückentext:** *ID*, *Text und Elemente editieren* (siehe oben) und *Maximalbreite setzen*, wie im
  [Eigenschaftenfeld](properties-panel.html) beschrieben.
- **Alle Lücken:** die *ID* und *Maximalbreite setzen*; alle außer dem Knopf auch *Schreibschutz*.
- **Eingabefeld:** *Vorbelegung*, *Textausrichtung* (*linksbündig*, *zentriert* oder *rechtsbündig*) und *Feste
  Breite* mit *Breite*, zunächst angekreuzt mit 150 Bildpunkten.
- **Ablegeliste:** *Vorbelegung*, *Verbundene Ablegelisten*, *Ausrichtung* und *Feste Breite* mit *Breite*, zunächst
  angekreuzt mit 150 Bildpunkten. Eine Lücke-Ablegeliste nimmt von Anfang an nur einen Eintrag auf; ein neu abgelegter
  ersetzt den vorhandenen, und der ersetzte geht in seine Liste zurück. Damit überhaupt etwas in die Lücke gezogen
  werden kann, muss die Liste, aus der gezogen wird, die Lücke unter *Verbundene Ablegelisten* führen (siehe
  [Ablegeliste](drop-list.html)).
- **Optionsfeld:** die *Optionen*, zwischen denen gewählt wird, und die *Vorbelegung*, eine von ihnen oder
  *undefiniert*. Die Vorbelegung gehört zu ihrer Option: Wird die Option verschoben, wandert sie mit; wird sie entfernt,
  entfällt sie. Mit *Gewählte Option durchstreichen* wird die gewählte Option durchgestrichen statt farbig hinterlegt;
  mit *vertikale Ausrichtung* stehen die Optionen untereinander statt nebeneinander.
- **Klappliste:** *Optionen*, *Vorbelegung* und *Deselektion erlauben*, wie im Kapitel [Klappliste](dropdown.html).
  Eine *Beschriftung* hat sie im Lückentext nicht, weil er keine zeigt.
- **Kontrollkästchen:** *Beschriftung*, mit *Bild statt Textbeschriftung* ein Bild statt des Textes, *Vorbelegung*
  und *Vertikale Knopfausrichtung*, wie im Kapitel [Kontrollkästchen](checkbox.html). Im Lückentext wird ein
  gewähltes Wort durchgestrichen.
- **Knopf:** *Beschriftung*, *Darstellung* mit *Hochgestellt* und *Tiefgestellt* und *Tooltip*, wie im Kapitel [Knopf](button.html). Unter *Darstellung*
  ist im Lückentext *Hyperlink* gewählt; der Knopf sieht dann aus wie ein Link.

### Zusätzlich im Erweiterten Modus

- **Lückentext und alle Lücken:** *Relevant für "Presentation Complete"*, wie im
  [Eigenschaftenfeld](properties-panel.html) beschrieben.
- **Alle Eingabeelemente:** *Pflichtfeld* mit *Warnmeldung*.
- **Eingabefeld:** *Minimallänge* mit *Minimalwert Warnmeldung*, *Maximallänge* mit *Eingabe auf Maximallänge
  begrenzen* und *Maximalwert Warnmeldung* sowie *Muster* mit *Muster Warnmeldung* für die Prüfung der Eingabe: Passt
  sie nicht, zeigt der Player an der Lücke die Warnmeldung. Alternativen im *Muster* stehen in Klammern, wie beim
  [Eingabefeld](text-field.html) beschrieben. Mit *Minimallänge* oder *Muster* gilt eine leere Lücke auch
  ohne *Pflichtfeld* als nicht ausgefüllt, und der Player zeigt die *Warnmeldung* von *Pflichtfeld*; sie lässt sich
  dann auch ohne *Pflichtfeld* ändern. Mit *Eingabe auf Maximallänge begrenzen*, zunächst
  angekreuzt, lässt sich nicht mehr eingeben, einfügen oder hineinziehen, als *Maximallänge* erlaubt. Dazu *Tastatur*
  und *Eingabehilfe* (siehe [Eingabehilfen und Tastaturen](input-assistance.html)).
- **Optionsfeld:** *Nicht gewählte Optionen durchstreichen*: Sobald gewählt ist, werden die übrigen Optionen
  durchgestrichen. Das schließt *Gewählte Option durchstreichen* aus.
- **Ablegeliste:** *Nur ein Element*, *Verdrängen erlauben*, *Potentielle Ablagen hervorheben* und die übrigen
  Einstellungen aus dem Kapitel [Ablegeliste](drop-list.html), außer der Nummerierung: Im Lückentext wird nicht
  nummeriert. Die ersten drei sind eingeschaltet.
- **Kontrollkästchen:** *Auswahl durchstreichen*; ausgeschaltet wird ein gewähltes Wort nicht mehr durchgestrichen.
- **Knopf:** *Aktion* mit *Aktionsparameter*, wie im Kapitel [Knopf](button.html).
- *Position & Maße* des Lückentexts wie im [Eigenschaftenfeld](properties-panel.html); *Abstand* *unten* zunächst
  35 Bildpunkte.
- *Gestaltung* des Lückentexts: *Schriftfarbe*, *Schriftgröße*, *Zeilenhöhe*, zunächst 180, und *Fett*, *Kursiv* und
  *Unterstrichen* für den Text.
- *Position & Maße* einer Lücke: nur *Dimensionen*, wie im [Eigenschaftenfeld](properties-panel.html). Ohne *Feste
  Breite* ist eine Lücke so breit wie ihr Inhalt. Zunächst haben alle Lücken eine feste *Höhe* von 30 Bildpunkten,
  Eingabefeld und Ablegeliste auch eine feste *Breite* von 150 und die Klappliste eine *Mindestbreite* von 40.
- *Gestaltung* einer Lücke: *Hintergrundfarbe*, *Schriftfarbe*, *Schriftgröße*, *Fett*, *Kursiv* und
  *Unterstrichen*. Eingabefeld und Optionsfeld haben dazu die *Zeilenhöhe*, zunächst 100. Das Optionsfeld hat die
  *Auswahlfarbe* der gewählten Option, zunächst `#c9e0e0`; solange *Gewählte Option durchstreichen* gesetzt ist, ist
  sie gesperrt. Die Ablegeliste hat die *Hintergrundfarbe der Elemente*, der Knopf den *Rahmen* (siehe
  [Ablegeliste](drop-list.html) und [Knopf](button.html)).

## Was die Kodierung bekommt

Jede Lücke liefert eine eigene Variable unter ihrer ID. Der Lückentext selbst liefert keinen Wert.

| Lücke | Wert |
| --- | --- |
| Eingabefeld | der eingegebene Text |
| Ablegeliste | die IDs der abgelegten Einträge, als Liste |
| Optionsfeld, Klappliste | die Nummer der gewählten Option, gezählt ab 1 |
| Kontrollkästchen | wahr oder falsch |
| Knopf | kein Wert |

Eine neue Lücke bekommt eine ID nach ihrem Typ, etwa `text-field-simple_1` oder `drop-list_1`. Eine sprechende ID wie
`wohnort` macht die Kodierung leichter lesbar. Sie wird am besten vergeben, bevor die Kodierung im Studio angelegt
wird, denn das Studio findet die Kodierung über die ID.

## Typische Fehler

- **Keine Wortliste.** Die Wörter, die in eine Lücke gezogen werden, liegen in einer eigenen Ablegeliste außerhalb des
  Lückentexts. Im Erweiterten Modus steht die Ablegeliste dafür einzeln in der Gruppe *(Zu)Ordnung*. Im einfachen
  Modus gibt es sie nur über den *Assistent: Drag & Drop*: Seine Startliste dient als Wortliste, und Ziellisten, die
  nicht gebraucht werden, lassen sich löschen.
- **Die Lücke nimmt nichts an.** Ein Wort lässt sich nur in die Lücke ziehen, wenn die Wortliste mit ihr verbunden
  ist: Im Beispiel führt die Liste `woerter` unter *Verbundene Ablegelisten* die Lücke `wohnort`. Soll ein Wort auch
  wieder zurückgezogen werden können, braucht umgekehrt die Lücke eine Verbindung zur Wortliste. Beides geht in beiden
  Modi.
- **Die ID nach der Kodierung geändert.** Wird eine Lücke umbenannt, nachdem ihre Kodierung im Studio angelegt ist,
  findet das Studio die Kodierung nicht mehr unter dem neuen Namen. Sie muss dort angepasst werden.
- **Ein kopierter Abschnitt.** Wird ein Abschnitt mit einem Lückentext kopiert und eingefügt, kämen dessen IDs ein
  zweites Mal vor. Der Editor bietet dann neue IDs an; die Lücken der Kopie heißen danach wieder nach ihrem Typ und
  werden am besten gleich umbenannt.
