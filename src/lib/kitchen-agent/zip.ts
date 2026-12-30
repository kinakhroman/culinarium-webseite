import { inflateRawSync } from "zlib";

/** Zip lesen ohne Zusatzpaket. read() entpackt höchstens maxBytes. */
export function* zipEntries(zip: Buffer): Generator<{ name: string; read: (maxBytes?: number) => Buffer }> {
  const eocd = zip.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]));
  if (eocd < 0) throw new Error("Antwort ist kein Zip");
  const count = zip.readUInt16LE(eocd + 10);
  let pos = zip.readUInt32LE(eocd + 16);
  for (let i = 0; i < count; i++) {
    if (zip.readUInt32LE(pos) !== 0x02014b50) throw new Error("Zip-Verzeichnis beschädigt");
    const method = zip.readUInt16LE(pos + 10);
    const size = zip.readUInt32LE(pos + 20);
    const nameLen = zip.readUInt16LE(pos + 28);
    const next = pos + 46 + nameLen + zip.readUInt16LE(pos + 30) + zip.readUInt16LE(pos + 32);
    const local = zip.readUInt32LE(pos + 42);
    const name = zip.toString("utf8", pos + 46, pos + 46 + nameLen);
    yield {
      name,
      read: (maxBytes = 50_000_000) => {
        const start = local + 30 + zip.readUInt16LE(local + 26) + zip.readUInt16LE(local + 28);
        const raw = zip.subarray(start, start + size);
        return method === 0 ? raw : inflateRawSync(raw, { maxOutputLength: maxBytes });
      },
    };
    pos = next;
  }
}
