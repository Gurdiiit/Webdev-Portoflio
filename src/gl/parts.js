// Builds the hero parts as solid objects. Each is one of Gurdit's own components:
// its real shape, colours, material and lettering, painted from the values read off
// the client themes (docs/source-notes) and the textures captured from them.
import * as THREE from 'three';
import { PARTS, BOARDS, BOARD, FACES } from './partspec.js';

const PX = 150; // label pixels per scene unit
const PX_FACE = 300; // the five the page opens on are seen close up
const FONT = {
  fig: "'Figtree', system-ui, sans-serif", dm: "'DM Sans', system-ui, sans-serif", plex: "'IBM Plex Sans', system-ui, sans-serif",
  fr: "'Fraunces', Georgia, serif", mono: "'Geist Mono', ui-monospace, monospace", geo: "Georgia, 'Times New Roman', serif",
};
export const HERO_FONTS = ["700 20px 'Figtree'", "600 20px 'DM Sans'", "600 20px 'IBM Plex Sans'", "600 20px 'Fraunces'", "500 12px 'Geist Mono'"];

// ---------- shapes ----------

function roundRect(w, h, r) {
  const s = new THREE.Shape();
  const x = -w / 2, y = -h / 2;
  r = Math.min(r, w / 2, h / 2);
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x + w, y + h - r);
  s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false);
  s.lineTo(x + r, y + h);
  s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(x, y + r);
  s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
}

// Tanjore's leaf outline (leaf-contour.svg, 300 x 80), stretched to the button.
function leaf(w, h) {
  const X = (x) => (x / 300 - 0.5) * w, Y = (y) => (0.5 - y / 80) * h;
  const s = new THREE.Shape();
  s.moveTo(X(1), Y(44));
  s.bezierCurveTo(X(21), Y(11), X(79), Y(2), X(144), Y(6));
  s.bezierCurveTo(X(212), Y(9), X(268), Y(22), X(299), Y(36));
  s.bezierCurveTo(X(276), Y(66), X(220), Y(79), X(151), Y(75));
  s.bezierCurveTo(X(84), Y(72), X(29), Y(61), X(1), Y(44));
  // cutting the corners twice blunts the two tips, which the soft edge can't follow when sharp
  let points = s.getSpacedPoints(56).slice(0, -1);
  for (let k = 0; k < 2; k++) {
    points = points.flatMap((p, i) => { const q = points[(i + 1) % points.length]; return [p.clone().lerp(q, 0.25), p.clone().lerp(q, 0.75)]; });
  }
  return new THREE.Shape(points);
}

// Shiva's lens-shaped reading ring (40 x 40 icon), as a ring.
function lens(size) {
  const trace = (target, k) => {
    const X = (x) => ((x - 20) * k) / 33 * size, Y = (y) => ((19.5 - y) * k) / 33 * size;
    target.moveTo(X(20), Y(3.5));
    target.bezierCurveTo(X(28.2), Y(3.5), X(35.5), Y(6.1), X(35.5), Y(13.5));
    target.bezierCurveTo(X(35.5), Y(23.7), X(29.1), Y(36.5), X(20), Y(36.5));
    target.bezierCurveTo(X(10.9), Y(36.5), X(4.5), Y(23.7), X(4.5), Y(13.5));
    target.bezierCurveTo(X(4.5), Y(6.1), X(11.8), Y(3.5), X(20), Y(3.5));
  };
  const s = new THREE.Shape();
  trace(s, 1);
  const hole = new THREE.Path();
  trace(hole, 0.68);
  s.holes.push(hole);
  return s;
}

// ---------- geometry ----------

// Extrude a shape into a slab with soft edges. Flat faces get clean label
// coordinates; the rim gets smooth normals so highlights roll around it.
function slab(shape, depth, bevel = 0.1, curve = 8, twoFaces = false) {
  const g = new THREE.ExtrudeGeometry(shape, {
    depth: depth - 2 * bevel,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelOffset: -bevel,
    bevelSegments: 4,
    curveSegments: curve,
  });
  g.translate(0, 0, -(depth - 2 * bevel) / 2);
  g.computeBoundingBox();
  const bb = g.boundingBox;
  const w = bb.max.x - bb.min.x, h = bb.max.y - bb.min.y;
  const pos = g.attributes.position, uv = g.attributes.uv, nor = g.attributes.normal;
  const lid = g.groups[0], side = g.groups[1];

  for (let i = lid.start; i < lid.start + lid.count; i++) {
    const back = pos.getZ(i) < 0;
    let u = (pos.getX(i) - bb.min.x) / w;
    const v = (pos.getY(i) - bb.min.y) / h;
    if (back) u = 1 - u;
    // a part with a different back face keeps both pictures side by side in one texture
    if (twoFaces) u = back ? 0.5 + u * 0.5 : u * 0.5;
    uv.setXY(i, u, v);
    nor.setXYZ(i, 0, 0, back ? -1 : 1);
  }

  const key = (i) => `${Math.round(pos.getX(i) * 2e3)},${Math.round(pos.getY(i) * 2e3)},${Math.round(pos.getZ(i) * 2e3)}`;
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3();
  const faces = new Map();
  const faceN = [];
  for (let i = side.start; i < side.start + side.count; i += 3) {
    a.fromBufferAttribute(pos, i); b.fromBufferAttribute(pos, i + 1); c.fromBufferAttribute(pos, i + 2);
    n.copy(b).sub(a).cross(c.sub(a));
    const fn = n.clone();
    faceN.push(fn);
    for (let j = 0; j < 3; j++) {
      const k = key(i + j);
      if (!faces.has(k)) faces.set(k, []);
      faces.get(k).push(fn);
    }
  }
  let f = 0;
  for (let i = side.start; i < side.start + side.count; i += 3, f++) {
    const own = faceN[f];
    const ol = own.length() || 1;
    for (let j = 0; j < 3; j++) {
      n.set(0, 0, 0);
      for (const fn of faces.get(key(i + j))) {
        const l = fn.length();
        if (l > 0 && fn.dot(own) / (l * ol) > 0.55) n.add(fn);
      }
      n.normalize();
      nor.setXYZ(i + j, n.x, n.y, n.z);
    }
  }
  nor.needsUpdate = true;
  uv.needsUpdate = true;
  return { geometry: g, w, h, bb };
}

// ---------- painting ----------

function paint(w, h, draw, anisotropy, px = PX) {
  const c = document.createElement('canvas');
  c.width = Math.round(w * px);
  c.height = Math.round(h * px);
  const x = c.getContext('2d');
  draw(x, c.width, c.height);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = anisotropy;
  return t;
}
function text(x, str, cx, cy, size, color, font = FONT.fig, weight = 600, align = 'center') {
  x.font = `${weight} ${size}px ${font}`;
  x.fillStyle = color;
  x.textAlign = align;
  x.textBaseline = 'middle';
  x.fillText(str, cx, cy + size * 0.04);
}
function cloth(x, W, H, image, size, tint) {
  if (image) {
    const p = x.createPattern(image, 'repeat');
    p.setTransform(new DOMMatrix().scale(size / image.width));
    x.fillStyle = p;
  } else x.fillStyle = tint;
  x.fillRect(0, 0, W, H);
}
function stitches(x, W, H, inset, r, color, lw) {
  x.save();
  x.setLineDash([lw * 3.3, lw * 3]);
  x.strokeStyle = color; x.lineWidth = lw; x.lineCap = 'butt';
  x.beginPath(); x.roundRect(inset, inset, W - 2 * inset, H - 2 * inset, Math.max(0, r)); x.stroke();
  x.restore();
}
// one of the sites' own line icons, drawn from its SVG path (24 x 24 unless said)
function icon(x, d, cx, cy, size, color, lw = 1.6, box = 24) {
  const k = size / box;
  x.save();
  x.translate(cx - size / 2, cy - size / 2); x.scale(k, k);
  x.strokeStyle = color; x.lineWidth = lw; x.lineCap = 'round'; x.lineJoin = 'round';
  x.stroke(new Path2D(d));
  x.restore();
}
function ringArrow(x, cx, cy, r, color) {
  x.strokeStyle = color; x.lineWidth = r * 0.13;
  x.beginPath(); x.arc(cx, cy, r, 0, 7); x.stroke();
  icon(x, 'M4 12h16m-6-6 6 6-6 6', cx, cy, r * 1.15, color, 2.2);
}
function gradient(x, W, H, a, b, angle = 0.6) {
  const g = x.createLinearGradient(0, 0, W * Math.cos(angle), W * Math.sin(angle));
  g.addColorStop(0, a); g.addColorStop(1, b);
  x.fillStyle = g; x.fillRect(0, 0, W, H);
}
const ICON = {
  bag: 'M5 8h14l1 13H4L5 8Z M8.5 9V6.5a3.5 3.5 0 0 1 7 0V9',
  whatsapp: 'M20 11.5a8 8 0 0 1-12 7l-5 1 1-5A8 8 0 1 1 20 11.5Z M8 7c-3 3 4 10 7 7l-2-2-1 1-3-3 1-1Z',
  chat: 'M20 11a8 8 0 0 1-8 8H5l-3 3V11a9 9 0 0 1 18 0Z M7 10h9M7 14h6',
  top: 'M12 19V5m-6 6 6-6 6 6',
  compare: 'M9 4H4v16h5M15 4h5v16h-5M9 8h6M9 16h6M12 5v14',
  cart: 'M5 7h14l1 14H4L5 7Z M8 8V6a4 4 0 0 1 8 0v2',
  sun: 'M12 8a4 4 0 1 0 0 8a4 4 0 0 0 0-8Z M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
  moon: 'M20.3 14.8A8.8 8.8 0 0 1 9.2 3.7a8.8 8.8 0 1 0 11.1 11.1Z',
  lens: 'M20 3.5C28.2 3.5 35.5 6.1 35.5 13.5c0 10.2-6.4 23-15.5 23S4.5 23.7 4.5 13.5C4.5 6.1 11.8 3.5 20 3.5Z',
  tray: 'M8 5H5v16h14V5h-3M9 3h6v4H9zM8 12h8M8 16h5',
  swap: 'M8 4H4v16h4M16 4h4v16h-4M8 9h8m-3-3 3 3-3 3M16 15H8m3-3-3 3 3 3',
};

// What is painted on the face of each part. A = the loaded textures and photos.
const LABELS = {
  'kh-btn'(x, W, H, A) {
    cloth(x, W, H, A.neem, W * 0.7, '#1a3c27');
    stitches(x, W, H, H * 0.115, H * 0.2, '#e9b949', H * 0.026);
    text(x, 'Shop Best Sellers', W * 0.455, H / 2, H * 0.27, '#fbf3df', FONT.fig, 700);
    icon(x, 'M4 12h16m-6-6 6 6-6 6', W * 0.86, H / 2, H * 0.3, '#fbf3df', 2.2);
  },
  'kh-add'(x, W, H, A) {
    cloth(x, W, H, A.haldi, W * 0.8, '#e9a21b');
    stitches(x, W, H, H * 0.115, H * 0.2, 'rgba(101,13,28,0.8)', H * 0.026);
    icon(x, ICON.bag, W * 0.2, H * 0.49, H * 0.34, '#2a1703', 2);
    text(x, 'Add to cart', W * 0.57, H / 2, H * 0.29, '#2a1703', FONT.fig, 700);
  },
  'kh-no'(x, W, H, A) {
    cloth(x, W, H, A.neem, W * 1.8, '#1a3c27');
    stitches(x, W, H, H * 0.08, H * 0.16, '#e9b949', H * 0.022);
    text(x, 'NO.', W / 2, H * 0.3, H * 0.13, '#f0c156', FONT.mono, 500);
    text(x, '01', W / 2, H * 0.58, H * 0.36, '#fbf3df', FONT.fr, 600);
  },
  'tj-leaf'(x, W, H, A) {
    x.fillStyle = '#354d2c'; x.fillRect(0, 0, W, H);
    if (A.leaf) {
      // the leaf's own rib runs from tip to tip, and its veins fall away from it
      const size = H * 2.3, k = size / A.leaf.width;
      const p = x.createPattern(A.leaf, 'repeat');
      p.setTransform(new DOMMatrix().translate(W / 2, H * 0.5).rotate(90 + 3.5).scale(k).translate(-A.leaf.width * 0.494, 0));
      x.fillStyle = p; x.fillRect(0, 0, W, H);
      x.fillStyle = 'rgba(28,48,20,0.28)'; x.fillRect(0, 0, W, H);
    }
    text(x, 'Explore the menu', W * 0.44, H * 0.5, H * 0.24, '#fafbf9', FONT.dm, 600);
    ringArrow(x, W * 0.77, H * 0.5, H * 0.15, '#fafbf9');
  },
  'tj-terra'(x, W, H, A) {
    cloth(x, W, H, A.terracotta, W * 1.1, '#7b1c13');
    text(x, 'Visit Tanjore', W * 0.42, H / 2, H * 0.3, '#fafbf9', FONT.dm, 600);
    ringArrow(x, W * 0.82, H / 2, H * 0.21, '#fafbf9');
  },
  'tj-chip'(x, W, H) {
    x.fillStyle = '#f5f5f4'; x.fillRect(0, 0, W, H);
    x.strokeStyle = '#7b1c13'; x.lineWidth = H * 0.05;
    x.beginPath(); x.roundRect(H * 0.09, H * 0.09, W - H * 0.18, H * 0.82, H * 0.28); x.stroke();
    text(x, 'Dosa', W / 2, H / 2, H * 0.36, '#7b1c13', FONT.dm, 500);
  },
  'tj-dock'(x, W, H, A) {
    cloth(x, W, H, A.stone, W * 0.8, '#414644');
    [ICON.whatsapp, ICON.chat, ICON.top].forEach((d, i) => icon(x, d, W * (0.2 + i * 0.3), H / 2, H * 0.44, '#fafbf9', 1.5));
  },
  'sv-gold'(x, W, H) {
    gradient(x, W, H, '#dcc494', '#c3a877');
    text(x, 'Explore sunglasses', W * 0.44, H / 2, H * 0.27, '#102b2d', FONT.plex, 600);
    icon(x, 'M4 12h16m-6-6 6 6-6 6', W * 0.86, H / 2, H * 0.3, '#102b2d', 1.9);
  },
  'sv-chip'(x, W, H, A) {
    x.fillStyle = '#163234'; x.fillRect(0, 0, W, H);
    x.strokeStyle = '#d4bb8a'; x.lineWidth = H * 0.05;
    x.beginPath(); x.roundRect(H * 0.08, H * 0.08, W - H * 0.16, H * 0.84, H * 0.24); x.stroke();
    x.fillStyle = '#fff'; x.beginPath(); x.roundRect(H * 0.2, H * 0.2, H * 0.92, H * 0.6, H * 0.14); x.fill();
    if (A.frame) x.drawImage(A.frame, H * 0.2, H * 0.12, H * 0.92, H * 0.92 * (A.frame.height / A.frame.width));
    text(x, 'Grey', W * 0.72, H / 2, H * 0.3, '#f5f3e9', FONT.plex, 500);
  },
  'sv-dock'(x, W, H) {
    gradient(x, W, H, '#1c4144', '#132f31');
    x.strokeStyle = 'rgba(215,234,217,0.3)'; x.lineWidth = H * 0.025;
    x.beginPath(); x.roundRect(H * 0.03, H * 0.03, W - H * 0.06, H * 0.94, H * 0.3); x.stroke();
    const at = (i) => W * (0.14 + i * 0.24);
    [[ICON.compare, 'Compare'], [ICON.cart, 'Cart'], [ICON.sun, 'Theme']].forEach(([d, label], i) => {
      icon(x, d, at(i), H * 0.4, H * 0.34, '#f5f3e9', 1.5);
      text(x, label, at(i), H * 0.74, H * 0.14, '#f5f3e9', FONT.plex, 500);
    });
    icon(x, ICON.lens, at(3), H * 0.4, H * 0.42, '#d4bb8a', 2.2, 40);
    icon(x, 'M12 16V8m-3.5 3.5L12 8l3.5 3.5', at(3), H * 0.38, H * 0.3, '#f5f3e9', 1.8);
    text(x, 'Top', at(3), H * 0.74, H * 0.14, '#f5f3e9', FONT.plex, 500);
    x.fillStyle = '#d4bb8a';
    for (const i of [0, 1]) { x.beginPath(); x.arc(at(i) + H * 0.17, H * 0.22, H * 0.075, 0, 7); x.fill(); }
  },
  'sv-flip'(x, W, H) {
    // night face on the left half, day face on the right
    const w = W / 2;
    x.fillStyle = '#163234'; x.fillRect(0, 0, w, H);
    x.fillStyle = '#f6f5ef'; x.fillRect(w, 0, w, H);
    x.lineWidth = H * 0.03;
    x.strokeStyle = 'rgba(215,234,217,0.34)'; x.beginPath(); x.roundRect(H * 0.05, H * 0.05, w - H * 0.1, H * 0.9, H * 0.26); x.stroke();
    x.strokeStyle = '#c5ab78'; x.beginPath(); x.roundRect(w + H * 0.05, H * 0.05, w - H * 0.1, H * 0.9, H * 0.26); x.stroke();
    icon(x, ICON.moon, w / 2, H / 2, H * 0.46, '#f5f3e9', 1.6);
    icon(x, ICON.sun, w + w / 2, H / 2, H * 0.5, '#173d3d', 1.6);
  },
  'cr-logo'(x, W, H) {
    x.fillStyle = '#1d292f'; x.fillRect(0, 0, W, H);
    x.save(); x.scale(W / 64, H / 64); x.lineCap = 'square'; x.lineJoin = 'miter';
    x.strokeStyle = '#70818a'; x.lineWidth = 1; x.stroke(new Path2D('M32 5v54M5 32h54'));
    x.strokeStyle = '#f8fafb'; x.lineWidth = 3.2;
    x.stroke(new Path2D('M24 12H13l-3 3v11l3 3h11M38 29V12h11l3 3v4l-3 3H38m8 0 7 7M24 38H13l-3 3v3l3 3h8l3 3v3l-3 3H10M38 56V39h11l3 3v4l-3 3H38m8 0 7 7'));
    x.strokeStyle = '#b42318'; x.lineWidth = 5; x.stroke(new Path2D('M54 5h5v11'));
    x.restore();
  },
  'cr-red'(x, W, H) {
    gradient(x, W, H, '#c93a30', '#a0211a', 0.5);
    const g = x.createRadialGradient(W / 2, 0, 0, W / 2, 0, W * 0.4);
    g.addColorStop(0, 'rgba(255,255,255,0.4)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    text(x, 'Send an enquiry', W * 0.45, H / 2, H * 0.29, '#fff', FONT.plex, 700);
    icon(x, 'M7 17 17 7M9 7h8v8', W * 0.86, H / 2, H * 0.32, '#fff', 2.2);
  },
  'cr-add'(x, W, H) {
    gradient(x, W, H, '#fdfeff', '#dde8ed', 0.5);
    x.strokeStyle = 'rgba(143,167,180,0.75)'; x.lineWidth = H * 0.03;
    x.beginPath(); x.roundRect(H * 0.03, H * 0.03, W - H * 0.06, H * 0.94, H * 0.27); x.stroke();
    text(x, 'Add to enquiry tray', W * 0.45, H / 2, H * 0.29, '#233e4a', FONT.plex, 700);
    icon(x, 'M12 5v14M5 12h14', W * 0.88, H / 2, H * 0.3, '#233e4a', 2.2);
  },
  'cr-dock'(x, W, H) {
    gradient(x, W, H, '#ffffff', '#e3edf1', 0.5);
    [[ICON.tray, '#294754'], [ICON.swap, '#294754'], [ICON.whatsapp, '#0d704d']].forEach(([d, c], i) => icon(x, d, W * (0.2 + i * 0.3), H / 2, H * 0.46, c, 1.6));
    x.fillStyle = '#b42318'; x.beginPath(); x.arc(W * 0.27, H * 0.27, H * 0.13, 0, 7); x.fill();
    text(x, '1', W * 0.27, H * 0.27, H * 0.17, '#fff', FONT.plex, 700);
  },
  'wz-wood'(x, W, H, A) {
    x.fillStyle = '#5a3521'; x.fillRect(0, 0, W, H);
    if (A.wood) x.drawImage(A.wood, -W * 0.035, -H * 0.1, W * 1.07, H * 1.2);
    x.shadowColor = 'rgba(0,0,0,0.85)'; x.shadowBlur = H * 0.06; x.shadowOffsetY = H * 0.012;
    text(x, 'Explore coasters', W * 0.36, H * 0.5, H * 0.21, '#fff8df', FONT.dm, 700);
    x.shadowColor = 'transparent';
    icon(x, 'M7 17 17 7M9 7h8v8', W * 0.87, H * 0.47, H * 0.3, '#082e40', 2);
  },
  'wz-note'(x, W, H) {
    x.fillStyle = '#88d8ee'; x.fillRect(0, 0, W, H);
    text(x, 'NATURE HAS', W / 2, H * 0.26, H * 0.085, '#34251f', FONT.dm, 600);
    text(x, 'THE BEST', W / 2, H * 0.38, H * 0.085, '#34251f', FONT.dm, 600);
    text(x, 'ideas.', W / 2, H * 0.6, H * 0.26, '#34251f', FONT.geo, 400);
    x.save(); x.font = `italic 400 ${H * 0.26}px ${FONT.geo}`; x.restore();
    x.save(); x.translate(W * 0.32, H * 0.76); x.scale(W / 110, W / 110);
    x.strokeStyle = '#34616a'; x.lineWidth = 1.6; x.lineCap = 'round';
    x.stroke(new Path2D('M2 5c4-4 6 3 10 0s6-3 9 0 6 2 9-1 5-1 8 1')); x.restore();
  },
  'wz-pola'(x, W, H, A) {
    x.fillStyle = '#f5efdf'; x.fillRect(0, 0, W, H);
    const m = W * 0.075;
    x.fillStyle = '#352b27'; x.fillRect(m, m, W - 2 * m, W - 2 * m);
    if (A.table) x.drawImage(A.table, m, m, W - 2 * m, W - 2 * m);
    text(x, 'STEP INTO THE', W / 2, H * 0.86, H * 0.045, '#34251f', FONT.dm, 600);
    text(x, 'WOODIZM WORLD.', W / 2, H * 0.92, H * 0.045, '#34251f', FONT.dm, 600);
  },
};

// The lid finish and the colour of the rim for each part.
const LOOK = {
  'kh-btn': ['#16331f', 'cloth'], 'kh-add': ['#c98a12', 'cloth'], 'kh-no': ['#16331f', 'cloth'],
  'tj-leaf': ['#2a3f24', 'satin'], 'tj-terra': ['#6a1810', 'clay'], 'tj-chip': ['#e9e6e1', 'clay'], 'tj-dock': ['#383d3b', 'clay'],
  'sv-gold': ['#c2a878', 'metal'], 'sv-chip': ['#132b2d', 'gloss'], 'sv-dock': ['#132b2d', 'gloss'], 'sv-flip': ['#1b3c3e', 'gloss'],
  'cr-logo': ['#1d292f', 'gloss'], 'cr-red': ['#9d2019', 'gloss'], 'cr-add': ['#d9e4e9', 'metal'], 'cr-dock': ['#dde7ec', 'metal'],
  'wz-wood': ['#4a2817', 'gloss'], 'wz-note': ['#7ccbe0', 'paper'], 'wz-pola': ['#ece4d0', 'paper'],
};
// Every finish is satin: a soft, wide highlight and no mirror. What tells the materials
// apart is how rough each one is, not how much of the room it reflects.
const FINISH = {
  cloth: { roughness: 0.92, clearcoat: 0, env: 0.5 },
  clay: { roughness: 0.82, clearcoat: 0.03, env: 0.5 },
  paper: { roughness: 0.86, clearcoat: 0, env: 0.5 },
  satin: { roughness: 0.58, clearcoat: 0.3, env: 0.66 },
  gloss: { roughness: 0.46, clearcoat: 0.5, env: 0.7 },
  metal: { roughness: 0.44, clearcoat: 0.28, env: 0.8, metalness: 0.35 },
  steel: { roughness: 0.38, clearcoat: 0, env: 0.95, metalness: 1 },
  // the boards are quieter than the parts on them
  pane: { roughness: 0.52, clearcoat: 0.28, env: 0.4 },
  sheet: { roughness: 0.48, clearcoat: 0.16, env: 0.6, metalness: 0.3 },
  wood: { roughness: 0.66, clearcoat: 0.14, env: 0.36 },
};

// How far the pale marks on a face stand out from it, for the parts seen close up.
const RELIEF = { 'kh-btn': 5, 'tj-leaf': 3, 'wz-wood': 2 };

// At full strength the coat turns into a mirror at the silhouette, which draws a
// dark broken line around light parts. Capping it keeps the gloss and loses the line.
function softEdge(shader) {
  shader.fragmentShader = shader.fragmentShader.replace(
    '#include <lights_physical_fragment>',
    '#include <lights_physical_fragment>\n#ifdef USE_CLEARCOAT\n\tmaterial.clearcoatF90 = 0.3;\n#endif',
  );
}
function material(color, map, finish) {
  const f = FINISH[finish];
  const m = new THREE.MeshPhysicalMaterial({
    color: map ? '#ffffff' : color, map: map || null,
    roughness: f.roughness, metalness: f.metalness || 0,
    clearcoat: f.clearcoat, clearcoatRoughness: 0.42, envMapIntensity: f.env,
  });
  m.onBeforeCompile = softEdge;
  return m;
}
function mesh(geometry, mat) {
  const m = new THREE.Mesh(geometry, mat);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

// ---------- parts ----------

export function buildParts(anisotropy = 4, A = {}) {
  const faced = (spec, shape, bevel, curve, twoFaces = false) => {
    const [rim, finish] = LOOK[spec.name];
    const close = FACES.includes(spec.name);
    const s = slab(shape, spec.d, spec.bevel || bevel, close ? curve * 2 : curve, twoFaces);
    const lid = material(null, paint(s.w * (twoFaces ? 2 : 1), s.h, (x, W, H) => LABELS[spec.name](x, W, H, A), anisotropy, close ? PX_FACE : PX), finish);
    // close up, the weave, the veins, the grain and the stitches stand a little proud of the surface
    if (close && RELIEF[spec.name]) { lid.bumpMap = lid.map; lid.bumpScale = RELIEF[spec.name]; }
    return mesh(s.geometry, [lid, material(rim, null, finish)]);
  };

  return PARTS.map((spec) => {
    const obj = new THREE.Group();
    const part = { spec, obj, name: spec.name };
    switch (spec.kind) {
      case 'box':
        obj.add(faced(spec, roundRect(spec.w, spec.h, spec.r), Math.min(0.11, spec.d * 0.3), 10));
        break;
      case 'leaf':
        obj.add(faced(spec, leaf(spec.w, spec.h), 0.1, 16));
        break;
      case 'flip': {
        // Shiva's theme button: it turns over to change the whole page between day and night
        const body = faced(spec, roundRect(spec.w, spec.h, spec.r), 0.1, 10, true);
        obj.add(body);
        part.toggle = { body, value: 0, target: 0 };
        break;
      }
      case 'lens': {
        const s = slab(lens(spec.size), spec.d, 0.09, 20);
        obj.add(mesh(s.geometry, material('#d4bb8a', null, 'metal')));
        break;
      }
      case 'bow': {
        // Khadi's bow, from the hero's own curves (300 x 330 drawing), as red thread
        const k = spec.size / 274;
        const P = (x, y) => new THREE.Vector3(x * k, (18 - y) * k, 0);
        const cubic = (a) => new THREE.CubicBezierCurve3(P(a[0], a[1]), P(a[2], a[3]), P(a[4], a[5]), P(a[6], a[7]));
        const runs = [
          [[-8, -3, -44, -60, -134, -62, -137, -12], [-137, -12, -139, 32, -58, 29, -8, 5]],
          [[8, -3, 46, -62, 131, -56, 135, -10], [135, -10, 138, 34, 56, 28, 8, 5]],
          [[-3, 8, -10, 28, -32, 36, -30, 60], [-30, 60, -29, 72, -37, 82, -40, 92]],
          [[3, 8, 12, 34, 37, 48, 35, 76], [35, 76, 34, 88, 39, 96, 37, 104]],
        ];
        const thread = material('#a3122a', null, 'cloth');
        runs.forEach((run, i) => {
          const path = new THREE.CurvePath();
          run.forEach((a) => path.add(cubic(a)));
          const tube = mesh(new THREE.TubeGeometry(path, 56, 0.075, 10, false), thread);
          tube.position.z = i < 2 ? 0.05 : -0.03;
          obj.add(tube);
        });
        const knot = mesh(slab(roundRect(26 * k, 20 * k, 8 * k), 0.24, 0.07, 8).geometry, material('#8f0f24', null, 'cloth'));
        knot.position.set(0, 18 * k, 0.06);
        obj.add(knot);
        break;
      }
      case 'needle': {
        const steel = material('#cfd5d9', null, 'steel');
        const shaft = mesh(new THREE.CylinderGeometry(0.015, 0.075, spec.w, 16), steel);
        shaft.rotation.z = -Math.PI / 2;
        const eye = mesh(new THREE.TorusGeometry(0.11, 0.045, 12, 28), steel);
        eye.scale.set(1.5, 0.75, 1);
        eye.position.x = -spec.w / 2 - 0.1;
        obj.add(shaft, eye);
        break;
      }
      case 'star': {
        // Woodizm's asterisk, in resin blue
        const resin = material('#62c6e4', null, 'gloss');
        for (let i = 0; i < 4; i++) {
          const arm = mesh(new THREE.CapsuleGeometry(0.085, spec.size - 0.17, 6, 14), resin);
          arm.rotation.z = (i * Math.PI) / 4;
          obj.add(arm);
        }
        break;
      }
      default:
        break;
    }
    return part;
  });
}

// The sixth button, for the shop that is not built yet: plain, in the page's own
// moonlight, with whatever name it is given painted on it.
export function buildBlank(anisotropy = 4) {
  const w = 4.5, h = 1.3;
  const s = slab(roundRect(w, h, 0.42), 0.5, 0.11, 20);
  const c = document.createElement('canvas');
  c.width = Math.round(s.w * PX_FACE); c.height = Math.round(s.h * PX_FACE);
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = anisotropy;
  const lid = material(null, map, 'satin');
  const obj = new THREE.Group();
  obj.add(mesh(s.geometry, [lid, material('#c9d0e6', null, 'satin')]));
  const label = (name) => {
    const x = c.getContext('2d'), W = c.width, H = c.height;
    gradient(x, W, H, '#f1f3fb', '#cfd6ec', 0.5);
    x.strokeStyle = 'rgba(17,19,27,0.16)'; x.lineWidth = H * 0.014;
    x.beginPath(); x.roundRect(H * 0.1, H * 0.1, W - H * 0.2, H * 0.8, H * 0.24); x.stroke();
    // long names are set smaller, and cut only when they would no longer read
    let label = name || 'Your shop';
    if (label.length > 34) label = `${label.slice(0, 33).trimEnd()}…`;
    const room = W * 0.66;
    let size = H * 0.3;
    x.font = `600 ${size}px 'Geist', system-ui, sans-serif`;
    size *= Math.min(1, room / x.measureText(label).width);
    text(x, label, W * 0.44, H / 2, size, '#11131b', "'Geist', system-ui, sans-serif", 600);
    icon(x, 'M4 12h16m-6-6 6 6-6 6', W * 0.87, H / 2, H * 0.3, '#11131b', 2);
    map.needsUpdate = true;
  };
  label('');
  return { obj, w, h, label };
}

// One board per project, painted in the material its card is made of.
const BOARD_ART = {
  khadi(x, W, H, A) {
    cloth(x, W, H, A.ivory, W * 0.42, '#ebe2ca');
    x.fillStyle = 'rgba(214,196,150,0.25)'; x.fillRect(0, 0, W, H);
    x.fillStyle = '#28593c'; x.fillRect(W * 0.03, 0, W * 0.024, H);
    x.fillStyle = '#b3212b'; x.fillRect(W * 0.064, 0, W * 0.009, H);
  },
  tanjore(x, W, H, A) { cloth(x, W, H, A.terracotta, W * 0.75, '#a04a2c'); x.fillStyle = 'rgba(196,110,72,0.35)'; x.fillRect(0, 0, W, H); },
  shiva(x, W, H) { gradient(x, W, H, '#1d4749', '#0d2325', 0.9); },
  crsr(x, W, H) {
    gradient(x, W, H, '#b9c0c9', '#8b939e', 1.57);
    for (let i = 0; i < 900; i++) {
      const y = Math.random() * H, w = W * (0.1 + Math.random() * 0.6);
      x.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.06)' : 'rgba(40,50,60,0.05)';
      x.fillRect(Math.random() * W - w / 2, y, w, 1 + Math.random());
    }
  },
  woodizm(x, W, H) {
    gradient(x, W, H, '#6b3f25', '#3f2415', 0.4);
    x.strokeStyle = 'rgba(30,14,8,0.28)'; x.lineWidth = 1.4;
    for (let i = 0; i < 46; i++) {
      const y = (i / 46) * H * 1.2 - H * 0.1;
      x.beginPath(); x.moveTo(0, y);
      x.bezierCurveTo(W * 0.3, y + Math.sin(i) * 14, W * 0.6, y - Math.cos(i * 1.7) * 16, W, y + Math.sin(i * 0.6) * 10); x.stroke();
    }
    // the resin river
    x.save(); x.translate(W / 2, H / 2); x.rotate(-0.6);
    const g = x.createLinearGradient(0, -H * 0.2, 0, H * 0.2);
    g.addColorStop(0, '#0a3f6e'); g.addColorStop(0.5, '#1c8fc4'); g.addColorStop(1, '#0c4a7c');
    x.fillStyle = g; x.fillRect(-W, -H * 0.17, W * 2, H * 0.34);
    x.restore();
  },
};
const BOARD_FINISH = { khadi: 'cloth', tanjore: 'clay', shiva: 'pane', crsr: 'sheet', woodizm: 'wood' };
const BOARD_RIM = { khadi: '#d9cfb4', tanjore: '#8a3c24', shiva: '#0f292b', crsr: '#9aa2ac', woodizm: '#3a2114' };

export function buildBoards(anisotropy = 4, A = {}) {
  return BOARDS.map((spec, index) => {
    const s = slab(roundRect(BOARD.w, BOARD.h, BOARD.r), BOARD.d, 0.08, 10);
    const finish = BOARD_FINISH[spec.name];
    const lid = material(null, paint(BOARD.w, BOARD.h, (x, W, H) => BOARD_ART[spec.name](x, W, H, A), anisotropy), finish);
    const obj = new THREE.Group();
    obj.add(mesh(s.geometry, [lid, material(BOARD_RIM[spec.name], null, finish)]));
    return { spec, obj, name: spec.name, index };
  });
}

// Ease the theme button over to its other face.
export function updateToggle(t, dt) {
  const k = 1 - Math.exp(-dt * 9);
  t.value += (t.target - t.value) * k;
  const e = t.value;
  t.body.rotation.y = e * Math.PI;
  t.body.position.z = Math.sin(e * Math.PI) * 0.5;
}
