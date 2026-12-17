# Eingabebereich

## Wofür der Eingabebereich da ist

In einen Eingabebereich wird eine längere Antwort über mehrere Zeilen geschrieben, etwa eine Begründung oder eine
Beschreibung.

Im einfachen Modus entsteht er mit dem *Assistent: Antwortfeld(er)* und der *Antwortfeldgröße* *Mehrzeilig*. Der
*Assistent: MC* fügt mit *Begründungsfeld anfügen* ebenfalls einen an. Einen Eingabebereich gibt es außerdem in einer
Zelle einer Tabelle. Im Erweiterten Modus steht er einzeln in der Gruppe *Eingabe*.

## So sieht er aus

![Das Eigenschaftenfeld eines Eingabebereichs](text-area-editor.png "Die Einstellungen eines Eingabebereichs im einfachen Modus, mit den Einstellungen für die Zeilen.")

## Einstellungen

### Im einfachen Modus

- *ID*, *Beschriftung* und *Vorbelegung* wie beim [Eingabefeld](text-field.html).
- *Dynamische Zeilen*, zunächst eingeschaltet: Die Höhe ergibt sich aus *Erwartete Zeichenanzahl* (zunächst 135),
  nämlich so viele Zeilen, wie diese Zahl von Zeichen bei der Breite des Bereichs braucht. Ausgeschaltet legt *Zeilen*
  (zunächst 3) die Höhe fest. In beiden Fällen wächst der Bereich nicht mit dem Text; was nicht hineinpasst, wird
  gescrollt.
- *Wörter zählen*: Unter dem Bereich steht die Zahl der geschriebenen Wörter.
- *Textausrichtung*: die Knöpfe *linksbündig* (zunächst gewählt), *zentriert* und *rechtsbündig*.
- *Schreibschutz* und *Maximalbreite setzen* wie im [Eigenschaftenfeld](properties-panel.html) beschrieben.

### Zusätzlich im Erweiterten Modus

- *Pflichtfeld* mit *Warnmeldung* und *Relevant für "Presentation Complete"* wie im
  [Eigenschaftenfeld](properties-panel.html) beschrieben.
- *Größenverstellbar*: Die Testperson kann den Bereich an seiner unteren rechten Ecke höher oder niedriger ziehen.
- *Automatische Höhenanpassung*: Der Bereich wächst mit dem Text; *Zeilen* gibt die Höhe zu Beginn. Sie lässt sich
  nur ohne *Dynamische Zeilen* einschalten und *Dynamische Zeilen* nur ohne sie.
- *Aussehen*: *Umrandet* (zunächst gewählt) oder *Ausgefüllt*, wie beim [Eingabefeld](text-field.html).
- *Tastatur* und *Eingabehilfe* wie beim Eingabefeld, dazu, sobald eine Eingabehilfe gewählt ist, *Eingabetaste
  hinzufügen* für eine Taste, die eine neue Zeile beginnt (siehe [Eingabehilfen und Tastaturen](input-assistance.html)).
- *Position & Maße* wie im [Eigenschaftenfeld](properties-panel.html). Mit *Maximalhöhe setzen* wird der Bereich
  nicht höher als dieser Wert, und sein Text wird darin gescrollt.
- *Gestaltung*: *Hintergrundfarbe*, *Schriftfarbe*, *Schriftgröße*, *Zeilenhöhe* (zunächst 135), *Fett*, *Kursiv*,
  *Unterstrichen*.

*Minimallänge*, *Maximallänge* und *Muster* hat nur das [Eingabefeld](text-field.html), der Eingabebereich nicht.

## Was die Kodierung bekommt

Eine Variable unter der ID: der geschriebene Text mit seinen Zeilenumbrüchen.

## Typische Fehler

- **Bereich zu knapp.** Ist der Bereich niedriger als die Antwort, muss die Testperson darin blättern. Die Höhe
  richtet sich nach *Erwartete Zeichenanzahl* oder *Zeilen*, nicht nach dem Text. Für Antworten unbekannter Länge
  wächst der Bereich mit *Automatische Höhenanpassung* (im Erweiterten Modus) mit.
- **Formeln im Text erwartet.** In einem Eingabebereich lassen sich Formeln nur als Zeichen schreiben. Für Text mit
  Formeln gibt es den [Formelbereich](text-area-math.html).
