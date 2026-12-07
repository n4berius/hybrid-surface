// Children are nodes or plain text. Never parse caller-supplied strings as HTML.
export function element(tag, attributes = {}, ...children) {
  const node = document.createElement(tag);
  for (const [name, value] of Object.entries(attributes)) {
    if (value != null) node.setAttribute(name, value);
  }
  node.append(...children);
  return node;
}

let sequence = 0;
export function uniqueId() {
  return `surface-${++sequence}`;
}
