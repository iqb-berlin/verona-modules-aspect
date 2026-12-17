# Rahmen

## Wofür der Rahmen da ist

Ein Rahmen ist ein Kasten, der Elemente optisch zusammenfasst, etwa eine Aufgabe und ihre Antwortfelder. Er liegt
hinter den anderen Elementen.

*Rahmen* gibt es im Erweiterten Modus, in der Gruppe *Sonstige*.

## So sieht er aus

Ein Rahmen ist eine Linie um eine Fläche, auf Wunsch mit runden Ecken und einer Hintergrundfarbe.

## Einstellungen

- *Kante oben*, *Kante unten*, *Kante links* und *Kante rechts*: welche Seiten eine Linie haben; zunächst alle.
- *Relevant für "Presentation Complete"*, wie im [Eigenschaftenfeld](properties-panel.html) beschrieben.
- *Position & Maße* wie im [Eigenschaftenfeld](properties-panel.html); der *Z-Index* ist zunächst -1, damit der
  Rahmen hinter den anderen Elementen liegt.
- *Gestaltung*: nur *Hintergrundfarbe*, zunächst `transparent`, und unter *Rahmen* *Radius*, *Farbe*, *Stil* und
  *Stärke* der Linie, zunächst 0, `black`, `solid` und 1 Bildpunkt.
- Wird eine Aufgabe mit Rahmen im einfachen Modus bearbeitet, zeigt das Eigenschaftenfeld des Rahmens nur die Kanten
  und *Maximalbreite setzen* (siehe [Eigenschaftenfeld](properties-panel.html)).

## Was die Kodierung bekommt

Ein Rahmen liefert keinen Wert.

## Typische Fehler

- **Der Rahmen verdeckt Elemente.** Ein neuer Rahmen liegt hinten. Bekommt er einen höheren *Z-Index* als andere
  Elemente, liegt er vor ihnen: Eine *Hintergrundfarbe* verdeckt sie, und im Editor wählt ein Klick dort den Rahmen
  statt der Elemente. Im Player lassen sie sich weiter bedienen.
