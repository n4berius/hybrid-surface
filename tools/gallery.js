#!/usr/bin/env node
import { createServer } from "node:http";
import { watch } from "node:fs";
import { mkdir, readFile, readdir, rename, writeFile } from "node:fs/promises";
import { gzipSync } from "node:zlib";
import { parseArgs } from "node:util";

const root = new URL("../", import.meta.url);
const file = path => new URL(path, root);
const text = path => readFile(file(path), "utf8");
const styles = ["src/lib/styles.css", "src/studio.css"];
const catalog = "src/vendor/gogh.json";

async function modules() {
  const paths = [];
  for (const directory of ["src", "src/lib"]) {
    for (const name of await readdir(file(directory))) {
      if (name.endsWith(".js")) paths.push(`${directory}/${name}`);
    }
  }
  return paths;
}

async function page(paths, standalone) {
  const imports = {};
  for (const path of paths) {
    const id = "#surface/" + path.slice("src/".length, -".js".length);
    imports[id] = standalone
      ? "data:text/javascript;base64," + (await readFile(file(path))).toString("base64")
      : "./" + path;
  }
  const assets = [`<script type="importmap">${JSON.stringify({imports})}</script>`];
  if (standalone) {
    const css = await Promise.all(styles.map(text));
    assets.push(`<style>${css.join("\n")}</style>`);
    const palettes = JSON.stringify(JSON.parse(await text(catalog)));
    assets.push(`<script id="gogh-catalog" type="application/octet-stream">${gzipSync(palettes).toString("base64")}</script>`);
    const notices = await Promise.all(["LICENSE", "public/licenses/Gogh-MIT.txt"].map(text));
    assets.push(`<script type="text/plain" id="licenses">${notices.join("\n")}</script>`);
  } else {
    for (const path of styles) assets.push(`<link rel="stylesheet" href="./${path}">`);
    assets.push(`<script>new EventSource("/changes").onmessage = () => location.reload();</script>`);
  }
  return (await text("index.html")).replace("<!-- gallery assets -->", () => assets.join("\n"));
}

async function build() {
  const html = await page(await modules(), true);
  await mkdir(file("dist/"), {recursive:true});
  const temporary = file(`dist/.index-${process.pid}.tmp`);
  await writeFile(temporary, html);
  await rename(temporary, file("dist/index.html"));
  console.log(`Built dist/index.html (${Buffer.byteLength(html)} bytes).`);
}

async function serve(dev, host, port) {
  const entry = dev ? null : await text("dist/index.html");
  let allowed = new Set([...styles, catalog]);
  const types = {js:"text/javascript", css:"text/css", json:"application/json"};
  const clients = new Set();
  const server = createServer(async (req, res) => {
    const path = req.url.split("?")[0];
    if (!["GET","HEAD"].includes(req.method)) {
      res.writeHead(405, {Allow:"GET, HEAD"}).end();
      return;
    }
    try {
      if (dev && path === "/changes" && req.method === "GET") {
        res.writeHead(200, {"Content-Type":"text/event-stream", "Cache-Control":"no-store"});
        res.write(": connected\n\n");
        clients.add(res);
        res.on("close", () => clients.delete(res));
        return;
      }
      let body, type;
      if (path === "/" || path === "/index.html") {
        body = entry;
        if (dev) {
          const paths = await modules();
          allowed = new Set([...paths, ...styles, catalog]);
          body = await page(paths, false);
        }
        type = "text/html";
      } else if (dev && allowed.has(path.slice(1))) {
        body = await readFile(file(path.slice(1)));
        type = types[path.split(".").at(-1)];
      } else {
        res.writeHead(404).end();
        return;
      }
      res.writeHead(200, {"Content-Type":type+"; charset=utf-8", "Cache-Control":"no-cache"});
      res.end(req.method === "HEAD" ? undefined : body);
    } catch (error) {
      console.error(error.message);
      res.writeHead(500).end();
    }
  });
  server.once("error", error => { console.error(error.message); process.exitCode = 1; });
  server.listen(port, host, () => {
    console.log(`Surface Studies: http://${host.includes(":") ? `[${host}]` : host}:${server.address().port}/`);
    if (!dev) return;
    let timer;
    const changed = () => {
      clearTimeout(timer);
      timer = setTimeout(() => { for (const client of clients) client.write("data: reload\n\n"); }, 60);
    };
    watch(file("src/"), {recursive:true}, changed);
    watch(file(""), (_, name) => { if (name === "index.html") changed(); });
  });
}

try {
  const {values, positionals} = parseArgs({allowPositionals:true, options:{
    host:{type:"string", default:"127.0.0.1"}, port:{type:"string"}, help:{type:"boolean"},
    strictPort:{type:"boolean"},
  }});
  const [command = "preview"] = positionals;
  if (values.help) console.log("surface-kit [dev|build|preview] [--host address] [--port number]");
  else if (command === "build") await build();
  else if (["dev","preview"].includes(command)) {
    const port = Number(values.port ?? (command === "dev" ? 5173 : 4173));
    if (!Number.isInteger(port) || port < 0 || port > 65535) throw new Error("Invalid port");
    await serve(command === "dev", values.host, port);
  } else throw new Error(`Unknown command: ${command}`);
} catch (error) {
  console.error(error.code === "ENOENT" && error.path?.endsWith("dist/index.html")
    ? "Build the gallery first with npm run build." : error.message);
  process.exitCode = 1;
}
