Allgemein
=========
## next
### Änderungen
- Ohne Auswirkung auf die Bedienung: Update auf Angular 22 und TypeScript 6.0 ([#1787](https://github.com/iqb-berlin/verona-modules-aspect/issues/1787))
- Ohne Auswirkung auf die Bedienung: Update auf ngx-tiptap 15 ([#1902](https://github.com/iqb-berlin/verona-modules-aspect/issues/1902))
- Ohne Auswirkung auf die Bedienung: Bildschirmtastatur und Tastenfeld im Player werden nur noch neu gezeichnet, wenn sich an ihnen etwas ändert ([#1903](https://github.com/iqb-berlin/verona-modules-aspect/issues/1903))
- Ohne Auswirkung auf die Bedienung: Das Eigenschaftenfeld des Editors wird nur noch neu gezeichnet, wenn sich daran etwas ändert ([#1903](https://github.com/iqb-berlin/verona-modules-aspect/issues/1903))
- Ohne Auswirkung auf die Bedienung: Die Elemente selbst, im Editor wie im Player, werden nur noch neu gezeichnet, wenn sich an ihnen etwas ändert ([#1903](https://github.com/iqb-berlin/verona-modules-aspect/issues/1903))
- Ohne Auswirkung auf die Bedienung: Die Arbeitsfläche des Editors mit Seiten, Abschnitten und ihren Menüs sowie die Elementleiste werden nur noch neu gezeichnet, wenn sich an ihnen etwas ändert ([#1903](https://github.com/iqb-berlin/verona-modules-aspect/issues/1903))
- Ohne Auswirkung auf die Bedienung: Dialoge und Assistenten des Editors sowie kleine gemeinsame Bausteine werden nur noch neu gezeichnet, wenn sich an ihnen etwas ändert ([#1903](https://github.com/iqb-berlin/verona-modules-aspect/issues/1903))
- Ohne Auswirkung auf die Bedienung: Der Player mit Seiten, Abschnitten, Markierungen und Tastenfeld sowie die Druckansicht werden nur noch neu gezeichnet, wenn sich an ihnen etwas ändert ([#1903](https://github.com/iqb-berlin/verona-modules-aspect/issues/1903))

### Fehlerbehebungen
- **Eingabefeld**
  - Bei Schreibschutz ist der Knopf zum Leeren ausgegraut und löscht nichts. Bisher ließ sich der Wert im Player über × löschen, auch eine Vorbelegung oder eine wiederhergestellte Antwort ([#1917](https://github.com/iqb-berlin/verona-modules-aspect/issues/1917))
- **Periodensystem**
  - Eine gespeicherte „Max. Anzahl Auswahlen“ zwischen 0 und 1, etwa 0,5, gilt wie 0: Das Periodensystem ist nur zum Nachschlagen da, der Editor gibt für die Kodierung keinen Wert an, und der Player nimmt keine Antwort an. So liest das Periodensystem selbst den Wert und bietet keine Auswahl an; bisher kündigte der Editor eine Antwort an, die nie kam ([#1958](https://github.com/iqb-berlin/verona-modules-aspect/issues/1958))

## editor/3.2.0+player/3.2.0
### Neue Funktionen
- **Formelfeld**
  - Mit der neuen Option „Mehrzeilig“ beginnen im Modus Text Return und die Enter-Taste der Tastatur unter „Lateinische Buchstaben“ eine neue Zeile, im Modus Formel nicht. Im Modus Formel bleiben auch die Pfeiltasten in ihrer Zeile, auf der Tastatur wie auf der Bildschirmtastatur; ein Tippen in eine andere Zeile setzt den Cursor weiterhin dorthin. Zu langer Text bricht am Rand des Feldes um; eine Formel bleibt in einer Zeile. Ist eine Zeile breiter als das Feld, lassen sich alle Zeilen gemeinsam seitlich scrollen; wo der Browser Scrollleisten anzeigt, erscheint dafür eine waagrechte. Die Option ist standardmäßig aus und nur bei änderbarem Eingabemodus wählbar; wird „Eingabemodus änderbar“ abgewählt, geht auch „Mehrzeilig“ aus. Bestehende Formelfelder bleiben einzeilig ([#1648](https://github.com/iqb-berlin/verona-modules-aspect/issues/1648), [#1696](https://github.com/iqb-berlin/verona-modules-aspect/issues/1696), [#1826](https://github.com/iqb-berlin/verona-modules-aspect/issues/1826), [#1827](https://github.com/iqb-berlin/verona-modules-aspect/issues/1827))
  - Ein mehrzeiliges Formelfeld hat dieselben Einstellungen zur Höhe wie der Eingabebereich: „Zeilen“, „Dynamische Zeilen“ mit „Erwartete Zeichenanzahl“ und im erweiterten Modus „Automatische Höhenanpassung“. Standardmäßig sind dynamische Zeilen für 135 Zeichen eingestellt. Passt der Inhalt nicht mehr hinein, erscheint eine Scrollleiste, und das Feld folgt beim Tippen dem Cursor; mit automatischer Höhenanpassung wächst es stattdessen. Eine Formel zählt so viele Zeichen, wie sie lang aussieht. Ein Hinweis unter „Zeilen“ und „Erwartete Zeichenanzahl“ sagt, dass Zeilen mit Brüchen höher sind ([#1703](https://github.com/iqb-berlin/verona-modules-aspect/issues/1703))
- **Formelfeld, Formelbereich**
  - Neues Formeleingabelayout „Deutsche Buchstaben“: die Buchstaben von „Lateinische Buchstaben“ mit ü nach p, ö und ä nach l und ß nach m wie auf einer deutschen Tablet-Tastatur, mit der Umschalttaste Ä, Ö, Ü und ẞ. Sein Reiter heißt ebenfalls „abc“. Im mehrzeiligen Formelfeld hat es im Modus Text die Enter-Taste; ist „Lateinische Buchstaben“ nicht ausgewählt, öffnet die Tastatur im Modus Text darauf. Bestehende Aufgaben bleiben unverändert ([#1691](https://github.com/iqb-berlin/verona-modules-aspect/issues/1691))

### Änderungen
- **Formelfeld**
  - Text im Modus Text ist auch im fokussierten Feld nicht mehr hinterlegt. Bisher lag er dort auf einem bläulichen Hintergrund ([#1829](https://github.com/iqb-berlin/verona-modules-aspect/issues/1829))
- **Formelfeld, Formelbereich**
  - Die Formeleingabe verwendet MathLive 0.111.3 statt der eigenen Variante von MathLive 0.102. Markierte Teile einer Formel werden hervorgehoben; mit einem Screenreader werden Eingaben angesagt (auf Englisch) ([#1648](https://github.com/iqb-berlin/verona-modules-aspect/issues/1648))
  - Tastatur der Formeleingabe
    - Alle Eingabekästchen auf den Tasten sind weiß; bisher war bei Bruch, Potenz, Grad, Überstrich, Vektorpfeil und Strich das Kästchen für den Ausdruck vor dem Cursor blau gefüllt. Die Tasten verhalten sich wie bisher ([#1011](https://github.com/iqb-berlin/verona-modules-aspect/issues/1011))
    - Reiter „∞≠∈“ heißt jetzt „∞π%“, da „≠“ nicht auf diesem Reiter liegt. Entfernt sind ∃, ∄, ∀, ∁, ‖ ‖, abs, ←, ⇐, ↔ sowie ∑, ∫ und ∬ ohne Eingabefelder. Neu sind ∢, ≈, %, ↦, ∧ und ∨ sowie ℕ, ℤ, ℚ und ℝ, jedes auf einer eigenen Taste untereinander; ¬ hat eine eigene Taste, |x| steht jetzt in der unteren Reihe neben ∞, Vektorpfeil, Überstrich und Strich stehen vor ∪, ∩ und ⊂, das bestimmte Integral vor %. Umschalt + log fügt einen Logarithmus mit frei wählbarer Basis ein, etwa log₂(5), statt log₁₀ ([#1011](https://github.com/iqb-berlin/verona-modules-aspect/issues/1011))
- **Formelbereich**
  - Alle Zeilen haben denselben Zeilenabstand wie ein Eingabebereich, auch die erste. Bisher war die erste Zeile für eine Formel um 28 px höher, auch wenn keine Formel darin stand. Eine Zeile mit Formel wird um die Formel höher und hält oben und unten 4 px Abstand zu den Nachbarzeilen ([#1011](https://github.com/iqb-berlin/verona-modules-aspect/issues/1011))
  - Jede Zeile beginnt 8 px vom linken Rand, auch die erste und eine, die mit einer Formel beginnt. Bisher war die erste Textzeile um 14 px weiter eingerückt als die übrigen und eine Formel am Anfang um 28 px. Ein Klick in den Streifen vor der ersten Formel setzt den Cursor davor, statt ans Ende des Textes ([#1011](https://github.com/iqb-berlin/verona-modules-aspect/issues/1011))

### Fehlerbehebungen
- **Eingabebereich, Formelfeld, Formelbereich**
  - In einem dynamisch positionierten Abschnitt greift die Maximalhöhe: Ist der Inhalt höher, bleibt das Element bei der Maximalhöhe, und die Eingabefläche scrollt; Beschriftung, „Formel einfügen“, der Umschalter Formel/Text, Wortzähler und Fehlermeldung bleiben sichtbar. Bisher lief die Eingabefläche über die Elemente darunter hinaus, die dann auch die Klicks abfingen, mit automatischer Höhenanpassung ebenso wie mit dynamischen oder festen Zeilen. Unterhalb der Maximalhöhe bleibt die Zeilenanzahl die Anfangshöhe. Einzeilige Formelfelder und Felder in statischen Abschnitten bleiben, wie sie waren ([#1753](https://github.com/iqb-berlin/verona-modules-aspect/issues/1753))
- **Formelfeld**
  - Der Umschalter Formel/Text lässt den Cursor an seiner Stelle, und ein ausgewähltes Eingabekästchen, etwa nach der Taste für Bruch oder Wurzel, bleibt erhalten. Bisher verlor „Formel“ das Kästchen und setzte den Cursor hinter Bruch oder Wurzel: Nach „Text“, Bruch, „Formel“ und „x“ stand das x hinter dem Bruch statt im Zähler ([#1720](https://github.com/iqb-berlin/verona-modules-aspect/issues/1720))
  - Ein Formelfeld mit „Eingabemodus änderbar“, dessen Vorbelegung oder fortgesetzte Antwort mit Text endet, steht nach dem Laden im Modus Text, auch in den Blättermodi „separate“ und „buttons“, und der Umschalter zeigt „Text“. Bisher stand es dort im Modus Formel, bis der Cursor bewegt wurde. Ebenso nach dem Verschieben eines Formelfelds auf der Arbeitsfläche des Editors: Bisher zeigte der Umschalter dann „Formel“ ([#1727](https://github.com/iqb-berlin/verona-modules-aspect/issues/1727))
  - Ein im Modus Text getipptes „!“ bleibt sichtbar: auf der Arbeitsfläche des Editors, auch nach dem Verschieben des Elements, als Vorbelegung im Player und in einer wiederaufgenommenen Antwort. Bisher fehlte es dort, sobald der Wert neu ins Feld gesetzt wurde. Gespeichert wird es wie bisher als `\!`, etwa `\text{a\!b}`; so gespeicherte Werte werden jetzt mit „!“ angezeigt ([#1762](https://github.com/iqb-berlin/verona-modules-aspect/issues/1762))
  - Ein „$“ lässt sich im Modus Text eingeben und wird als `\$` gespeichert, wie im Modus Formel. Bisher fügte die Taste nichts ein ([#1762](https://github.com/iqb-berlin/verona-modules-aspect/issues/1762))
  - Im Modus Text getippte doppelte Anführungszeichen ” und “ bleiben, wie sie getippt wurden: auf der Arbeitsfläche des Editors, auch nach dem Verschieben des Elements, als Vorbelegung im Player und in einer wiederaufgenommenen Antwort. Bisher erschienen sie dort als zwei einfache ’’ und ‘‘, sobald der Wert neu ins Feld gesetzt wurde. Gespeichert werden sie wie bisher als `''` und ``` `` ```, etwa `\text{a''b}`; so gespeicherte Werte werden jetzt mit ” und “ angezeigt, auch solche, in denen zwei Apostrophe getippt wurden. Zwei neu getippte Apostrophe in Folge werden als `’'` gespeichert statt als `''`, zwei Backticks als ``` ‘` ```; steht ein Anführungszeichen im Feld in Text innerhalb eines Bruchs, eines Exponenten, eines Index oder eines Wurzelexponenten, werden sie wie bisher als `''` und ``` `` ``` gespeichert und danach als ” und “ angezeigt ([#1770](https://github.com/iqb-berlin/verona-modules-aspect/issues/1770))
  - Der Fokusrahmen ist auch in Firefox oben vollständig. Bisher verdeckte dort der nicht gewählte Knopf „Formel“ oder „Text“ seinen oberen Rand ([#1825](https://github.com/iqb-berlin/verona-modules-aspect/issues/1825))
- **Formelfeld, Formelbereich**
  - Der Fokusrahmen ist in jedem Browser indigo wie bei den anderen Eingabeelementen. Bisher hatte er die Fokusfarbe des Browsers oder Systems, in Chrome und Edge etwa Orange oder Blau, in Firefox Blau ([#1832](https://github.com/iqb-berlin/verona-modules-aspect/issues/1832))
  - Wird der Inhalt einer Wurzel, eines Zählers oder eines Nenners ganz gelöscht, erscheint dort wieder das leere Kästchen wie nach dem Einfügen. Bisher rutschte das Wurzelzeichen dabei um etwa 5 px nach unten, und ein geleerter Zähler ließ sich nicht mehr löschen. Ein so geleerter Teil wird wie ein nie ausgefüllter mit Kästchen gespeichert: eine Wurzel als `\sqrt{\placeholder{}}` statt `\sqrt{}`, ein Zähler als `\frac{\placeholder{}}{4}` statt `\frac{}{4}`, ein Nenner entsprechend ([#760](https://github.com/iqb-berlin/verona-modules-aspect/issues/760))
  - Ebenso bei Überstrich, Unterstrich, Vektorpfeil nach rechts und nach links, Betrag |x| und der Klammer von exp() und von log mit Basis: Ist ihr Inhalt ganz gelöscht, erscheint wieder das leere Kästchen, und die nächste Rücktaste löscht sie wie frisch eingefügte. Bisher ließen sich Überstrich, Unterstrich und Vektorpfeile nicht mehr löschen, ein leerer Über- oder Unterstrich war dabei nicht einmal zu sehen; von Betrag und Klammer löschte die Rücktaste nur die linke Seite, und ein einzelner Strich oder eine einzelne Klammer blieb stehen. Gespeichert wird ein so geleerter Teil mit Kästchen, etwa `\overline{\placeholder{}}` statt `\overline{}`. Wird bei Betrag |x| oder der Klammer von exp() und log mit Basis zuerst die linke Seite und dann der Inhalt gelöscht, löscht die nächste Rücktaste die übrige Seite; bisher blieb sie stehen ([#1715](https://github.com/iqb-berlin/verona-modules-aspect/issues/1715))
  - Die Rücktaste in der Basis von log löscht nur das Zeichen vor dem Cursor; ist die Basis leer, erscheint wieder ihr Kästchen wie nach dem Einfügen. Bisher löschte sie den ganzen Logarithmus mitsamt Basis, und nur die Klammer blieb stehen ([#1757](https://github.com/iqb-berlin/verona-modules-aspect/issues/1757))
  - Die Rücktaste am Anfang einer gefüllten Basis von log löscht nichts, der Cursor springt vor den Logarithmus, wie am Anfang eines Zählers. Ist die ganze Basis markiert, löschen Rücktaste, Entf und Ausschneiden nur die markierten Zeichen, und die Basis bekommt ihr Kästchen zurück; ebenso Alt + Rücktaste und Alt + Entf, wenn das Wort, das sie löschen, die ganze Basis ist. Bisher löschten sie den ganzen Logarithmus mitsamt Basis, und nur die Klammer blieb stehen ([#1768](https://github.com/iqb-berlin/verona-modules-aspect/issues/1768))
  - Die Rücktaste im Exponenten von ln und log löscht nur das Zeichen vor dem Cursor; am Anfang eines gefüllten Exponenten löscht sie nichts, der Cursor springt vor die Funktion, bei log mit Basis ans Ende der Basis. Bisher löschte sie die ganze Funktion mitsamt Exponent. Ist der Exponent von sin, cos, tan, exp, ln oder log oder die Grenze von lim leer, entfernt die Rücktaste ihn, und der Cursor steht hinter der Funktion, bei log mit Basis am Ende der Basis; ebenso eine leere Basis von log ohne Kästchen, etwa mit `_` getippt; hat der Logarithmus einen Exponenten, steht der Cursor danach vor ihm. Bisher sprang der Cursor vor das letzte Zeichen des Feldes, und ln und log wurden ganz gelöscht ([#1782](https://github.com/iqb-berlin/verona-modules-aspect/issues/1782))
  - Ist von den Grenzen eines Integrals nur noch eine leere übrig, entfernt die Rücktaste sie, und der Cursor steht hinter dem Integralzeichen. Bisher sprang er vor das letzte Zeichen des Feldes, und die nächste Eingabe landete dort, etwa zwischen d und x ([#1794](https://github.com/iqb-berlin/verona-modules-aspect/issues/1794))
  - Ist der ganze Exponent einer Funktion wie sin, ln oder log markiert, der Index von ln, die Grenze von lim oder die einzige Grenze eines Integrals, löschen Rücktaste, Entf und Ausschneiden nur die markierten Zeichen; ebenso Alt + Rücktaste und Alt + Entf, wenn das Wort, das sie löschen, der ganze Teil ist. Der Teil bleibt leer stehen, der Cursor darin, wie nach dem Löschen Zeichen für Zeichen. Bisher verschwand die ganze Funktion. Im Index von ln löscht die Rücktaste nur das Zeichen vor dem Cursor; am Anfang eines gefüllten Index löscht sie nichts, und der Cursor springt vor ln. Bisher löschte sie das ganze ln mitsamt Index ([#1795](https://github.com/iqb-berlin/verona-modules-aspect/issues/1795))
  - Hat ein Logarithmus mit Basis einen Exponenten mit Inhalt, entfernen am Kästchen der Basis die Rücktaste dahinter, Entf davor, Rücktaste und Entf am markierten Kästchen, Alt + Rücktaste und Alt + Entf, wenn das Wort, das sie löschen, das Kästchen ist, und Ausschneiden des markierten Kästchens nur die Basis; der Logarithmus mit seinem Exponenten bleibt, und der Cursor steht vor ihm. Die Klammer direkt nach log verhält sich immer wie die Klammer der Taste, auch wenn Basis und Exponent gelöscht sind oder die Klammer nach log ohne Basis getippt wurde: Ist ihr Inhalt ganz gelöscht, erscheint wieder ihr Kästchen, und die nächste Rücktaste löscht die ganze Klammer; bisher blieb sie dort ohne Kästchen, und eine einzelne Klammer blieb stehen. Ohne Inhalt im Exponenten löscht die Rücktaste am Kästchen wie bisher den ganzen Logarithmus, wie bei einem frisch eingefügten. Bisher löschte die Rücktaste hinter dem Kästchen den Logarithmus mitsamt Exponent, und nur die Klammer blieb stehen; die übrigen ließen eine leere Basis ohne Kästchen stehen ([#1800](https://github.com/iqb-berlin/verona-modules-aspect/issues/1800))
  - Eine tote Taste, etwa ^ oder ´ auf einer deutschen Tastatur, ersetzt über einer Markierung nur die markierten Zeichen; das zusammengesetzte Zeichen steht an ihrer Stelle. Bisher verschwand die ganze Struktur, wenn die Markierung den ganzen Inhalt eines ihrer Teile umfasste, etwa der Basis von log, einer Wurzel, eines Betrags |x|, einer Klammer, eines Überstrichs, eines Vektorpfeils, einer Hochzahl oder eines Index, ebenso über ihrem markierten Kästchen direkt nach dem Einfügen. Von log blieb nur die Klammer stehen, von einer Potenz nur die Basis. Über dem markierten Kästchen eines Zählers oder Nenners löste sich der Bruch auf. Dasselbe gilt für die Eingabe über einen IME ([#1772](https://github.com/iqb-berlin/verona-modules-aspect/issues/1772))
  - Eine tote Taste, etwa ^ oder ´ auf einer deutschen Tastatur, ändert ein schreibgeschütztes Formelfeld oder einen schreibgeschützten Formelbereich nicht mehr. Bisher löschte sie dort, was per Doppelklick oder Strg+A markiert war, und der Player meldete den geänderten Wert als Antwort. Dasselbe gilt für die Eingabe über einen IME ([#1774](https://github.com/iqb-berlin/verona-modules-aspect/issues/1774))
  - Ein schreibgeschütztes Formelfeld oder ein schreibgeschützter Formelbereich zeigt kein Zeichen mehr an, während eine tote Taste auf die nächste Taste wartet. Bisher stand das Zeichen, etwa ´, so lange am Cursor; der Wert blieb unverändert. Dasselbe gilt für die Eingabe über einen IME ([#1777](https://github.com/iqb-berlin/verona-modules-aspect/issues/1777))
  - Was auf einer physischen Tastatur getippt wird, bleibt stehen, wie es getippt wurde, wie bei der Formeltastatur. Bisher wandelte die Formeleingabe Buchstaben- und Zeichenfolgen um, etwa nn in ∩, mm in die Einheit Millimeter, sin in die Funktion, pi in π und <= in ≤. Nur * wird weiterhin zum Malpunkt · wie auf der ×-Taste ([#760](https://github.com/iqb-berlin/verona-modules-aspect/issues/760))
  - Text im Modus Text und Text in Formeln erscheinen in NunitoSans wie der übrige Text der Aufgabe. Bisher standen sie in der Systemschrift des Geräts, am iPad in San Francisco, unter Windows in Segoe UI ([#1746](https://github.com/iqb-berlin/verona-modules-aspect/issues/1746))
  - Eine Formel mit `\href` und einer Adresse ohne http:// oder https://, etwa `\href{www.iqb.de}{Link}`, zeigt wie bis 3.1.2 ihren Linktext „Link“. Seit dem Wechsel auf MathLive 0.111.3 stand bisher im ganzen Feld nur „🚫“, als Vorbelegung wie beim Eintippen. Auch ein Link mit http(s)-Adresse zeigt nur seinen Text und öffnet beim Klick keine Seite mehr. Ein Screenreader liest einen Link in der Formeleingabe als „href“ vor, ohne seinen Text ([#1811](https://github.com/iqb-berlin/verona-modules-aspect/issues/1811))
  - Tastatur der Formeleingabe
    - Die Beschriftung der Bruch-Taste und der Taste für das Integral mit Grenzen passt auf die Taste, auch auf den niedrigeren Tasten in Fenstern bis 768 px Höhe und auf einer schmalen Tastatur wie beim iPad im Hochformat. Bisher ragte der Bruch dort oben und unten über die Taste hinaus, war abgeschnitten und überdeckte beim Drücken die Taste darunter ([#760](https://github.com/iqb-berlin/verona-modules-aspect/issues/760))
    - Die Umschalt-Beschriftungen in der Ecke der Tasten sind kleiner und überdecken die Beschriftung von sin, cos, tan und log nicht mehr ([#760](https://github.com/iqb-berlin/verona-modules-aspect/issues/760))
    - \+, −, × und ÷ auf den Tasten werden fett gezeichnet, alle anderen Beschriftungen wie bisher. Bisher wirkten + und − auf Bildschirmen mit normaler Pixeldichte grau und unscharf neben den schwarzen Ziffern, × und ÷ standen in der Systemschrift und waren deutlich kleiner als + und −. In der Formel selbst bleiben die Zeichen wie bisher, damit eine Formel im Eingabefeld und im Aufgabentext gleich aussieht ([#760](https://github.com/iqb-berlin/verona-modules-aspect/issues/760))
    - Die Tastatur bleibt auch auf Geräten im Dunkelmodus hell, in Player und Editor. Bisher war sie dort schwarz mit dunklen Tasten, etwa am iPad im Dunkelmodus ([#1824](https://github.com/iqb-berlin/verona-modules-aspect/issues/1824))
- **Text, Lückentext und alle Elemente mit formatierten Beschriftungen, Optionen, Tooltips oder Kopfzellen**
  - Gespeicherter formatierter Text führt beim Anzeigen keinen Code mehr aus. Bisher lief in Editor und Player Code, der von Hand in die Aufgabendatei geschrieben war, etwa im Attribut `onerror` eines Bildes, ebenso in einer Formel im Lückentext, die ihr Markup ohne LaTeX gespeichert hat. Was der Editor schreibt, erscheint wie bisher, Tooltips eingeschlossen ([#1805](https://github.com/iqb-berlin/verona-modules-aspect/issues/1805))
  - Eine Formel, die MathLive nicht darstellen kann, erscheint als ihr LaTeX-Text, und der übrige Text bleibt sichtbar. Das betrifft `\href` mit einer Adresse ohne http:// oder https://, etwa `\href{www.iqb.de}{Link}`, wie sie der Editor bis 3.1.2 angenommen hat; dort erschien „Link“. Seit dem Wechsel auf MathLive 0.111.3 blieb bisher der ganze Text leer, und im Editor öffnete das Übernehmen einer solchen Formel den Dialog „Unerwarteter Fehler“ ([#1806](https://github.com/iqb-berlin/verona-modules-aspect/issues/1806))
- **Text**
  - Eine freie Markierung hinter einer Formel oder über eine Formel hinweg erscheint beim Wiedereinstieg wieder an ihrer Stelle. Bisher landete sie an einer falschen Stelle oder fehlte, wenn die Aufgabe das Markup der Formel mit unmaskierten spitzen Klammern gespeichert hatte, wie manche älteren Aufgaben ([#1805](https://github.com/iqb-berlin/verona-modules-aspect/issues/1805))
- **Dateigröße von Player und Editor**
  - Die 20 Schriften, mit denen Formeln gesetzt werden, sind nur noch einmal enthalten; bisher waren sie zweimal enthalten. Das spart in Player und Editor je 0,35 MB, mit gzip komprimiert je 0,27 MB; so komprimiert liefert das Testcenter den Player aus. Formeln sehen aus wie bisher ([#1808](https://github.com/iqb-berlin/verona-modules-aspect/issues/1808))

## editor/3.1.2+player/3.1.2
### Änderungen
- **Formelfeld, Formelbereich**
  - Im Reiter „αβγ“ der Formeltastatur tragen mit Umschalttaste auch die Großbuchstaben ihren Namen ([#1644](https://github.com/iqb-berlin/verona-modules-aspect/issues/1644))

### Fehlerbehebungen
- **Formelfeld, Formelbereich**
  - Im Reiter „αβγ“ der Formeltastatur ist die Taste ψ mit „psi“ statt „zeta“ beschriftet ([#1644](https://github.com/iqb-berlin/verona-modules-aspect/issues/1644))
  - Im Reiter „αβγ“ der Formeltastatur fügt Umschalt + ϵ das griechische Ε statt des lateinischen Ɛ ein, Umschalt + κ das griechische Κ statt des gleich aussehenden lateinischen K ([#1652](https://github.com/iqb-berlin/verona-modules-aspect/issues/1652))

## editor/3.1.1+player/3.1.1
Keine Änderungen gegenüber 3.1.0

## editor/3.1.0+player/3.1.0
### Neue Funktionen
- Eingabebereich: Neue Einstellung „Wörter zählen“ zeigt unter dem Text die Zahl der geschriebenen Wörter an. Die Zahl geht nicht in die Antwort ein ([#989](https://github.com/iqb-berlin/verona-modules-aspect/issues/989))
- GeoGebra
  - Neue Einstellung „Eingabezeile anzeigen“ (Expertenmodus) blendet die Eingabezeile von GeoGebra ein ([#1004](https://github.com/iqb-berlin/verona-modules-aspect/issues/1004))
  - Neue Einstellung „‚Wert geändert‘ des Elements für die Variablen übernehmen“: Sobald das Element `VALUE_CHANGED` meldet, melden es auch alle seine verfolgten Variablen, auch eine, deren Wert gleich geblieben ist ([#1460](https://github.com/iqb-berlin/verona-modules-aspect/issues/1460))
- Periodensystem: Neue Einstellungen „Elementnamen“, „Elementsymbole“ und „Felder nach Block einfärben“ ([#1420](https://github.com/iqb-berlin/verona-modules-aspect/issues/1420))
- Tetfolio: Neues Element im Bereich „Experimentell“ zum Einbinden eines tet.folio-Exports ([#1461](https://github.com/iqb-berlin/verona-modules-aspect/issues/1461)). Der Bearbeitungsstand wird für den Wiedereinstieg gespeichert, aber nicht kodiert. Ist das Experiment breiter als das Element, wird es so weit verkleinert, dass es ganz zu sehen ist, und bleibt bedienbar ([#1598](https://github.com/iqb-berlin/verona-modules-aspect/issues/1598)). Das Element kann wegen offener Sicherheitsfragen wieder entfernt werden ([#1497](https://github.com/iqb-berlin/verona-modules-aspect/issues/1497), [#1551](https://github.com/iqb-berlin/verona-modules-aspect/issues/1551), [#1557](https://github.com/iqb-berlin/verona-modules-aspect/issues/1557))
- Text: Ein im Text eingefügtes Bild ist höchstens so breit wie das Element und wird mit dem Fenster schmaler. Bestehende Aufgaben zeigen solche Bilder dadurch teils kleiner ([#1459](https://github.com/iqb-berlin/verona-modules-aspect/issues/1459))
- Text, Lückentext: Ein Zitat kann mehrere Zeilen haben, jeder Absatz steht in einer eigenen Zeile. Bestehende Zitate mit mehreren Absätzen erscheinen dadurch untereinander statt in einer Zeile und sollten nach dem Update angesehen werden ([#658](https://github.com/iqb-berlin/verona-modules-aspect/issues/658))

### Änderungen
- Lückentext
  - Eine Lücke direkt an einem Wort oder Satzzeichen bricht mit dem Wort zusammen um. Bestehende Aufgaben können dadurch an anderen Stellen umbrechen ([#895](https://github.com/iqb-berlin/verona-modules-aspect/issues/895))
  - Lücken stehen mit ihrem Text auf der Grundlinie der Zeile und sind ohne feste Höhe so hoch wie ein Eingabefeld. Bestehende Aufgaben sehen dadurch anders aus: Knöpfe, Kontrollkästchen und Ablegelisten ohne feste Höhe werden niedriger, Optionsfelder höher ([#1619](https://github.com/iqb-berlin/verona-modules-aspect/issues/1619))
- Periodensystem
  - Die ausgewählten Elemente neben dem Knopf sehen aus wie im Widget ([#1369](https://github.com/iqb-berlin/verona-modules-aspect/issues/1369))
  - „Max. Anzahl Auswahlen“ 0 bedeutet keine Auswahl statt unbegrenzt, das Periodensystem dient dann nur zum Ansehen. Erfordert Widget 1.1.0 ([#1488](https://github.com/iqb-berlin/verona-modules-aspect/issues/1488))
- Tabelle: Kopfzellen enthalten formatierten Text und werden im Texteditor bearbeitet. Bestehende einzeilige Kopfzeilen werden dadurch etwas höher ([#1430](https://github.com/iqb-berlin/verona-modules-aspect/issues/1430))

### Fehlerbehebungen
- Lückentext
  - Unterpunkte einer Aufzählung werden angezeigt, samt den Lücken darin ([#1602](https://github.com/iqb-berlin/verona-modules-aspect/issues/1602))
  - Jede Lücke ist so hoch wie eingestellt, auch bei Mindest- und Höchsthöhe; beim Eingabefeld und beim Kontrollkästchen wirkte seit 3.0.0 keine Höheneinstellung. Ist eine Höhe unter der Höhe der Schrift eingestellt, wird der Inhalt jetzt abgeschnitten, bei einer Ablegeliste ragt er heraus ([#1619](https://github.com/iqb-berlin/verona-modules-aspect/issues/1619))
- Text: Pfeil- und Sonderzeichen aus der mitgelieferten Symbolschrift (etwa `🠗`) werden auf dem iPad wieder dargestellt; seit 3.0.1 erschien dort ein Platzhalterkästchen ([#1599](https://github.com/iqb-berlin/verona-modules-aspect/issues/1599))
## editor/3.0.1+player/3.0.1
### Neue Funktionen
- Ablegeliste: Während ein Element sein Audio abspielt, ist es umrandet und sein Abspielknopf vergrößert. Liegt dasselbe Element mehrfach auf der Seite — etwa in einer Liste, die beim Ablegen kopiert —, wird nur die angetippte Darstellung hervorgehoben ([#1107](https://github.com/iqb-berlin/verona-modules-aspect/issues/1107))

### Fehlerbehebungen
- Klappliste: Die eingestellte Schriftgröße — und ebenso Farbe, fett, kursiv und unterstrichen — gilt jetzt auch für die gewählte Option und für die aufgeklappte Liste. Bisher erreichte sie allein die Beschriftung über dem Feld; im Lückentext, wo es diese Beschriftung nicht gibt, wirkte die Einstellung gar nicht. Die Klappliste zeigte ihren Inhalt deshalb in 16 px, während der Text ringsum in der eingestellten Größe steht — mit der Vorbelegung von 20 px passen sie jetzt zusammen. Im Lückentext steht ihr Text damit auf derselben Grundlinie wie der Text daneben, und ihr Rahmen ist so hoch und sitzt so tief wie der einer Lücke mit Eingabefeld ([#1435](https://github.com/iqb-berlin/verona-modules-aspect/issues/1435))
- Klappliste: Der Pfeil wächst und schrumpft mit der eingestellten Schriftgröße. Bisher blieb er immer gleich groß und wirkte bei großer Schrift verloren; bei der Materialgröße von 16 px ist er so groß wie bisher ([#1443](https://github.com/iqb-berlin/verona-modules-aspect/issues/1443))
- Eingabehilfe „Reaktionsgleichung Chemie“: Die hoch- und tiefgestellten Ziffern, die Vorzeichen und die Pfeile werden einheitlich dargestellt. Bisher suchte der Browser sich jedes Zeichen einzeln aus einer Ersatzschrift, sodass eine Tastenreihe aus bis zu vier verschiedenen Schriften bestand. Betrifft auch die Antwort der Schüler:innen und den Fließtext im Editor, wo dieselben Zeichen vorkommen können ([#1108](https://github.com/iqb-berlin/verona-modules-aspect/issues/1108))
- Optionen mit Bild — in Ablegelisten, Bildoptionen und Likert-Zeilen: Wurde der Text einer Option gelöscht und ein Bild hochgeladen, blieb der Platz der gelöschten Textzeile stehen. Die Option ist jetzt so hoch wie eine, die von vornherein ohne Text angelegt wurde ([#965](https://github.com/iqb-berlin/verona-modules-aspect/issues/965))
- Optionsfelder, Kontrollkästchen: Die vertikale Knopfausrichtung „an der ersten Zeile“ setzt den Knopf wieder neben die erste Zeile der Beschriftung. Bricht die Beschriftung um, saß er bisher auf Höhe der zweiten Zeile — von der Einstellung „zentriert“ war er dadurch kaum zu unterscheiden ([#1366](https://github.com/iqb-berlin/verona-modules-aspect/issues/1366))
- Optionentabelle: Die Knopfausrichtung „an der ersten Zeile“ hält, was sie sagt — der Knopf sitzt neben der ersten Zeile der Zeilenbeschriftung, auch wenn diese eine Formel oder ein Bild enthält. Bisher stand er dort schlicht oben in seiner Zelle und damit bei einer Formel bis zu 15 px zu hoch; bei reinem Text sind es 3,5 px. Damit bedeutet die Einstellung in der Optionentabelle dasselbe wie bei Optionsfeldern und Kontrollkästchen ([#1371](https://github.com/iqb-berlin/verona-modules-aspect/issues/1371))
- Klappliste: Eine freistehende Klappliste zeigt wieder ihre Hintergrundfarbe. Seit 3.0.0 blieb sie grau, weil die Farbe nur noch bei Klapplisten innerhalb eines Lückentexts ankam. Ohne eigene Einstellung ist sie jetzt durchsichtig statt grau ([#1388](https://github.com/iqb-berlin/verona-modules-aspect/issues/1388))
- Tabelle: Ein Eingabebereich in einer Tabellenzelle zeigt seine Hintergrundfarbe. Bisher blieb er weiß — die eingestellte Farbe erschien nicht, und ohne eigene Farbe verdeckte das weiße Feld die Farbe der Tabelle. Beim Eingabefeld in derselben Zelle hat die Einstellung immer gewirkt ([#1361](https://github.com/iqb-berlin/verona-modules-aspect/issues/1361))
- Ablegelisten: Werden nacheinander mehrere Aufgaben geladen, werden die Ablegelisten der verlassenen Aufgaben wieder freigegeben — mitsamt dem Ziehbild, das jede von ihnen anlegt. Bisher behielt das Modul beides, und mit den Listen das ganze Formular ihrer Aufgabe: der Speicherbedarf wuchs mit jeder Aufgabe, und das Aufnehmen eines Ziehelements dauerte zunehmend länger, weil dabei jedes Mal alle je gesehenen Listen durchgerechnet wurden ([#1384](https://github.com/iqb-berlin/verona-modules-aspect/issues/1384), [#1403](https://github.com/iqb-berlin/verona-modules-aspect/issues/1403))
- Lückentext: Eine Lücke, für die eine feste oder eine Mindestbreite eingestellt ist, wird jetzt auch dann so breit dargestellt, wenn die Einstellung über der Eigenbreite des Bedienelements liegt. Bisher blieb das Eingabefeld bei etwa 255 Pixeln stehen; beim Kontrollkästchen füllt die Hintergrundfarbe nun die eingestellte Breite ([#968](https://github.com/iqb-berlin/verona-modules-aspect/issues/968))
- Ablegeliste mit Audio: Auf einem Tablet lässt sich der Abspielknopf eines Ablegelisten-Elements antippen, ohne dass dabei ein Ziehvorgang gemeldet wird, den es nie gab. Bisher erzeugte das Antippen eine Fehlermeldung im Hintergrund; lag gleichzeitig ein Finger auf einem anderen Eintrag, wurde dessen laufender Zug dadurch abgebrochen. Betroffen war nur die Bedienung per Finger, mit der Maus trat es nicht auf ([#1397](https://github.com/iqb-berlin/verona-modules-aspect/issues/1397))
- Lückentext, Eingabefeld: Eine neu eingefügte Lücke ist wieder durchsichtig. Seit 3.0.0 legte der Editor sie mit der Hintergrundfarbe #f1f1f1 an, sodass sie grau erschien und die Farbe ihres Abschnitts verdeckte; zu erkennen ist sie weiterhin an ihrem Rahmen. Lücken in vorhandenen Aufgaben behalten die gespeicherte Farbe — im Eigenschaftenbereich lässt sie sich auf „transparent“ stellen ([#1429](https://github.com/iqb-berlin/verona-modules-aspect/issues/1429))

## editor/3.0.0+player/3.0.0
### Neue Funktionen
- Eingabehilfe
  - Neue Voreinstellung "Ziffern mit Komma & Minus", mit Minustaste für negative Dezimalzahlen
- Lückentext
  - Als Lücke kann jetzt auch eine Klappliste eingesetzt werden
- Neue Elementgruppe "Widgets": Periodensystem und Molekül-Editor
  - Die Widgets selbst stellt die Testumgebung bereit. Das Element zeigt nur den Knopf, der sie öffnet, und speichert das Ergebnis als Antwort; in einer Umgebung, die Widgets nicht unterstützt, bleibt der Knopf ohne Wirkung

### Änderungen
- Die Modul-Metadaten entsprechen der Spezifikation verona-module-metadata 3.1 und nennen zusätzlich das Format der Aufgabendefinition samt der Versionen, die das Modul lesen kann
- Ohne Auswirkung auf die Bedienung: Update auf Angular 21.2.x samt Systemabhängigkeiten, vereinheitlichte interne Dateistruktur, Unit-Tests unter Vitest statt Karma/Jasmine und eine Lint-Prüfung über alle Projekte samt der End-to-End-Tests

## editor/2.12.5+player/2.12.5
### Fehlerbehebungen
- Behebt Fehler beim Einbetten der Math-Live fonts im produktiven Modus

## editor/2.12.4+player/2.12.4
### Fehlerbehebungen
- Text
  - Behebt Fehler bei der Darstellung von Formeln innerhalb von Textelementen in Chromium-basierten Browsern

## editor/2.12.1+player/2.12.1
### Änderungen
- Tabelle
  - Behebt Usability-Problem auf Tablets beim Ablegen von Elementen in Ablegelisten, indem Ablegelisten nun mit einem Abstand von 2px in einer Tabellenzelle positioniert werden ([#818](https://github.com/orgs/iqb-berlin/projects/13/views/1?pane=issue&itemId=131153323&issue=iqb-berlin%7Cverona-modules-aspect%7C818))
- Audio/Video
  - Passt die horizontale Position von Icons in Steuerungsschaltflächen an (Problem in 2.11.0 und 2.11.1). *Seit dem Update auf Angular 20 verhalten sich die Symbole in Schaltflächen etwas anders. In älteren Versionen wurde die Breite der Steuerungsschaltflächen automatisch angepasst, wenn die Steuerungsleiste auf die Wiedergabesteuerung reduziert war. Der neu hinzugefügte Abstand führt zu einem ähnlichen, akzeptablen Ergebnis.*
### Fehlerbehebungen
- Kontrollkästchen
  - Zentriert das Kästchen unter dem optionalen Bild ([#930](https://github.com/orgs/iqb-berlin/projects/13/views/1?pane=issue&itemId=142570515&issue=iqb-berlin%7Cverona-modules-aspect%7C930))


## editor/2.12.0+player/2.12.0
### Neue Funktionen
- Audio:   
  - Bild als alternativer oder zusätzlicher Startknopf: Das Bild wird über der Steuerungsleiste angezeigt.
- Video:
  - Bild als alternativer oder zusätzlicher Startknopf: Das Bild wird zentral auf dem Videodisplay angezeigt und ist nur sichtbar, wenn das Video gestoppt und abspielbar ist
- Eingabehilfe:
  - Die Tasten der Eingabehilfe können neben rund auch eckig dargestellt werden 
      - Eckige Tasten sind größer als runde
      - Im eckigen Design wird ein anderes Symbol für die Löschtaste verwendet
      - Steuerungstasten nutzen im eckigen Design einen helleren Hintergrund als im runden Design 
  - Bei "Eigene Zeichen" kann die maximale Breite der Tastatur angepasst werden: 
    - Schmal: 4 Tasten  
    - Mittel: 8 Tasten (wie bisher)
    - Breit: Es werden wenn möglich alle Tasten in einer Zeile angezeigt (Ausnahme: Eingabetaste & Pfeiltasten).
      - Die Löschtaste hat einen Abstand zu den übrigen Tasten 

### Fehlerbehebungen
- Tabelle
  - Korrigiert Schreibschutz-Einstellung für Kontrollkästchen
- Lückentext
  - Behebt Darstellungsfehler bei ausgewählten Optionsfeldern

## editor/2.11.3+player/2.11.3
### Änderungen
- Tabelle
  - Behebt Usability-Problem auf Tablets beim Ablegen von Elementen in Ablegelisten, indem Ablegelisten nun mit einem Abstand von 2px in einer Tabellenzelle positioniert werden ([#818](https://github.com/orgs/iqb-berlin/projects/13/views/1?pane=issue&itemId=131153323&issue=iqb-berlin%7Cverona-modules-aspect%7C818))
- Audio/Video
  - Passt die horizontale Position von Icons in Steuerungsschaltflächen an (Problem in 2.11.0 und 2.11.1). *Seit dem Update auf Angular 20 verhalten sich die Symbole in Schaltflächen etwas anders. In älteren Versionen wurde die Breite der Steuerungsschaltflächen automatisch angepasst, wenn die Steuerungsleiste auf die Wiedergabesteuerung reduziert war. Der neu hinzugefügte Abstand führt zu einem ähnlichen, akzeptablen Ergebnis.*
- Audio
  - Hebt vorläufig die in 2.11.0 gemachte Korrektur zur vertikalen Positionierung der Steuerungsleiste wieder auf. Sie wird in Version 2.12.x wirksam. *In vielen Aufgaben wurden Audio-Elemente redaktionell positioniert. Dies erfolgte auf Grundlage eines falschen Abstands der Audio-Elemente. Als dies in Version 2.11.0 korrigiert wurde, stellte sich heraus, dass die redaktionell festgelegten Positionen des Audios falsch waren. Um eine Überarbeitung aller Aufgaben zu vermeiden, wird der falsche Abstand des Audios wieder eingeführt.*

### Fehlerbehebungen
- Lückentext
  - Korrigiert fehlerhafte Darstellung von Optionsfeldern ([#925](https://github.com/orgs/iqb-berlin/projects/13?pane=issue&itemId=141827225&issue=iqb-berlin%7Cverona-modules-aspect%7C925))
- Kontrollkästchen
  - Zentriert das Kästchen unter dem optionalen Bild ([#930](https://github.com/orgs/iqb-berlin/projects/13/views/1?pane=issue&itemId=142570515&issue=iqb-berlin%7Cverona-modules-aspect%7C930))


## editor/2.11.2+player/2.11.2
### Änderungen
- Formel
  - Entfernt die Schaltflächen zum "Rückgängig machen", "Kopieren", "Ausschneiden" und "Einfügen" aus der Kopfleiste der Tastatur
  - Die Tastatur verwendet auch im Umschaltmodus die übliche "Rückwärts-Löschen"-Taste statt der "Alles Löschen"-Taste

## editor/2.11.1+player/2.11.1
### Fehlerbehebungen
- Tabelle
  - Behebt die Überlappung von Tabellenlinien mit Rahmen von Eingabebereichen im Firefox-Browser

## editor/2.11.0+player/2.11.0
### Neue Funktionen
- Geometrie
  - Ermöglicht die Angabe von erwarteten und durch Nutzer:innen erstellte Variablen. Diese sind dann in den Antwortdaten und zur Auswertung verfügbar.
  - Macht optional alle Variablen eines Geogebra-Elements in den Antwortendaten verfügbar
- Formelfeld/Formelbereich
  - Die Reiter der Tastatur sind als Formeleingabelayouts frei wählbar
  - Neues Formeleingabelayout: "Physik"
- Tabelle
  - Neues Kindelement: "Eingabebereich"
- Audio/Video
  - Hinweise (Rahmen und Text) können auch ohne die Angabe von Text angezeigt werden
- Neue Eingabehilfe: "Reaktionsgleichung Chemie"
- Ablegeliste
  - Erlaubt jetzt formatierten Text für die Optionen
### Änderungen
- Auslöser
  - "Textabschnitt hervorheben" wird bei als paralleler Anordnung immer nach "Hervorhebungen ausblenden" ausgelöst
- Eingabefeld
  - "Eingabe auf Maximallänge begrenzen" ist jetzt Standardeinstellung
### Fehlerbehebungen
- Audio/Video
  - Korrektur der Position der Steuerungselemente
- Optionsfelder und Kontrollkästchen
  - Ausrichtung der Knöpfe korrigiert. Erscheinen jetzt wieder oben an der Beschriftung

## editor/2.10.1+player/2.10.1
### Fehlerbehebungen
- Schieberegler
  - Korrigiert die Einstellung "Schreibschutz"
- Rechenkästchen
  - Vereinheitlicht die Farbgebung der Schaltflächen zum Hinzufügen und Löschen von Zeilen in verschiedenen Browsern
- Lückentext
  - Text von Auswahlelementen innerhalb von Zitaten korrigiert.

## editor/2.9.3+player/2.9.3
### Fehlerbehebungen
- Optionsfelder, Optionentabelle und Ablegeliste
  - Behebt unter iOS Anzeigefehler von Bildern beim Laden einer Aufgabe
- Video
  - Behebt unter Firefox Initialisierungsfehler von Videos beim Laden einer Aufgabe (Problem in Version 2.9.1/2.9.2)

## editor/2.9.1+player/2.9.1
### Fehlerbehebungen
- Audios:
  - Aufgaben mit vielen Audios können nun auf iPads geladen werden, ohne deren Abspielbarkeit zu beeinträchtigen
  - Audios innerhalb von Drag&Drop-Elementen können nun auch auf Touch-Devices abgespielt werden

## editor/2.9.0+player/2.9.0
### Neue Funktionen
- Kontrollkästchen:
  - Können jetzt mit Bildern versehen werden. Dadurch ändert sich automatisch die Anordnung auf vertikal. Außerdem kann auf das Bild geklickt werden, um eine Auswahl vorzunehmen.
### Fehlerbehebungen
- Text und Positionierung des "Hier geht’s weiter"-Knopf korrigiert

## editor/2.8.0+player/2.8.0
### Neue Funktionen
- Text: Neue Markierfunktionalität
  - In einem Text können durch zwei Mausklicks oder zwei Berührung Bereiche von Wörtern markiert werden
- Ablegelisten: Neue Eigenschaften "Platzhalter anzeigen" und "Platzhalter mit Durchschrift"
  - Wenn gesetzt, wird für entfernte Elemente Platz reserviert und optional eine verblasste Version des Elements angezeigt.

## Änderungen
  - Ausrichtung "horizontal linksbündig" (ehemals "horizontal") bricht automatisch um

### Fehlerbehebungen
- Lückentexte können jetzt Formeln darstellen
- Ablegelisten:
  - Listen mit Schreibschutz akzeptieren keine abgelegten Elemente mehr
- Wort korrigieren:
  - mit Schreibschutz wird der Text nicht mehr durchgestrichen, wenn man das Eingabefeld fokussiert
- Eingabebereich: ohne Beschriftung wird der Fokusrahmen mit durchgezogener Linie dargestellt


## editor/2.7.2+player/2.7.2
### Fehlerbehebungen
- Ablegeliste:
  - Behebt Fehler beim Ablegen von Optionen auf Touch-Geräten (Problem in Version 2.7.1)
- Formel (Bereich):
  - Unterbindet auf Touch-Geräten, wenn eingestellt, das Öffnen der Software-Tastatur des Betriebssystems
  - Korrigiert Umbrüche in Text-Bereichen vor und hinter Formeln
  - Stellt sicher, dass Formeltastatur und IQB-Tastatur nicht gleichzeitig geöffnet werden können
  - Behebt Aktualisierungsfehler beim Speichern von Formeln

## editor/2.7.1+player/2.7.1
### Fehlerbehebungen
- Behebt Fehler beim erneuten Laden von Aufgaben mit mehreren Geogebra-Elementen

### Änderungen
- Entfernt Tooltips von der Tastatur zur Formeleingabe

## editor/2.7.0+player/2.7.0
## Verbesserungen
- Formeleingabe
  - Update der Bibliothek zur Eingabe von Formeln
  - Formeln können inline (ohne Dialog) eingegeben werden
  - Das Eingabefeld wird beim Öffnen der Tastatur zur Formeleingabe nach oben verschoben
  - Zur Texteingabe vor und hinter Formeln kann die IQB-Tastatur ausgewählt werden

## editor/2.6.2+player/2.6.2
### Fehlerbehebungen
- Korrigiert die Alias-Benennung von GeoGebra-Variablen

## editor/2.6.1+player/2.6.1
### Änderungen
- Tabelle: Mindesthöhe von Zellen auf 50px (in 2.6.0 30px)

## editor/2.6.0+player/2.6.0
### Neue Funktionen
- Bild: Neue Eigenschaft
  - Vollbildansicht erlauben
- Text: Neue Markierfunktionalität
  - Die Wörter in einem Text können durch Mausklick oder Berührung einzeln markiert oder unmarkiert werden
- Neues Element: Markierungselement
  - Kann als zusätzliche oder alternative Farbauswahlleiste zur Markierung verwendet werden
- Neue Option: "Navigationsknopf zur nächsten Unit anfügen"
  - Wenn ausgewählt wird ein kurzer Text ("Hier geht’s weiter") und ein Knopf zur Unit-Navigation ans Ende der letzten Seite angefügt. Dieser ist nur zu sehen, wenn alle Elemente gesehen wurden (presentation-complete)

### Änderungen
- Erlaubt die Anzeige von Bildern im Vollbild-Dialog nur noch für explizite Bildelmente
- Lückentext - Optionsfelder: "Gewählte Option durchstreichen" setzt nicht länger die Auswahlfarbe auf transparent. Stattdessen wird die Farbe in diesem Fall ignoriert. Editor-Tooltip entsprechend angepasst.
- Tabelle:
  - Tabellenzellen haben keine interne Mindestbreite von 50px mehr. Das sollte Fehler beheben bei denen Zellinhalte in vorhergehende Spalten überfließen, wenn sehr schmale Spaltenbreiten verwendet werden.

### Fehlerbehebungen
- Behebt "Flackern"-Fehler von Eingabebereichen mit dynamischen Zeilen unter Chromium-basierten Browsern
- Ablegeliste:
  - Aufnehmen weiterer Elemente während eines aktiven Drags wird verhindert
  - Rekursives Verdrängen sorgt nicht mehr für eine Endlosschleife
  - Sortierlisten bei Berührungssteuerung (Touchscreen) repariert
- Optionentabelle: Absätze im Beschriftungstext werden korrekt untereinander dargestellt


## editor/2.5.0+player/2.5.0
### Neue Funktion
- Neues Element: Tabelle
- Abschnittsnummerierung
  - Es werden alle Abschnitte seitenübergreifend durchnummeriert. Einzelne Seitenabschnitte können via Seitenabschnittsmenu davon ausgenommen werden. Dauerhaft sichtbare Seiten sind grundsätzlich ausgenommen.
- Audio und Video: Neue Eigenschaft - Hintergrundfarbe
- Bilder werden beim Anwählen in einem Vollbild-Dialog angezeigt
- Ablegelisten: Nummerierung zuschaltbar (nicht in Lückentexten)

### Änderungen
- Kontrollkästchen: Wenn keine Vorbelegung definiert ist, gilt der Wert als nicht-ausgewählt anstatt nicht-definiert

### Fehlerbehebungen
- Hoch- und Tiefgestellter Text in Text-Elementen verursacht keine Änderung der Zeilenhöhe mehr
- Text: Unterstreichung hat die gleiche Farbe wie der zugehörige Text
- Lückentext: Bilder werden nun angezeigt


## editor/2.4.9+player/2.4.10
### Fehlerbehebungen
- Optionstabellen und Optionsfelder mit Bildern:
  - Behebt fehlerhafte Größendarstellung von Bildern auf iPads beim ersten Laden der Aufgabe


## editor/2.4.8+player/2.4.9
### Fehlerbehebungen
- Korrigiert die Positionierung von vertikal ausgerichteten Optionsfeldern in Lückentexten
- Ablegeliste:
  - Sortierlisten unter Firefox + Windows 10 repariert


## editor/2.4.7+player/2.4.8
### Fehlerbehebungen
- Verbesserte Bildvorschau in Dialogen (Editor) wurde rückgängig gemacht
  Hierdurch wurde die Anzeige diverser anderer Elemente (MC, CMC, Ablegeliste) beeinträchtigt.


## editor/2.4.6+player/2.4.6
### Fehlerbehebungen
- Ablegeliste:
  - Sortierlisten auf Touchscreen repariert


## editor/2.4.5+player/2.4.5
### Fehlerbehebungen
- Ablegeliste:
  - Sortierlisten erlauben wieder Ablegen in die Ausgangsliste


## editor/2.4.4+player/2.4.4
### Änderungen
- Ablegeliste:
  - Ersetzte (aka Verdrängen) Elemente ignorieren Listenverbindungen


## editor/2.4.3+player/2.4.3
### Fehlerbehebungen
- Ablegeliste:
  - Sortierlisten beachten verbundene Listen (Elemente aus Sortierlisten lassen sich nicht mehr überall ablegen)


## editor/2.4.2+player/2.4.2
### Fehlerbehebungen
- Korrigiert die Anzeige der Auswahl für Klapplisten
