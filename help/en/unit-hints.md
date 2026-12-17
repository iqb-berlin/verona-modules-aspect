# Unit hints

## The symbol above the page

When the editor finds something in the unit that would disturb the assessment or the coding, a warning symbol with the
number of open points appears above the page beside the tabs. A click on it opens the dialog *Hinweise zur Aufgabe*
(unit hints). If the editor only repaired something while loading and nothing is open any more, an info symbol without
a number is shown. Without hints there is no symbol.

The dialog sorts the hints by kind. Every entry says where it is found, with the pages counted as above the pages in
the editor; a permanently visible page is not counted and is called by its name. *Zum Element* (go to element) and *Zum
Abschnitt* (go to section) close the dialog and select the place, so that it can be corrected straight away.

![The dialog Hinweise zur Aufgabe](unit-hints-dialog.png "Two invalid variable names in an invented unit.")

## What is reported

- **Invalid variable names** (*Ungültige Variablennamen*). An ID or a name breaks the rules: letters without umlauts,
  digits, `_` and `-` are allowed, and every name may occur only once, regardless of upper and lower case. This
  happens in older units that the editor would no longer let anyone make today. As long as such a name is open, the
  editor gives the studio no variable list; the studio keeps the one saved last. The ID is corrected in the
  [properties panel](properties-panel.html), for a state variable with *Zustandsvariablen bearbeiten* (edit state
  variables). Names from a GeoGebra file can only be changed in GeoGebra.
- **Internal IDs that occur twice.** They do not hold back the variable list. *ID ersetzen* (replace ID) gives the
  element a new ID, *Alle IDs ersetzen* (replace all IDs) all of those affected. Since the studio finds the coding by
  the ID, it has to be set up again for these variables afterwards; answers already collected are kept. The editor says
  so before replacing.
- **Duplicate names of items** (*Doppelte Namen von Einträgen*). Two items of drop lists have the same name. Answers
  store an item's name, and the player could swap the items when restoring them. An item is renamed in the
  [drop list](drop-list.html) by editing the item.
- **Visibility conditions without a target** (*Sichtbarkeitsbedingungen ohne Ziel*). A
  [condition](visibility-rules.html) asks about an element or a state variable that does not exist. It is never met,
  so the section never appears. The editor leaves it in place when loading, since otherwise when the section appears
  would change without asking.
- **References removed while loading** (*Beim Laden entfernte Verweise*). An element referred to something that does
  not exist, for instance a drop list to another one that was deleted. The editor removed the reference while loading;
  the entry only says that it did.
- **Content not loaded** (*Nicht geladene Inhalte*). An image, an audio, a video or a geometry could not be loaded. The
  entry names the reason and what to do, for instance to upload the image again or to save a file recorded in the
  browser as MP3 or MP4. The same problem usually occurs in the player as well. On the first such error, the editor
  also reports it at the bottom of the screen, with *Anzeigen* (show), which opens this dialog.
