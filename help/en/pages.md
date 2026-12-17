# Pages

## Adding and switching pages

A unit has one or more pages; in the player the test taker turns between them. In the editor all pages at first stand
one below the other on one canvas; *Neue Seite* (new page) below the last page adds another one. Above every page are
its name, ⋮ for the page menu and two buttons (above the permanently visible page only its name and ⋮): *Seitenumbruch ab gewähltem Abschnitt* (page break from the selected
section) splits the page before the selected section, *Seitenumbruch entfernen* (remove page break) joins the page to
the one before. A page is split only when a section other than its first is selected on it. The first page and the
page after the permanently visible one cannot be joined to the page before.

If *Seitenansicht untereinander* (pages one below the other) is switched off in the menu
[*Arbeitsmodus*](unit-settings.html) (working mode), every page gets a tab of its own above the canvas. The + to the
right of the tabs then adds a page, and ⋮ stands on the tab of the selected page. This view has no buttons for page
breaks.

## The page menu

⋮ above the page or on its tab opens the page menu:

- the arrows ← and → move the page forward or backward. The permanently visible page stays in front, and no other
  page moves before it;
- the bin deletes the page, after asking. If a button with *Seitennavigation* (page navigation) leads to the page, the
  question names it, and the button loses its target (see [messages and questions](messages.html)). The bin is greyed
  out when the unit has only one page, or only one beside the permanently visible page;
- *Seite dauerhaft sichtbar* (page permanently visible) makes the page the permanently visible page (see below). This
  takes at least two pages, and works only while no other page is permanently visible.

In expert mode the menu also shows:

- *Seitenbreite begrenzen* (limit page width), *Seitenbreite in px* (page width in px) and *Randbreite in px* (margin
  in px): at first the page is limited to 750 px, with a margin of 30 px all round. The *effektive
  Seitenbreite* (effective page width) above counts the margins in, so 810 px at first. Without the limit the page uses
  the whole width of the window in the player; it keeps its margin even then.
- *Hintergrundfarbe* (background colour) of the page, white at first;
- *Position* and *Seitenverhältnis in %* (share in %) of the permanently visible page.

![The page menu in expert mode](page-menu.png "The page menu of a page in expert mode.")

## The permanently visible page

The player shows a permanently visible page beside every other page, for instance for a reading text that every
question needs. There is at most one; it moves to the front and shows a note symbol instead of a number. The other
pages are counted without it. *Position* decides whether it stands on the left, right, top or bottom (at first on the
left), and *Seitenverhältnis in %* how much room it gets (at first 50).

A unit needs at least two pages for this. An assistant can also make a permanently visible page itself, when one of
its variants spreads its elements over two pages.

How the player places the permanently visible page beside the others, when the share takes effect and which pages it
counts is described in [the unit in the player](player-pages.html).
