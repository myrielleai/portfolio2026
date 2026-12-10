import * as THREE from "three";

/* ------------------------------------------------------------------ */
/* Personal desk props: lock screen, photos, pothos, lamp, Mapúa ID     */
/* ------------------------------------------------------------------ */

const tex = (c: HTMLCanvasElement) => {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};

const canvas = (w: number, h: number) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return { c, g: c.getContext("2d")! };
};

// Film grain. Painting thousands of single dots one by one was the slowest part of building the
// desk, so a small noise tile is made once and laid over the image as a repeating pattern.
const grainTiles = new Map<number, HTMLCanvasElement>();
const grainTile = (amount: number) => {
  let c = grainTiles.get(amount);
  if (c) return c;
  c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d")!;
  const img = g.createImageData(256, 256);
  const d = img.data;
  for (let p = 0; p < d.length; p += 4) {
    if (Math.random() > 0.07) continue; // sparse specks, like the old dots
    const v = Math.random() > 0.5 ? 255 : 0;
    d[p] = d[p + 1] = d[p + 2] = v;
    d[p + 3] = Math.random() * amount * 255;
  }
  g.putImageData(img, 0, 0);
  grainTiles.set(amount, c);
  return c;
};
const grain = (g: CanvasRenderingContext2D, w: number, h: number, amount = 0.06) => {
  const pat = g.createPattern(grainTile(amount), "repeat");
  if (!pat) return;
  g.save();
  g.fillStyle = pat;
  g.fillRect(0, 0, w, h);
  g.restore();
};

const roundRect = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
};

/** Golden-hour seaside scene (used for the frame and the phone wallpaper). */
function paintSunset(g: CanvasRenderingContext2D, w: number, h: number, horizon = 0.62) {
  const sky = g.createLinearGradient(0, 0, 0, h * horizon);
  sky.addColorStop(0, "#8a5a44");
  sky.addColorStop(0.35, "#c9708a");
  sky.addColorStop(0.7, "#f3a46b");
  sky.addColorStop(1, "#ffd69a");
  g.fillStyle = sky;
  g.fillRect(0, 0, w, h * horizon);
  // soft clouds
  g.save();
  g.filter = `blur(${Math.max(2, w / 120)}px)`;
  g.fillStyle = "rgba(255,214,190,0.55)";
  for (let i = 0; i < 7; i++) {
    g.beginPath();
    g.ellipse(Math.random() * w, h * (0.12 + Math.random() * 0.3), w * (0.12 + Math.random() * 0.15), h * 0.025, 0, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
  // sun + glow
  const sx = w * 0.62, sy = h * horizon - h * 0.04, sr = Math.min(w, h) * 0.075;
  const glow = g.createRadialGradient(sx, sy, sr * 0.5, sx, sy, sr * 5);
  glow.addColorStop(0, "rgba(255,236,190,0.9)");
  glow.addColorStop(1, "rgba(255,200,140,0)");
  g.fillStyle = glow;
  g.fillRect(0, 0, w, h * horizon);
  g.fillStyle = "#fff1cf";
  g.beginPath();
  g.arc(sx, sy, sr, 0, Math.PI * 2);
  g.fill();
  // far skyline silhouette
  g.fillStyle = "rgba(92,64,96,0.75)";
  let x = 0;
  while (x < w * 0.45) {
    const bw = w * (0.02 + Math.random() * 0.035), bh = h * (0.02 + Math.random() * 0.07);
    g.fillRect(x, h * horizon - bh, bw, bh);
    x += bw + w * 0.004;
  }
  // sea
  const sea = g.createLinearGradient(0, h * horizon, 0, h);
  sea.addColorStop(0, "#e59a74");
  sea.addColorStop(0.4, "#a76f86");
  sea.addColorStop(1, "#4e4a7a");
  g.fillStyle = sea;
  g.fillRect(0, h * horizon, w, h * (1 - horizon));
  // sun reflection
  for (let i = 0; i < 26; i++) {
    const y = h * horizon + (i / 26) * h * (1 - horizon) * 0.9;
    const lw = sr * (1.8 - i * 0.05) * (0.6 + Math.random() * 0.6);
    g.fillStyle = `rgba(255,226,170,${0.65 - i * 0.022})`;
    g.fillRect(sx - lw / 2 + (Math.random() - 0.5) * sr * 0.4, y, lw, Math.max(1.5, h / 260));
  }
  // little boat
  g.fillStyle = "rgba(60,40,60,0.85)";
  const bx = w * 0.28, by = h * (horizon + 0.07);
  g.beginPath();
  g.moveTo(bx - w * 0.03, by);
  g.lineTo(bx + w * 0.03, by);
  g.lineTo(bx + w * 0.022, by + h * 0.012);
  g.lineTo(bx - w * 0.022, by + h * 0.012);
  g.fill();
  g.fillRect(bx - w * 0.002, by - h * 0.05, w * 0.004, h * 0.05);
  g.beginPath();
  g.moveTo(bx + w * 0.002, by - h * 0.05);
  g.lineTo(bx + w * 0.025, by - h * 0.006);
  g.lineTo(bx + w * 0.002, by - h * 0.006);
  g.fill();
}

/** Framed photo: warm film print of a sunset over the bay. */
export function createFramePhotoTexture(aspect: number) {
  const W = 1000, H = Math.round(W / aspect);
  const { c, g } = canvas(W, H);
  paintSunset(g, W, H, 0.6);
  // film warmth + vignette + grain
  g.fillStyle = "rgba(255,170,90,0.08)";
  g.fillRect(0, 0, W, H);
  const v = g.createRadialGradient(W / 2, H / 2, W * 0.3, W / 2, H / 2, W * 0.75);
  v.addColorStop(0, "rgba(0,0,0,0)");
  v.addColorStop(1, "rgba(40,20,20,0.35)");
  g.fillStyle = v;
  g.fillRect(0, 0, W, H);
  grain(g, W, H, 0.08);
  g.font = "bold 22px monospace";
  g.fillStyle = "rgba(255,150,60,0.85)";
  g.fillText("'26 10 31", W - 150, H - 24);
  return tex(c);
}

/** Photo-booth strips with little illustrated moments. */
export function createStripTexture(variant: 0 | 1) {
  const W = 440, H = 1600;
  const { c, g } = canvas(W, H);
  g.fillStyle = variant === 0 ? "#fbf6ec" : "#f4f1ea";
  g.fillRect(0, 0, W, H);
  const pad = 26, fh = (H - pad * 5 - 70) / 4;
  const scenes: ((x: number, y: number, w: number, h: number) => void)[] =
    variant === 0
      ? [
          // cat curled up
          (x, y, w, h) => {
            g.fillStyle = "#f2c79a"; g.fillRect(x, y, w, h);
            g.fillStyle = "#e7834a";
            g.beginPath(); g.ellipse(x + w * 0.5, y + h * 0.58, w * 0.3, h * 0.2, 0, 0, Math.PI * 2); g.fill();
            g.beginPath(); g.arc(x + w * 0.32, y + h * 0.48, w * 0.14, 0, Math.PI * 2); g.fill();
            g.beginPath(); g.moveTo(x + w * 0.22, y + h * 0.4); g.lineTo(x + w * 0.25, y + h * 0.3); g.lineTo(x + w * 0.3, y + h * 0.38); g.fill();
            g.beginPath(); g.moveTo(x + w * 0.36, y + h * 0.37); g.lineTo(x + w * 0.42, y + h * 0.29); g.lineTo(x + w * 0.44, y + h * 0.4); g.fill();
            g.strokeStyle = "#e7834a"; g.lineWidth = w * 0.06; g.lineCap = "round";
            g.beginPath(); g.arc(x + w * 0.5, y + h * 0.62, w * 0.36, 0.2, 1.4); g.stroke();
            g.strokeStyle = "#c4602c"; g.lineWidth = 3;
            for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(x + w * (0.48 + i * 0.08), y + h * 0.42); g.lineTo(x + w * (0.5 + i * 0.08), y + h * 0.52); g.stroke(); }
          },
          // matcha from above
          (x, y, w, h) => {
            g.fillStyle = "#d9c3a5"; g.fillRect(x, y, w, h);
            g.fillStyle = "#fffaf0"; g.beginPath(); g.arc(x + w * 0.5, y + h * 0.5, w * 0.32, 0, Math.PI * 2); g.fill();
            g.fillStyle = "#7fae4f"; g.beginPath(); g.arc(x + w * 0.5, y + h * 0.5, w * 0.25, 0, Math.PI * 2); g.fill();
            g.strokeStyle = "rgba(240,255,220,0.8)"; g.lineWidth = 3;
            g.beginPath(); g.moveTo(x + w * 0.4, y + h * 0.45); g.bezierCurveTo(x + w * 0.55, y + h * 0.3, x + w * 0.6, y + h * 0.65, x + w * 0.45, y + h * 0.58); g.stroke();
            g.strokeStyle = "#fffaf0"; g.lineWidth = w * 0.07;
            g.beginPath(); g.arc(x + w * 0.86, y + h * 0.5, w * 0.08, -1.2, 1.2); g.stroke();
          },
          // red Miata
          (x, y, w, h) => {
            const sky = g.createLinearGradient(0, y, 0, y + h); sky.addColorStop(0, "#9fc3d9"); sky.addColorStop(1, "#f1d9b8");
            g.fillStyle = sky; g.fillRect(x, y, w, h);
            g.fillStyle = "#8a8378"; g.fillRect(x, y + h * 0.72, w, h * 0.28);
            g.fillStyle = "#c8282e";
            g.beginPath(); g.moveTo(x + w * 0.1, y + h * 0.66); g.lineTo(x + w * 0.2, y + h * 0.5); g.lineTo(x + w * 0.62, y + h * 0.48);
            g.lineTo(x + w * 0.9, y + h * 0.56); g.lineTo(x + w * 0.92, y + h * 0.68); g.closePath(); g.fill();
            g.fillStyle = "#2d2d2d";
            g.beginPath(); g.arc(x + w * 0.27, y + h * 0.69, w * 0.08, 0, Math.PI * 2); g.fill();
            g.beginPath(); g.arc(x + w * 0.76, y + h * 0.69, w * 0.08, 0, Math.PI * 2); g.fill();
            g.fillStyle = "#cfe4ee"; g.fillRect(x + w * 0.38, y + h * 0.44, w * 0.16, h * 0.05);
          },
          // sunset
          (x, y, w, h) => { g.save(); g.translate(x, y); paintSunset(g, w, h, 0.62); g.restore(); },
        ]
      : [
          // monstera-ish leaf shadow
          (x, y, w, h) => {
            g.fillStyle = "#cfcac0"; g.fillRect(x, y, w, h);
            g.fillStyle = "#4b4a46";
            g.beginPath(); g.ellipse(x + w * 0.5, y + h * 0.5, w * 0.28, h * 0.36, 0.5, 0, Math.PI * 2); g.fill();
            g.strokeStyle = "#cfcac0"; g.lineWidth = 5;
            g.beginPath(); g.moveTo(x + w * 0.3, y + h * 0.82); g.lineTo(x + w * 0.68, y + h * 0.2); g.stroke();
          },
          // laptop glow at night
          (x, y, w, h) => {
            g.fillStyle = "#262626"; g.fillRect(x, y, w, h);
            const gl = g.createRadialGradient(x + w * 0.5, y + h * 0.45, 4, x + w * 0.5, y + h * 0.45, w * 0.6);
            gl.addColorStop(0, "rgba(230,230,230,0.6)"); gl.addColorStop(1, "rgba(0,0,0,0)");
            g.fillStyle = gl; g.fillRect(x, y, w, h);
            g.fillStyle = "#e8e8e8"; g.fillRect(x + w * 0.25, y + h * 0.3, w * 0.5, h * 0.3);
            g.fillStyle = "#777"; g.fillRect(x + w * 0.18, y + h * 0.6, w * 0.64, h * 0.06);
          },
          // Rubik's cube
          (x, y, w, h) => {
            g.fillStyle = "#e3dfd6"; g.fillRect(x, y, w, h);
            const s = w * 0.11, ox = x + w * 0.5 - s * 1.5, oy = y + h * 0.5 - s * 1.5;
            const tones = ["#3a3a3a", "#8a8a8a", "#cfcfcf", "#5a5a5a", "#b0b0b0"];
            for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { g.fillStyle = tones[(i * 3 + j * 2) % 5]; g.fillRect(ox + i * s + 2, oy + j * s + 2, s - 4, s - 4); }
          },
          // night sky
          (x, y, w, h) => {
            g.fillStyle = "#1f1f22"; g.fillRect(x, y, w, h);
            g.fillStyle = "#f2f2f2"; g.beginPath(); g.arc(x + w * 0.66, y + h * 0.36, w * 0.12, 0, Math.PI * 2); g.fill();
            g.fillStyle = "#1f1f22"; g.beginPath(); g.arc(x + w * 0.72, y + h * 0.32, w * 0.11, 0, Math.PI * 2); g.fill();
            g.fillStyle = "#ddd";
            for (let i = 0; i < 18; i++) g.fillRect(x + Math.random() * w, y + Math.random() * h * 0.8, 2, 2);
          },
        ];
  scenes.forEach((paint, i) => {
    const x = pad, y = pad + i * (fh + pad), w = W - pad * 2;
    g.save();
    g.beginPath(); g.rect(x, y, w, fh); g.clip();
    paint(x, y, w, fh);
    if (variant === 1) {
      const img = g.getImageData(x, y, w, fh);
      for (let p = 0; p < img.data.length; p += 4) {
        const l = img.data[p] * 0.3 + img.data[p + 1] * 0.59 + img.data[p + 2] * 0.11;
        img.data[p] = img.data[p + 1] = img.data[p + 2] = l;
      }
      g.putImageData(img, x, y);
    } else {
      g.fillStyle = "rgba(255,170,90,0.1)"; g.fillRect(x, y, w, fh);
    }
    g.restore();
  });
  grain(g, W, H, 0.07);
  g.fillStyle = "#8a7b6a";
  g.font = "26px monospace";
  g.fillText(variant === 0 ? "10 · 31 · 26" : "photobooth", pad + 6, H - 28);
  return tex(c);
}

/** Lock screen: sunset wallpaper + Daniel Caesar now playing. */
export function createLockScreenTexture() {
  const W = 570, H = 1180;
  const { c, g } = canvas(W, H);
  g.fillStyle = "#000";
  g.fillRect(0, 0, W, H);
  g.save();
  roundRect(g, 0, 0, W, H, 70);
  g.clip();
  paintSunset(g, W, H, 0.58);
  const dim = g.createLinearGradient(0, 0, 0, H);
  dim.addColorStop(0, "rgba(0,0,0,0.15)");
  dim.addColorStop(0.5, "rgba(0,0,0,0)");
  dim.addColorStop(1, "rgba(0,0,0,0.35)");
  g.fillStyle = dim;
  g.fillRect(0, 0, W, H);
  // dynamic island
  g.fillStyle = "#000";
  roundRect(g, W / 2 - 80, 26, 160, 46, 23);
  g.fill();
  // date + time
  g.fillStyle = "rgba(255,255,255,0.92)";
  g.textAlign = "center";
  g.font = "600 30px -apple-system, system-ui, sans-serif";
  g.fillText("Saturday, October 31", W / 2, 150);
  g.font = "700 150px -apple-system, system-ui, sans-serif";
  g.fillText("4:47", W / 2, 300);
  // now playing widget
  const wx = 34, wy = H - 360, ww = W - 68, wh = 230;
  g.fillStyle = "rgba(40,24,40,0.55)";
  roundRect(g, wx, wy, ww, wh, 40);
  g.fill();
  const art = g.createLinearGradient(wx + 28, wy + 28, wx + 128, wy + 128);
  art.addColorStop(0, "#f0b27a");
  art.addColorStop(1, "#b9567a");
  g.fillStyle = art;
  roundRect(g, wx + 28, wy + 28, 100, 100, 16);
  g.fill();
  g.textAlign = "left";
  g.fillStyle = "#fff";
  g.font = "700 30px -apple-system, system-ui, sans-serif";
  g.fillText("Best Part (feat. H.E.R.)", wx + 150, wy + 70);
  g.fillStyle = "rgba(255,255,255,0.7)";
  g.font = "500 26px -apple-system, system-ui, sans-serif";
  g.fillText("Daniel Caesar", wx + 150, wy + 108);
  g.fillStyle = "rgba(255,255,255,0.3)";
  roundRect(g, wx + 28, wy + 152, ww - 56, 8, 4);
  g.fill();
  g.fillStyle = "#fff";
  roundRect(g, wx + 28, wy + 152, (ww - 56) * 0.42, 8, 4);
  g.fill();
  // controls
  g.fillStyle = "#fff";
  const cy = wy + 200, cx = W / 2;
  g.fillRect(cx - 12, cy - 16, 8, 32);
  g.fillRect(cx + 4, cy - 16, 8, 32);
  [-1, 1].forEach((d) => {
    for (let k = 0; k < 2; k++) {
      g.beginPath();
      const bx = cx + d * (110 + k * 22);
      g.moveTo(bx - d * 12, cy - 14);
      g.lineTo(bx + d * 10, cy);
      g.lineTo(bx - d * 12, cy + 14);
      g.fill();
    }
  });
  // flashlight / camera buttons + home bar
  g.fillStyle = "rgba(30,30,30,0.5)";
  g.beginPath(); g.arc(90, H - 90, 42, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.arc(W - 90, H - 90, 42, 0, Math.PI * 2); g.fill();
  g.fillStyle = "rgba(255,255,255,0.9)";
  roundRect(g, W / 2 - 90, H - 34, 180, 10, 5);
  g.fill();
  g.restore();
  return tex(c);
}

/** Trailing pothos: leaves on top of the pot plus vines spilling onto the desk. */
/** Golden pothos: heart-shaped leaves marbled with gold, a full crown and vines trailing over the desk. */
export function buildPothos(potTopZ = 0.45) {
  const group = new THREE.Group();
  // Pothos leaf: rounded lobes and a little notch where the stalk joins, tapering to a pointed tip
  const leaf = new THREE.Shape();
  leaf.moveTo(0, 0.1);
  leaf.bezierCurveTo(-0.12, -0.04, -0.46, -0.02, -0.46, 0.3);
  leaf.bezierCurveTo(-0.46, 0.6, -0.2, 0.82, 0, 1.0);
  leaf.bezierCurveTo(0.2, 0.82, 0.46, 0.6, 0.46, 0.3);
  leaf.bezierCurveTo(0.46, -0.02, 0.12, -0.04, 0, 0.1);
  const leafGeom = new THREE.ShapeGeometry(leaf, 10);
  // ShapeGeometry's UVs are the raw shape coordinates; stretch them over the 0..1 texture
  const uv = leafGeom.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) + 0.47) / 0.94, (uv.getY(i) + 0.05) / 1.06);

  // A few leaf textures: deep green with golden-yellow streaks fanning out from the midrib
  const leafTex = (seed: number) => {
    const { c, g } = canvas(128, 128);
    let r = seed * 9301 + 49297;
    const rnd = () => ((r = (r * 9301 + 49297) % 233280) / 233280);
    const base = g.createLinearGradient(0, 128, 0, 0);
    base.addColorStop(0, "#22521d");
    base.addColorStop(1, "#3a7a2a");
    g.fillStyle = base;
    g.fillRect(0, 0, 128, 128);
    const gold = 0.3 + rnd() * 0.6; // how variegated this leaf is
    g.lineCap = "round";
    // irregular golden streaks, roughly following the side veins
    for (let k = 0; k < 14; k++) {
      const side = rnd() > 0.5 ? 1 : -1;
      const x0 = 64 + side * rnd() * 14, y0 = 8 + rnd() * 104;
      const len = 10 + rnd() * 44, bend = (rnd() - 0.3) * 0.9;
      g.strokeStyle = `rgba(${222 + rnd() * 26},${190 + rnd() * 36},${60 + rnd() * 50},${gold * (0.3 + rnd() * 0.6)})`;
      g.lineWidth = 0.8 + rnd() * rnd() * 9 * gold;
      g.beginPath();
      g.moveTo(x0, y0);
      g.quadraticCurveTo(x0 + side * len * 0.55, y0 + len * bend, x0 + side * len, y0 + len * (0.25 + bend));
      g.stroke();
    }
    // marbled golden patches and fine speckles
    for (let k = 0; k < 4; k++) {
      const x = 28 + rnd() * 72, y = 14 + rnd() * 96, rad = 5 + rnd() * 20 * gold;
      const sp = g.createRadialGradient(x, y, 1, x, y, rad);
      sp.addColorStop(0, `rgba(236,212,92,${0.6 * gold})`);
      sp.addColorStop(1, "rgba(236,212,92,0)");
      g.fillStyle = sp;
      g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    }
    g.fillStyle = `rgba(240,220,110,${0.5 * gold})`;
    for (let k = 0; k < 40; k++) g.fillRect(rnd() * 128, rnd() * 128, 1 + rnd() * 2, 1 + rnd() * 2);
    // pale midrib
    g.strokeStyle = "rgba(214,224,150,0.85)";
    g.lineWidth = 2;
    g.beginPath(); g.moveTo(64, 8); g.lineTo(64, 126); g.stroke();
    const t = tex(c);
    t.anisotropy = 4;
    return t;
  };
  const leafMats = [1, 2, 3, 4, 5].map(
    (sd) => new THREE.MeshStandardMaterial({ map: leafTex(sd), roughness: 0.42, side: THREE.DoubleSide })
  );
  const vineMat = new THREE.MeshStandardMaterial({ color: 0x6e8a3a, roughness: 0.7 });

  let seed = 7;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const addLeaf = (x: number, y: number, z: number, rot: number, s: number) => {
    const m = new THREE.Mesh(leafGeom, leafMats[Math.floor(rand() * leafMats.length)]);
    m.position.set(x, y, z);
    m.rotation.z = rot;
    m.rotation.x = (rand() - 0.5) * 0.5;
    m.scale.setScalar(s);
    m.castShadow = true;
    group.add(m);
  };

  // full crown spilling over the rim of the pot
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2 + rand() * 0.3;
    const r = 0.1 + rand() * 0.5;
    addLeaf(Math.cos(a) * r * 0.6, Math.sin(a) * r * 0.6, potTopZ + 0.12 + rand() * 0.28, a - Math.PI / 2, 0.5 + rand() * 0.2);
  }
  // a few young leaves standing up in the middle, so the crown has no gap
  for (let i = 0; i < 5; i++) {
    const a = rand() * Math.PI * 2;
    addLeaf(Math.cos(a) * 0.12, Math.sin(a) * 0.12, potTopZ + 0.45 + rand() * 0.1, a - Math.PI / 2, 0.36 + rand() * 0.1);
  }

  // a few neat trailing vines that drape just past the pot
  const vines: [number, number][][] = [
    [[0.55, -0.4], [1.0, -0.95], [1.15, -1.6]],
    [[-0.5, -0.45], [-0.85, -1.05], [-0.85, -1.65]],
    [[0.6, 0.15], [1.2, 0.25], [1.6, 0.05]],
  ];
  vines.forEach((pts) => {
    const v3 = pts.map(([x, y], i) => {
      const t = i / (pts.length - 1);
      const z = THREE.MathUtils.lerp(potTopZ + 0.1, 0.06, Math.min(1, t * 1.6));
      return new THREE.Vector3(x, y, z);
    });
    const curve = new THREE.CatmullRomCurve3(v3);
    const vine = new THREE.Mesh(new THREE.TubeGeometry(curve, 48, 0.018, 6, false), vineMat);
    vine.castShadow = true;
    group.add(vine);
    const n = Math.round(curve.getLength() / 0.3);
    for (let k = 1; k <= n; k++) {
      const t = k / (n + 0.5);
      const p = curve.getPointAt(t);
      const tan = curve.getTangentAt(t);
      const side = k % 2 === 0 ? 1 : -1;
      const ang = Math.atan2(tan.y, tan.x) + side * 1.1 - Math.PI / 2;
      addLeaf(p.x + Math.cos(ang + Math.PI / 2) * 0.05, p.y + Math.sin(ang + Math.PI / 2) * 0.05, p.z + 0.02, ang, 0.3 + (1 - t) * 0.16);
    }
  });
  return group;
}

/**
 * Mushroom lamp: a glossy opal dome on a slim stem and a round foot, like the classic glass
 * mushroom table lamps. Seen from above it's mostly the dome. `glowMat` is the dome's material:
 * its emissive intensity is driven by the lamp switch, so the dome lights up warm when it's on.
 */
export function buildMushroomLamp() {
  const group = new THREE.Group();
  const glowMat = new THREE.MeshStandardMaterial({
    color: 0xf3ece0,
    roughness: 0.18,
    metalness: 0.0,
    emissive: new THREE.Color(0xffa757), // 2700 K warm white when switched on
    emissiveIntensity: 0,
  });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0xefe6d6, roughness: 0.2 });

  // round foot, slightly domed
  const foot = new THREE.Mesh(
    new THREE.LatheGeometry(
      [new THREE.Vector2(0, 0), new THREE.Vector2(0.62, 0), new THREE.Vector2(0.64, 0.05), new THREE.Vector2(0.5, 0.14), new THREE.Vector2(0.2, 0.2), new THREE.Vector2(0, 0.21)],
      48
    ).rotateX(Math.PI / 2),
    glassMat
  );
  foot.castShadow = true;
  foot.receiveShadow = true;
  group.add(foot);

  // slim stem, a little wider at the bottom
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.24, 0.8, 32).rotateX(Math.PI / 2), glassMat);
  stem.position.z = 0.58;
  stem.castShadow = true;
  group.add(stem);

  // the dome: a soft mushroom cap with a rounded rim curling under
  const cap = new THREE.Mesh(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.16, -0.02), new THREE.Vector2(0.75, 0.0), new THREE.Vector2(0.92, 0.06),
        new THREE.Vector2(0.98, 0.16), new THREE.Vector2(0.94, 0.3), new THREE.Vector2(0.8, 0.46),
        new THREE.Vector2(0.58, 0.58), new THREE.Vector2(0.3, 0.64), new THREE.Vector2(0, 0.66),
      ],
      64
    ).rotateX(Math.PI / 2),
    glowMat
  );
  cap.position.z = 0.96;
  cap.castShadow = true;
  group.add(cap);

  return { group, glowMat };
}

/** Mapúa student ID on a red lanyard. */
export function buildStudentId() {
  const group = new THREE.Group();
  const W = 600, H = 950;
  const { c, g } = canvas(W, H);
  g.fillStyle = "#fbfaf7";
  roundRect(g, 0, 0, W, H, 40);
  g.fill();
  g.fillStyle = "#b71c1c";
  roundRect(g, 0, 0, W, 210, 40);
  g.fill();
  g.fillRect(0, 150, W, 60);
  g.fillStyle = "#f6c445";
  g.fillRect(0, 205, W, 12);
  g.fillStyle = "#fff";
  g.textAlign = "center";
  g.font = "800 50px Georgia, serif";
  g.fillText("MAPÚA", W / 2, 105);
  g.font = "600 30px Georgia, serif";
  g.fillText("UNIVERSITY", W / 2, 150);
  // slot hole
  g.fillStyle = "#7f1212";
  roundRect(g, W / 2 - 60, 22, 120, 22, 11);
  g.fill();
  // photo box with a simple illustrated portrait
  g.fillStyle = "#e9e1d5";
  g.fillRect(W / 2 - 130, 260, 260, 300);
  g.fillStyle = "#3b2a22";
  g.beginPath(); g.ellipse(W / 2, 395, 95, 115, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#e2b48f";
  g.beginPath(); g.arc(W / 2, 390, 64, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#3b2a22";
  g.beginPath(); g.ellipse(W / 2, 342, 72, 34, 0, Math.PI, 0); g.fill();
  g.fillStyle = "#6d5b8f";
  g.beginPath(); g.ellipse(W / 2, 560, 120, 80, 0, Math.PI, 0); g.fill();
  // text
  g.fillStyle = "#1f1f1f";
  g.font = "800 40px -apple-system, system-ui, sans-serif";
  g.fillText("MYRIELLE ALEXCIS", W / 2, 628);
  g.fillText("JERUSALEM", W / 2, 676);
  g.fillStyle = "#555";
  g.font = "500 26px -apple-system, system-ui, sans-serif";
  g.fillText("School of Information Technology", W / 2, 724);
  g.fillStyle = "#b71c1c";
  roundRect(g, W / 2 - 90, 752, 180, 46, 23);
  g.fill();
  g.fillStyle = "#fff";
  g.font = "800 24px -apple-system, system-ui, sans-serif";
  g.fillText("STUDENT", W / 2, 784);
  g.fillStyle = "#222";
  for (let x = 120, i = 0; x < W - 120; x += 6 + (i % 3) * 3, i++) g.fillRect(x, 830, i % 4 === 0 ? 5 : 2, 70);
  grain(g, W, H, 0.03);

  const shape = new THREE.Shape();
  const w = 1.0, h = 1.58, r = 0.07;
  shape.moveTo(-w / 2 + r, -h / 2);
  shape.lineTo(w / 2 - r, -h / 2); shape.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
  shape.lineTo(w / 2, h / 2 - r); shape.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
  shape.lineTo(-w / 2 + r, h / 2); shape.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r);
  shape.lineTo(-w / 2, -h / 2 + r); shape.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
  const geom = new THREE.ShapeGeometry(shape);
  // map UVs from shape coords to 0..1
  const pos = geom.attributes.position as THREE.BufferAttribute;
  const uv = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    uv[i * 2] = (pos.getX(i) + w / 2) / w;
    uv[i * 2 + 1] = (pos.getY(i) + h / 2) / h;
  }
  geom.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  const card = new THREE.Mesh(geom, new THREE.MeshStandardMaterial({ map: tex(c), roughness: 0.35 }));
  card.position.z = 0.05;
  card.castShadow = true;
  card.receiveShadow = true;
  group.add(card);

  // clip + lanyard loop lying on the desk
  const clip = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.22, 0.04),
    new THREE.MeshStandardMaterial({ color: 0xc9ced6, metalness: 0.9, roughness: 0.25 })
  );
  clip.position.set(0, h / 2 + 0.08, 0.07);
  group.add(clip);
  const strapMat = new THREE.MeshStandardMaterial({ color: 0xb71c1c, roughness: 0.7 });
  const loop = new THREE.CatmullRomCurve3(
    [
      [0, 0.92], [0.45, 1.35], [1.1, 1.45], [1.6, 1.0], [1.7, 0.2], [1.45, -0.55], [0.95, -0.7], [0.75, -0.1], [0.4, 0.6], [0, 0.92],
    ].map(([x, y]) => new THREE.Vector3(x, y, 0.06))
  );
  const strap = new THREE.Mesh(new THREE.TubeGeometry(loop, 160, 0.05, 6, true), strapMat);
  strap.scale.z = 0.35; // flatten into a ribbon
  strap.castShadow = true;
  group.add(strap);
  return group;
}

/** iPhone 18 Pro Max lying face down: aluminum unibody, full-width camera plateau, Burgundy finish. */
export function buildIphone18ProMax(appleLogo: { body: THREE.Shape; leaf: THREE.Shape }, color = 0x4a1522) {
  const group = new THREE.Group();
  const W = 1.32, H = 2.78, R = 0.2, T = 0.09;
  const rounded = (w: number, h: number, r: number) => {
    const s = new THREE.Shape();
    s.moveTo(-w / 2 + r, -h / 2);
    s.lineTo(w / 2 - r, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
    s.lineTo(w / 2, h / 2 - r); s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
    s.lineTo(-w / 2 + r, h / 2); s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r);
    s.lineTo(-w / 2, -h / 2 + r); s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
    return s;
  };
  const alu = new THREE.MeshStandardMaterial({ color, metalness: 0.55, roughness: 0.38 });
  const aluLight = new THREE.MeshStandardMaterial({ color: new THREE.Color(color).multiplyScalar(1.45), metalness: 0.65, roughness: 0.22 });
  const glassDark = new THREE.MeshStandardMaterial({ color: 0x0b0b10, metalness: 0.2, roughness: 0.08 });
  const ring = new THREE.MeshStandardMaterial({ color: new THREE.Color(color).multiplyScalar(0.8), metalness: 0.9, roughness: 0.2 });

  // body (back faces +z = up, since the phone is lying face down)
  const body = new THREE.Mesh(
    new THREE.ExtrudeGeometry(rounded(W, H, R), { depth: T, bevelEnabled: true, bevelSegments: 4, bevelSize: 0.012, bevelThickness: 0.012 }),
    alu
  );
  body.position.z = -T / 2;
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  // full-width camera plateau across the top
  const plateauH = 0.7;
  const plateau = new THREE.Mesh(
    new THREE.ExtrudeGeometry(rounded(W - 0.12, plateauH, 0.16), { depth: 0.06, bevelEnabled: true, bevelSegments: 4, bevelSize: 0.022, bevelThickness: 0.022 }),
    aluLight
  );
  const plateauY = H / 2 - 0.06 - plateauH / 2;
  plateau.position.set(0, plateauY, T / 2);
  plateau.castShadow = true;
  group.add(plateau);
  const topZ = T / 2 + 0.085;

  // triple lens cluster on the left (triangle)
  const lens = (x: number, y: number) => {
    const outer = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.135, 0.05, 32).rotateX(Math.PI / 2), ring);
    outer.position.set(x, y, topZ + 0.02);
    outer.castShadow = true;
    group.add(outer);
    const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.105, 0.052, 32).rotateX(Math.PI / 2), glassDark);
    glass.position.set(x, y, topZ + 0.022);
    group.add(glass);
    const glint = new THREE.Mesh(new THREE.CircleGeometry(0.03, 16), new THREE.MeshBasicMaterial({ color: 0x6a6f9a, transparent: true, opacity: 0.7 }));
    glint.position.set(x - 0.03, y + 0.03, topZ + 0.05);
    group.add(glint);
  };
  const lx = -W / 2 + 0.24, ly = plateauY;
  lens(lx, ly + 0.165);
  lens(lx, ly - 0.165);
  lens(lx + 0.29, ly);

  // flash, LiDAR and mic on the right of the plateau
  const flash = new THREE.Mesh(new THREE.CircleGeometry(0.06, 24), new THREE.MeshStandardMaterial({ color: 0xf6eedc, roughness: 0.3, emissive: 0x332a1a }));
  flash.position.set(W / 2 - 0.22, ly + 0.14, topZ + 0.001);
  group.add(flash);
  const lidar = new THREE.Mesh(new THREE.CircleGeometry(0.055, 24), glassDark);
  lidar.position.set(W / 2 - 0.22, ly - 0.12, topZ + 0.001);
  group.add(lidar);
  const mic = new THREE.Mesh(new THREE.CircleGeometry(0.014, 12), glassDark);
  mic.position.set(W / 2 - 0.36, ly + 0.02, topZ + 0.001);
  group.add(mic);

  // Apple logo, centred on the lower back
  const logo = new THREE.Mesh(
    new THREE.ExtrudeGeometry([appleLogo.body, appleLogo.leaf], { depth: 0.004, bevelEnabled: false }).center(),
    new THREE.MeshStandardMaterial({ color: new THREE.Color(color).multiplyScalar(1.35), metalness: 0.9, roughness: 0.18 })
  );
  // size the logo to ~0.32 units wide regardless of the source shape's scale
  logo.geometry.computeBoundingBox();
  const lb = logo.geometry.boundingBox!;
  logo.scale.setScalar(0.32 / Math.max(0.001, lb.max.x - lb.min.x));
  logo.position.set(0, -0.2, T / 2 + 0.014);
  group.add(logo);

  // side buttons peeking out (camera control on the right, volume on the left when face down)
  const btn = new THREE.MeshStandardMaterial({ color: new THREE.Color(color).multiplyScalar(0.9), metalness: 0.7, roughness: 0.3 });
  [[-W / 2 - 0.012, 0.65, 0.22], [-W / 2 - 0.012, 0.3, 0.22], [W / 2 + 0.012, 0.55, 0.32], [W / 2 + 0.012, -0.25, 0.2]].forEach(([x, y, h]) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.02, h, 0.035), btn);
    b.position.set(x, y, 0);
    group.add(b);
  });
  return group;
}
