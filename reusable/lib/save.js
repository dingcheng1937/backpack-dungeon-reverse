/* ============================================================
 * save.js —— 存档封包与校验（通用，零游戏耦合）
 *
 * 解决什么问题：
 *   本地存档两件事：① 压缩省空间；② 防手改。做法是
 *   JSON → gzip → base64 → 连同 SHA256 一起存。改一个字节，哈希就对不上。
 *   注意这是"防误改/防手改"，不是防专业破解（密钥在客户端就不算安全）。
 *
 * 来源：背包地牢 SavesDir/gameSave_saveData.json 的 saveDataJson 结构，
 *       SavesDir/save.json 的 {payload, sha256} 格式（已在逆向中解开验证）
 * 提炼改动：压缩与哈希做成适配器注入——Node 用 zlib/crypto，
 *           浏览器优先 WebCrypto，在 file:// 非安全上下文自动降级为纯 JS SHA-256。
 *
 * 用法：
 *   const codec = new SaveCodec(nodeAdapter);      // 或 browserAdapter
 *   const packet = await codec.pack({hp:100});
 *   const result = await codec.unpack(packet);
 *   result.ok  // 校验是否通过
 * ============================================================ */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.SaveKit = api;
})(typeof window !== "undefined" ? window : globalThis, function () {
  "use strict";

  // 纯 JS 标准 FIPS 180-4 SHA-256（供 file:// 等无 crypto.subtle 环境兜底）
  const SHA256_K = new Uint32Array([
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ]);
  const rotr = (n, x) => (x >>> n) | (x << (32 - n));

  function sha256Pure(input) {
    const bytes = input instanceof Uint8Array ? input : new Uint8Array(input);
    const bitLen = bytes.length * 8;
    const padLen = ((bytes.length + 9 + 63) & ~63);
    const buf = new Uint8Array(padLen);
    buf.set(bytes);
    buf[bytes.length] = 0x80;
    const view = new DataView(buf.buffer);
    view.setUint32(padLen - 8, Math.floor(bitLen / 0x100000000), false);
    view.setUint32(padLen - 4, bitLen >>> 0, false);

    let h0 = 0x6a09e667, h1 = 0xbb67ae85, h2 = 0x3c6ef372, h3 = 0xa54ff53a;
    let h4 = 0x510e527f, h5 = 0x9b05688c, h6 = 0x1f83d9ab, h7 = 0x5be0cd19;
    const w = new Uint32Array(64);

    for (let off = 0; off < padLen; off += 64) {
      for (let i = 0; i < 16; i++) w[i] = view.getUint32(off + i * 4, false);
      for (let i = 16; i < 64; i++) {
        const s0 = rotr(7, w[i - 15]) ^ rotr(18, w[i - 15]) ^ (w[i - 15] >>> 3);
        const s1 = rotr(17, w[i - 2]) ^ rotr(19, w[i - 2]) ^ (w[i - 2] >>> 10);
        w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
      }
      let a = h0, b = h1, c = h2, d = h3, e = h4, f = h5, g = h6, h = h7;
      for (let i = 0; i < 64; i++) {
        const S1 = rotr(6, e) ^ rotr(11, e) ^ rotr(25, e);
        const ch = (e & f) ^ ((~e) & g);
        const t1 = (h + S1 + ch + SHA256_K[i] + w[i]) >>> 0;
        const S0 = rotr(2, a) ^ rotr(13, a) ^ rotr(22, a);
        const maj = (a & b) ^ (a & c) ^ (b & c);
        const t2 = (S0 + maj) >>> 0;
        h = g; g = f; f = e; e = (d + t1) >>> 0;
        d = c; c = b; b = a; a = (t1 + t2) >>> 0;
      }
      h0 = (h0 + a) >>> 0; h1 = (h1 + b) >>> 0; h2 = (h2 + c) >>> 0; h3 = (h3 + d) >>> 0;
      h4 = (h4 + e) >>> 0; h5 = (h5 + f) >>> 0; h6 = (h6 + g) >>> 0; h7 = (h7 + h) >>> 0;
    }
    return [h0, h1, h2, h3, h4, h5, h6, h7].map((x) => x.toString(16).padStart(8, "0")).join("");
  }

  // 封包格式：{ v:1, payload: base64(gzip(json)), sha256: hex }
  class SaveCodec {
    constructor(adapter) {
      if (!adapter) throw new Error("SaveCodec 需要一个适配器（compress/decompress/sha256/toBase64/fromBase64）");
      this.a = adapter;
    }
    async pack(obj) {
      const json = JSON.stringify(obj);
      const bytes = await this.a.compress(new TextEncoder().encode(json));
      const payload = await this.a.toBase64(bytes);
      const sha256 = await this.a.sha256(bytes); // 校验压缩后的字节，与原游戏一致
      return { v: 1, payload, sha256 };
    }
    async unpack(packet) {
      try {
        const bytes = await this.a.fromBase64(packet.payload);
        const actual = await this.a.sha256(bytes);
        if (actual !== packet.sha256) {
          return { ok: false, reason: "SHA256 不匹配：存档被改动或传输损坏", actual, expected: packet.sha256 };
        }
        const json = new TextDecoder().decode(await this.a.decompress(bytes));
        return { ok: true, data: JSON.parse(json) };
      } catch (e) {
        return { ok: false, reason: "解包失败：" + e.message };
      }
    }
  }

  // 浏览器适配器：CompressionStream('gzip') + WebCrypto（file:// 自动回退纯 JS SHA-256）
  const browserAdapter = {
    async compress(bytes) {
      if (typeof CompressionStream === "undefined") return bytes;
      const cs = new CompressionStream("gzip");
      const stream = new Blob([bytes]).stream().pipeThrough(cs);
      return new Uint8Array(await new Response(stream).arrayBuffer());
    },
    async decompress(bytes) {
      if (typeof DecompressionStream === "undefined") return bytes;
      const ds = new DecompressionStream("gzip");
      const stream = new Blob([bytes]).stream().pipeThrough(ds);
      return new Uint8Array(await new Response(stream).arrayBuffer());
    },
    async sha256(bytes) {
      if (typeof crypto !== "undefined" && crypto.subtle && typeof crypto.subtle.digest === "function") {
        const digest = await crypto.subtle.digest("SHA-256", bytes);
        return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
      }
      return sha256Pure(bytes);
    },
    async toBase64(bytes) {
      let s = "";
      for (const b of bytes) s += String.fromCharCode(b);
      return btoa(s);
    },
    async fromBase64(str) {
      const s = atob(str);
      const out = new Uint8Array(s.length);
      for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
      return out;
    },
  };

  // Node 适配器：由调用方注入（避免本文件在浏览器里 require node 模块）
  // 用法：SaveKit.nodeAdapter(require('zlib'), require('crypto'))
  function nodeAdapter(zlib, crypto) {
    return {
      compress: async (b) => zlib.gzipSync(Buffer.from(b)),
      decompress: async (b) => new Uint8Array(zlib.gunzipSync(Buffer.from(b))),
      sha256: async (b) => crypto.createHash("sha256").update(Buffer.from(b)).digest("hex"),
      toBase64: async (b) => Buffer.from(b).toString("base64"),
      fromBase64: async (s) => new Uint8Array(Buffer.from(s, "base64")),
    };
  }

  return { SaveCodec, browserAdapter, nodeAdapter, sha256Pure };
});
