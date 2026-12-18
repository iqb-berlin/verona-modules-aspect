# Eingabehilfen und Tastaturen

## Wo es die Einstellungen gibt

Zum Schreiben bringt der Player zwei Hilfen mit: die **Eingabehilfe**, ein kleines Feld mit Tasten für bestimmte
Zeichen, und die **Bildschirmtastatur**, eine ganze Tastatur für Tablets. Eingestellt werden sie im Erweiterten Modus
im ersten Reiter des [Eigenschaftenfelds](properties-panel.html), unter *Tastatur* und *Eingabehilfe*. Es gibt sie bei:

- dem [Eingabefeld](text-field.html), auch in einer Zelle einer [Tabelle](table.html), und dem Eingabefeld eines
  [Lückentexts](cloze.html);
- dem [Eingabebereich](text-area.html), auch in einer Zelle einer Tabelle, und [Wort korrigieren](spell-correct.html);
- dem [Formelbereich](text-area-math.html), für seinen Text;
- dem [Rechenkästchen](math-table.html), mit Abweichungen (siehe unten).

Ein neues Element hat *Tastatur einblenden*, *Betriebssystem-Tastatur unterbinden* und *Tastatur mit Eingabehilfe
erweitern* angekreuzt und keine Eingabehilfe. Das [Formelfeld](math-field.html) hat stattdessen seine Formeltastatur
(siehe unten).

## Die Bildschirmtastatur

- *Tastatur einblenden*: Wird das Feld angetippt, erscheint unten über die ganze Breite eine Tastatur mit deutscher
  Belegung: Ziffern, Buchstaben mit Umlauten und ß, Satzzeichen, Umschalttaste, Leertaste, Löschtaste, Eingabetaste und
  eine Taste zum Schließen. Das Feld rückt dabei über die Tastatur. Sie erscheint nur auf Geräten mit Touchscreen, dort
  auch in der Vorschau des Studios; an einem PC ohne Touchscreen erscheint sie nicht. Wird auf dem Gerät eine echte Taste gedrückt, etwa auf einer
  angesteckten Tastatur, bleibt die Bildschirmtastatur von da an zu.
- *Betriebssystem-Tastatur unterbinden*: Die Tastatur, die das Tablet selbst mitbringt, erscheint nicht. Mit *Tastatur
  einblenden* ist das immer so. Ohne sie lässt es sich nur wählen, wenn eine Eingabehilfe gewählt ist; dann bleibt
  auf dem Tablet allein die Eingabehilfe.
- *Tastatur mit Eingabehilfe erweitern*, nur mit *Tastatur einblenden*: Auf dem Tablet stehen die Zeichen der
  Eingabehilfe als eigene Reihe über der Bildschirmtastatur, und die Eingabehilfe selbst bleibt zu. Ziffern und
  Leerzeichen fehlen in der Reihe, weil die Tastatur sie schon hat. Ohne den Haken erscheinen Bildschirmtastatur und
  Eingabehilfe zusammen.

![Die Bildschirmtastatur mit Zeichenreihe](input-assistance-keyboard.png "Auf dem Tablet: die Bildschirmtastatur, darüber die Reihe mit den französischen Sonderzeichen.")

## Die Eingabehilfe

Die Eingabehilfe erscheint, sobald das Feld angetippt oder angeklickt wird, auf jedem Gerät, auch am PC. Jede Taste
schreibt ihr Zeichen an die Stelle der Schreibmarke. Mit *Eingabehilfe auswählen* wird festgelegt, welche Tasten sie hat:

| Eingabehilfe | Tasten |
| --- | --- |
| *Französische Sonderzeichen* | â à æ ê è é ë î ï ô ò œ û ù ü ç, mit Umschalttaste für Großbuchstaben |
| *Ziffern* | 0 bis 9, Löschtaste |
| *Ziffern mit Komma & Minus* | 0 bis 9, Komma, Minus, Löschtaste |
| *Ziffern & Operatoren & '='* | 0 bis 9, + − · : =, Löschtaste |
| *Ziffern & Basis-Operatoren* | 0 bis 9, + − · :, Löschtaste |
| *Vergleichsoperatoren* | < = >, Löschtaste |
| *Reaktionsgleichung Chemie* | tiefgestellte Ziffern ₀ bis ₇, hochgestellte ⁰ bis ⁷, ⁺ ⁻ → ↔ ⇌ + ( ) |
| *Quadrat Strich Punkt* | ⬜ ❘ ∙, Löschtaste |
| *Stellenwert* | •, Löschtaste |
| *Leerzeichen (Wörter trennen)* | Leertaste, Löschtaste |
| *Komma* | Komma, Löschtaste |
| *Eigene Zeichen* | jedes Zeichen aus *Zeichenkette* als eigene Taste; eine Löschtaste mit *Löschtaste hinzufügen* |

Mit einer Eingabehilfe kommen diese Einstellungen hinzu:

- *Eingabehilfeposition*: *schwebend* (zunächst gewählt) zeigt die Eingabehilfe in einem kleinen Fenster mit grauer
  Leiste, an der sie sich verschieben lässt; beim Scrollen wandert sie mit dem Feld. Wo sie zuerst steht, legt
  *Schwebende Startposition* fest: *vorne (unterhalb)* unter dem Anfang des Felds, oder darüber, wenn unten kein Platz
  ist; *hinten (zentriert)* rechts neben dem Feld. *rechts* zeigt sie als hohe Leiste am rechten Rand, mit größeren
  Tasten; die Seite rückt dafür nach links.
- *Breite*, nur bei *Eigene Zeichen* und *schwebend*: *schmal* stellt vier Tasten in eine Reihe, *mittel* (zunächst
  gewählt) acht, *breit* alle.
- *Tastaturstil*: *rund* (zunächst gewählt) oder *eckig*.
- *Pfeiltasten hinzufügen*: vier Pfeiltasten, mit denen die Schreibmarke wandert.
- *Eingabetaste hinzufügen*, nur beim Eingabebereich: eine breite Taste für eine neue Zeile.
- *Bearbeitung anderer Zeichen verhindern*: In das Feld kommen nur die Zeichen der Eingabehilfe, auch über eine
  echte Tastatur und die Bildschirmtastatur. Einfügen aus der Zwischenablage geht nicht, ebenso das Hineinziehen in
  Eingabefeld, Lücke, Eingabebereich und Wort korrigieren. Andere Tasten einer echten Tastatur wirken nicht; Rück- und
  Entfernen-Taste löschen, die Pfeiltasten und die Eingabetaste wirken nur, wenn sie der Eingabehilfe hinzugefügt
  sind. Zeichen der *Vorbelegung*, die nicht auf den Tasten stehen, lassen sich weder löschen noch überschreiben. So
  lässt sich ein Teil der Antwort vorgeben, etwa „x =“ vor einer Zahl.

![Die schwebende Eingabehilfe](input-assistance-keypad.png "Am PC: ein Eingabefeld mit der schwebenden Eingabehilfe für französische Sonderzeichen.")

## Was am PC und was auf dem Tablet erscheint

| Einstellung | am PC ohne Touchscreen, auch in der Vorschau | auf dem Tablet |
| --- | --- | --- |
| keine Eingabehilfe, ohne *Tastatur einblenden* | nichts | die Tastatur des Tablets |
| keine Eingabehilfe, mit *Tastatur einblenden* | nichts | die Bildschirmtastatur |
| Eingabehilfe, ohne *Tastatur einblenden* | die Eingabehilfe | die Eingabehilfe |
| Eingabehilfe, mit *Tastatur einblenden* und *erweitern* | die Eingabehilfe | die Bildschirmtastatur mit Zeichenreihe |
| Eingabehilfe, mit *Tastatur einblenden*, ohne *erweitern* | die Eingabehilfe | Bildschirmtastatur und Eingabehilfe |

Ohne *Betriebssystem-Tastatur unterbinden* erscheint in der dritten Zeile auf dem Tablet zusätzlich dessen eigene
Tastatur. Wurde auf dem Tablet eine echte Taste gedrückt, gilt die Spalte für den PC.

Beim **Rechenkästchen** ist zunächst nichts angekreuzt. Welche Eingabehilfen zur Wahl stehen, hängt von seiner
Rechenart ab: bei Addition und Subtraktion *Ziffern*, bei Multiplikation dazu *Ziffern & Basis-Operatoren*, beim
variablen Layout außerdem *Ziffern & Operatoren & '='*. Der Assistent stellt *hinten (zentriert)*, *Pfeiltasten
hinzufügen* und *Betriebssystem-Tastatur unterbinden* ein, bei Addition und Subtraktion mit *Ziffern*. *Bearbeitung anderer Zeichen verhindern* und
*Löschtaste hinzufügen* gibt es dort nicht, weil die Kästchen ohnehin nur Ziffern und Rechenzeichen annehmen.

## Formelfeld und Formelbereich

Das **Formelfeld** hat weder Eingabehilfe noch Bildschirmtastatur, sondern eine Formeltastatur. Ihre Reiter entstehen
aus der Auswahl unter *Formeleingabelayouts auswählen* (siehe [Formelfeld](math-field.html)). Sie erscheint, sobald das Feld
angetippt oder angeklickt wird, auf jedem Gerät, auch am PC und in der Vorschau.

Der **Formelbereich** hat beides. Im Text gelten seine Einstellungen unter *Tastatur* und *Eingabehilfe* wie beim
Eingabefeld; in einer Formel erscheint die Formeltastatur. Wechselt die Schreibmarke vom Text in eine Formel, schließt
sich die Eingabehilfe oder die Bildschirmtastatur, und die Formeltastatur öffnet sich; zurück im Text ist es
umgekehrt. *Bearbeitung anderer Zeichen verhindern* gilt dort nur für den Text.
