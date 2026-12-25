// Draw an illustrative network on a public-domain Natural Earth coastline.
// The example routes are decorative and do not represent Meta infrastructure.
import { readFile } from "node:fs/promises";
import { geoOrthographic, geoGraticule10, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import sharp from "sharp";

const world = JSON.parse(
  await readFile(new URL("../node_modules/world-atlas/land-110m.json", import.meta.url)),
);
const view = geoOrthographic().rotate([58, -37, -13]).translate([450, 450]).scale(435);
const path = geoPath(view);
const land = path(feature(world, world.objects.land));
const cities = [
  [-114, 51],
  [-122, 37],
  [-74, 41],
  [-80, 26],
  [-46, -23],
  [-9, 39],
  [-1, 51],
  [12, 55],
  [-99, 19],
  [-87, 42],
  [-15, 15],
];
const routes = [
  [0, 6],
  [0, 2],
  [0, 1],
  [1, 8],
  [1, 9],
  [9, 2],
  [2, 6],
  [3, 4],
  [2, 3],
  [8, 3],
  [2, 5],
  [4, 5],
  [5, 10],
  [10, 4],
  [6, 7],
  [5, 7],
];
const nodes = cities.map((point) => view(point));
function arc([s, e]) {
  const [ax, ay] = nodes[s];
  const [bx, by] = nodes[e];
  const lift = Math.hypot(ax - bx, ay - by) * 0.37;
  return `<path d="M${ax},${ay} Q${(ax + bx) / 2},${(ay + by) / 2 - lift} ${bx},${by}" />`;
}
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="900" viewBox="0 0 900 900">
  <defs>
    <pattern id="dots" width="6" height="6" patternUnits="userSpaceOnUse">
      <circle cx="3" cy="3" r="1.7" fill="white" opacity=".9"/>
    </pattern>
    <radialGradient id="light" cx=".32" cy=".31" r=".76">
      <stop offset="0" stop-color="#659aff" /><stop offset=".9" stop-color="#0c35eb"/><stop offset="1" stop-color="#507cff"/>
    </radialGradient>
  </defs>
  <circle cx="450" cy="450" r="435" stroke="white" stroke-opacity=".6" stroke-width="1.5" fill="url(#light)"/>
  <path d="${path(geoGraticule10())}" stroke="white" stroke-width="1" fill="none" opacity=".21"/>
  <path d="${land}" fill="url(#dots)" />
  <g stroke="white" stroke-width="2.1" fill="none">${routes.map(arc).join("")}</g>
  ${nodes.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="13" fill="white" opacity=".45"/><circle cx="${x}" cy="${y}" r="7.2" fill="white" stroke="#1346ff" stroke-width="3"/>`).join("")}
</svg>`;
await sharp(Buffer.from(svg), { density: 96 }).webp({ quality: 84 }).toFile("public/work/globe.webp");
