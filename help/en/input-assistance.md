# Input aids and keyboards

## Where the settings are

For writing, the player brings two aids: the **input aid** (*Eingabehilfe*), a small panel with keys for certain
characters, and the **on-screen keyboard**, a whole keyboard for tablets. They are set in expert mode in the first
tab of the [properties panel](properties-panel.html), under *Tastatur* (keyboard) and *Eingabehilfe* (input aid). They
exist for:

- the [text field](text-field.html), also in a cell of a [table](table.html), and the text field of a
  [cloze](cloze.html);
- the [text area](text-area.html), also in a cell of a table, and [correct a word](spell-correct.html);
- the [formula area](text-area-math.html), for its text;
- the [calculation boxes](math-table.html), with differences (see below).

A new element has *Tastatur einblenden* (show keyboard), *Betriebssystem-Tastatur unterbinden* (suppress the operating
system keyboard) and *Tastatur mit Eingabehilfe erweitern* (extend the keyboard with the input aid) ticked, and no
input aid. The [formula field](math-field.html) has its formula keyboard instead (see below).

## The on-screen keyboard

- *Tastatur einblenden* (show keyboard): when the field is tapped, a keyboard with a German layout appears at the
  bottom across the whole width: digits, letters with umlauts and ß, punctuation, shift key, space bar, backspace,
  Enter and a key for closing it. The field moves up above the keyboard. It appears only on devices with a
  touchscreen, there in the preview of the studio as well; on a PC without a touchscreen it does not appear. Once a real key is pressed on the device, for
  instance on a keyboard plugged in, the on-screen keyboard stays closed from then on.
- *Betriebssystem-Tastatur unterbinden* (suppress the operating system keyboard): the keyboard the tablet brings
  itself does not appear. With *Tastatur einblenden* this is always so. Without it, it can be chosen only when an input
  aid is chosen; the tablet then shows the input aid alone.
- *Tastatur mit Eingabehilfe erweitern* (extend the keyboard with the input aid), only with *Tastatur einblenden*: on a
  tablet the characters of the input aid stand as a row of their own above the on-screen keyboard, and the input aid
  itself stays closed. Digits and the space are missing from the row, since the keyboard has them already. Without the
  tick, the on-screen keyboard and the input aid appear together.

![The on-screen keyboard with a row of characters](input-assistance-keyboard.png "On a tablet: the on-screen keyboard, above it the row with the French special characters.")

## The input aid

The input aid appears as soon as the field is tapped or clicked, on every device, on a PC as well. Every key writes
its character where the cursor is. *Eingabehilfe auswählen* (choose input aid) decides which keys it has:

| Input aid | Keys |
| --- | --- |
| *Französische Sonderzeichen* (French special characters) | â à æ ê è é ë î ï ô ò œ û ù ü ç, with a shift key for capitals |
| *Ziffern* (digits) | 0 to 9, backspace |
| *Ziffern mit Komma & Minus* (digits with comma and minus) | 0 to 9, comma, minus, backspace |
| *Ziffern & Operatoren & '='* (digits, operators and '=') | 0 to 9, + − · : =, backspace |
| *Ziffern & Basis-Operatoren* (digits and basic operators) | 0 to 9, + − · :, backspace |
| *Vergleichsoperatoren* (comparison operators) | < = >, backspace |
| *Reaktionsgleichung Chemie* (chemical equation) | subscript digits ₀ to ₇, superscript ⁰ to ⁷, ⁺ ⁻ → ↔ ⇌ + ( ) |
| *Quadrat Strich Punkt* (square, bar, dot) | ⬜ ❘ ∙, backspace |
| *Stellenwert* (place value) | •, backspace |
| *Leerzeichen (Wörter trennen)* (space, to separate words) | space bar, backspace |
| *Komma* (comma) | comma, backspace |
| *Eigene Zeichen* (own characters) | every character of *Zeichenkette* (character string) as a key of its own; a backspace with *Löschtaste hinzufügen* (add backspace key) |

With an input aid these settings are added:

- *Eingabehilfeposition* (position of the input aid): *schwebend* (floating, chosen at first) shows the input aid in a
  small window with a grey bar by which it can be moved; when scrolling it moves along with the field. Where it stands
  at first is set by *Schwebende Startposition* (floating start position): *vorne (unterhalb)* (in front, below) under
  the start of the field, or above it when there is no room below; *hinten (zentriert)* (behind, centred) to the right
  of the field. *rechts* (right) shows it as a tall bar at the right edge, with bigger keys; the page moves to the left
  for it.
- *Breite* (width), only with *Eigene Zeichen* and *schwebend*: *schmal* (narrow) puts four keys in a row, *mittel*
  (medium, chosen at first) eight, *breit* (wide) all of them.
- *Tastaturstil* (key style): *rund* (round, chosen at first) or *eckig* (square).
- *Pfeiltasten hinzufügen* (add arrow keys): four arrow keys with which the cursor moves.
- *Eingabetaste hinzufügen* (add Enter key), only for the text area: a wide key for a new line.
- *Bearbeitung anderer Zeichen verhindern* (prevent editing other characters): only the characters of the input aid
  get into the field, also from a real keyboard and the on-screen keyboard. Pasting from the clipboard does not work,
  nor does dragging text into a text field, a gap, a text area or a spell-correct element. Other keys of a real
  keyboard have no effect; backspace and delete remove characters, the arrow keys and the Enter key only work when
  they are added to the input aid. Characters of the *Vorbelegung* (preset) that are not on the keys can neither be
  deleted nor overwritten. That way part of the answer can be given, such as "x =" in front of a number.

![The floating input aid](input-assistance-keypad.png "On a PC: a text field with the floating input aid for French special characters.")

## What appears on a PC and on a tablet

| Setting | on a PC without a touchscreen, also in the preview | on a tablet |
| --- | --- | --- |
| no input aid, without *Tastatur einblenden* | nothing | the keyboard of the tablet |
| no input aid, with *Tastatur einblenden* | nothing | the on-screen keyboard |
| input aid, without *Tastatur einblenden* | the input aid | the input aid |
| input aid, with *Tastatur einblenden* and *erweitern* | the input aid | the on-screen keyboard with a row of characters |
| input aid, with *Tastatur einblenden*, without *erweitern* | the input aid | on-screen keyboard and input aid |

Without *Betriebssystem-Tastatur unterbinden*, the tablet also shows its own keyboard in the third row. Once a real
key has been pressed on the tablet, the column for the PC applies.

For the **calculation boxes** nothing is ticked at first. Which input aids can be chosen depends on its kind of sum: for
addition and subtraction *Ziffern*, for multiplication also *Ziffern & Basis-Operatoren*, for the variable layout in
addition *Ziffern & Operatoren & '='*. The assistant sets *hinten (zentriert)*, *Pfeiltasten hinzufügen* and
*Betriebssystem-Tastatur unterbinden*, with *Ziffern* for addition and subtraction. *Bearbeitung anderer Zeichen
verhindern* and *Löschtaste hinzufügen* do not exist there, because the boxes take only digits and arithmetic signs
anyway.

## Formula field and formula area

The **formula field** has neither input aid nor on-screen keyboard but a formula keyboard. Its tabs come from the
choice under *Formeleingabelayouts auswählen* (choose formula input layouts) (see [formula field](math-field.html)). It appears as soon
as the field is tapped or clicked, on every device, on a PC and in the preview as well.

The **formula area** has both. In the text, its settings under *Tastatur* and *Eingabehilfe* apply as for the text
field; in a formula the formula keyboard appears. When the cursor moves from the text into a formula, the input aid or
the on-screen keyboard closes and the formula keyboard opens; back in the text it is the other way round.
*Bearbeitung anderer Zeichen verhindern* applies there to the text only.
