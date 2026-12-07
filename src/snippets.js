// Standalone usage examples. Only the gallery's Code disclosure loads these.
const examples = {
  button: ["button", `let count = 0;
const add = button("+ Add", () => {
  add.textContent = \`Added \${++count}\`;
}, "primary");
document.body.append(add);`],
  input: ["field, input", `document.body.append(field("Project name", input({
  placeholder: "e.g. Surface atlas",
})));`],
  switch: ["toggle", `document.body.append(toggle("Notifications", true));`],
  badge: ["badge", `document.body.append(
  badge("● Live", "green"),
  badge("Beta"),
  badge("Draft", "red"),
);`],
  slider: ["slider", `document.body.append(slider("Intensity", 65));`],
  select: ["field, select", `const environments = ["Local", "Staging", "Production"];
document.body.append(field("Environment", select(environments, "Staging")));`],
  checkbox: ["checkbox", `document.body.append(
  checkbox("Include metadata", true),
  checkbox("Compress export"),
);`],
  "radio-group": ["radios", `document.body.append(radios(
  "Release channel", ["Stable", "Preview"], "Stable",
));`],
  textarea: ["field, textarea", `document.body.append(field("Release notes", textarea({
  rows: 2,
  placeholder: "What changed?",
})));`],
  tabs: ["tabs", `document.body.append(tabs("Build details", [
  ["Overview", "Current build · v1.2"],
  ["History", "Previous build · v1.1"],
]));`],
  accordion: ["disclosure", `document.body.append(disclosure(
  "Build details", "Built with native browser modules.",
));`],
  "dropdown-menu": ["dropdown", `document.body.append(dropdown(
  "main", ["main", "staging", "develop"],
  branch => console.log("Selected branch:", branch),
));`],
  "action-menu": ["actionMenu", `document.body.append(actionMenu("Workspace actions", [
  { label: "Duplicate", run: () => console.log("Duplicate workspace") },
  { label: "Publish", disabled: true },
  { label: "Reset copies", separatorBefore: true, run: () => console.log("Reset") },
]));`],
  "navigation-bar": ["navigationBar", `document.body.append(navigationBar("Project", [
  { label: "Overview", href: "/project", current: true },
  { label: "Settings", href: "/project/settings" },
]));`],
  "side-panel": ["button, workspaceRail", `const workspace = document.createElement("div");
workspace.className = "ss-workspace";
const rail = document.createElement("nav");
rail.className = "ss-workspace-rail";
const trigger = button("☰");
const link = document.createElement("a");
link.href = "#drafts";
link.setAttribute("aria-label", "Drafts");
const label = document.createElement("span");
label.className = "ss-rail-label";
label.textContent = "Drafts";
link.append("✎ ", label);
rail.append(trigger, link);
const page = document.createElement("section");
page.id = "drafts";
page.textContent = "Drafts";
workspaceRail(trigger, rail);
workspace.append(rail, page);
document.body.append(workspace);`],
  dialog: ["dialog, toggle", `document.body.append(dialog(
  "Inspect settings", "Workspace settings",
  "Choose how your workspace looks.",
  toggle("Electric finish", true),
));`],
  tooltip: ["tooltip", `document.body.append(tooltip("Build status", "All checks passed."));`],
  alert: ["notice", `document.body.append(notice("Build complete", "Your changes are ready."));`],
  progress: ["button, progress", `const { node, control } = progress("Upload", 40);
document.body.append(node, button("Advance", () => {
  control.value = control.value === 100 ? 0 : control.value + 20;
}));`],
  "avatar-group": ["avatars", `document.body.append(avatars(["Ada", "Jo", "Kit"]));`],
  "electric-button": ["button", `const electric = button("✦ Electric on", () => {
  const on = electric.classList.toggle("ss-electric");
  electric.setAttribute("aria-pressed", String(on));
  electric.textContent = on ? "✦ Electric on" : "✦ Electric off";
}, "electric");
electric.setAttribute("aria-pressed", "true");
document.body.append(electric);`],
};

export function importFor(id) {
  return `import { ${examples[id][0]} } from "hybrid-surface-kit";`;
}

export function snippetFor(id) {
  const [, body] = examples[id];
  return `${importFor(id)}\nimport "hybrid-surface-kit/styles.css";\n\n${body}`;
}
