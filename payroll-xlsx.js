/* payroll-xlsx.js — قارئ xlsx بسيط جوه المتصفح، من غير أي مكتبة خارجية ولا إنترنت.
   بيفك الـzip بـDecompressionStream (مدعوم في سفاري ١٦.٤+ وكروم ٨٠+)، بيقرا sharedStrings
   وورقة العمل الأولى، ويرجّع مصفوفة صفوف/خلايا. ملفات xls القديمة (BIFF) مش مدعومة وبتتعامل
   برسالة واضحة للمستخدم. */
(function (root) {
  "use strict";

  function u16(d, o) { return d.getUint16(o, true); }
  function u32(d, o) { return d.getUint32(o, true); }

  async function inflateRaw(bytes) {
    if (typeof DecompressionStream === "undefined") throw new Error("المتصفح ده مش بيدعم فك الضغط — حدّث سفاري أو استخدم ملف CSV.");
    const ds = new DecompressionStream("deflate-raw");
    const stream = new Blob([bytes]).stream().pipeThrough(ds);
    return new Uint8Array(await new Response(stream).arrayBuffer());
  }

  async function unzip(arrayBuffer) {
    const buf = new Uint8Array(arrayBuffer);
    const dv = new DataView(arrayBuffer);
    // نلاقي نهاية الدليل المركزي
    let eocd = -1;
    for (let i = buf.length - 22; i >= 0 && i > buf.length - 70000; i--) {
      if (u32(dv, i) === 0x06054b50) { eocd = i; break; }
    }
    if (eocd < 0) throw new Error("الملف مش ملف Excel صالح (مفيش فهرس zip).");
    const count = u16(dv, eocd + 10);
    let off = u32(dv, eocd + 16);
    const entries = {};
    for (let n = 0; n < count; n++) {
      if (u32(dv, off) !== 0x02014b50) break;
      const method = u16(dv, off + 10);
      const csize = u32(dv, off + 20);
      const nameLen = u16(dv, off + 28);
      const extraLen = u16(dv, off + 30);
      const commentLen = u16(dv, off + 32);
      const lho = u32(dv, off + 42);
      const name = new TextDecoder("utf-8").decode(buf.subarray(off + 46, off + 46 + nameLen));
      entries[name] = { method, csize, lho };
      off += 46 + nameLen + extraLen + commentLen;
    }
    const read = async (name) => {
      const e = entries[name];
      if (!e) return null;
      const lnameLen = u16(dv, e.lho + 26);
      const lextraLen = u16(dv, e.lho + 28);
      const start = e.lho + 30 + lnameLen + lextraLen;
      const data = buf.subarray(start, start + e.csize);
      if (e.method === 0) return new TextDecoder("utf-8").decode(data);
      return new TextDecoder("utf-8").decode(await inflateRaw(data));
    };
    return { names: Object.keys(entries), read };
  }

  function xmlText(s) {
    return String(s || "")
      .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"')
      .replace(/&apos;/g, "'").replace(/&#(\d+);/g, (m, d) => String.fromCharCode(Number(d)))
      .replace(/&amp;/g, "&");
  }

  function colIndex(ref) {
    const m = String(ref || "").match(/^([A-Z]+)/);
    if (!m) return -1;
    let n = 0;
    for (const ch of m[1]) n = n * 26 + (ch.charCodeAt(0) - 64);
    return n - 1;
  }

  async function readXlsx(arrayBuffer) {
    const zip = await unzip(arrayBuffer);
    const shared = [];
    const ss = await zip.read("xl/sharedStrings.xml");
    if (ss) {
      for (const m of ss.matchAll(/<si>([\s\S]*?)<\/si>/g)) {
        const texts = [...m[1].matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)].map(x => xmlText(x[1]));
        shared.push(texts.join(""));
      }
    }
    // أول ورقة في الشغل
    let sheetPath = "xl/worksheets/sheet1.xml";
    const wb = await zip.read("xl/workbook.xml");
    const rels = await zip.read("xl/_rels/workbook.xml.rels");
    if (wb && rels) {
      const first = (wb.match(/<sheet[^>]*r:id="([^"]+)"/) || [])[1];
      if (first) {
        const rel = rels.match(new RegExp('<Relationship[^>]*Id="' + first + '"[^>]*Target="([^"]+)"'));
        if (rel) sheetPath = "xl/" + rel[1].replace(/^\/?xl\//, "").replace(/^\.\//, "");
      }
    }
    let sheet = await zip.read(sheetPath);
    if (!sheet) {
      const alt = zip.names.find(n => /^xl\/worksheets\/.*\.xml$/.test(n));
      if (!alt) throw new Error("الملف مفيهوش ورقة عمل.");
      sheet = await zip.read(alt);
    }
    const rows = [];
    for (const rm of sheet.matchAll(/<row[^>]*>([\s\S]*?)<\/row>/g)) {
      const row = [];
      for (const cm of rm[1].matchAll(/<c([^>]*)>([\s\S]*?)<\/c>/g)) {
        const attrs = cm[1], body = cm[2];
        const ref = (attrs.match(/r="([A-Z]+\d+)"/) || [])[1] || "";
        const t = (attrs.match(/t="([^"]+)"/) || [])[1] || "n";
        let val = "";
        const v = (body.match(/<v[^>]*>([\s\S]*?)<\/v>/) || [])[1];
        if (t === "s") val = shared[Number(v)] != null ? shared[Number(v)] : "";
        else if (t === "inlineStr") val = [...body.matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)].map(x => xmlText(x[1])).join("");
        else if (t === "str") val = xmlText(v || "");
        else if (t === "b") val = v === "1" ? "TRUE" : "FALSE";
        else val = v != null ? xmlText(v) : "";
        const ci = colIndex(ref);
        if (ci >= 0) row[ci] = val;
      }
      if (row.some(c => String(c == null ? "" : c).trim() !== "")) rows.push(row.map(c => c == null ? "" : c));
      else rows.push([]);
    }
    return rows;
  }

  root.PAYROLL_XLSX = { readXlsx };
})(typeof self !== "undefined" ? self : this);
