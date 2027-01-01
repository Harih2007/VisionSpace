export const rooms = [
  [
    "modern_living",
    "Modern living",
    "Walnut, linen and soft light",
    ["#e8e0d1", "#c6af92", "#93674b", "#60634e", "#332d28"],
  ],
  [
    "scandinavian",
    "Nordic light",
    "Blond oak and chalk white",
    ["#f2eee6", "#d3c9b6", "#b29773", "#858b81", "#514c42"],
  ],
  [
    "bohemian",
    "Collected warmth",
    "Woven textures and clay",
    ["#f0dec6", "#d09761", "#ad573f", "#757248", "#583a2d"],
  ],
  [
    "industrial",
    "Industrial lines",
    "Steel, smoke and saddle leather",
    ["#cec9be", "#a5a29a", "#a36640", "#575e61", "#2e2e31"],
  ],
  [
    "coastal",
    "Coastal calm",
    "Washed timber and sea glass",
    ["#f6efe2", "#d7c3a6", "#8bb3b8", "#45737b", "#2c4349"],
  ],
  [
    "luxury",
    "Quiet luxury",
    "Dark stone and brushed brass",
    ["#ebe3d9", "#b8a691", "#b08950", "#594d49", "#292723"],
  ],
].map(([slug, name, description, colors], index) => ({
  slug,
  name,
  description,
  colors,
  index,
  number: String(index + 1).padStart(2, "0"),
  image: import.meta.env.BASE_URL + "images/design_" + slug + ".png",
}));

export function initialLayout(room) {
  return [
    ["sofa", -1, -4.5, 0, 2, 1.9],
    ["artwork", -1, -5.85, 0, 3, 1.5],
    ["table", -1, -1.5, 0, 4, 1.5],
    ["chair", 2.6, -1, -1.25, 3, 1.6],
    ["lamp", -4.6, -4, 0, 1, 1.6],
    ["plant", 4.4, -4, 0, 3, 1.9],
    ["ottoman", -3.4, 0, 0, 1, 1.45],
  ].map(([type, x, z, y, c, scale], id) => ({
    type,
    id,
    position: { x, z },
    rotation: { y },
    scale,
    colors: [{ hex: room.colors[c] }],
  }));
}
