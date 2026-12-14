# AUG Ventures website

1. Extract the ZIP.
2. In VS Code, choose **File → Open Folder** and open the website folder.
3. Open `index.html` in a browser. For live reload, use the VS Code Live Server extension if installed. You can also run `python3 -m http.server 8000` from the VS Code terminal and open [localhost:8000](http://localhost:8000).

The site uses plain HTML, CSS and JavaScript. Fonts and images are local. There is no dependency install or build step. To deploy, publish the folder to a static host with `index.html` at the root and keep the relative paths intact.

Use the HTTP preview above for iGaming Atlas: its JavaScript module cannot reliably load via `file://`. The **iGaming Atlas** dropdown follows People and links to separate pages, not homepage sections.

| Path | Purpose |
| --- | --- |
| `index.html` | Page copy, sections, navigation and metadata |
| `css/site.css` | Colour tokens, typography, components and breakpoints |
| `css/theme.css` | Shared content width, gutters and homepage/Atlas background |
| `js/site.js` | Mobile menu, breakpoint handling and keyboard focus |
| `js/atlas-embed.js` | Sizes the same-origin Atlas iframe to its content so the host page handles scrolling |
| `igaming-atlas/inside-an-operator.html` | Full-width hero background with Atlas text aligned to the shared header/footer content width |
| `igaming-atlas/universe.html` | Universe coming-soon page |
| `igaming-atlas/operator/` | Supplied, isolated Atlas application with local fonts and icons |
| `assets/images/` | Hero artwork, sector icons and favicon |
| `assets/fonts/` | Poppins WOFF2 files and the SIL Open Font License |
| `DESIGN_GUIDE.md` | Design rules and review checklist for future development |

Use the design guide alongside the stylesheet when adding sections or replacing artwork. The source contains the approved hero and final section labels and the circular team placeholders.

The Atlas is isolated in an iframe. Its duplicate masthead is removed; its transparent background and shared content-width tokens integrate it with the host page. **EXPLORE** opens an icon-bearing chooser for all ten departments and 26 subviews, with one department expanded at a time and a current-diagram breadcrumb. Selecting a subview closes the chooser; Escape and outside clicks dismiss it too.

At 900px and below, the diagram becomes a vertical connected journey with readable, auto-height boxes. Every connection in the selected model is retained, including supporting and return paths; side lanes keep those paths outside the boxes. Selecting a box highlights its incoming/outgoing arrows and opens its explanation inline. Selecting an arrow explains that connection. There is no separate Systems view or connection list. Desktop retains its spatial diagrams and adjacent explanation panel (stacked on smaller desktop widths), with all connections visible before selecting a box. The underlying models and educational game examples still use practice credits only; there are no real accounts, payments or provider integrations.

The iframe automatically follows content height, including department changes, inline explanations and game examples, avoiding a second page scrollbar. Navigation and practice balances reset when leaving or reloading the page. Keep the iframe on the same origin as the host page so it can be resized. Publish all of `igaming-atlas/operator/`, `css/` and `js/` with their relative paths intact and use HTTPS in production.

Run the mobile graph-layout checks with `node --test tests/atlas-mobile-diagram.test.mjs`. No dependencies are required.
