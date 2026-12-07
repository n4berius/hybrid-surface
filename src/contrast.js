const black = [0, 0, 0];
const white = [255, 255, 255];

function rgb(hex) {
  return hex.slice(1).match(/../g).map(pair => parseInt(pair, 16));
}
function hex(channels) {
  return "#" + channels.map(n => n.toString(16).padStart(2, "0")).join("");
}
function mix(from, to, amount) {
  return from.map((value, i) => Math.round(value + (to[i] - value) * amount));
}
function luminance(color) {
  const [r, g, b] = color.map(value => {
    const s = value / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function ratio(a, b) {
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}
function readable(candidate, surfaces) {
  const score = color => {
    const light = luminance(color);
    return Math.min(...surfaces.map(surface => ratio(light, surface)));
  };
  const target = score(white) > score(black) ? white : black;
  for (let step = 0; step < 32; step++) {
    const color = mix(candidate, target, step / 32);
    if (score(color) >= 4.5) return hex(color);
  }
  return hex(target);
}
function onFill(color) {
  const surface = luminance(color);
  return ratio(0, surface) >= ratio(1, surface) ? "#000000" : "#ffffff";
}

export function interfaceColors(theme) {
  const bg = rgb(theme.background);
  const fg = rgb(theme.foreground);
  const accent = rgb(theme.color_02);
  const panel = mix(bg, fg, 0.04);
  const raised = mix(bg, fg, 0.08);
  const surfaces = [bg, panel, raised, mix(bg, accent, 0.12), mix(panel, accent, 0.12)].map(luminance);
  const onAccent = onFill(accent);
  return {
    bg: theme.background, accent: theme.color_02, panel: hex(panel), raised: hex(raised),
    fg: readable(fg, surfaces), muted: readable(mix(bg, fg, 0.65), surfaces),
    ink: readable(mix(accent, fg, 0.35), surfaces),
    green: theme.color_03, gold: theme.color_04, blue: theme.color_05,
    "green-ink": readable(rgb(theme.color_03), surfaces),
    "on-green": onFill(rgb(theme.color_03)), "on-gold": onFill(rgb(theme.color_04)),
    "on-blue": onFill(rgb(theme.color_05)), "on-accent": onAccent,
    "electric-end": hex(mix(accent, onAccent === "#000000" ? white : black, 0.24)),
  };
}
