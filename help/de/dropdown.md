# Klappliste

## Wofür die Klappliste da ist

Eine Klappliste zeigt eine Option und öffnet beim Anklicken die Liste aller Optionen, von denen eine gewählt wird. Sie
braucht wenig Platz und eignet sich deshalb für viele Optionen oder für eine Wahl mitten im Text.

Im einfachen Modus gibt es die Klappliste nur als Lücke im [Lückentext](cloze.html). Einzeln steht sie im Erweiterten
Modus in der Gruppe *Auswahl*.

## So sieht sie aus

![Eine Klappliste auf der Seite](dropdown-section.png "Eine Klappliste, die ihre Beschriftung zeigt, solange nichts gewählt ist.")

Solange nichts gewählt ist, zeigt die Klappliste ihre Beschriftung.

![Das Eigenschaftenfeld der Klappliste](dropdown-editor.png "Die Einstellungen der Klappliste im Erweiterten Modus.")

## Wichtige Einstellungen

### Im einfachen Modus

Eine vorhandene Klappliste, etwa als Lücke, zeigt im einfachen Modus:

- *ID*, *Beschriftung*, *Schreibschutz* und *Vorbelegung*.
- *Optionen*: hinzufügen, bearbeiten, entfernen, umsortieren.
- *Deselektion erlauben*: Die Testperson kann ihre Wahl wieder zurücknehmen.

### Zusätzlich im Erweiterten Modus

- *Pflichtfeld* mit *Warnmeldung*.
- Die Reiter für Position, Größe und Gestaltung.

## Was die Kodierung bekommt

Eine Variable unter der ID: die Nummer der gewählten Option, gezählt ab 1. Mit *Deselektion erlauben* kann die
Variable auch wieder leer sein.

## Typische Fehler

- **Optionen nach dem Anlegen der Kodierung umsortiert oder gelöscht.** Die Kodierung bekommt die Nummer, nicht den
  Text; nach einer Änderung bedeutet dieselbe Nummer eine andere Antwort.
- **Eine Option als Aufforderung.** Eine erste Option wie „Bitte wählen“ ist eine wählbare Antwort mit der Nummer 1.
  Für den Hinweis ist die Beschriftung da.
