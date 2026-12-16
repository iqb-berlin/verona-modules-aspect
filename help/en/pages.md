# Pages

## Adding and switching pages

A unit has one or more pages; in the player the test taker turns between them. In the editor all pages at first stand
one below the other on one canvas; *Neue Seite* (new page) below the last page adds another one. Above every page are
its name, ⋮ for the page menu and two buttons: *Seitenumbruch ab gewähltem Abschnitt* (page break from the selected
section) splits the page before the selected section, *Seitenumbruch entfernen* (remove page break) joins the page to
the one before.

If *Seitenansicht untereinander* (pages one below the other) is switched off in the menu
[*Arbeitsmodus*](unit-settings.html) (working mode), every page gets a tab of its own above the canvas. The + to the
right of the tabs then adds a page, and ⋮ stands on the tab of the selected page.

## The page menu

⋮ above the page or on its tab opens the page menu:

- the arrows ← and → move the page forward or backward;
- the bin deletes the page, after asking. The last page cannot be deleted;
- *Seite dauerhaft sichtbar* (page permanently visible) makes the page the permanently visible page (see below).

In expert mode the menu also shows:

- *Seitenbreite begrenzen* (limit page width), *Seitenbreite in px* (page width in px) and *Randbreite in px* (margin
  in px): without the limit the page uses the whole width of the screen in the player. The *effektive Seitenbreite*
  (effective page width) above counts the margins in.
- *Hintergrundfarbe* (background colour) of the page;
- *Position* and *Seitenverhältnis in %* (share in %) of the permanently visible page.

![The page menu in expert mode](page-menu.png "The page menu of a page in expert mode.")

## The permanently visible page

The player shows a permanently visible page beside every other page, for instance for a reading text that every
question needs. There is at most one; it moves to the front and shows a note symbol instead of a number. The other
pages are counted without it. *Position* decides whether it stands on the left, right, top or bottom (at first on the
left), and *Seitenverhältnis in %* how much room it gets (at first 50).

A unit needs at least two pages for this. An assistant can also make a permanently visible page itself, when one of
its variants spreads its elements over two pages.
