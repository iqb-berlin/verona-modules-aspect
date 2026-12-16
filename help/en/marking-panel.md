# Marking panel (Textmarkierung)

## What the marking panel is for

A marking panel is a bar with colour buttons. With them the test taker marks passages in one or more
[texts](text.html) connected to the bar.

In the simple mode it comes about with *Assistent: Markieren* (assistant: marking). It takes the question, connects a
text on the page under *Verfügbare Textelemente* (available text elements) and asks for the *Markiermodus* (marking
mode): *wortweise* (word by word) or *bereichsweise* (by range). *Bild mit Hilfstext anfügen* (add picture with help
text, preset) puts a help symbol next to it that explains how to mark. In the expert mode, *Textmarkierung* is in the
group *Sonstige* (other).

## What it looks like

![The assistant for marking](marking-panel-assistant.png "Assistent: Markieren with question, connected text and the mode wortweise.")

![The section with the bar](marking-panel-section.png "Question, help symbol and marking panel as the assistant creates them; the text marked in is already on the page.")

## Important settings

- *Markierung* (marking): which colours the bar offers, *Gelb*, *Türkis* and *Orange* (yellow, turquoise, orange).
- Which texts the bar is connected to is set at the [text](text.html) under *Textmarkierungen* (text markings); the
  *Markierungsmodus* (marking mode) is there too.
- The tabs for position and size.

## What the coding receives

The marking panel itself delivers no value. The markings go to the connected [text](text.html): a list of the marked
passages under its ID.

## Typical mistakes

- **No text connected.** A bar without a connected text marks nothing.
- **The text changed after the coding was set up.** The passages count in the text; see [text](text.html).
