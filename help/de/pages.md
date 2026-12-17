# Seiten

## Seiten anlegen und wechseln

Eine Aufgabe hat eine oder mehrere Seiten; die Testperson blättert im Player zwischen ihnen. Im Editor stehen zunächst
alle Seiten untereinander auf einer Fläche; *Neue Seite* unter der letzten Seite legt eine weitere an. Über jeder
Seite stehen ihr Name, ⋮ für das Seitenmenü und zwei Knöpfe (über der dauerhaft sichtbaren Seite nur ihr Name und ⋮): *Seitenumbruch ab gewähltem Abschnitt* teilt die Seite vor
dem gewählten Abschnitt, *Seitenumbruch entfernen* hängt die Seite an die vorige an. Geteilt wird nur, wenn auf dieser
Seite ein anderer als der erste Abschnitt gewählt ist. Die erste Seite und die Seite nach der dauerhaft sichtbaren
lassen sich nicht an die vorige anhängen.

Wird im Menü [*Arbeitsmodus*](unit-settings.html) die *Seitenansicht untereinander* ausgeschaltet, bekommt jede Seite
einen eigenen Reiter über der Arbeitsfläche. Mit + rechts neben den Reitern wird dann eine Seite angelegt, und ⋮ steht
am Reiter der gewählten Seite. Die Knöpfe für den Seitenumbruch gibt es in dieser Ansicht nicht.

## Das Seitenmenü

⋮ über der Seite oder an ihrem Reiter öffnet das Seitenmenü:

- die Pfeile ← und → schieben die Seite nach vorn oder nach hinten. Die dauerhaft sichtbare Seite bleibt vorn, und
  keine andere Seite rückt vor sie;
- der Papierkorb löscht die Seite, nach einer Rückfrage. Führt ein Knopf mit *Seitennavigation* auf die Seite, nennt
  die Rückfrage ihn, und er verliert sein Ziel (siehe [Meldungen und Rückfragen](messages.html)). Gesperrt ist der
  Papierkorb, wenn die Aufgabe nur eine Seite hat oder nur eine neben der dauerhaft sichtbaren;
- *Seite dauerhaft sichtbar* macht die Seite zur dauerhaft sichtbaren Seite (siehe unten). Das geht erst ab zwei
  Seiten, und nur, solange keine andere Seite dauerhaft sichtbar ist.

Im Erweiterten Modus zeigt das Menü außerdem:

- *Seitenbreite begrenzen*, *Seitenbreite in px* und *Randbreite in px*: Zunächst ist die Seite auf 750 px begrenzt,
  mit einem Rand von 30 px ringsum. Die *effektive Seitenbreite* darüber zählt die Ränder mit, zunächst also
  810 px. Ohne Begrenzung nutzt die Seite im Player die ganze Breite des Fensters; den Rand behält sie auch dann.
- *Hintergrundfarbe* der Seite, zunächst Weiß;
- *Position* und *Seitenverhältnis in %* der dauerhaft sichtbaren Seite.

![Das Seitenmenü im Erweiterten Modus](page-menu.png "Das Seitenmenü einer Seite im Erweiterten Modus.")

## Die dauerhaft sichtbare Seite

Eine dauerhaft sichtbare Seite zeigt der Player neben jeder anderen Seite, etwa für einen Lesetext, der bei allen
Fragen gebraucht wird. Es gibt höchstens eine; sie rückt an den Anfang und trägt statt einer Nummer ein
Notizzettel-Symbol. Die anderen Seiten zählen ohne sie. *Position* legt fest, ob sie links, rechts, oben oder unten
steht (zunächst links), und *Seitenverhältnis in %*, wie viel Platz sie bekommt (zunächst 50).

Eine Aufgabe braucht dafür mindestens zwei Seiten. Ein Assistent kann eine dauerhaft sichtbare Seite auch selbst
anlegen, wenn eine seiner Varianten Elemente auf zwei Seiten verteilt.

Wie der Player die dauerhaft sichtbare Seite neben die anderen stellt, wann das Seitenverhältnis wirkt und welche
Seiten er zählt, steht in [Die Aufgabe im Player](player-pages.html).
