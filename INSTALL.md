# Install Surface Studies

Surface Studies ships the component library, icons, gallery, and Gogh palettes in one npm archive.
The gallery also runs as a single HTML file.

## Run the gallery

1. From a source checkout, use Node.js 22.12 or later. No dependency install is needed.
2. Run `npm run dev`. Open the local URL printed by the server.
3. Edit a component or stylesheet to reload the page. Press `Ctrl+C` to stop the server.

Use a modern browser with support for [HTML popovers](https://developer.mozilla.org/en-US/docs/Web/API/Popover_API).
For offline use, open `dist/index.html` from the built project or extracted archive directly in your browser.

## Use the kit in another project

1. Run `npm pack` in this project.
2. In your application, run `npm install /path/to/hybrid-surface-kit-0.1.0.tgz`.
3. Run `npx --no-install surface-kit` to preview the packaged gallery.
4. Import the controls and stylesheet from a browser entry point that supports npm packages and CSS imports:

```js
import { button, dialog } from "hybrid-surface-kit";
import { icon } from "hybrid-surface-kit/icons";
import "hybrid-surface-kit/styles.css";

const save = button("Save", () => console.log("Saved"), "primary");
save.prepend(icon("actions"));
document.body.append(dialog("Edit project", "Project settings", "Save your changes.", save));
```

Factories return DOM nodes, except `progress()`, which returns `{ node, control }`.
Append `node` and update `control.value` to change progress.
Override `--bg`, `--fg`, and `--accent` on `:root` to change the default colors.
The gallery in `src/examples.js` shows each control in use.
TypeScript declarations ship with the components, icons, and stylesheet.

Open **Saved workspace** in the sidebar to browse previews and usage examples together.
Use **Actions → Add to favorites** or **Copy import** on the selected component.
Favorites and recently viewed components use local browser storage when available.

For a static gallery build, see [BUILD.md](BUILD.md).
