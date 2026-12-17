# Die Aufgabe im Player

## Wie die Seiten gezeigt werden

Wie eine Testperson von Seite zu Seite kommt, legt nicht die Aufgabe fest, sondern das Programm, das sie abspielt. In
der Vorschau des Studios wird die Darstellung mit einer Auswahl gewählt, deren Tooltip *Seitendarstellung* heißt;
zunächst steht dort *Schaltflächen*. In der Testung gilt *Darstellung der Seiten einer Unit* aus den Einstellungen des
Testhefts, zunächst *Blättern*. Eine Aufgabe mit mehreren Seiten sollte deshalb in jeder Darstellung funktionieren:

- *Blättern*: Der Player zeigt eine Seite zur Zeit. Eigene Knöpfe zum Blättern hat er nicht; geblättert wird mit der
  Navigation des Studios oder des Testcenters. Jede Seite beginnt oben.
- *Schaltflächen*: wie *Blättern*, dazu steht über der Seite ein graues Dreieck zur vorigen und unter ihr eines zur
  nächsten Seite. Auf der ersten Seite fehlt das obere, auf der letzten das untere.
- *Scrollen*: Alle Seiten stehen untereinander, jede so hoch wie ihr Inhalt.
- *Magnetisch Scrollen*: wie *Scrollen*, aber jede Seite ist mindestens so hoch wie das Fenster und endet mit etwas
  Leerraum. Beim Scrollen rastet die Ansicht am Anfang einer Seite ein.

In jeder Darstellung erscheint unten ein runder grauer Knopf mit einem Pfeil nach unten, solange unter dem sichtbaren
Teil noch etwas folgt. Gedrückt gehalten, scrollt er weiter; bei *Magnetisch Scrollen* springt er am Ende einer Seite
zur nächsten.

Knöpfe mit der Aktion *Seitennavigation* (siehe [Knopf](button.html)) blättern in jeder Darstellung; bei *Scrollen*
und *Magnetisch Scrollen* scrollen sie die Seite ins Bild.

![Eine Seite bei der Darstellung Schaltflächen](player-pages-buttons.png "Die zweite von drei Seiten bei der Darstellung Schaltflächen: oben das Dreieck zur vorigen, unten das zur nächsten Seite.")

## Welche Seiten zählen

Über den Seiten zählt der Editor ohne die dauerhaft sichtbare Seite: *Seite 1* ist die erste, die nicht dauerhaft
sichtbar ist. So zählt auch der Player, und dem Studio oder Testcenter meldet er nur diese Seiten. Die dauerhaft sichtbare Seite
steht immer daneben und wird nie angeboten.

Eine Seite, deren Abschnitte alle verborgen sind (siehe [Sichtbarkeit von Abschnitten](visibility-rules.html)), zählt
vorerst nicht: Die Navigation des Studios oder des Testcenters bietet sie nicht an, die Dreiecke springen über sie
hinweg, und beim Scrollen fehlt sie. Sobald einer ihrer Abschnitte erscheint, ist sie wieder da.

Eine Aufgabe braucht immer mindestens eine sichtbare Seite; der Editor prüft das nicht. Sind die Abschnitte aller
Seiten verborgen, zeigt der Player eine leere Seite.

Sind die Abschnitte nummeriert (siehe [Aufgaben-Einstellungen](unit-settings.html)), behält ein verborgener Abschnitt
seine Nummer. Ist der zweite verborgen, sieht die Testperson also 1. und 3.

## Verborgene Abschnitte im Player

Ohne *Erneutes Ausblenden erlauben* merkt sich der Player, dass ein Abschnitt schon zu sehen war. Er bleibt dann auch
sichtbar, wenn die Aufgabe später wieder geöffnet wird, selbst wenn die Antwort inzwischen eine andere ist. Mit dem
Haken richtet er sich nach den Antworten, wie sie gerade sind.

## Die dauerhaft sichtbare Seite im Player

Die dauerhaft sichtbare Seite (siehe [Seiten](pages.html)) sieht in jeder Darstellung gleich aus. Sie hat einen
eigenen Bereich zum Scrollen, mit eigenem Pfeilknopf, und blättert nicht mit.

- Steht sie links oder rechts und ist ihre Seitenbreite begrenzt, stehen auf einem breiten Bildschirm beide Seiten in
  voller Breite nebeneinander. Erst wenn der Platz dafür nicht reicht, teilt *Seitenverhältnis in %* die Breite auf.
  Ohne Begrenzung teilt es die Breite immer.
- Steht sie oben oder unten, bekommt sie den Anteil der Höhe, den *Seitenverhältnis in %* angibt.

Auf einem kleinen Bildschirm ordnet der Player nichts um; beide Bereiche werden schmaler oder niedriger.

![Die dauerhaft sichtbare Seite links](player-pages-always-visible.png "Ein Lesetext auf der dauerhaft sichtbaren Seite links, daneben die erste Seite mit der Frage.")

## Der Knopf zur nächsten Aufgabe

Mit *Navigationsknopf zur nächsten Aufgabe anfügen* in den [Aufgaben-Einstellungen](unit-settings.html) erscheint am
Ende der letzten Seite *Hier geht’s weiter.* neben einem grünen Kreis mit Pfeilspitze. Er ist erst zu sehen, wenn die Aufgabe vollständig
angezeigt wurde, und nur, wenn das Studio oder das Testcenter das Weitergehen erlaubt. Vollständig angezeigt ist sie,
wenn jedes Element, das *Relevant für "Presentation Complete"* ist, einmal im Bild war (siehe
[Eigenschaftenfeld](properties-panel.html)) und jedes Audio und Video so oft gelaufen ist, wie seine *Minimale Anzahl
der Durchläufe* verlangt.
