// Minimal ZIP writer ("stored", no compression; the assets are already compressed). No dependencies.
(function (root) {
  const TABLE = new Uint32Array(256).map((_, n) => {
    for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1;
    return n >>> 0;
  });
  function crc32(bytes) {
    let c = 0xffffffff;
    for (let i = 0; i < bytes.length; i++) c = TABLE[(c ^ bytes[i]) & 255] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  }
  const record = (size, fields) => {
    const v = new DataView(new ArrayBuffer(size));
    let o = 0;
    for (const [len, val] of fields) { if (len === 2) v.setUint16(o, val, true); else v.setUint32(o, val, true); o += len; }
    return new Uint8Array(v.buffer);
  };
  // files: [{ name: string, data: Uint8Array }]  ->  Uint8Array[] parts
  function zipParts(files, now = new Date()) {
    const time = (now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1);
    const date = ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate();
    const parts = [], central = [];
    let offset = 0;
    for (const f of files) {
      const name = new TextEncoder().encode(f.name), crc = crc32(f.data), n = f.data.length;
      const common = [[2, 20], [2, 0x0800], [2, 0], [2, time], [2, date], [4, crc], [4, n], [4, n], [2, name.length], [2, 0]];
      parts.push(record(30, [[4, 0x04034b50], ...common]), name, f.data);
      central.push(record(46, [[4, 0x02014b50], [2, 20], ...common, [2, 0], [2, 0], [2, 0], [4, 0], [4, offset]]), name);
      offset += 30 + name.length + n;
    }
    const size = central.reduce((s, p) => s + p.length, 0);
    return [...parts, ...central, record(22, [[4, 0x06054b50], [2, 0], [2, 0], [2, files.length], [2, files.length], [4, size], [4, offset], [2, 0]])];
  }
  const api = { zipParts, crc32 };
  if (typeof module !== 'undefined') module.exports = api;
  else root.CCZip = api;
})(this);
