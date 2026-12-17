# The unit in the player

## How the pages are shown

How a test taker gets from page to page is not set by the unit but by the program that plays it. In the preview of
the studio the display is chosen with a selection whose tooltip reads *Seitendarstellung* (page display); at first it
shows *Schaltflächen* (buttons). In a test, *Darstellung der Seiten einer Unit* (display of the pages of a unit) from
the settings of the booklet applies, *Blättern* (turning pages) at first. A unit with several pages should therefore
work with every display:

- *Blättern* (turning pages): the player shows one page at a time. It has no buttons of its own for turning pages;
  they are turned with the navigation of the studio or the Testcenter. Every page starts at the top.
- *Schaltflächen* (buttons): like *Blättern*, and in addition a grey triangle above the page leads to the previous
  page and one below it to the next. The first page has no upper one, the last page no lower one.
- *Scrollen* (scrolling): all pages stand one below the other, each as high as its content.
- *Magnetisch Scrollen* (magnetic scrolling): like *Scrollen*, but every page is at least as high as the window and
  ends with some empty space. When scrolling, the view snaps to the start of a page.

With every display, a round grey button with an arrow pointing down appears at the bottom while something still
follows below the visible part. Held down, it keeps scrolling; with *Magnetisch Scrollen* it jumps to the next page at
the end of a page.

Buttons with the action *Seitennavigation* (page navigation, see [button](button.html)) turn pages with every display;
with *Scrollen* and *Magnetisch Scrollen* they scroll the page into view.

![A page with the display Schaltflächen](player-pages-buttons.png "The second of three pages with the display Schaltflächen: at the top the triangle to the previous page, at the bottom the one to the next.")

## Which pages count

Above the pages, the editor counts without the permanently visible page: *Seite 1* (page 1) is the first page that
is not permanently visible. The player counts the same way, and these are the only pages it reports to the studio or the
Testcenter. The permanently visible page always stands beside them and is never offered.

A page whose sections are all hidden (see [visibility of sections](visibility-rules.html)) does not count for the time
being: the navigation of the studio or the Testcenter does not offer it, the triangles skip it, and it is missing when
scrolling. As soon as one of its sections appears, it is back.

A unit always needs at least one visible page; the editor does not check this. If the sections of all pages are
hidden, the player shows an empty page.

If the sections are numbered (see [unit settings](unit-settings.html)), a hidden section keeps its number. If the
second one is hidden, the test taker therefore sees 1. and 3.

## Hidden sections in the player

Without *Erneutes Ausblenden erlauben* (allow hiding again), the player remembers that a section has been shown. It
then stays visible when the unit is opened again later, even if the answer has changed in the meantime. With the tick,
it follows the answers as they are at the moment.

## The permanently visible page in the player

The permanently visible page (see [pages](pages.html)) looks the same with every display. It has an area of its own
for scrolling, with its own arrow button, and does not turn with the other pages.

- If it stands on the left or the right and its page width is limited, both pages stand side by side at full width on
  a wide screen. Only when there is not enough room for that does *Seitenverhältnis in %* (share in %) divide the
  width. Without the limit it always divides the width.
- If it stands at the top or the bottom, it gets the share of the height that *Seitenverhältnis in %* gives.

On a small screen the player rearranges nothing; both areas become narrower or lower.

![The permanently visible page on the left](player-pages-always-visible.png "A reading text on the permanently visible page on the left, beside it the first page with the question.")

## The button to the next unit

With *Navigationsknopf zur nächsten Aufgabe anfügen* (add a button to the next unit) in the
[unit settings](unit-settings.html), *Hier geht’s weiter.* (go on here) beside a green circle with an arrowhead appears at the end of the
last page. It shows only once the unit has been presented completely, and only if the studio or the Testcenter allows
moving on. The unit has been presented completely when every element that is *Relevant für "Presentation Complete"*
(relevant for presentation complete) has been in view once (see [properties panel](properties-panel.html)) and every audio and video has run as often as its
*Minimale Anzahl der Durchläufe* (minimum number of runs) requires.
