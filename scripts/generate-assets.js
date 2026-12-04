/* Generates local sample photos + app icons (pure Node, no dependencies). */
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const outDir = path.join(__dirname, '..', 'assets', 'photos');
fs.mkdirSync(outDir, { recursive: true });

/* ---------- PNG encoder ---------- */
const crcTable = (() => {
  const t = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c;
  }
  return t;
})();
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}
function encodePNG(w, h, rgba) {
  const stride = w * 4;
  const raw = Buffer.alloc((stride + 1) * h);
  for (let y = 0; y < h; y++) {
    raw[y * (stride + 1)] = 0;
    Buffer.from(rgba.buffer, y * stride, stride).copy(raw, y * (stride + 1) + 1);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

/* ---------- tiny raster helper ---------- */
const hex = (s) => {
  s = s.replace('#', '');
  return [parseInt(s.slice(0, 2), 16), parseInt(s.slice(2, 4), 16), parseInt(s.slice(4, 6), 16)];
};
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v) => Math.max(0, Math.min(255, v));

class Canvas {
  constructor(w, h) {
    this.w = w; this.h = h;
    this.data = new Float32Array(w * h * 3);
  }
  set(x, y, rgb, alpha = 1) {
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    const i = (y * this.w + x) * 3;
    this.data[i] = lerp(this.data[i], rgb[0], alpha);
    this.data[i + 1] = lerp(this.data[i + 1], rgb[1], alpha);
    this.data[i + 2] = lerp(this.data[i + 2], rgb[2], alpha);
  }
  vertical(stops) {
    for (let y = 0; y < this.h; y++) {
      const t = y / (this.h - 1);
      let a = stops[0], b = stops[stops.length - 1];
      for (let i = 0; i < stops.length - 1; i++) {
        if (t >= stops[i][0] && t <= stops[i + 1][0]) { a = stops[i]; b = stops[i + 1]; break; }
      }
      const k = (t - a[0]) / Math.max(0.0001, b[0] - a[0]);
      const c = [lerp(hex(a[1])[0], hex(b[1])[0], k), lerp(hex(a[1])[1], hex(b[1])[1], k), lerp(hex(a[1])[2], hex(b[1])[2], k)];
      for (let x = 0; x < this.w; x++) {
        const i = (y * this.w + x) * 3;
        this.data[i] = c[0]; this.data[i + 1] = c[1]; this.data[i + 2] = c[2];
      }
    }
  }
  radial(cx, cy, radius, color, strength = 0.5, soft = 1.2) {
    const c = hex(color);
    const x0 = Math.max(0, Math.floor(cx - radius)), x1 = Math.min(this.w - 1, Math.ceil(cx + radius));
    const y0 = Math.max(0, Math.floor(cy - radius)), y1 = Math.min(this.h - 1, Math.ceil(cy + radius));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const d = Math.hypot(x - cx, y - cy) / radius;
        if (d > 1) continue;
        const fall = Math.pow(1 - d, 2) * strength * soft;
        this.set(x, y, c, Math.min(1, fall));
      }
    }
  }
  circle(cx, cy, r, color) {
    const c = hex(color);
    for (let y = Math.floor(cy - r); y <= cy + r; y++)
      for (let x = Math.floor(cx - r); x <= cx + r; x++)
        if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r) this.set(x, y, c);
  }
  poly(points, color, alpha = 1) {
    const c = hex(color);
    const ys = points.map((p) => p[1]);
    const y0 = Math.max(0, Math.floor(Math.min(...ys)));
    const y1 = Math.min(this.h - 1, Math.ceil(Math.max(...ys)));
    for (let y = y0; y <= y1; y++) {
      const xs = [];
      for (let i = 0; i < points.length; i++) {
        const p = points[i], q = points[(i + 1) % points.length];
        if ((p[1] <= y && q[1] > y) || (q[1] <= y && p[1] > y)) {
          xs.push(p[0] + ((y - p[1]) / (q[1] - p[1])) * (q[0] - p[0]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(0, Math.ceil(xs[i])); x <= Math.min(this.w - 1, Math.floor(xs[i + 1])); x++) this.set(x, y, c, alpha);
      }
    }
  }
  waves(baseY, amplitude, color, alpha, step = 14, phase = 0) {
    const c = hex(color);
    for (let x = 0; x < this.w; x++) {
      const y = Math.round(baseY + Math.sin(x / 110 + phase) * amplitude + Math.sin(x / 43 + phase * 2) * amplitude * 0.25);
      for (let yy = y; yy < this.h; yy++) this.set(x, yy, c, alpha);
    }
  }
  grain(amount = 6) {
    for (let i = 0; i < this.data.length; i += 3) {
      const n = (Math.random() - 0.5) * amount * 2;
      this.data[i] = clamp(this.data[i] + n);
      this.data[i + 1] = clamp(this.data[i + 1] + n);
      this.data[i + 2] = clamp(this.data[i + 2] + n);
    }
  }
  save(file) {
    const rgba = new Uint8ClampedArray(this.w * this.h * 4);
    for (let i = 0, j = 0; i < this.data.length; i += 3, j += 4) {
      rgba[j] = clamp(this.data[i]);
      rgba[j + 1] = clamp(this.data[i + 1]);
      rgba[j + 2] = clamp(this.data[i + 2]);
      rgba[j + 3] = 255;
    }
    fs.writeFileSync(path.join(outDir, file), encodePNG(this.w, this.h, rgba));
    console.log('wrote', file);
  }
}

function sunset(w, h) {
  const c = new Canvas(w, h);
  c.vertical([[0, '#3D2A63'], [0.35, '#B85C7A'], [0.62, '#FF9E63'], [1, '#FFD89B']]);
  c.radial(w * 0.68, h * 0.52, w * 0.34, '#FFE3A3', 0.9);
  c.circle(w * 0.68, h * 0.52, w * 0.085, '#FFF3C4');
  c.radial(w * 0.68, h * 0.6, w * 0.5, '#FF9A58', 0.35);
  // distant ridge
  c.poly([[0, h * 0.72], [w * 0.18, h * 0.58], [w * 0.34, h * 0.7], [w * 0.52, h * 0.5], [w * 0.74, h * 0.68], [w, h * 0.56], [w, h], [0, h]], '#5B3C66', 0.85);
  c.poly([[0, h * 0.82], [w * 0.22, h * 0.68], [w * 0.42, h * 0.8], [w * 0.66, h * 0.64], [w * 0.88, h * 0.78], [w, h * 0.7], [w, h], [0, h]], '#30203F');
  c.poly([[0, h * 0.94], [w * 0.28, h * 0.84], [w * 0.55, h * 0.92], [w * 0.8, h * 0.82], [w, h * 0.9], [w, h], [0, h]], '#1B1227');
  c.grain(4);
  return c;
}

function ocean(w, h) {
  const c = new Canvas(w, h);
  c.vertical([[0, '#BFE9FF'], [0.45, '#7CC7EA'], [0.55, '#2E86BE'], [1, '#0B3B67']]);
  c.radial(w * 0.24, h * 0.22, w * 0.3, '#FFF6D6', 0.8);
  c.circle(w * 0.24, h * 0.22, w * 0.055, '#FFFBEA');
  for (let i = 0; i < 8; i++) {
    c.waves(h * (0.52 + i * 0.055), h * 0.012 + i * 2, i % 2 ? '#8FD6F0' : '#D2F1FF', 0.25, 10, i * 0.9);
  }
  c.radial(w * 0.24, h * 0.68, w * 0.18, '#FFE9B0', 0.35);
  c.grain(4);
  return c;
}

function forest(w, h) {
  const c = new Canvas(w, h);
  c.vertical([[0, '#DFF0E2'], [0.5, '#9FCBAD'], [1, '#335F4A']]);
  c.radial(w * 0.5, h * 0.2, w * 0.45, '#FFFFFF', 0.55);
  const layers = [
    { y: 0.78, color: '#4E7F62', alpha: 0.9, step: 0.11 },
    { y: 0.88, color: '#35604A', alpha: 0.95, step: 0.08 },
    { y: 1.02, color: '#1F4133', alpha: 1, step: 0.06 },
  ];
  for (const L of layers) {
    const step = w * L.step;
    for (let x = -step; x < w + step; x += step) {
      const hh = h * (0.25 + Math.random() * 0.12);
      c.poly([[x, h * L.y], [x + step / 2, h * L.y - hh], [x + step, h * L.y]], L.color, L.alpha);
    }
  }
  c.radial(w * 0.3, h * 0.55, w * 0.35, '#D7F0DE', 0.25);
  c.grain(4);
  return c;
}

function city(w, h) {
  const c = new Canvas(w, h);
  c.vertical([[0, '#08111F'], [0.55, '#152B4A'], [1, '#284566']]);
  c.radial(w * 0.78, h * 0.18, w * 0.18, '#DDEBFF', 0.9);
  c.circle(w * 0.78, h * 0.18, w * 0.05, '#F4FAFF');
  for (let layer = 0; layer < 3; layer++) {
    let x = -20;
    const base = h * (0.62 + layer * 0.09);
    while (x < w) {
      const bw = 40 + Math.random() * 90;
      const bh = 80 + Math.random() * (h * 0.3) * (1 - layer * 0.15);
      const shade = ['#0C1B2E', '#122742', '#1A3454'][layer];
      c.poly([[x, base], [x + bw, base], [x + bw, base - bh], [x, base - bh]], shade);
      const cols = Math.max(1, Math.floor(bw / 18));
      const rows = Math.max(2, Math.floor(bh / 24));
      for (let ry = 0; ry < rows; ry++)
        for (let cx = 0; cx < cols; cx++)
          if (Math.random() > 0.55) c.circle(x + 12 + cx * 18, base - bh + 14 + ry * 22, 2.2, layer === 2 ? '#FFD98A' : '#FFEAB8');
      x += bw + 10 + Math.random() * 26;
    }
  }
  c.radial(w * 0.6, h * 0.95, w * 0.6, '#0B1930', 0.5);
  c.grain(5);
  return c;
}

function desert(w, h) {
  const c = new Canvas(w, h);
  c.vertical([[0, '#FCEBCB'], [0.45, '#F6C988'], [1, '#D8964F']]);
  c.radial(w * 0.72, h * 0.3, w * 0.24, '#FFF4D0', 0.9);
  c.circle(w * 0.72, h * 0.3, w * 0.06, '#FFF9E6');
  c.waves(h * 0.62, h * 0.07, '#E5AE68', 0.9, 8, 1.2);
  c.waves(h * 0.74, h * 0.06, '#D79B52', 1, 8, 3.1);
  c.waves(h * 0.86, h * 0.05, '#BE7F38', 1, 8, 0.4);
  c.grain(4);
  return c;
}

function bloom(w, h) {
  const c = new Canvas(w, h);
  c.vertical([[0, '#171226'], [1, '#241A3D']]);
  c.radial(w * 0.3, h * 0.32, w * 0.45, '#6C4ED9', 0.85);
  c.radial(w * 0.76, h * 0.26, w * 0.34, '#E85D9C', 0.75);
  c.radial(w * 0.64, h * 0.78, w * 0.42, '#FF9D5C', 0.55);
  c.radial(w * 0.2, h * 0.82, w * 0.32, '#3CC8C8', 0.45);
  c.radial(w * 0.5, h * 0.5, w * 0.2, '#FFFFFF', 0.25);
  c.grain(6);
  return c;
}

function flowers(w, h) {
  const c = new Canvas(w, h);
  c.vertical([[0, '#EAF6D9'], [0.55, '#A9D08E'], [1, '#5E8C55']]);
  c.radial(w * 0.78, h * 0.16, w * 0.3, '#FFFCE8', 0.8);
  for (let i = 0; i < 220; i++) {
    const x = Math.random() * w;
    const y = h * 0.45 + Math.random() * h * 0.55;
    const r = 2 + Math.random() * 4;
    const colors = ['#FFF7B0', '#FFFFFF', '#FFD1E0', '#F7A6C4'];
    c.circle(x, y, r, colors[(Math.random() * colors.length) | 0]);
    c.circle(x + r * 0.4, y + r * 0.4, r * 0.35, '#E8A23C');
  }
  c.grain(4);
  return c;
}

function snow(w, h) {
  const c = new Canvas(w, h);
  c.vertical([[0, '#DDEFFA'], [0.5, '#A8CBE3'], [1, '#6E93B4']]);
  c.radial(w * 0.35, h * 0.18, w * 0.3, '#FFFFFF', 0.75);
  c.poly([[0, h * 0.72], [w * 0.3, h * 0.32], [w * 0.55, h * 0.7], [w * 0.5, h], [0, h]], '#F7FBFF');
  c.poly([[w * 0.35, h], [w * 0.68, h * 0.42], [w, h * 0.84], [w, h], [w * 0.35, h]], '#EAF3FA');
  c.poly([[w * 0.15, h * 0.55], [w * 0.3, h * 0.32], [w * 0.45, h * 0.6], [w * 0.36, h * 0.66], [w * 0.3, h * 0.5], [w * 0.24, h * 0.62]], '#C9DCEC', 0.8);
  c.grain(4);
  return c;
}

function cafe(w, h) {
  const c = new Canvas(w, h);
  c.vertical([[0, '#F7EADA'], [0.6, '#D8AB7F'], [1, '#8C5A3C']]);
  c.radial(w * 0.35, h * 0.35, w * 0.4, '#FFF0D2', 0.6);
  c.circle(w * 0.58, h * 0.62, w * 0.2, '#FFF9F0');
  c.circle(w * 0.58, h * 0.62, w * 0.155, '#6B3E25');
  c.circle(w * 0.58, h * 0.62, w * 0.13, '#8A583A');
  c.circle(w * 0.58, h * 0.62, w * 0.06, '#D9B58E');
  for (let i = 0; i < 3; i++) {
    for (let y = 0; y < h * 0.2; y++) {
      const x = w * (0.47 + i * 0.1) + Math.sin(y / 22 + i) * 8;
      c.circle(x, h * 0.26 - y, 3, '#FFF6E8');
    }
  }
  c.grain(5);
  return c;
}

function lavender(w, h) {
  const c = new Canvas(w, h);
  c.vertical([[0, '#F2ECFB'], [0.4, '#C9B7E8'], [1, '#6C4E92']]);
  c.radial(w * 0.7, h * 0.22, w * 0.34, '#FFF4DE', 0.85);
  for (let row = 0; row < 22; row++) {
    const y = h * 0.5 + row * row * 1.9;
    for (let i = 0; i < 40; i++) {
      const x = ((i / 40) * 1.4 - 0.2) * w + Math.sin(row) * 10;
      c.circle(x, y, 4 + row * 0.5, row % 3 ? '#8B6BB8' : '#A57DCB');
    }
  }
  c.grain(4);
  return c;
}

const defs = [
  ['photo-sunset.jpg', 1000, 1000, sunset],
  ['photo-ocean.jpg', 1000, 1000, ocean],
  ['photo-forest.jpg', 1000, 1000, forest],
  ['photo-city.jpg', 1000, 1000, city],
  ['photo-desert.jpg', 1000, 1000, desert],
  ['photo-bloom.jpg', 1000, 1000, bloom],
  ['photo-flowers.jpg', 1000, 1000, flowers],
  ['photo-snow.jpg', 1000, 1000, snow],
  ['photo-cafe.jpg', 1000, 1000, cafe],
  ['photo-lavender.jpg', 1000, 1000, lavender],
];
// PNG data, .jpg extension would mislead Metro; use .png names
for (const [name, w, h, fn] of defs) fn(w, h).save(name.replace('.jpg', '.png'));

// wide variants for channel posts / wallpaper previews
fnWide('wide-sunset.png', 1400, 933, sunset);
fnWide('wide-ocean.png', 1400, 933, ocean);
fnWide('wide-city.png', 1400, 933, city);
function fnWide(name, w, h, fn) { fn(w, h).save(name); }

/* ---------- app icon ---------- */
function icon(size, bgA, bgB, planeSize, transparent) {
  const c = new Canvas(size, size);
  if (!transparent) {
    c.vertical([[0, bgA], [1, bgB]]);
    c.radial(size * 0.3, size * 0.25, size * 0.7, '#FFFFFF', 0.14);
  } else {
    c.vertical([[0, '#00000000'], [1, '#00000000']]);
    c.data.fill(0);
  }
  const s = planeSize / 100;
  const ox = (size - planeSize) / 2;
  const oy = (size - planeSize) / 2;
  const P = (x, y) => [ox + x * s, oy + y * s];
  // paper plane
  c.poly([P(8, 52), P(92, 16), P(70, 86), P(44, 62), P(34, 82), P(30, 46)], '#FFFFFF');
  c.poly([P(30, 46), P(92, 16), P(70, 86), P(44, 62), P(36, 72)], '#E9F4FB', 0.5);
  c.poly([P(36, 72), P(44, 62), P(52, 78), P(44, 74)], '#C9DDEA', 0.9);
  return c;
}
const iconDir = path.join(__dirname, '..', 'assets');
function saveTo(c, name, dir) {
  const rgba = new Uint8ClampedArray(c.w * c.h * 4);
  for (let i = 0, j = 0; i < c.data.length; i += 3, j += 4) {
    rgba[j] = clamp(c.data[i]);
    rgba[j + 1] = clamp(c.data[i + 1]);
    rgba[j + 2] = clamp(c.data[i + 2]);
    rgba[j + 3] = 255;
  }
  fs.writeFileSync(path.join(dir, name), encodePNG(c.w, c.h, rgba));
  console.log('wrote', name);
}
saveTo(icon(1024, '#2AABEE', '#1C8BD4', 560, false), 'icon.png', iconDir);
saveTo(icon(512, '#2AABEE', '#1C8BD4', 300, false), 'splash-icon.png', iconDir);
saveTo(icon(1024, '#2AABEE', '#1C8BD4', 520, false), 'favicon.png', iconDir);
