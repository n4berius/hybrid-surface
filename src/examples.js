import * as ui from "#surface/lib/index";
import { element as el } from "#surface/lib/dom";
import { icon } from "#surface/lib/icons";

function actions() {
  let count = 0;
  const total = el("small", { "aria-live":"polite" }, "0 items selected");
  function update(value) {
    count = value;
    total.textContent = `${count} items selected`;
  }
  return [el("div", {class:"row"}, ui.button("+ Add", () => update(count+1), "primary"), ui.button("Reset", () => update(0))), total];
}
function electric() {
  const node = ui.button("✦ Electric on", () => {
    const on = node.classList.toggle("ss-electric");
    node.setAttribute("aria-pressed", String(on));
    node.textContent = `✦ Electric ${on ? "on" : "off"}`;
  }, "electric");
  node.setAttribute("aria-pressed","true");
  return node;
}
function upload() {
  const { node, control } = ui.progress("Upload", 40);
  const amount = el("output", {for:control.id}, "40%");
  node.insertBefore(amount, control);
  const advance = ui.button("Advance", () => {
    control.value = control.value === 100 ? 0 : control.value + 20;
    amount.value = `${control.value}%`;
    advance.textContent = control.value === 100 ? "Restart" : "Advance";
  });
  return [node, advance];
}
function workspaceMenu() {
  let copies = 0;
  const status = el("small", {role:"status"}, "One workspace");
  const menu = ui.actionMenu("Workspace actions", [
    {label:"Duplicate", run:() => { status.textContent = `Created copy ${++copies}`; }},
    {label:"Publish", disabled:true},
    {label:"Reset copies", separatorBefore:true, run:() => { copies = 0; status.textContent = "One workspace"; }},
  ]);
  return [menu,status];
}
function sidePanel() {
  const trigger = ui.button(icon("sidebar"));
  const rail = el("nav", {class:"ss-workspace-rail","aria-label":"Sample workspace"}, trigger);
  const heading = el("strong", {}, "Drafts");
  const content = el("div", {class:"ss-workspace-page"}, el("small",{}, "Workspace"), heading);
  for (const [name, glyph] of [["Drafts","forms"],["Archive","display"]]) {
    const control = ui.button(icon(glyph), () => {
      heading.textContent = name;
      for (const link of rail.querySelectorAll("[aria-pressed]")) link.setAttribute("aria-pressed", String(link === control));
    });
    control.append(el("span",{class:"ss-rail-label"},name));
    control.setAttribute("aria-label",name);
    control.title = name;
    control.setAttribute("aria-pressed",String(name === "Drafts"));
    rail.append(control);
  }
  ui.workspaceRail(trigger,rail);
  return el("div",{class:"ss-workspace"},rail,content);
}
export const examples = [
  ["Button","Actions","Primary and secondary actions.",actions],
  ["Input","Forms","Single-line text entry.",() => ui.field("Project name", ui.input({placeholder:"e.g. Surface atlas"}))],
  ["Switch","Forms","A binary preference control.",() => ui.toggle("Notifications", true)],
  ["Badge","Display","Compact status indicators.",() => el("div",{class:"row"},ui.badge("● Live","green"),ui.badge("Beta"),ui.badge("Draft","red"))],
  ["Slider","Forms","Fine-grained numeric input.",() => ui.slider("Intensity",65)],
  ["Select","Forms","Choose from a list of options.",() => ui.field("Environment",ui.select(["Local","Staging","Production"],"Staging"))],
  ["Checkbox","Forms","Independent selection controls.",() => [ui.checkbox("Include metadata",true),ui.checkbox("Compress export")]],
  ["Radio group","Forms","One choice from a set.",() => ui.radios("Release channel",["Stable","Preview"],"Stable")],
  ["Textarea","Forms","Multi-line text entry.",() => ui.field("Release notes",ui.textarea({rows:2,placeholder:"What changed?"}))],
  ["Tabs","Navigation","Switch between related views.",() => ui.tabs("Build details",[["Overview","Current build · v1.2"],["History","Previous build · v1.1"]])],
  ["Accordion","Navigation","Reveal details on demand.",() => ui.disclosure("Build details","Built with native browser modules.")],
  ["Dropdown menu","Navigation","Contextual choices in a menu.",() => ui.dropdown("main",["main","staging","develop"])],
  ["Action menu","Navigation","Workspace commands and grouped actions.",workspaceMenu],
  ["Navigation bar","Navigation","Direct links to related components.",() => ui.navigationBar("Explore components",[
    {label:"Menus",href:"#action-menu"}, {label:"Panels",href:"#side-panel"}, {label:"Tabs",href:"#tabs"},
  ])],
  ["Side panel","Navigation","Fold workspace navigation into an icon rail.",sidePanel],
  ["Dialog","Overlays","A focused modal workspace.",() => ui.dialog("Inspect settings ↗","Workspace settings","Choose how your workspace looks.",electric())],
  ["Tooltip","Overlays","A hint on hover or focus.",() => ui.tooltip("Build status","All checks passed.")],
  ["Alert","Feedback","An inline system message.",() => ui.notice("Build complete","Your changes are ready.")],
  ["Progress","Feedback","Track a task to completion.",upload],
  ["Avatar group","Display","A stack of collaborators.",() => ui.avatars(["Ada","Jo","Kit"])],
  ["Electric button","Actions","An accent gradient finish.",electric],
];
