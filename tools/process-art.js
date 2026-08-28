const sharp = require("sharp");
const fs = require("fs");
const path = require("path");

const OUT = "public/illustrations";
const MAP = {
  "wave":     "ChatGPT Image 25 авг. 2026 г., 04_01_49.png",
  "thumbsup": "ChatGPT Image 25 авг. 2026 г., 03_56_15.png",
  "search":   "ChatGPT Image 25 авг. 2026 г., 04_01_28.png",
  "tablet":   "ChatGPT Image 25 авг. 2026 г., 04_03_08.png",
  "laptop":   "ChatGPT Image 25 авг. 2026 г., 04_15_00.png",
  "think":    "ChatGPT Image 25 авг. 2026 г., 04_08_14.png",
  "idea":     "ChatGPT Image 25 авг. 2026 г., 04_04_53.png",
  "cheer":    "ChatGPT Image 25 авг. 2026 г., 04_06_40.png",
  "peek":     "ChatGPT Image 25 авг. 2026 г., 04_09_42.png",
  "read":     "ChatGPT Image 25 авг. 2026 г., 04_11_15.png",
  "fly":      "ChatGPT Image 25 авг. 2026 г., 04_13_06.png",
};

/** Обрезает полностью прозрачные поля по альфа-каналу. */
async function tightBox(file) {
  const { data, info } = await sharp(file).ensureAlpha().raw()
    .toBuffer({ resolveWithObject: true });
  const { width: W, height: H } = info;
  let x0 = W, y0 = H, x1 = -1, y1 = -1;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (data[(y * W + x) * 4 + 3] > 12) {
      if (x < x0) x0 = x; if (x > x1) x1 = x;
      if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
  }
  return { left: x0, top: y0, width: x1 - x0 + 1, height: y1 - y0 + 1 };
}

(async () => {
  for (const [pose, src] of Object.entries(MAP)) {
    if (!fs.existsSync(src)) { console.log(`✗ нет файла для ${pose}`); continue; }
    const box = await tightBox(src);
    const dest = path.join(OUT, `robot-${pose}.png`);
    await sharp(src)
      .extract(box)
      .resize(512, 512, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .png({ quality: 90, compressionLevel: 9, palette: true })
      .toFile(dest);
    const { size } = fs.statSync(dest);
    console.log(`✓ robot-${pose}.png  ${box.width}x${box.height} -> 512x512  ${(size/1024).toFixed(0)} КБ`);
  }
})();
