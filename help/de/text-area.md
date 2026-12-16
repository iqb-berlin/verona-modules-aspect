# Eingabebereich

## Wofür der Eingabebereich da ist

In einen Eingabebereich wird eine längere Antwort über mehrere Zeilen geschrieben, etwa eine Begründung oder eine
Beschreibung.

Im einfachen Modus entsteht er mit dem *Assistent: Antwortfeld(er)* und der *Antwortfeldgröße* *Mehrzeilig*. Der
*Assistent: MC* fügt mit *Begründungsfeld anfügen* ebenfalls einen an. Ein Eingabebereich gibt es außerdem in einer
Zelle einer Tabelle. Im Erweiterten Modus steht er einzeln in der Gruppe *Eingabe*.

## So sieht er aus

![Das Eigenschaftenfeld eines Eingabebereichs](text-area-editor.png "Die Einstellungen eines Eingabebereichs im einfachen Modus, mit den Einstellungen für die Zeilen.")

## Wichtige Einstellungen

### Im einfachen Modus

- *ID*, *Beschriftung*, *Schreibschutz* und *Vorbelegung* wie beim [Eingabefeld](text-field.html).
- *Dynamische Zeilen*: Der Bereich wächst mit dem Text. Ausgeschaltet bestimmt *Zeilen* die feste Höhe,
  eingeschaltet *Erwartete Zeichenanzahl* die Höhe zu Beginn.
- *Wörter zählen*: Unter dem Bereich steht die Zahl der geschriebenen Wörter.
- *Textausrichtung*.

### Zusätzlich im Erweiterten Modus

- *Größenverstellbar* und *Automatische Höhenanpassung*.
- *Minimallänge*, *Maximallänge* und *Muster* mit Warnmeldungen, *Aussehen*.
- *Tastatur* und *Eingabehilfe* wie beim Eingabefeld.
- *Pflichtfeld* mit *Warnmeldung*.
- Die Reiter für Position, Größe und Gestaltung.

## Was die Kodierung bekommt

Eine Variable unter der ID: der geschriebene Text mit seinen Zeilenumbrüchen.

## Typische Fehler

- **Feste Zeilen zu knapp.** Ohne *Dynamische Zeilen* muss die Testperson in einem kleinen Bereich blättern. Für
  Antworten unbekannter Länge sind dynamische Zeilen besser.
- **Formeln im Text erwartet.** In einem Eingabebereich lassen sich Formeln nur als Zeichen schreiben. Für Text mit
  Formeln gibt es den [Formelbereich](text-area-math.html).
