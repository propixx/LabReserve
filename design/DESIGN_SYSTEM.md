# Design System

The implementation follows `labreserve-dashboard-concept.png`.

## Direction

- True-white operational surfaces on a pale cool-gray canvas
- Deep navy navigation communicates institutional reliability
- Restrained emerald marks safe/available actions
- Amber is reserved for maintenance attention; red for destructive/error states
- Open tables and rails instead of a generic bento/card dashboard

## Tokens

| Role | Value |
|---|---|
| Navigation | `#062444` |
| Primary text | `#121c26` |
| Muted text | `#607080` |
| Border | `#dbe3e9` |
| Canvas | `#f4f7f9` |
| Surface | `#ffffff` |
| Primary action | `#07846d` |
| Danger | `#d94040` |
| Warning | `#a96505` |

Typography uses the system humanist sans-serif stack beginning with Inter/Segoe UI. Controls are deliberately compact (11–13 px) while page headings use 24–34 px with tight tracking.

## Component families

- Navy application sidebar and compact mobile bottom navigation
- Table/list equipment rows with 67×58 imagery
- Simple bordered inputs and action buttons with 6 px radii
- Persistent upcoming-booking and maintenance rails
- Booking dialog with a dedicated conflict-check explanation
- Status labels with semantic colored dots

## Responsive rules

- Above 1380 px: equipment table and right rail share the first viewport.
- 900–1380 px: rail moves below so the table never loses columns.
- Below 900 px: sidebar becomes a drawer.
- Below 680 px: table becomes touch-friendly equipment rows and bottom navigation appears.
