import { element as el, uniqueId } from "#surface/lib/dom";
import { popover } from "#surface/lib/popover";
export { popover };

export function dropdown(label, items, onSelect) {
  const actions = items.map(value => ({ label:value, run:() => onSelect?.(value) }));
  return buildMenu(label, actions, true);
}

export function actionMenu(label, actions) {
  return buildMenu(label, actions, false);
}

function buildMenu(label, actions, showSelection) {
  const trigger = button(label);
  trigger.classList.add("ss-menu-trigger");
  trigger.setAttribute("aria-haspopup", "menu");
  const menu = el("div", { class:"ss-menu", role:"menu", "aria-label":label });
  const enabled = [];
  actions.forEach(action => {
    if (action.separatorBefore) menu.append(el("hr", {role:"separator"}));
    const item = button(action.label, () => {
      if (showSelection) trigger.textContent = action.label;
      menu.hidePopover();
      trigger.focus();
      action.run?.();
    });
    item.setAttribute("role","menuitem");
    item.tabIndex = -1;
    item.disabled = Boolean(action.disabled);
    if (!item.disabled) {
      item.autofocus = enabled.length === 0;
      enabled.push(item);
    }
    menu.append(item);
  });
  trigger.disabled = enabled.length === 0;
  trigger.addEventListener("keydown", e => {
    if (!["ArrowUp","ArrowDown"].includes(e.key)) return;
    e.preventDefault();
    menu.showPopover();
    enabled[e.key === "ArrowUp" ? enabled.length - 1 : 0]?.focus();
  });
  menu.addEventListener("keydown", e => {
    const i = enabled.indexOf(e.target);
    const n = enabled.length;
    const next = { ArrowUp:(i+n-1)%n, ArrowDown:(i+1)%n, Home:0, End:n-1 }[e.key];
    if (next !== undefined) {
      e.preventDefault();
      enabled[next].focus();
    } else if (e.key === "Tab" || e.key === "Escape") {
      menu.hidePopover();
      trigger.focus();
    } else if (e.key.length === 1 && e.key.trim() && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const ordered = [...enabled.slice(i+1), ...enabled.slice(0,i+1)];
      ordered.find(item => item.textContent.toLowerCase().startsWith(e.key.toLowerCase()))?.focus();
    }
  });
  return popover(trigger, menu);
}

export function navigationBar(label, links) {
  return el("nav", {class:"ss-navbar", "aria-label":label}, ...links.map(link =>
    el("a", {href:link.href, "aria-current":link.current ? "page" : null}, link.label)));
}

// Bind an external trigger so hiding the panel never hides its own control.
export function panelToggle(trigger, panel, expanded = true) {
  if (!panel.id) panel.id = uniqueId();
  trigger.setAttribute("aria-controls", panel.id);
  function setExpanded(open) {
    if (!open && panel.contains(document.activeElement)) trigger.focus();
    panel.hidden = !open;
    trigger.setAttribute("aria-expanded", String(open));
  }
  setExpanded(expanded);
  trigger.addEventListener("click", () => setExpanded(panel.hidden));
  return setExpanded;
}

// The rail stays interactive when compact. Give icon-only controls accessible names.
export function workspaceRail(trigger, panel, expanded = true) {
  if (!panel.id) panel.id = uniqueId();
  trigger.setAttribute("aria-controls", panel.id);
  function setExpanded(open) {
    panel.toggleAttribute("data-compact", !open);
    trigger.setAttribute("aria-expanded", String(open));
    trigger.setAttribute("aria-label", open ? "Collapse sidebar" : "Expand sidebar");
    trigger.title = trigger.getAttribute("aria-label");
  }
  setExpanded(expanded);
  trigger.addEventListener("click", () => setExpanded(panel.hasAttribute("data-compact")));
  return setExpanded;
}

export function button(text, onClick, finish = "secondary") {
  const node = el("button", { type: "button", class: `ss-button ss-${finish}` }, text);
  if (onClick) node.addEventListener("click", onClick);
  return node;
}

export function field(label, control) {
  return el("label", { class: "ss-field" }, label, control);
}

export function input(attributes = {}) {
  return el("input", attributes);
}

export function textarea(attributes = {}) {
  return el("textarea", attributes);
}

export function select(options, value) {
  const node = el("select", {}, ...options.map(text => el("option", {}, text)));
  node.value = value ?? options[0];
  return node;
}

export function toggle(label, checked = false) {
  const control = input({ type: "checkbox", role: "switch", class: "ss-switch" });
  control.defaultChecked = checked;
  return field(label, control);
}

export function checkbox(label, checked = false) {
  const control = input({ type: "checkbox" });
  control.defaultChecked = checked;
  return el("label", { class: "ss-choice" }, control, label);
}

export function radios(label, options, selected) {
  const name = uniqueId();
  return el("fieldset", {}, el("legend", {}, label), ...options.map(value => {
    const control = input({ type: "radio", name, value });
    control.defaultChecked = value === selected;
    return el("label", { class: "ss-choice" }, control, value);
  }));
}

export function slider(label, value = 50) {
  const control = input({ type: "range", id: uniqueId(), value });
  const output = el("output", { for: control.id }, `${control.value}%`);
  control.addEventListener("input", () => { output.value = `${control.value}%`; });
  return el("div", { class: "ss-field" }, el("label", { for: control.id }, label), output, control);
}

export function badge(label, tone = "") {
  return el("b", { class: `ss-badge ${tone}` }, label);
}

export function avatars(names) {
  return el("div", { class: "ss-avatars", role: "img", "aria-label":names.join(", ") },
    ...names.map(name => el("span", {}, name.slice(0, 2).toUpperCase())));
}

export function notice(title, message) {
  return el("div", { class: "ss-notice" }, el("strong", {}, title), el("small", {}, message));
}

export function progress(label, value = 0) {
  const control = el("progress", { id: uniqueId(), max: 100, value });
  return { control, node: el("div", { class: "ss-field" }, el("label", { for: control.id }, label), control) };
}

export function disclosure(label, content) {
  return el("details", { class: "ss-details" }, el("summary", {}, label), content);
}

export function tabs(label, items) {
  const list = el("div", { role: "tablist", "aria-label": label });
  const root = el("div", { class: "ss-tabs" }, list);
  const panels = [];
  function activate(index) {
    panels.forEach((panel, i) => {
      const active = i === index;
      panel.hidden = !active;
      list.children[i].setAttribute("aria-selected", String(active));
      list.children[i].tabIndex = active ? 0 : -1;
    });
  }
  items.forEach(([title, content], index) => {
    const tab = button(title, () => activate(index));
    tab.id = uniqueId();
    const panel = el("div", { id: uniqueId(), role: "tabpanel", "aria-labelledby": tab.id, tabindex: 0 }, content);
    tab.setAttribute("role", "tab");
    tab.setAttribute("aria-controls", panel.id);
    list.append(tab);
    panels.push(panel);
    root.append(panel);
  });
  list.addEventListener("keydown", event => {
    const index = Array.prototype.indexOf.call(list.children, event.target);
    const n = panels.length;
    const next = { ArrowRight: (index+1)%n, ArrowLeft: (index+n-1)%n, Home: 0, End: n-1 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    activate(next);
    list.children[next].focus();
  });
  activate(0);
  return root;
}

export function dialog(triggerText, title, description, ...content) {
  const heading = el("h2", { id: uniqueId() }, title);
  const detail = el("p", { id: uniqueId() }, description);
  const modal = el("dialog", { class:"ss-dialog", "aria-labelledby":heading.id, "aria-describedby":detail.id },
    heading, detail, ...content, button("Done", () => modal.close()));
  modal.addEventListener("click", event => {
    if (event.target !== modal) return;
    const box = modal.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) modal.close();
  });
  return el("div", {}, button(triggerText, () => modal.showModal()), modal);
}

export function tooltip(label, description) {
  const hint = el("span", { id: uniqueId(), role:"tooltip", class:"ss-hint" }, description);
  const trigger = button(label);
  trigger.setAttribute("aria-describedby", hint.id);
  const root = el("div", { class:"ss-tooltip" }, trigger, hint);
  root.addEventListener("keydown", event => { if (event.key === "Escape") hint.hidden = true; });
  root.addEventListener("focusin", () => { hint.hidden = false; });
  root.addEventListener("pointerenter", () => { hint.hidden = false; });
  return root;
}
