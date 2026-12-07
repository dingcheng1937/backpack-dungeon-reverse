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
 *           浏览器用 CompressionStream/WebCrypto，同一套封包格式。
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
        if (actual !== packet.sha256) return { ok: false, reason: "SHA256 不匹配：存档被改动或传输损坏", actual, expected: packet.sha256 };
        const json = new TextDecoder().decode(await this.a.decompress(bytes));
        return { ok: true, data: JSON.parse(json) };
      } catch (e) {
        return { ok: false, reason: "解包失败：" + e.message };
      }
    }
  }

  // 浏览器适配器：原生 CompressionStream('gzip') + crypto.subtle
  const browserAdapter = {
    async compress(bytes) {
      const cs = new CompressionStream("gzip");
      const stream = new Blob([bytes]).stream().pipeThrough(cs);
      return new Uint8Array(await new Response(stream).arrayBuffer());
    },
    async decompress(bytes) {
      const ds = new DecompressionStream("gzip");
      const stream = new Blob([bytes]).stream().pipeThrough(ds);
      return new Uint8Array(await new Response(stream).arrayBuffer());
    },
    async sha256(bytes) {
      const digest = await crypto.subtle.digest("SHA-256", bytes);
      return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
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

  return { SaveCodec, browserAdapter, nodeAdapter };
});
