import { element as el } from "#surface/lib/dom";
import { icon } from "#surface/lib/icons";
import { examples } from "#surface/examples";
import { picker } from "#surface/picker";
import { codeView } from "#surface/code-view";
import { workspaceRail } from "#surface/lib/index";

const find = selector => document.querySelector(selector);
document.querySelectorAll("[data-icon]").forEach(node => node.replaceWith(icon(node.dataset.icon)));
find("#picker").append(picker());

// Draw both directions of the wireframe once, as a single SVG path.
const lines = [];
for (let i = 0; i < 25; i++) {
  for (const transpose of [false,true]) {
    for (let j = 0; j < 25; j++) {
      const [x,y] = transpose ? [j,i] : [i,j];
      const height = 65*Math.exp(-((x-13)**2/28+(y-12)**2/60)) + 37*Math.exp(-((x-6)**2/18+(y-7)**2/32));
      lines.push(`${j ? "L" : "M"}${(185+(x-y)*7.4).toFixed(1)} ${(90+(x+y-20)*2.6-height).toFixed(1)}`);
    }
  }
}
const path = document.createElementNS("http://www.w3.org/2000/svg","path");
path.setAttribute("d",lines.join(""));
find(".terrain").append(path);

const all = "All components";
const groups = [all,...new Set(examples.map(x => x[1]))];
const groupIcon = group => icon(group === all ? "grid" : group.toLowerCase());
let category = all;
const search = find(".search input");
const desktopTrigger = find(".sidebar-trigger");
const drawerTrigger = find(".drawer-trigger");
const drawer = find(".workspace-drawer");
const sidebar = find("#sidebar");
const narrow = matchMedia("(max-width:800px)");
let desktopOpen = true;
try { desktopOpen = localStorage.getItem("surface-sidebar") !== "closed"; } catch {}
const setRail = workspaceRail(desktopTrigger, sidebar, desktopOpen);
desktopTrigger.addEventListener("click", () => {
  desktopOpen = !sidebar.hasAttribute("data-compact");
  try { localStorage.setItem("surface-sidebar", desktopOpen ? "open" : "closed"); } catch {}
});
function placeSidebar() {
  if (narrow.matches) {
    drawer.append(sidebar);
    setRail(true);
  } else {
    if (drawer.open) drawer.close();
    drawer.before(sidebar);
    setRail(desktopOpen);
  }
}
placeSidebar();
narrow.addEventListener("change", placeSidebar);
drawerTrigger.onclick = () => {
  drawer.showModal();
  drawerTrigger.setAttribute("aria-expanded", "true");
};
drawer.onclose = () => drawerTrigger.setAttribute("aria-expanded", "false");
drawer.querySelector("button").onclick = () => drawer.close();
drawer.addEventListener("click", event => {
  if (event.target === drawer && event.clientX >= drawer.getBoundingClientRect().right) drawer.close();
});
find("#total").textContent = examples.length;
find("#categories").textContent = groups.length-1;
const cards = examples.map(([name,group,description,demo], index) => {
  const content = demo();
  const id = name.toLowerCase().replaceAll(" ", "-");
  const link = el("a", { href:`#${id}`, title:`Permalink to ${name}` }, name);
  const { trigger, panel } = codeView(id, name);
  const card = el("article", { id, tabindex:-1, "aria-labelledby":`${id}-title` },
    el("div",{class:"cardhead"},el("span",{class:"number"},`FIG. ${String(index+1).padStart(2,"0")}`),el("span",{},groupIcon(group),group)),
    el("div",{class:"preview"},...[content].flat()),
    el("div",{class:"cardfoot"},
      el("div",{class:"card-title"},el("h3",{id:`${id}-title`},link),trigger),
      el("p",{},description),panel));
  find(".grid").append(card);
  return {card,group, keywords:`${name} ${group} ${description}`.toLowerCase()};
});
const filters = groups.map(group => {
  const count = cards.filter(c => group === all || group === c.group).length;
  const control = el("button",{"aria-label":group,title:group},groupIcon(group),el("span",{class:"ss-rail-label"},group),el("small",{},String(count).padStart(2,"0")));
  control.onclick = () => { category = group; if (drawer.open) drawer.close(); filter(); };
  sidebar.querySelector("nav[aria-label=Collection]").append(control);
  return control;
});
function filter() {
  const query = search.value.trim().toLowerCase();
  let count = 0;
  for (const {card,group,keywords} of cards) {
    card.hidden = (category !== all && category !== group) || !keywords.includes(query);
    if (!card.hidden) count++;
  }
  filters.forEach((control,i) => {
    control.classList.toggle("active",groups[i] === category);
    control.setAttribute("aria-pressed",String(groups[i] === category));
  });
  find("#category").textContent = category;
  find("#count").textContent = count;
  find(".empty").hidden = count !== 0;
}
filter();
let workspace;
async function revealLinkedCard() {
  const saved = location.hash === "#workspace";
  find("#library").hidden = saved;
  find("#workspace").hidden = !saved;
  sidebar.querySelector("nav[aria-label=Collection]").hidden = saved;
  const collections = sidebar.querySelector('nav[aria-label="Workspace collections"]');
  collections.hidden = !saved;
  for (const link of sidebar.querySelectorAll(".views a")) {
    if ((link.hash === "#workspace") === saved) link.setAttribute("aria-current","page");
    else link.removeAttribute("aria-current");
  }
  if (drawer.open) drawer.close();
  if (saved) {
    const { createWorkspace } = await import("#surface/workspace");
    if (location.hash !== "#workspace") return;
    workspace ??= createWorkspace(find("#workspace"), collections, () => { if (drawer.open) drawer.close(); });
    workspace.focus();
    return;
  }
  if (location.hash === "#library") find("h1").scrollIntoView({block:"center"});
  const entry = cards.find(({card}) => `#${card.id}` === location.hash);
  if (!entry) return;
  if (entry.card.hidden) {
    category = all;
    search.value = "";
    filter();
  }
  entry.card.focus({preventScroll:true});
  entry.card.scrollIntoView({block:"start"});
}
window.addEventListener("hashchange", revealLinkedCard);
sidebar.querySelector(".views").addEventListener("click", () => { if (drawer.open) drawer.close(); });
revealLinkedCard();
find(".empty button").onclick = () => { category = all; search.value = ""; filter(); search.focus(); };
search.oninput = filter;
window.addEventListener("keydown", e => {
  if (e.key === "/" && !find("#library").hidden && !e.ctrlKey && !e.metaKey && !find("dialog[open], :popover-open") && !e.target.matches("input,textarea,select")) {
    e.preventDefault(); search.focus();
  }
});
