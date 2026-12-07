import { element as el } from "#surface/lib/dom";
import { actionMenu, button } from "#surface/lib/index";
import { icon } from "#surface/lib/icons";
import { examples } from "#surface/examples";
import { importFor, snippetFor } from "#surface/snippets";

export function createWorkspace(root, rail, closeDrawer) {
  const catalog = new Map(examples.map(example => [example[0].toLowerCase().replaceAll(" ", "-"), example]));
  function read(key) {
    try {
      const ids = JSON.parse(localStorage.getItem(key));
      return Array.isArray(ids) ? [...new Set(ids.filter(id => catalog.has(id)))] : [];
    } catch { return []; }
  }
  function save(key, ids) {
    try { localStorage.setItem(key, JSON.stringify(ids)); } catch {}
  }
  const favoriteKey = "surface-favorites";
  const recentKey = "surface-recent";
  let favorites = read(favoriteKey);
  let recent = read(recentKey);
  let collection = "All components";
  let selected = recent[0] ?? catalog.keys().next().value;
  let renderedId;
  const heading = el("h1",{tabindex:-1},"Saved workspace");
  const list = el("select", {"aria-label":"Select component"});
  const detail = el("div");
  const status = el("small", {role:"status"});
  const controls = el("div",{class:"saved-controls"});
  root.append(el("p",{class:"eyebrow"},"PERSONAL COLLECTION"), heading,
    el("p",{},"Save components here and return to their previews and code."), controls, detail, status);

  function remember(id) {
    recent = [id,...recent.filter(entry => entry !== id)];
    save(recentKey, recent);
  }
  const sections = [
    ["All components","grid",() => [...catalog.keys()]],
    ["Favorites","star",() => favorites],
    ["Recently viewed","history",() => recent],
  ];
  const navigation = sections.map(([label,glyph]) => {
    const count = el("small");
    const control = button(icon(glyph), () => {
      collection = label;
      render();
      closeDrawer();
      if (!list.disabled) list.focus();
    });
    control.setAttribute("aria-label",label);
    control.title = label;
    control.append(el("span",{class:"ss-rail-label"},label),count);
    rail.append(control);
    return {control,count};
  });
  function render() {
    const ids = sections.find(([name]) => name === collection)[2]();
    selected = ids.includes(selected) ? selected : ids[0];
    if (selected) remember(selected);
    sections.forEach(([label,,entries],i) => {
      navigation[i].count.textContent = entries().length;
      navigation[i].control.setAttribute("aria-pressed",String(collection === label));
      navigation[i].control.classList.toggle("active",collection === label);
    });
    controls.replaceChildren();
    status.textContent = "";
    list.disabled = !selected;
    if (!selected) {
      renderedId = undefined;
      detail.replaceChildren(el("div",{class:"empty"},el("h3",{},"No saved components yet"),
        el("p",{},"Choose a component, then use Actions → Add to favorites."),
        button("Browse components", () => { collection = "All components"; render(); list.focus(); })));
      return;
    }
    // Read again after recording the view so the recent list is newest first.
    const visible = collection === "Recently viewed" ? recent : ids;
    list.replaceChildren(...visible.map(id => el("option",{value:id},catalog.get(id)[0])));
    list.value = selected;
    const id = selected;
    const [name, group, description, demo] = catalog.get(id);
    const starred = favorites.includes(id);
    const menu = actionMenu("Actions", [
      {label:starred ? "Remove from favorites" : "Add to favorites", run:() => {
        favorites = starred ? favorites.filter(value => value !== id) : [...favorites,id];
        save(favoriteKey,favorites);
        render();
        status.textContent = `${name} ${starred ? "removed from" : "added to"} favorites.`;
        (controls.querySelector(".ss-menu-trigger") ?? detail.querySelector("button"))?.focus();
      }},
      {label:"Copy import", run:async () => {
        try {
          await navigator.clipboard.writeText(importFor(id));
          if (selected === id) status.textContent = "Import copied.";
        } catch {
          if (renderedId !== id) return;
          const code = detail.querySelector("code");
          const range = document.createRange();
          range.setStart(code.firstChild,0);
          range.setEnd(code.firstChild,importFor(id).length);
          const selection = window.getSelection();
          selection.removeAllRanges();
          selection.addRange(range);
          status.textContent = "Import selected. Use your device’s copy command.";
        }
      }},
    ]);
    controls.append(el("label",{},collection,list),menu);
    if (renderedId === id) return;
    renderedId = id;
    detail.replaceChildren(el("div",{class:"saved-specimen"},
      el("small",{class:"eyebrow"},group.toUpperCase()),el("h2",{},name),el("p",{},description),
      el("div",{class:"preview"},...[demo()].flat())),
      el("div",{class:"code-panel"},el("h3",{},"Usage"),el("pre",{tabindex:0},el("code",{},snippetFor(id)))));
  }
  list.onchange = () => { selected = list.value; render(); list.focus(); };
  render();
  return heading;
}
