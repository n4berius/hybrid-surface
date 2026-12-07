import { element as el } from "#surface/lib/dom";
import { button, popover } from "#surface/lib/index";
import { icon } from "#surface/lib/icons";
import { interfaceColors } from "#surface/contrast";

const earth = { name:"Red Earth", background:"#191817", foreground:"#f0eae2", color_02:"#dd785e", color_03:"#9ca781", color_04:"#c1a272", color_05:"#81969b", variant:"dark" };
const tokens = { bg:"background", fg:"foreground", accent:"color_02", green:"color_03", gold:"color_04", blue:"color_05" };
async function loadCatalog() {
  const embedded = document.getElementById("gogh-catalog");
  if (embedded) {
    const bytes = Uint8Array.from(atob(embedded.textContent), c => c.charCodeAt(0));
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"));
    return new Response(stream).json();
  }
  const response = await fetch("./src/vendor/gogh.json");
  if (!response.ok) throw new Error("Palette catalog unavailable");
  return response.json();
}
function apply(theme) {
  const style = document.documentElement.style;
  for (const [name, value] of Object.entries(interfaceColors(theme))) style.setProperty(`--${name}`, value);
  style.colorScheme = theme.variant;
}
export function picker() {
  let current = earth, catalog, pending, limit;
  const label = el("span");
  const trigger = button("");
  trigger.classList.add("picker");
  trigger.append(icon("palette"),label,icon("down"));
  const search = el("input", { "aria-label":"Search palettes", placeholder:"Find a Gogh palette…", autofocus:"" });
  const options = el("div", {class:"options"});
  const status = el("small");
  const panel = el("div", { class:"popup palette", role:"dialog", "aria-label":"Color scheme" },
    el("strong",{},"Color scheme"), search, options, status, el("a",{href:"https://github.com/Gogh-Co/Gogh"},"Gogh catalog ↗"));
  function choose(theme) {
    apply(theme);
    current = theme;
    label.textContent = theme.name;
  }
  function save(theme) {
    choose(theme);
    try { localStorage.setItem("surface-palette",theme.name); localStorage.setItem("surface-colors",JSON.stringify(theme)); } catch {}
  }
  function render() {
    if (!catalog) return;
    const query = search.value.trim().toLowerCase();
    const matches = catalog.filter(p => p.name.toLowerCase().includes(query));
    options.replaceChildren(...matches.slice(0,limit).map(p => {
      const item = button(p.name, () => { save(p); panel.hidePopover(); trigger.focus(); });
      item.setAttribute("aria-pressed",String(current.name === p.name));
      const swatch = el("i");
      swatch.style.backgroundColor = p.background;
      swatch.style.borderColor = p.color_02;
      item.prepend(swatch);
      return item;
    }));
    if (matches.length > limit) {
      options.append(button("Show more", () => {
        const firstNew = limit;
        limit += 40;
        render();
        options.children[firstNew]?.focus();
      }));
    }
    status.textContent = `${matches.length} schemes · `;
  }
  async function load() {
    pending ??= loadCatalog().then(themes => { catalog = [earth,...themes]; });
    try { await pending; }
    catch { pending = null; status.textContent = "Could not load schemes. Reopen to retry. "; return; }
    render();
  }
  choose(earth);
  limit = 40;
  try {
    const name = localStorage.getItem("surface-palette");
    if (name && name !== earth.name) {
      let cached;
      try { cached = JSON.parse(localStorage.getItem("surface-colors")); } catch {}
      if (cached?.name === name && Object.values(tokens).every(k => /^#[\da-f]{6}$/i.test(cached[k])) && ["dark","light"].includes(cached.variant)) choose(cached);
      else load().then(() => { if (current === earth) choose(catalog?.find(p => p.name === name) ?? earth); });
    }
  } catch {}
  panel.addEventListener("toggle", () => {
    if (!panel.matches(":popover-open")) return;
    search.value = "";
    limit = 40;
    status.textContent = "Loading schemes… ";
    load();
    search.focus();
  });
  search.addEventListener("input", () => { limit = 40; render(); options.scrollTop = 0; });
  return popover(trigger,panel);
}
