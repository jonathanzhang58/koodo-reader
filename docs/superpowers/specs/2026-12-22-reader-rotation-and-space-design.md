# Reader: reclaim header/footer space, rotate the page view

Status: approved in conversation, 2026-12-22. Size: small change.

## Why

The header and footer text sit on blank strips that squeeze the page (most
visible with PDFs). "Hide header" / "Hide footer" remove the text but not the
strips. Separately, sideways pages cannot be turned upright while reading.

## Goals

1. **Reclaim space.** With "Hide header" on, the page starts at the top edge of
   the window. "Hide footer" does the same at the bottom. The page redraws when
   the switch is flipped. No new setting.
2. **Rotate the view.** Clockwise and counterclockwise buttons beside the zoom
   button in the reader's top toolbar, 90 degrees per click, for every format.
   Only the page turns; toolbars, menus and popups stay upright.

## Non-goals

- Changing the book file, or remembering the rotation. It resets when the book
  is closed.
- Changing the layout for anyone who has neither switch on and does not rotate.
- Widening the page in scroll mode; the zoom menu's fit-page switch does that.

## Constraints

- All changes stay in this repo; `kookit.min.js` is build output and is not edited.
- "Show page border" draws in the strips, so the strips stay while it is on.

## Approaches

| Approach | Trade-off |
| --- | --- |
| **Rotate `#page-area` with CSS (chosen)** | Works for every format. Popup placement and edge-hover detection must convert page coordinates to window coordinates. |
| Rotate inside kookit | Cleaner coordinates for PDFs, but PDF only, and the source is not in this repo. |

## Design

- `reader.pageRotation` (0/90/180/270) in the Zustand store, memory only.
- At 90/270 the page area's width and height are swapped and refitted to the
  free space between the side panels and header/footer strips, then rotated
  about its center. Zoom below 100% shrinks it; above 100% it is capped at the
  window, because the overflow could not be scrolled to.
- The book re-renders only when the page's dimensions change (upright <->
  sideways, or a strip appears/disappears). 180 degree flips need no re-render.
- The decorative book background is hidden while sideways; it is drawn for an
  upright page.
- Geometry lives in `src/utils/reader/pageRotation.ts` with unit tests.

## Verification

Unit tests for the geometry; typecheck; then in the running app, a PDF and an
EPUB in single, double and scroll modes: strips reclaimed, all four rotations,
page turning, text selection, and popup position.
