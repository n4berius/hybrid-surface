# Build Surface Studies

The builder and local server use Node.js built-ins. Start from the checkout with the Node version in [INSTALL.md](INSTALL.md).

## Build one offline file

1. Run `npm run build`.
2. Open `dist/index.html` directly, or serve it over HTTP with `npm run preview`.
3. Copy that file to distribute the standalone gallery. Both MIT notices are embedded.

The file contains styles, modules, snippets, and compressed palette data.
The browser resolves the modules using an [import map](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/script/type/importmap).
The picker decompresses the palettes on demand using [DecompressionStream](https://developer.mozilla.org/en-US/docs/Web/API/DecompressionStream).
The development server serves separate source files and fetches the catalog on demand.

## Build the installable package

Run `npm pack`. The `prepack` script builds the standalone gallery before npm creates `hybrid-surface-kit-0.1.0.tgz`.
The archive includes the gallery, reusable modules, source, CLI, and [license](LICENSE).
The [Gogh data](https://github.com/Gogh-Co/Gogh) retains its [upstream notice](public/licenses/Gogh-MIT.txt).

Run `npm run release:check` to build and pack the gallery, then install the archive in a temporary project offline.
The check verifies the dependency count, public imports, declaration names, CLI, and packaged HTML.

`npm run dev` defaults to port 5173. `npm run preview` defaults to port 4173.
Both bind to loopback. Pass `-- --port 8080` to either npm command to choose another port.
