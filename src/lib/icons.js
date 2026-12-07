// Original single-stroke glyphs on a 20-unit grid.
const paths = {
  star: "m10 2 2.4 5 5.5.8-4 3.8.9 5.5-4.8-2.6-4.8 2.6.9-5.5-4-3.8 5.5-.8z",
  history: "M3 8a7 7 0 1 1 1 7M2 3v5h5m3-3v5l3 2",
  brand: "M2 14 8 3h5L7 14z M9 17l6-11 3 5-3 6z",
  grid: "M2 3h6v6H2z M12 3h6v6h-6z M2 12h6v5H2z M12 12h6v5h-6z",
  actions: "m4 2 12 9-6 1-2 6z",
  forms: "M2 6h7m4 0h5M2 14h2m4 0h10M9 3v6m-3 2v6",
  display: "m2 7 8-4 8 4-8 4z M2 11l8 4 8-4m-16 4 8 4 8-4",
  navigation: "m3 16 5-12 9-1-5 12z m5-5 4-4",
  overlays: "M2 4h12v9H2z M6 16h12V8",
  feedback: "M3 3h14v11H9l-5 3v-3H3z M7 7h6m-6 3h4",
  search: "M13 8a5 5 0 1 1-10 0 5 5 0 0 1 10 0z m-1 4 5 5",
  palette: "M3 4h14v12H3z M7 4v12m5-12v12",
  menu: "M2 5h16M2 10h16M2 15h16",
  sidebar: "M2 3h16v14H2z M8 3v14 M4 7h2m-2 3h2",
  arrow: "M5 15 15 5H7m8 0v8",
  down: "m4 7 6 6 6-6",
};
export function icon(name) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 20 20");
  svg.setAttribute("width", "16");
  svg.setAttribute("height", "16");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  const path = document.createElementNS(svg.namespaceURI, "path");
  path.setAttribute("d", paths[name]);
  svg.append(path);
  return svg;
}
