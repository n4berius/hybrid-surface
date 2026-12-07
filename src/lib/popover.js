import { element, uniqueId } from "#surface/lib/dom";

export function popover(trigger, panel) {
  panel.id = uniqueId();
  panel.setAttribute("popover", "auto");
  trigger.popoverTargetElement = panel;
  function position() {
    const box = trigger.getBoundingClientRect();
    const left = Math.max(8, Math.min(box.right - panel.offsetWidth, innerWidth - panel.offsetWidth - 8));
    const below = box.bottom + 6;
    panel.style.left = `${left}px`;
    panel.style.top = `${below + panel.offsetHeight <= innerHeight ? below : Math.max(8, box.top - panel.offsetHeight - 6)}px`;
  }
  const observer = new ResizeObserver(position);
  panel.addEventListener("toggle", () => {
    if (panel.matches(":popover-open")) {
      position();
      observer.observe(panel);
      window.addEventListener("resize", position);
      window.addEventListener("scroll", position, true);
    } else {
      observer.disconnect();
      window.removeEventListener("resize", position);
      window.removeEventListener("scroll", position, true);
    }
  });
  return element("div", { class:"ss-popover-wrap" }, trigger, panel);
}
