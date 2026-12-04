import { LocatorError } from '../../domain/locator';

const crcTable = Array.from({ length: 256 }, (_, value) => {
  for (let bit = 0; bit < 8; bit++) value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1;
  return value >>> 0;
});
function crc(bytes: Uint8Array) {
  let value = 0xffffffff;
  for (const byte of bytes) value = crcTable[(value ^ byte) & 255] ^ (value >>> 8);
  return (value ^ 0xffffffff) >>> 0;
}
/** Validate a bounded static PNG without inflating untrusted pixel data. */
export function pngDimensions(input: Uint8Array): { width: number; height: number } {
  const bytes = Buffer.from(input);
  const fail = (): never => { throw new LocatorError('invalid_locator'); };
  if (bytes.length < 57 || bytes.length > 4194304 || !bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) fail();
  let offset = 8, width = 0, height = 0, imageData = 0, palette = false, color = 0;
  while (offset + 12 <= bytes.length) {
    const length = bytes.readUInt32BE(offset), end = offset + 12 + length, type = bytes.toString('latin1', offset + 4, offset + 8);
    if (end > bytes.length || !/^[A-Za-z]{2}[A-Z][A-Za-z]$/.test(type) || crc(bytes.subarray(offset + 4, end - 4)) !== bytes.readUInt32BE(end - 4)) fail();
    if (offset === 8 && type !== 'IHDR') fail();
    if (type === 'IHDR') {
      if (offset !== 8 || length !== 13) fail();
      width = bytes.readUInt32BE(offset + 8); height = bytes.readUInt32BE(offset + 12);
      const depth = bytes[offset + 16]; color = bytes[offset + 17];
      const depths: Record<number, number[]> = { 0: [1, 2, 4, 8, 16], 2: [8, 16], 3: [1, 2, 4, 8], 4: [8, 16], 6: [8, 16] };
      if (!width || !height || width * height > 16777216 || !depths[color]?.includes(depth) || bytes[offset + 18] !== 0 || bytes[offset + 19] !== 0 || bytes[offset + 20] > 1) fail();
    } else if (type === 'PLTE') {
      if (palette || imageData || !length || length > 768 || length % 3 || color === 0 || color === 4) fail();
      palette = true;
    } else if (type === 'IDAT') {
      if (color === 3 && !palette) fail();
      imageData += length;
    } else if (type === 'IEND') {
      if (length || !imageData || end !== bytes.length) fail();
      return { width, height };
    } else if (type[0] === type[0].toUpperCase() || ['acTL', 'fcTL', 'fdAT'].includes(type)) fail();
    offset = end;
  }
  return fail();
}
