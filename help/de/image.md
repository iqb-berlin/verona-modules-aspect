# Bild

## Wofür das Bild da ist

Ein Bild zeigt eine Abbildung, ein Foto oder eine Grafik. Auf Wunsch kann die Testperson es mit einer Lupe vergrößern
oder im Vollbild ansehen.

Im einfachen Modus steht *Bild* in der Gruppe *Medium*; im Erweiterten Modus ebenso. Beim Anlegen wird eine Bilddatei
gewählt; ist sie groß, schlägt der Editor vor, sie zu verkleinern.

## So sieht es aus

![Das Eigenschaftenfeld eines Bilds](image-editor.png "Die Einstellungen eines Bilds im Erweiterten Modus, mit der Lupe.")

## Einstellungen

### Im einfachen Modus

- *Ursprünglicher Dateiname*: der Name der geladenen Datei. *Medienquelle ändern* lädt ein anderes Bild.
- *Bild verkleinern* und *Maximalbreite setzen*, wie im [Eigenschaftenfeld](properties-panel.html) beschrieben.

### Zusätzlich im Erweiterten Modus

- *Alternativtext*: eine Beschreibung für Testpersonen, die das Bild nicht sehen. Vorbelegt ist „Bild nicht gefunden“.
- *Skalieren*: Mit dem Haken wird das Bild auf die Größe des Elements gebracht, auch vergrößert; ohne ihn wird es
  höchstens so groß wie die Datei. Das Seitenverhältnis bleibt.
- *Lupe*: Über dem Bild zeigt eine Lupe, die dem Mauszeiger folgt, die Stelle vergrößert. Dazu gehören *Größe der
  Lupe in px*, zunächst 100, und *Vergrößerungsfaktor* von 1 bis 3, zunächst 1,5.
- *Vollbildansicht erlauben*: Ein Klick auf das Bild zeigt es im Vollbild.
- *Relevant für "Presentation Complete"*, wie im [Eigenschaftenfeld](properties-panel.html) beschrieben.
- *Position & Maße* wie im [Eigenschaftenfeld](properties-panel.html); unten zunächst 15 Bildpunkte *Abstand*.
- Einen Reiter *Gestaltung* hat das Bild nicht.

## Was die Kodierung bekommt

Ein Bild ohne Lupe liefert keinen Wert. Mit *Lupe* bekommt die Kodierung unter der ID wahr oder falsch: ob die
Testperson die Lupe benutzt hat.

## Typische Fehler

- **Bilder aus fremden Quellen ohne Rechte.** Ein Bild in einer Aufgabe wird mit ihr verteilt. Es braucht die Rechte
  dafür.
- **Wichtiges nur im Bild.** Was zur Lösung gebraucht wird und nur im Bild steht, fehlt Testpersonen, die es nicht
  sehen. Ein eigener *Alternativtext* hilft; der vorbelegte sagt nichts über das Bild.
