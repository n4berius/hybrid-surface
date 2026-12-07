import { element as el } from "#surface/lib/dom";

export function codeView(id, name) {
  const panel = el("div", { id: `${id}-code`, class: "code-panel", hidden: "" });
  const trigger = el("button", {
    type: "button", class: "code-trigger", "aria-label": `Code for ${name}`,
    "aria-expanded": "false", "aria-controls": panel.id,
  }, "Code");
  let loaded = false;
  trigger.onclick = async () => {
    panel.hidden = !panel.hidden;
    trigger.setAttribute("aria-expanded", String(!panel.hidden));
    if (panel.hidden || loaded) return;
    panel.textContent = "Loading example…";
    try {
      const { snippetFor } = await import("#surface/snippets");
      const text = snippetFor(id);
      const code = el("code", {}, text);
      const copy = el("button", { type: "button" }, "Copy");
      const status = el("small", { role: "status" });
      copy.onclick = async () => {
        try {
          await navigator.clipboard.writeText(text);
          status.textContent = "Copied.";
        } catch {
          const selection = window.getSelection();
          selection.selectAllChildren(code);
          status.textContent = "Code selected. Use your device’s copy command.";
        }
      };
      panel.replaceChildren(el("div", {class:"code-tools"}, status, copy),
        el("pre", {tabindex:0, "aria-label":`${name} example`}, code));
      loaded = true;
    } catch {
      panel.textContent = "Could not load the example. Close and reopen Code to retry.";
    }
  };
  return { trigger, panel };
}
