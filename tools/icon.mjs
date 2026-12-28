// Draws site/icons/icon.svg from a pose. PNG sizes on macOS:
//   qlmanage -t -s 512 -o . site/icons/icon.svg, then sips -z 192 192 …
import { writeFileSync } from "node:fs";
import { EXERCISES } from "../site/exercises.js";
import { draw, PALETTES } from "../site/figure.js";
const body = draw(EXERCISES.by.reverselunge, 1, PALETTES.night).replace(/^<ellipse[^>]*>/, "");
writeFileSync(new URL("../site/icons/icon.svg", import.meta.url), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512"><defs><linearGradient id="g" x2="0" y2="1"><stop stop-color="#3a3570"/><stop offset=".7" stop-color="#a85f78"/><stop offset="1" stop-color="#ffb98a"/></linearGradient></defs><rect width="512" height="512" fill="url(#g)"/><g transform="translate(32 28) scale(3.75)">${body}</g></svg>`);
