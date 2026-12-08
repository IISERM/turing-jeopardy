/**
 * Pure TypeScript ISO/IEC 18004 QR Code matrix generator (Byte mode, EC Level M, Versions 1–10).
 * Zero external dependencies — works completely offline for local LAN buzzer URLs.
 */

interface VersionSpec {
  totalCodewords: number;
  ecPerBlock: number;
  g1Blocks: number;
  g1Data: number;
  g2Blocks: number;
  g2Data: number;
  alignCoords: number[];
}

// ISO/IEC 18004 Table 9 — Error Correction Level M (00), Versions 1..10
const VERSION_SPECS: Record<number, VersionSpec> = {
  1: { totalCodewords: 26, ecPerBlock: 10, g1Blocks: 1, g1Data: 16, g2Blocks: 0, g2Data: 0, alignCoords: [] },
  2: { totalCodewords: 44, ecPerBlock: 16, g1Blocks: 1, g1Data: 28, g2Blocks: 0, g2Data: 0, alignCoords: [6, 18] },
  3: { totalCodewords: 70, ecPerBlock: 26, g1Blocks: 1, g1Data: 44, g2Blocks: 0, g2Data: 0, alignCoords: [6, 22] },
  4: { totalCodewords: 100, ecPerBlock: 18, g1Blocks: 2, g1Data: 32, g2Blocks: 0, g2Data: 0, alignCoords: [6, 26] },
  5: { totalCodewords: 134, ecPerBlock: 24, g1Blocks: 2, g1Data: 43, g2Blocks: 0, g2Data: 0, alignCoords: [6, 30] },
  6: { totalCodewords: 172, ecPerBlock: 16, g1Blocks: 4, g1Data: 27, g2Blocks: 0, g2Data: 0, alignCoords: [6, 34] },
  7: { totalCodewords: 196, ecPerBlock: 18, g1Blocks: 4, g1Data: 31, g2Blocks: 0, g2Data: 0, alignCoords: [6, 22, 38] },
  8: { totalCodewords: 242, ecPerBlock: 22, g1Blocks: 2, g1Data: 38, g2Blocks: 2, g2Data: 39, alignCoords: [6, 24, 42] },
  9: { totalCodewords: 292, ecPerBlock: 22, g1Blocks: 3, g1Data: 36, g2Blocks: 2, g2Data: 37, alignCoords: [6, 26, 46] },
  10: { totalCodewords: 346, ecPerBlock: 26, g1Blocks: 4, g1Data: 43, g2Blocks: 1, g2Data: 44, alignCoords: [6, 28, 50] },
};

const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);

(() => {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) {
    GF_EXP[i] = GF_EXP[i - 255];
  }
})();

function gfMul(a: number, b: number): number {
  if (a === 0 || b === 0) return 0;
  return GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

function rsGeneratorPoly(degree: number): Uint8Array {
  let poly = new Uint8Array([1]);
  for (let i = 0; i < degree; i++) {
    const next = new Uint8Array(poly.length + 1);
    const factor = GF_EXP[i];
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], factor);
    }
    poly = next;
  }
  return poly;
}

function rsComputeEc(data: Uint8Array, ecCount: number): Uint8Array {
  const gen = rsGeneratorPoly(ecCount);
  const msg = new Uint8Array(data.length + ecCount);
  msg.set(data, 0);
  for (let i = 0; i < data.length; i++) {
    const coeff = msg[i];
    if (coeff !== 0) {
      for (let j = 0; j < gen.length; j++) {
        msg[i + j] ^= gfMul(gen[j], coeff);
      }
    }
  }
  return msg.slice(data.length);
}

function pushBits(bits: number[], value: number, count: number): void {
  for (let i = count - 1; i >= 0; i--) {
    bits.push((value >>> i) & 1);
  }
}

function selectVersion(byteLength: number): number {
  for (let v = 1; v <= 10; v++) {
    const spec = VERSION_SPECS[v];
    const dataCap = spec.g1Blocks * spec.g1Data + spec.g2Blocks * spec.g2Data;
    const headerBits = 4 + (v >= 10 ? 16 : 8);
    if (headerBits + byteLength * 8 <= dataCap * 8) {
      return v;
    }
  }
  throw new Error('QR payload exceeds supported Version 10 capacity');
}

function encodeCodewords(bytes: Uint8Array, version: number): Uint8Array {
  const spec = VERSION_SPECS[version];
  const dataCap = spec.g1Blocks * spec.g1Data + spec.g2Blocks * spec.g2Data;
  const maxDataBits = dataCap * 8;
  const bits: number[] = [];

  pushBits(bits, 0b0100, 4); // Byte mode
  pushBits(bits, bytes.length, version >= 10 ? 16 : 8);
  for (const b of bytes) pushBits(bits, b, 8);

  const terminatorLen = Math.min(4, maxDataBits - bits.length);
  for (let i = 0; i < terminatorLen; i++) bits.push(0);
  while (bits.length % 8 !== 0) bits.push(0);

  const dataBytes = new Uint8Array(dataCap);
  for (let i = 0; i < bits.length; i += 8) {
    let val = 0;
    for (let j = 0; j < 8; j++) val = (val << 1) | bits[i + j];
    dataBytes[i / 8] = val;
  }

  let padIdx = bits.length / 8;
  let toggle = true;
  while (padIdx < dataCap) {
    dataBytes[padIdx++] = toggle ? 0xec : 0x11;
    toggle = !toggle;
  }

  const dataBlocks: Uint8Array[] = [];
  const ecBlocks: Uint8Array[] = [];
  let offset = 0;
  for (let i = 0; i < spec.g1Blocks; i++) {
    const block = dataBytes.slice(offset, offset + spec.g1Data);
    dataBlocks.push(block);
    ecBlocks.push(rsComputeEc(block, spec.ecPerBlock));
    offset += spec.g1Data;
  }
  for (let i = 0; i < spec.g2Blocks; i++) {
    const block = dataBytes.slice(offset, offset + spec.g2Data);
    dataBlocks.push(block);
    ecBlocks.push(rsComputeEc(block, spec.ecPerBlock));
    offset += spec.g2Data;
  }

  const result = new Uint8Array(spec.totalCodewords);
  let out = 0;
  const maxBlockLen = Math.max(spec.g1Data, spec.g2Data);
  for (let col = 0; col < maxBlockLen; col++) {
    for (const block of dataBlocks) {
      if (col < block.length) result[out++] = block[col];
    }
  }
  for (let col = 0; col < spec.ecPerBlock; col++) {
    for (const block of ecBlocks) {
      result[out++] = block[col];
    }
  }
  return result;
}

function drawFinder(modules: boolean[][], isFunc: boolean[][], row: number, col: number): void {
  const size = modules.length;
  for (let dr = -1; dr <= 7; dr++) {
    for (let dc = -1; dc <= 7; dc++) {
      const r = row + dr;
      const c = col + dc;
      if (r < 0 || r >= size || c < 0 || c >= size) continue;
      const inOuter = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
      const isBorder = dr === 0 || dr === 6 || dc === 0 || dc === 6;
      const isCenter = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
      modules[r][c] = inOuter && (isBorder || isCenter);
      isFunc[r][c] = true;
    }
  }
}

function drawAlignment(modules: boolean[][], isFunc: boolean[][], row: number, col: number): void {
  for (let dr = -2; dr <= 2; dr++) {
    for (let dc = -2; dc <= 2; dc++) {
      const dist = Math.max(Math.abs(dr), Math.abs(dc));
      modules[row + dr][col + dc] = dist !== 1;
      isFunc[row + dr][col + dc] = true;
    }
  }
}

function computeFormatBits(mask: number): number {
  const data = (0b00 << 3) | mask; // EC Level M = 00
  let rem = data << 10;
  for (let i = 4; i >= 0; i--) {
    if (rem & (1 << (i + 10))) {
      rem ^= 0x537 << i;
    }
  }
  return ((data << 10) | rem) ^ 0x5412;
}

function computeVersionBits(version: number): number {
  let rem = version << 12;
  for (let i = 5; i >= 0; i--) {
    if (rem & (1 << (i + 12))) {
      rem ^= 0x1f25 << i;
    }
  }
  return (version << 12) | rem;
}

function applyFormatAndVersion(modules: boolean[][], version: number, mask: number): void {
  const size = modules.length;
  const fmt = computeFormatBits(mask);

  for (let i = 0; i <= 5; i++) {
    const bit = ((fmt >>> (14 - i)) & 1) === 1;
    modules[8][i] = bit;
    modules[size - 1 - i][8] = bit;
  }
  modules[8][7] = ((fmt >>> 8) & 1) === 1;
  modules[size - 7][8] = ((fmt >>> 8) & 1) === 1;
  modules[8][8] = ((fmt >>> 7) & 1) === 1;
  modules[8][size - 8] = ((fmt >>> 7) & 1) === 1;
  modules[7][8] = ((fmt >>> 6) & 1) === 1;
  modules[8][size - 7] = ((fmt >>> 6) & 1) === 1;

  for (let i = 0; i <= 5; i++) {
    const bit = ((fmt >>> (5 - i)) & 1) === 1;
    modules[5 - i][8] = bit;
    modules[8][size - 6 + i] = bit;
  }

  if (version >= 7) {
    const ver = computeVersionBits(version);
    for (let i = 0; i < 18; i++) {
      const bit = ((ver >>> i) & 1) === 1;
      const a = Math.floor(i / 3);
      const b = size - 11 + (i % 3);
      modules[a][b] = bit;
      modules[b][a] = bit;
    }
  }
}

function maskMatches(mask: number, r: number, c: number): boolean {
  switch (mask) {
    case 0: return (r + c) % 2 === 0;
    case 1: return r % 2 === 0;
    case 2: return c % 3 === 0;
    case 3: return (r + c) % 3 === 0;
    case 4: return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
    case 5: return ((r * c) % 2 + (r * c) % 3) === 0;
    case 6: return (((r * c) % 2 + (r * c) % 3) % 2) === 0;
    case 7: return (((r + c) % 2 + (r * c) % 3) % 2) === 0;
    default: return false;
  }
}

function scorePenalty(modules: boolean[][]): number {
  const size = modules.length;
  let penalty = 0;

  // N1: 5+ consecutive same-color modules in row/col
  for (let r = 0; r < size; r++) {
    let runColor = modules[r][0];
    let runLen = 1;
    for (let c = 1; c < size; c++) {
      if (modules[r][c] === runColor) {
        runLen++;
      } else {
        if (runLen >= 5) penalty += 3 + (runLen - 5);
        runColor = modules[r][c];
        runLen = 1;
      }
    }
    if (runLen >= 5) penalty += 3 + (runLen - 5);
  }
  for (let c = 0; c < size; c++) {
    let runColor = modules[0][c];
    let runLen = 1;
    for (let r = 1; r < size; r++) {
      if (modules[r][c] === runColor) {
        runLen++;
      } else {
        if (runLen >= 5) penalty += 3 + (runLen - 5);
        runColor = modules[r][c];
        runLen = 1;
      }
    }
    if (runLen >= 5) penalty += 3 + (runLen - 5);
  }

  // N2: 2x2 blocks
  for (let r = 0; r < size - 1; r++) {
    for (let c = 0; c < size - 1; c++) {
      const v = modules[r][c];
      if (v === modules[r][c + 1] && v === modules[r + 1][c] && v === modules[r + 1][c + 1]) {
        penalty += 3;
      }
    }
  }

  // N3: 1:1:3:1:1 finder-like patterns
  const matchFinderLike = (line: boolean[], start: number): boolean => {
    const p = [true, false, true, true, true, false, true];
    for (let i = 0; i < 7; i++) {
      if (line[start + i] !== p[i]) return false;
    }
    const leftLight = start >= 4 && !line[start - 1] && !line[start - 2] && !line[start - 3] && !line[start - 4];
    const rightLight = start + 10 < line.length && !line[start + 7] && !line[start + 8] && !line[start + 9] && !line[start + 10];
    return leftLight || rightLight;
  };
  for (let r = 0; r < size; r++) {
    for (let c = 0; c <= size - 7; c++) {
      if (matchFinderLike(modules[r], c)) penalty += 40;
    }
  }
  for (let c = 0; c < size; c++) {
    const colLine = modules.map((row) => row[c]);
    for (let r = 0; r <= size - 7; r++) {
      if (matchFinderLike(colLine, r)) penalty += 40;
    }
  }

  // N4: dark module balance
  let dark = 0;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (modules[r][c]) dark++;
    }
  }
  const pct = (dark * 100) / (size * size);
  const k = Math.min(Math.abs(Math.floor(pct / 5) * 5 - 50), Math.abs(Math.ceil(pct / 5) * 5 - 50));
  penalty += (k / 5) * 10;

  return penalty;
}

/** Generate a boolean QR matrix (true = dark module) for any UTF-8 text. */
export function generateQrMatrix(text: string): boolean[][] {
  const bytes = new TextEncoder().encode(text);
  const version = selectVersion(bytes.length);
  const size = 17 + 4 * version;
  const spec = VERSION_SPECS[version];

  const base: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false));
  const isFunc: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false));

  drawFinder(base, isFunc, 0, 0);
  drawFinder(base, isFunc, 0, size - 7);
  drawFinder(base, isFunc, size - 7, 0);

  for (const r of spec.alignCoords) {
    for (const c of spec.alignCoords) {
      const overlapsFinder =
        (r <= 8 && c <= 8) || (r <= 8 && c >= size - 9) || (r >= size - 9 && c <= 8);
      if (!overlapsFinder) drawAlignment(base, isFunc, r, c);
    }
  }

  for (let i = 8; i < size - 8; i++) {
    const dark = i % 2 === 0;
    base[6][i] = dark;
    isFunc[6][i] = true;
    base[i][6] = dark;
    isFunc[i][6] = true;
  }

  base[4 * version + 9][8] = true;
  isFunc[4 * version + 9][8] = true;

  // Reserve format info cells
  for (let i = 0; i <= 8; i++) {
    isFunc[8][i] = true;
    isFunc[i][8] = true;
  }
  for (let i = size - 8; i < size; i++) isFunc[8][i] = true;
  for (let i = size - 7; i < size; i++) isFunc[i][8] = true;

  // Reserve version info cells
  if (version >= 7) {
    for (let a = 0; a < 6; a++) {
      for (let b = size - 11; b < size - 8; b++) {
        isFunc[a][b] = true;
        isFunc[b][a] = true;
      }
    }
  }

  // Place data + EC bits
  const codewords = encodeCodewords(bytes, version);
  let bitIdx = 0;
  const totalBits = codewords.length * 8;
  let upward = true;
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let step = 0; step < size; step++) {
      const r = upward ? size - 1 - step : step;
      for (let offset = 0; offset < 2; offset++) {
        const c = right - offset;
        if (!isFunc[r][c]) {
          if (bitIdx < totalBits) {
            const byte = codewords[bitIdx >>> 3];
            base[r][c] = ((byte >>> (7 - (bitIdx & 7))) & 1) === 1;
            bitIdx++;
          } else {
            base[r][c] = false;
          }
        }
      }
    }
    upward = !upward;
  }

  // Pick optimal mask pattern
  let bestMask = 0;
  let bestScore = Infinity;
  let bestMatrix = base;
  for (let mask = 0; mask < 8; mask++) {
    const candidate = base.map((row, r) =>
      row.map((val, c) => (!isFunc[r][c] && maskMatches(mask, r, c) ? !val : val))
    );
    applyFormatAndVersion(candidate, version, mask);
    const penalty = scorePenalty(candidate);
    if (penalty < bestScore) {
      bestScore = penalty;
      bestMask = mask;
      bestMatrix = candidate;
    }
  }
  void bestMask;
  return bestMatrix;
}
