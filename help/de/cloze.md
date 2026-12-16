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

## Wichtige Einstellungen

Der Lückentext selbst hat nur seinen Text und dessen Gestaltung. Alles, was die Antwort betrifft, wird an der
einzelnen Lücke eingestellt.

### Im einfachen Modus

- **Alle Lücken:** die *ID*; alle außer dem Knopf auch *Schreibschutz*.
- **Eingabefeld:** *Vorbelegung* und die Breite.
- **Ablegeliste:** *Vorbelegung*, *Verbundene Ablegelisten* und *Ausrichtung*. Eine Lücke-Ablegeliste nimmt von Anfang
  an nur einen Eintrag auf; ein neu abgelegter ersetzt den vorhandenen, und der ersetzte geht in seine Liste zurück.
  Damit überhaupt etwas in die Lücke gezogen werden kann, muss die Liste, aus der gezogen wird, die Lücke unter
  *Verbundene Ablegelisten* führen (siehe [Ablegeliste](drop-list.html)).
- **Optionsfeld und Klappliste:** die *Optionen*, zwischen denen gewählt wird.
- **Knopf:** Im Lückentext ist *als Hyperlink-Text darstellen* eingeschaltet; der Knopf sieht dann aus wie ein Link.
- **Kontrollkästchen:** Im Lückentext wird ein gewähltes Wort durchgestrichen.

### Zusätzlich im Erweiterten Modus

- **Alle Eingabeelemente:** *Pflichtfeld* mit *Warnmeldung*.
- **Eingabefeld:** *Minimallänge*, *Maximallänge* und *Muster* für die Prüfung der Eingabe, dazu *Tastatur* und
  *Eingabehilfe*, die Bildschirmtastatur des Players.
- **Ablegeliste:** *Nur ein Element*, *Verdrängen erlauben*, *Potentielle Ablagen hervorheben* und die übrigen
  Einstellungen aus dem Kapitel [Ablegeliste](drop-list.html). Im Lückentext sind die ersten drei eingeschaltet.
- **Kontrollkästchen:** *Auswahl durchstreichen*; ausgeschaltet wird ein gewähltes Wort nicht mehr durchgestrichen.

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
