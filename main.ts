// Deterministic Node 22 entrypoint for make.fun news-image-20261206 (standard library only).
// Reads the pre-rendered 1024x1024 broadsheet image ./entry.png, validates PNG chunk structure,
// CRC-32 checksums, dimensions, and byte limits, then writes /output/entry.png.

import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const MAX_BYTES = 1_048_576;
const MAX_WIDTH = 1024;
const MAX_HEIGHT = 1024;
const EXPECTED_SHA256 = '485d2c4771ffd217ca4d33b069f31505a660163c1a34e45abe12c03143034720';
const PNG_SIGNATURE = Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

function buildCrcTable(): Uint32Array {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i += 1) {
    let c = i;
    for (let k = 0; k < 8; k += 1) {
      c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
}

const CRC_TABLE = buildCrcTable();

function crc32(buf: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i += 1) {
    c = CRC_TABLE[(c ^ buf[i]!) & 0xff]! ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function readU32BE(buf: Uint8Array, offset: number): number {
  return (
    ((buf[offset]! << 24) |
      (buf[offset + 1]! << 16) |
      (buf[offset + 2]! << 8) |
      buf[offset + 3]!) >>>
    0
  );
}

interface PngAudit {
  width: number;
  height: number;
  bitDepth: number;
  colorType: number;
  bytes: number;
  chunks: number;
  sha256: string;
}

function validatePng(data: Uint8Array): PngAudit {
  if (data.length === 0 || data.length > MAX_BYTES) {
    throw new Error(`PNG size ${data.length} bytes exceeds allowed cap (${MAX_BYTES})`);
  }
  if (data.length < 33) {
    throw new Error('PNG file is truncated before header');
  }
  for (let i = 0; i < PNG_SIGNATURE.length; i += 1) {
    if (data[i] !== PNG_SIGNATURE[i]) {
      throw new Error('Invalid PNG signature bytes');
    }
  }

  let offset = 8;
  let width = 0;
  let height = 0;
  let bitDepth = 0;
  let colorType = 0;
  let sawIhdr = false;
  let sawIdat = false;
  let sawIend = false;
  let chunks = 0;

  while (offset + 12 <= data.length) {
    const length = readU32BE(data, offset);
    const typeStart = offset + 4;
    const dataStart = offset + 8;
    const crcStart = dataStart + length;
    if (crcStart + 4 > data.length) {
      throw new Error(`Truncated PNG chunk at offset ${offset}`);
    }

    const type = String.fromCharCode(
      data[typeStart]!,
      data[typeStart + 1]!,
      data[typeStart + 2]!,
      data[typeStart + 3]!,
    );
    const expectedCrc = readU32BE(data, crcStart);
    const actualCrc = crc32(data.subarray(typeStart, crcStart));
    if (actualCrc !== expectedCrc) {
      throw new Error(`CRC mismatch in chunk ${type} at offset ${offset}`);
    }

    if (chunks === 0) {
      if (type !== 'IHDR' || length !== 13) {
        throw new Error('First PNG chunk must be a 13-byte IHDR');
      }
      width = readU32BE(data, dataStart);
      height = readU32BE(data, dataStart + 4);
      bitDepth = data[dataStart + 8]!;
      colorType = data[dataStart + 9]!;
      if (bitDepth !== 8 || (colorType !== 2 && colorType !== 3 && colorType !== 6)) {
        throw new Error(`Unsupported PNG bitDepth=${bitDepth} colorType=${colorType}`);
      }
      sawIhdr = true;
    } else if (type === 'IDAT') {
      sawIdat = true;
    } else if (type === 'IEND') {
      if (length !== 0) {
        throw new Error('IEND chunk must have zero length');
      }
      sawIend = true;
      offset = crcStart + 4;
      chunks += 1;
      break;
    }

    offset = crcStart + 4;
    chunks += 1;
  }

  if (!sawIhdr || !sawIdat || !sawIend) {
    throw new Error('Incomplete PNG stream: missing required IHDR/IDAT/IEND chunks');
  }
  if (offset !== data.length) {
    throw new Error(`Unexpected trailing bytes after IEND (${data.length - offset} bytes)`);
  }
  if (width < 1 || height < 1 || width > MAX_WIDTH || height > MAX_HEIGHT) {
    throw new Error(`PNG dimensions ${width}x${height} exceed ${MAX_WIDTH}x${MAX_HEIGHT}`);
  }

  const sha256 = createHash('sha256').update(data).digest('hex');
  if (sha256 !== EXPECTED_SHA256) {
    throw new Error(`Unexpected entry.png digest ${sha256} (expected ${EXPECTED_SHA256})`);
  }

  return { width, height, bitDepth, colorType, bytes: data.length, chunks, sha256 };
}

function main(): void {
  const sourceUrl = new URL('./entry.png', import.meta.url);
  const bytes = readFileSync(sourceUrl);
  const audit = validatePng(bytes);

  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
  mkdirSync(outDir, { recursive: true });
  const destPath = join(outDir, 'entry.png');
  writeFileSync(destPath, bytes);

  if (process.env.MAKEFUN_VERBOSE === '1') {
    console.error(
      `Wrote ${destPath} (${audit.width}x${audit.height}, ${audit.bytes} bytes, ${audit.chunks} chunks, sha256=${audit.sha256})`,
    );
  }
}

main();
