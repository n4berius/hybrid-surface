# Surface Studies

Surface Studies is a small, MIT-licensed UI kit for the browser. Its 21 live component examples double as a field guide: try a control, inspect its code, and copy the import into your app. The kit uses native DOM elements and CSS. Neither the library nor its build tools require third-party packages.

![Surface Studies in the Red Earth theme, with the category sidebar and live button, input, switch, and badge examples](docs/images/component-library.png)

**[Installation](INSTALL.md)** · **[Build and packaging](BUILD.md)** · **[Component API](src/lib/index.d.ts)** · **[License](LICENSE)**

## Run it

From the repository root, with Node.js **22.12 or later**:

```sh
npm run dev
```

Open the local address printed in the terminal. No `npm install` step is needed.

| If you want to… | Run | Result |
| --- | --- | --- |
| Take the gallery offline | `npm run build` | Open `dist/index.html` directly in a browser. The styles, examples, palettes, and licenses travel with the file. |
| Use the kit in another app | `npm pack` | An installable `.tgz` containing the components, icons, TypeScript declarations, and standalone gallery. |
| Check a release | `npm run release:check` | Builds the gallery, packs it, installs the archive offline, and checks the public imports and CLI. |

## Use a component

After [installing the local archive](INSTALL.md#use-the-kit-in-another-project), import the controls and stylesheet from your app’s browser entry point. This example opens a native dialog with a notification switch:

```js
import { dialog, toggle } from "hybrid-surface-kit";
import "hybrid-surface-kit/styles.css";

const settings = dialog(
  "Workspace settings",
  "Notifications",
  "Choose whether to show workspace notifications.",
  toggle("Show notifications", true),
);

document.body.append(settings);
```

The gallery covers form controls, buttons, status badges, avatars, tabs, action menus, dialogs, tooltips, alerts, and progress indicators. The **Side panel** example shows how to fold navigation into an icon rail while keeping its destinations available. Press `/` in the library to find an example, then open **Code** for its imports and usage.

## Saved workspace

Open **Saved workspace** to keep a short list of components for a project. Choose a component, then use **Actions → Add to favorites** or **Copy import**. Favorites, recently viewed components, and the selected color scheme persist in local browser storage when available.

![Saved workspace in the Nord theme, showing a favorited progress control at 60 percent and its JavaScript usage below](docs/images/saved-workspace.png)

## Colors and motion

**Red Earth** is the default: dark surfaces, clay-red accents, and translucent overlays. The color picker also includes **1,270 [Gogh palettes](https://github.com/Gogh-Co/Gogh)**. It adapts text and focus colors to the selected palette. Short CSS transitions respect the browser’s reduced-motion preference.

![Palette picker filtered to Gruvbox, with color swatches beside the matching schemes](docs/images/palette-picker.png)

To theme your own app, override `--bg`, `--fg`, and `--accent` on `:root`. The remaining defaults are in the [kit stylesheet](src/lib/styles.css).

## License

The original components, icons, gallery, and tooling use the [MIT license](LICENSE). The bundled Gogh palettes retain their [upstream MIT notice](public/licenses/Gogh-MIT.txt).
