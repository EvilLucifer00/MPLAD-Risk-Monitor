import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const TARGET_FILE = path.resolve(
  import.meta.dirname,
  '../public/data/india_constituencies_simplified.geojson'
);

const EPSILON = 0.0045;
const PRESERVE_SMALL_RING_AREA = 0.015;
const PRESERVE_MIN_RING_VERTS = 20;

function keyPt(p) {
  return `${p[0]},${p[1]}`;
}

function ringArea(ring) {
  let a = 0;
  for (let i = 0; i < ring.length - 1; i += 1) {
    a += ring[i][0] * ring[i + 1][1] - ring[i + 1][0] * ring[i][1];
  }
  return Math.abs(a) / 2;
}

function perpDist(p, a, b) {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  if (dx === 0 && dy === 0) return Math.hypot(p[0] - a[0], p[1] - a[1]);
  const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(p[0] - (a[0] + t * dx), p[1] - (a[1] + t * dy));
}

function rdp(pts, eps) {
  if (pts.length <= 2) return pts;
  let maxD = 0;
  let idx = 0;
  for (let i = 1; i < pts.length - 1; i += 1) {
    const d = perpDist(pts[i], pts[0], pts[pts.length - 1]);
    if (d > maxD) {
      maxD = d;
      idx = i;
    }
  }
  if (maxD > eps) {
    const left = rdp(pts.slice(0, idx + 1), eps);
    const right = rdp(pts.slice(idx), eps);
    return left.slice(0, -1).concat(right);
  }
  return [pts[0], pts[pts.length - 1]];
}

export function optimizeConstituencyGeoJson(inputData, { eps = EPSILON } = {}) {
  const edgeCount = new Map();
  const ptNeighbors = new Map();

  function addEdge(a, b) {
    const ka = keyPt(a);
    const kb = keyPt(b);
    if (ka === kb) return;
    const ek = ka < kb ? `${ka}|${kb}` : `${kb}|${ka}`;
    edgeCount.set(ek, (edgeCount.get(ek) || 0) + 1);
    if (!ptNeighbors.has(ka)) ptNeighbors.set(ka, new Set());
    if (!ptNeighbors.has(kb)) ptNeighbors.set(kb, new Set());
    ptNeighbors.get(ka).add(kb);
    ptNeighbors.get(kb).add(ka);
  }

  for (const f of inputData.features) {
    const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
    for (const poly of polys) {
      for (const ring of poly) {
        for (let i = 0; i < ring.length - 1; i += 1) {
          addEdge(ring[i], ring[i + 1]);
        }
      }
    }
  }

  const isJunction = new Set();
  for (const [k, nbrs] of ptNeighbors.entries()) {
    if (nbrs.size !== 2) isJunction.add(k);
  }

  for (const f of inputData.features) {
    const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
    for (const poly of polys) {
      for (const ring of poly) {
        const n = ring.length - 1;
        for (let i = 0; i < n; i += 1) {
          const kPrev = keyPt(ring[(i - 1 + n) % n]);
          const kCurr = keyPt(ring[i]);
          const kNext = keyPt(ring[(i + 1) % n]);
          const ek1 = kPrev < kCurr ? `${kPrev}|${kCurr}` : `${kCurr}|${kPrev}`;
          const ek2 = kCurr < kNext ? `${kCurr}|${kNext}` : `${kNext}|${kCurr}`;
          if ((edgeCount.get(ek1) || 0) !== (edgeCount.get(ek2) || 0)) {
            isJunction.add(kCurr);
          }
        }
      }
    }
  }

  const arcCache = new Map();
  function simplifyArc(arcPts) {
    if (arcPts.length <= 2) return arcPts;
    const fwdKey = `${keyPt(arcPts[0])}>${keyPt(arcPts[arcPts.length - 1])}:${arcPts.length}:${keyPt(arcPts[1])}`;
    const revPts = [...arcPts].reverse();
    const revKey = `${keyPt(revPts[0])}>${keyPt(revPts[revPts.length - 1])}:${revPts.length}:${keyPt(revPts[1])}`;

    if (arcCache.has(fwdKey)) return arcCache.get(fwdKey);
    if (arcCache.has(revKey)) return [...arcCache.get(revKey)].reverse();

    const forwardLess = fwdKey <= revKey;
    const simp = rdp(forwardLess ? arcPts : revPts, eps);
    if (forwardLess) {
      arcCache.set(fwdKey, simp);
      return simp;
    }
    arcCache.set(revKey, simp);
    return [...simp].reverse();
  }

  function simplifyRing(ring) {
    const clean = [];
    for (const pt of ring) {
      if (clean.length === 0 || pt[0] !== clean[clean.length - 1][0] || pt[1] !== clean[clean.length - 1][1]) {
        clean.push(pt);
      }
    }
    if (clean.length < 4) return clean;
    if (clean[0][0] !== clean[clean.length - 1][0] || clean[0][1] !== clean[clean.length - 1][1]) {
      clean.push(clean[0]);
    }

    const origArea = ringArea(clean);
    if (origArea < PRESERVE_SMALL_RING_AREA || clean.length <= PRESERVE_MIN_RING_VERTS) {
      return clean;
    }

    const open = clean.slice(0, -1);
    const jIdx = open.findIndex((p) => isJunction.has(keyPt(p)));
    let out;

    if (jIdx === -1) {
      out = rdp(clean, eps);
    } else {
      const rot = [...open.slice(jIdx), ...open.slice(0, jIdx), open[jIdx]];
      out = [];
      let start = 0;
      for (let i = 1; i < rot.length; i += 1) {
        if (i === rot.length - 1 || isJunction.has(keyPt(rot[i]))) {
          const simpSeg = simplifyArc(rot.slice(start, i + 1));
          if (out.length === 0) out.push(...simpSeg);
          else out.push(...simpSeg.slice(1));
          start = i;
        }
      }
    }

    if (out.length < 4) return clean;
    if (out[0][0] !== out[out.length - 1][0] || out[0][1] !== out[out.length - 1][1]) {
      out.push(out[0]);
    }
    return out;
  }

  return {
    type: 'FeatureCollection',
    features: inputData.features.map((f) => ({
      type: 'Feature',
      properties: {
        pc_id: f.properties.pc_id,
        pc_name: f.properties.pc_name,
        st_name: f.properties.st_name,
      },
      geometry:
        f.geometry.type === 'Polygon'
          ? { type: 'Polygon', coordinates: f.geometry.coordinates.map(simplifyRing) }
          : {
              type: 'MultiPolygon',
              coordinates: f.geometry.coordinates.map((poly) => poly.map(simplifyRing)),
            },
    })),
  };
}

if (import.meta.url === `file:///${process.argv[1].replace(/\\/g, '/')}` || process.argv.includes('--apply')) {
  const origRaw = fs.readFileSync(TARGET_FILE);
  const origData = JSON.parse(origRaw.toString('utf8'));
  const optimized = optimizeConstituencyGeoJson(origData);

  // Validation before writing
  if (optimized.features.length !== 543) {
    throw new Error(`Expected 543 features, got ${optimized.features.length}`);
  }
  const seenIds = new Set();
  let newVerts = 0;
  let origVerts = 0;
  const countVerts = (g) => {
    const polys = g.type === 'Polygon' ? [g.coordinates] : g.coordinates;
    let total = 0;
    for (const p of polys) {
      for (const r of p) {
        if (r.length < 4) throw new Error('Degenerate ring detected');
        total += r.length;
      }
    }
    return total;
  };
  for (let i = 0; i < optimized.features.length; i += 1) {
    const f = optimized.features[i];
    if (!f.properties.pc_id || !f.properties.pc_name || !f.properties.st_name) {
      throw new Error(`Missing required property at index ${i}`);
    }
    seenIds.add(f.properties.pc_id);
    origVerts += countVerts(origData.features[i].geometry);
    newVerts += countVerts(f.geometry);
  }
  if (seenIds.size !== 543) throw new Error(`Expected 543 unique IDs, got ${seenIds.size}`);

  const outStr = JSON.stringify(optimized);
  const outBuf = Buffer.from(outStr, 'utf8');
  fs.writeFileSync(TARGET_FILE, outBuf);

  console.log(
    JSON.stringify(
      {
        originalRawBytes: origRaw.length,
        originalGzipBytes: zlib.gzipSync(origRaw, { level: 9 }).length,
        originalBrotliBytes: zlib.brotliCompressSync(origRaw).length,
        optimizedRawBytes: outBuf.length,
        optimizedGzipBytes: zlib.gzipSync(outBuf, { level: 9 }).length,
        optimizedBrotliBytes: zlib.brotliCompressSync(outBuf).length,
        originalCoords: origVerts,
        optimizedCoords: newVerts,
        featureCount: optimized.features.length,
        uniqueIds: seenIds.size,
      },
      null,
      2
    )
  );
}
