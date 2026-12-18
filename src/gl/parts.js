// Builds the interface parts as solid objects: geometry, materials and painted labels.
import * as THREE from 'three';
import { PARTS, COLORS } from './partspec.js';

const PX = 120; // label pixels per scene unit
const FONT = 'Geist, system-ui, sans-serif';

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

function circle(r) {
  const s = new THREE.Shape();
  s.absarc(0, 0, r, 0, Math.PI * 2, false);
  return s;
}

function star(R, r) {
  const s = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const a = Math.PI / 2 + (i * Math.PI) / 5;
    const d = i % 2 ? r : R;
    if (i === 0) s.moveTo(Math.cos(a) * d, Math.sin(a) * d);
    else s.lineTo(Math.cos(a) * d, Math.sin(a) * d);
  }
  s.closePath();
  return s;
}

function heart(size) {
  const k = size * 0.42;
  const s = new THREE.Shape();
  s.moveTo(0, -1.05 * k);
  s.bezierCurveTo(-1.75 * k, 0.05 * k, -1.0 * k, 1.35 * k, 0, 0.55 * k);
  s.bezierCurveTo(1.0 * k, 1.35 * k, 1.75 * k, 0.05 * k, 0, -1.05 * k);
  return s;
}

function cursor(size) {
  const pts = [[0, 0], [0, -1.0], [0.25, -0.77], [0.43, -1.17], [0.61, -1.09], [0.43, -0.7], [0.76, -0.7]];
  const s = new THREE.Shape();
  pts.forEach(([x, y], i) => {
    const px = (x - 0.36) * size * 0.86, py = (y + 0.58) * size * 0.86;
    if (i === 0) s.moveTo(px, py); else s.lineTo(px, py);
  });
  s.closePath();
  return s;
}

function tag(w, h) {
  const s = new THREE.Shape();
  const x0 = -w / 2, x1 = w / 2, y0 = -h / 2, y1 = h / 2, r = h * 0.22, neck = h * 0.5;
  s.moveTo(x0 + neck, y0);
  s.lineTo(x1 - r, y0);
  s.absarc(x1 - r, y0 + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x1, y1 - r);
  s.absarc(x1 - r, y1 - r, r, 0, Math.PI / 2, false);
  s.lineTo(x0 + neck, y1);
  s.quadraticCurveTo(x0 + neck * 0.75, y1, x0 + 0.08, 0.12);
  s.quadraticCurveTo(x0, 0, x0 + 0.08, -0.12);
  s.quadraticCurveTo(x0 + neck * 0.75, y0, x0 + neck, y0);
  const hole = new THREE.Path();
  hole.absarc(x0 + neck * 0.95, 0, h * 0.12, 0, Math.PI * 2, true);
  s.holes.push(hole);
  return s;
}

// ---------- geometry ----------

// Extrude a shape into a slab with soft edges. Flat faces get clean label
// coordinates; the rim gets smooth normals so highlights roll around it.
function slab(shape, depth, bevel = 0.1, curve = 8) {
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

// ---------- labels ----------

function paint(w, h, bg, draw, anisotropy) {
  const c = document.createElement('canvas');
  c.width = Math.round(w * PX);
  c.height = Math.round(h * PX);
  const x = c.getContext('2d');
  x.fillStyle = bg;
  x.fillRect(0, 0, c.width, c.height);
  draw(x, c.width, c.height);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = anisotropy;
  return t;
}

function text(x, str, cx, cy, size, color, weight = 560, align = 'center') {
  x.font = `${weight} ${size}px ${FONT}`;
  x.fillStyle = color;
  x.textAlign = align;
  x.textBaseline = 'middle';
  x.fillText(str, cx, cy + size * 0.04);
}

function stroke(x, color, width) {
  x.strokeStyle = color;
  x.lineWidth = width;
  x.lineCap = 'round';
  x.lineJoin = 'round';
}

function rrect(x, px, py, w, h, r) {
  x.beginPath();
  x.roundRect(px, py, w, h, r);
}

const LABELS = {
  add(x, W, H) {
    text(x, 'Add to cart', W * 0.46, H / 2, H * 0.34, COLORS.white);
    x.fillStyle = COLORS.white;
    x.beginPath(); x.arc(W * 0.86, H / 2, H * 0.07, 0, 7); x.fill();
  },
  buy(x, W, H) {
    text(x, 'Buy now', W * 0.5, H / 2, H * 0.35, COLORS.ink);
  },
  enquire(x, W, H) {
    text(x, 'Enquire', W * 0.44, H / 2, H * 0.35, COLORS.ink);
    stroke(x, COLORS.ink, H * 0.055);
    const cx = W * 0.82, cy = H / 2, s = H * 0.12;
    x.beginPath(); x.moveTo(cx - s, cy + s); x.lineTo(cx + s, cy - s); x.moveTo(cx - s * 0.5, cy - s); x.lineTo(cx + s, cy - s); x.lineTo(cx + s, cy + s * 0.5); x.stroke();
  },
  search(x, W, H) {
    stroke(x, COLORS.ink, H * 0.06);
    const cx = H * 0.62, cy = H * 0.48, r = H * 0.15;
    x.beginPath(); x.arc(cx, cy, r, 0, 7); x.moveTo(cx + r * 0.75, cy + r * 0.75); x.lineTo(cx + r * 1.6, cy + r * 1.6); x.stroke();
    text(x, 'Search the shop', H * 1.12, H / 2, H * 0.3, 'rgba(22,23,29,0.42)', 480, 'left');
    x.fillStyle = COLORS.mist;
    rrect(x, W - H * 1.05, H * 0.27, H * 0.72, H * 0.46, H * 0.12); x.fill();
    text(x, '/', W - H * 0.69, H / 2, H * 0.28, 'rgba(22,23,29,0.55)', 520);
  },
  cart(x, W, H) {
    stroke(x, COLORS.white, H * 0.06);
    const s = H * 0.2, cx = W * 0.36, cy = H * 0.5;
    x.beginPath();
    x.moveTo(cx - s * 1.5, cy - s * 0.95); x.lineTo(cx - s * 1.0, cy - s * 0.95); x.lineTo(cx - s * 0.55, cy + s * 0.45); x.lineTo(cx + s * 0.95, cy + s * 0.45); x.lineTo(cx + s * 1.25, cy - s * 0.45); x.lineTo(cx - s * 0.85, cy - s * 0.45);
    x.stroke();
    x.fillStyle = COLORS.white;
    x.beginPath(); x.arc(cx - s * 0.35, cy + s * 0.95, s * 0.17, 0, 7); x.arc(cx + s * 0.75, cy + s * 0.95, s * 0.17, 0, 7); x.fill();
    text(x, 'Cart', W * 0.66, H / 2, H * 0.3, COLORS.white, 520);
  },
  stepper(x, W, H) {
    stroke(x, COLORS.ink, H * 0.06);
    const s = H * 0.14;
    x.beginPath(); x.moveTo(W * 0.18 - s, H / 2); x.lineTo(W * 0.18 + s, H / 2); x.stroke();
    x.beginPath(); x.moveTo(W * 0.82 - s, H / 2); x.lineTo(W * 0.82 + s, H / 2); x.moveTo(W * 0.82, H / 2 - s); x.lineTo(W * 0.82, H / 2 + s); x.stroke();
    text(x, '1', W / 2, H / 2, H * 0.4, COLORS.ink, 560);
    x.fillStyle = 'rgba(22,23,29,0.12)';
    x.fillRect(W * 0.345, H * 0.24, 2, H * 0.52); x.fillRect(W * 0.655, H * 0.24, 2, H * 0.52);
  },
  tray(x, W, H) {
    stroke(x, COLORS.white, H * 0.06);
    const s = H * 0.16, y = H / 2;
    const at = (i) => W * (0.14 + i * 0.24);
    // compare
    x.beginPath(); x.moveTo(at(0) - s, y - s * 0.5); x.lineTo(at(0) + s, y - s * 0.5); x.lineTo(at(0) + s * 0.4, y - s * 1.1);
    x.moveTo(at(0) + s, y + s * 0.5); x.lineTo(at(0) - s, y + s * 0.5); x.lineTo(at(0) - s * 0.4, y + s * 1.1); x.stroke();
    // bag
    x.beginPath(); x.roundRect(at(1) - s, y - s * 0.55, s * 2, s * 1.7, s * 0.3); x.stroke();
    x.beginPath(); x.arc(at(1), y - s * 0.55, s * 0.5, Math.PI, 0); x.stroke();
    // sun
    x.beginPath(); x.arc(at(2), y, s * 0.5, 0, 7); x.stroke();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      x.beginPath(); x.moveTo(at(2) + Math.cos(a) * s * 0.9, y + Math.sin(a) * s * 0.9); x.lineTo(at(2) + Math.cos(a) * s * 1.2, y + Math.sin(a) * s * 1.2); x.stroke();
    }
    // top
    x.beginPath(); x.moveTo(at(3), y + s); x.lineTo(at(3), y - s); x.moveTo(at(3) - s * 0.7, y - s * 0.3); x.lineTo(at(3), y - s); x.lineTo(at(3) + s * 0.7, y - s * 0.3); x.stroke();
    x.fillStyle = 'rgba(243,244,247,0.16)';
    for (let i = 0; i < 3; i++) x.fillRect(W * (0.26 + i * 0.24), H * 0.28, 2, H * 0.44);
  },
  check(x, W, H) {
    stroke(x, COLORS.white, H * 0.1);
    x.beginPath(); x.moveTo(W * 0.3, H * 0.52); x.lineTo(W * 0.45, H * 0.67); x.lineTo(W * 0.72, H * 0.36); x.stroke();
  },
  avatar(x, W, H) {
    text(x, 'GS', W / 2, H / 2, H * 0.36, COLORS.white, 600);
  },
  tag(x, W, H) {
    text(x, '₹1,499', W * 0.6, H / 2, H * 0.38, COLORS.ink, 600);
  },
  banner(x, W, H) {
    // artwork on the right
    x.save();
    rrect(x, 0, 0, W, H, 0); x.clip();
    x.fillStyle = COLORS.violet;
    x.beginPath(); x.arc(W * 0.86, H * 0.42, H * 0.62, 0, 7); x.fill();
    x.fillStyle = COLORS.lime;
    x.beginPath(); x.arc(W * 0.66, H * 0.95, H * 0.3, 0, 7); x.fill();
    x.fillStyle = COLORS.white;
    x.beginPath(); x.arc(W * 0.93, H * 0.9, H * 0.16, 0, 7); x.fill();
    x.restore();
    // chip and headline
    x.fillStyle = 'rgba(243,244,247,0.14)';
    rrect(x, W * 0.05, H * 0.1, H * 0.46, H * 0.15, H * 0.075); x.fill();
    text(x, 'New in', W * 0.05 + H * 0.23, H * 0.175, H * 0.078, COLORS.white, 520);
    text(x, 'Made to be', W * 0.05, H * 0.36, H * 0.14, COLORS.white, 560, 'left');
    text(x, 'picked up.', W * 0.05, H * 0.51, H * 0.14, COLORS.white, 560, 'left');
  },
  tile(art) {
    return (x, W, H) => {
      const m = H * 0.07;
      const ih = H * 0.62;
      x.save();
      rrect(x, m, m, W - 2 * m, ih, H * 0.07); x.clip();
      x.fillStyle = COLORS.mist; x.fillRect(0, 0, W, H);
      if (art === 0) {
        x.fillStyle = COLORS.lime; x.beginPath(); x.arc(W * 0.7, m + ih * 0.36, ih * 0.2, 0, 7); x.fill();
        x.fillStyle = COLORS.violet; x.beginPath(); x.arc(W * 0.34, m + ih * 1.15, ih * 0.62, 0, 7); x.fill();
        x.fillStyle = COLORS.ink; x.beginPath(); x.arc(W * 0.78, m + ih * 1.3, ih * 0.6, 0, 7); x.fill();
      } else if (art === 1) {
        x.fillStyle = COLORS.ink; rrect(x, W * 0.36, m + ih * 0.2, W * 0.28, ih * 0.9, W * 0.05); x.fill();
        x.fillStyle = COLORS.violet; x.fillRect(W * 0.36, m + ih * 0.5, W * 0.28, ih * 0.22);
        x.fillStyle = COLORS.white; rrect(x, W * 0.44, m + ih * 0.08, W * 0.12, ih * 0.16, W * 0.02); x.fill();
      } else {
        x.fillStyle = COLORS.violet; x.beginPath(); x.arc(W * 0.4, m + ih * 0.55, ih * 0.3, 0, 7); x.fill();
        x.fillStyle = COLORS.ink; x.beginPath(); x.arc(W * 0.6, m + ih * 0.55, ih * 0.3, 0, 7); x.fill();
        x.fillStyle = COLORS.lime; x.beginPath(); x.arc(W * 0.5, m + ih * 0.55, ih * 0.13, 0, 7); x.fill();
      }
      x.restore();
      x.fillStyle = 'rgba(22,23,29,0.82)';
      rrect(x, m * 1.3, m + ih + H * 0.065, W * 0.42, H * 0.055, H * 0.03); x.fill();
      x.fillStyle = 'rgba(22,23,29,0.28)';
      rrect(x, m * 1.3, m + ih + H * 0.155, W * 0.24, H * 0.05, H * 0.025); x.fill();
      x.fillStyle = COLORS.violet;
      x.beginPath(); x.arc(W - m * 1.9, m + ih + H * 0.12, H * 0.055, 0, 7); x.fill();
    };
  },
};

// ---------- materials ----------

// At full strength the coat turns into a mirror at the silhouette, which draws a
// dark broken line around light parts. Capping it keeps the gloss and loses the line.
function softEdge(shader) {
  shader.fragmentShader = shader.fragmentShader.replace(
    '#include <lights_physical_fragment>',
    '#include <lights_physical_fragment>\n#ifdef USE_CLEARCOAT\n\tmaterial.clearcoatF90 = 0.3;\n#endif',
  );
}

function gloss(color, map) {
  const m = new THREE.MeshPhysicalMaterial({
    color: map ? '#ffffff' : color,
    map: map || null,
    roughness: 0.34,
    metalness: 0,
    clearcoat: 1,
    clearcoatRoughness: 0.16,
    envMapIntensity: 1,
  });
  m.onBeforeCompile = softEdge;
  return m;
}

// ---------- parts ----------

function mesh(geometry, material) {
  const m = new THREE.Mesh(geometry, material);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

export function buildParts(anisotropy = 4) {
  const flat = {};
  for (const k of Object.keys(COLORS)) flat[k] = gloss(COLORS[k]);
  // dark parts pick up less of the room, so they stay dark on a light panel
  flat.ink.envMapIntensity = 0.4;
  flat.ink.clearcoatRoughness = 0.22;

  const labelled = (spec, shape, depth, labelFn, bevel, curve) => {
    const s = slab(shape, depth, bevel, curve);
    let lid = flat[spec.color];
    if (labelFn) {
      lid = gloss(null, paint(s.w, s.h, COLORS[spec.color], labelFn, anisotropy));
      lid.envMapIntensity = flat[spec.color].envMapIntensity;
      lid.clearcoatRoughness = flat[spec.color].clearcoatRoughness;
    }
    return mesh(s.geometry, [lid, flat[spec.color]]);
  };

  return PARTS.map((spec) => {
    const obj = new THREE.Group();
    const part = { spec, obj, name: spec.name };

    switch (spec.kind) {
      case 'pill':
        obj.add(labelled(spec, roundRect(spec.w, spec.h, spec.h / 2), spec.d, LABELS[spec.name], 0.13, 10));
        if (spec.name === 'cart') {
          const badge = mesh(new THREE.SphereGeometry(0.34, 32, 20), flat.lime);
          badge.position.set(spec.w / 2 - 0.22, spec.h / 2 - 0.12, 0.12);
          obj.add(badge);
        }
        break;
      case 'slab':
        obj.add(labelled(spec, roundRect(spec.w, spec.h, spec.r), spec.d, LABELS[spec.name], 0.1, 8));
        break;
      case 'tile':
        obj.add(labelled(spec, roundRect(spec.w, spec.h, spec.r), spec.d, LABELS.tile(spec.art), 0.09, 8));
        break;
      case 'disc':
        obj.add(labelled(spec, circle(spec.r), spec.d, LABELS[spec.name], 0.12, 20));
        break;
      case 'tag':
        obj.add(labelled(spec, tag(spec.w, spec.h), spec.d, LABELS.tag, 0.07, 8));
        break;
      case 'star':
        obj.add(labelled(spec, star(spec.r, spec.r * 0.5), spec.d, null, 0.12, 4));
        break;
      case 'heart':
        obj.add(labelled(spec, heart(spec.size), spec.d, null, 0.13, 14));
        break;
      case 'cursor':
        obj.add(labelled(spec, cursor(spec.size), spec.d, null, 0.07, 4));
        break;
      case 'ball':
        obj.add(mesh(new THREE.SphereGeometry(spec.r, 28, 18), flat[spec.color]));
        break;
      case 'radio': {
        obj.add(mesh(new THREE.TorusGeometry(spec.r, 0.15, 20, 48), flat.white));
        obj.add(mesh(new THREE.SphereGeometry(0.25, 28, 18), flat.violet));
        break;
      }
      case 'percent': {
        const k = spec.size / 1.5;
        const ring = new THREE.TorusGeometry(0.27 * k, 0.115 * k, 18, 36);
        const a = mesh(ring, flat.lime); a.position.set(-0.42 * k, 0.42 * k, 0);
        const b = mesh(ring, flat.lime); b.position.set(0.42 * k, -0.42 * k, 0);
        const bar = mesh(new THREE.CapsuleGeometry(0.115 * k, 1.5 * k, 8, 18), flat.lime);
        bar.rotation.z = -Math.PI / 4;
        obj.add(a, b, bar);
        break;
      }
      case 'slider': {
        const knobX = 0.6;
        const left = spec.w / 2 + knobX, right = spec.w / 2 - knobX;
        const filled = mesh(new THREE.CapsuleGeometry(0.15, left, 8, 18), flat.violet);
        filled.rotation.z = Math.PI / 2; filled.position.x = -spec.w / 2 + left / 2;
        const rest = mesh(new THREE.CapsuleGeometry(0.15, right, 8, 18), flat.mist);
        rest.rotation.z = Math.PI / 2; rest.position.x = knobX + right / 2;
        const knob = mesh(new THREE.SphereGeometry(0.44, 32, 20), flat.white);
        knob.position.x = knobX;
        obj.add(filled, rest, knob);
        break;
      }
      case 'toggle': {
        const s = slab(roundRect(spec.w, spec.h, spec.h / 2), spec.d, 0.13, 10);
        const track = gloss(COLORS.ink);
        track.envMapIntensity = 0.5;
        const body = mesh(s.geometry, track);
        const knob = mesh(new THREE.SphereGeometry(0.47, 32, 20), flat.white);
        knob.scale.z = 0.92;
        obj.add(body, knob);
        const off = new THREE.Color('#3a3c48'), on = new THREE.Color(COLORS.violet);
        part.toggle = { knob, track, value: 0, target: 0, off, on, travel: spec.w / 2 - spec.h / 2 };
        knob.position.x = -part.toggle.travel;
        track.color.copy(off);
        break;
      }
      default:
        break;
    }
    return part;
  });
}

// Ease the toggle's knob and track colour toward its state.
export function updateToggle(t, dt) {
  const k = 1 - Math.exp(-dt * 14);
  t.value += (t.target - t.value) * k;
  t.knob.position.x = THREE.MathUtils.lerp(-t.travel, t.travel, t.value);
  t.track.color.copy(t.off).lerp(t.on, t.value);
}
