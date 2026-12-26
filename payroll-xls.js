/* قارئ xls قديم (BIFF8 داخل OLE2) — بدون مكتبات. بيرجّع نفس شكل readXlsx: مصفوفة صفوف نصية. */
(function (root) {
  "use strict";
  const SIG = [0xD0, 0xCF, 0x11, 0xE0, 0xA1, 0xB1, 0x1A, 0xE1];

  function u16(d, o) { return d.getUint16(o, true); }
  function u32(d, o) { return d.getUint32(o, true); }

  function isOle(buf) {
    const b = new Uint8Array(buf, 0, 8);
    for (let i = 0; i < 8; i++) if (b[i] !== SIG[i]) return false;
    return true;
  }

  function readOle(buf) {
    const d = new DataView(buf);
    const secSize = 1 << u16(d, 30);
    const miniSize = 1 << u16(d, 32);
    const numFat = u32(d, 44);
    const dirStart = u32(d, 48);
    const miniCut = u32(d, 56);
    const miniFatStart = u32(d, 60);
    const numMiniFat = u32(d, 64);
    const difatStart = u32(d, 68);
    const numDifat = u32(d, 72);

    const secOff = s => (s + 1) * secSize;
    const readSec = s => new Uint8Array(buf, secOff(s), secSize);

    /* DIFAT: 109 مدخل في الهيدر + سلسلة إضافية */
    const fatSectors = [];
    for (let i = 0; i < 109; i++) {
      const v = u32(d, 76 + i * 4);
      if (v === 0xFFFFFFFF) break;
      fatSectors.push(v);
    }
    const isEnd = s => s === 0xFFFFFFFF || s === 0xFFFFFFFE;
    let ds = difatStart;
    let guard = 0;
    while (!isEnd(ds) && guard++ < 1000) {
      const s = readSec(ds);
      const sd = new DataView(s.buffer, s.byteOffset, s.byteLength);
      for (let i = 0; i < (secSize / 4) - 1; i++) {
        const v = sd.getUint32(i * 4, true);
        if (v !== 0xFFFFFFFF) fatSectors.push(v);
      }
      ds = sd.getUint32((secSize / 4 - 1) * 4, true);
      if (isEnd(ds)) break;
    }

    const fat = [];
    fatSectors.slice(0, numFat || fatSectors.length).forEach(s => {
      const sec = readSec(s);
      const sd = new DataView(sec.buffer, sec.byteOffset, sec.byteLength);
      for (let i = 0; i < secSize / 4; i++) fat.push(sd.getUint32(i * 4, true));
    });

    function chain(start, table, limit) {
      const out = [];
      let s = start, g = 0;
      while (s !== 0xFFFFFFFE && s !== 0xFFFFFFFF && s < (limit || table.length) && g++ < 100000) {
        out.push(s); s = table[s];
      }
      return out;
    }

    /* الدليل */
    const dirSectors = chain(dirStart, fat);
    const dirBytes = new Uint8Array(dirSectors.length * secSize);
    dirSectors.forEach((s, i) => dirBytes.set(readSec(s), i * secSize));
    const dd = new DataView(dirBytes.buffer);
    const entries = [];
    for (let o = 0; o + 128 <= dirBytes.length; o += 128) {
      const nameLen = dd.getUint16(o + 64, true);
      const type = dirBytes[o + 66];
      if (!type) continue;
      let name = "";
      for (let i = 0; i < Math.max(0, nameLen - 2); i += 2) name += String.fromCharCode(dd.getUint16(o + i, true));
      entries.push({ name, type, start: dd.getUint32(o + 116, true), size: dd.getUint32(o + 120, true) });
    }
    const rootE = entries.find(e => e.type === 5);
    const wb = entries.find(e => e.type === 2 && /^(Workbook|Book)$/i.test(e.name)) ||
               entries.find(e => e.type === 2 && /workbook/i.test(e.name));

    /* مجرى صغير (mini stream) */
    const miniFat = [];
    if (!isEnd(miniFatStart)) {
      chain(miniFatStart, fat).forEach(s => {
        const sec = readSec(s);
        const sd = new DataView(sec.buffer, sec.byteOffset, sec.byteLength);
        for (let i = 0; i < secSize / 4; i++) miniFat.push(sd.getUint32(i * 4, true));
      });
    }
    let miniStream = null;
    function miniBytes() {
      if (miniStream) return miniStream;
      const secs = chain(rootE.start, fat);
      miniStream = new Uint8Array(secs.length * secSize);
      secs.forEach((s, i) => miniStream.set(readSec(s), i * secSize));
      return miniStream;
    }

    function readStream(e) {
      if (!e) return null;
      if (e.size >= miniCut) {
        const secs = chain(e.start, fat);
        const out = new Uint8Array(secs.length * secSize);
        secs.forEach((s, i) => out.set(readSec(s), i * secSize));
        return out.subarray(0, e.size);
      }
      const ms = miniBytes();
      const secs = chain(e.start, miniFat);
      const out = new Uint8Array(secs.length * miniSize);
      secs.forEach((s, i) => out.set(ms.subarray(s * miniSize, (s + 1) * miniSize), i * miniSize));
      return out.subarray(0, e.size);
    }

    return { workbook: readStream(wb), names: entries.map(e => e.name) };
  }

  function rkToNum(v) {
    const isInt = (v & 2) !== 0, div100 = (v & 1) !== 0;
    let n;
    if (isInt) n = v >> 2;
    else {
      const ab = new ArrayBuffer(8), dv = new DataView(ab);
      dv.setUint32(0, (v & 0xFFFFFFFC) >>> 0, false);
      n = dv.getFloat64(0, false);
    }
    return div100 ? n / 100 : n;
  }

  /* XLUnicodeString: cch u16 + flags u8 (+ rich/ext) */
  function xlString(dv, off, cch) {
    let flags = dv.getUint8(off); let p = off + 1;
    const wide = (flags & 1) !== 0;
    const rich = (flags & 8) !== 0;
    const ext = (flags & 4) !== 0;
    let runs = 0, extLen = 0;
    if (rich) { runs = dv.getUint16(p, true); p += 2; }
    if (ext) { extLen = dv.getUint32(p, true); p += 4; }
    let s = "";
    for (let i = 0; i < cch; i++) {
      if (wide) { s += String.fromCharCode(dv.getUint16(p, true)); p += 2; }
      else { s += String.fromCharCode(dv.getUint8(p)); p += 1; }
    }
    p += runs * 4 + extLen;
    return { str: s, next: p };
  }

  function numToStr(n) {
    if (!isFinite(n)) return "";
    if (Number.isInteger(n)) return String(n);
    return String(Math.round(n * 1e10) / 1e10);
  }

  function readXls(buf) {
    const ab = buf instanceof ArrayBuffer ? buf : buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
    if (!isOle(ab)) throw new Error("الملف مش ملف Excel قديم سليم (علامة OLE مش موجودة).");
    const ole = readOle(ab);
    if (!ole.workbook) {
      const looksDoc = ole.names.some(n => /^WordDocument$/i.test(n));
      throw new Error(looksDoc
        ? "ده ملف Word قديم (.doc) — مش جدول Excel. لو الجدول جوه الـWord: حدّده وانسخه في Excel واحفظه xlsx."
        : "ده ملف Office قديم (OLE) بس مفيهوش ورقة عمل — يا إما ملف Word، يا إما ملف Excel محمي بكلمة سر. افتحه في Excel، شيل الحماية، واحفظه xlsx.");
    }
    const wb = ole.workbook;
    const dv = new DataView(wb.buffer, wb.byteOffset, wb.byteLength);

    /* SST — مع CONTINUE: النص ممكن يتقطع على أكتر من ريكورد */
    const sstRecs = [];
    {
      let q = 0, inSst = false;
      while (q + 4 <= wb.length) {
        const t = dv.getUint16(q, true), l = dv.getUint16(q + 2, true);
        if (q + 4 + l > wb.length) break;
        if (t === 0x00FC) { inSst = true; sstRecs.push(wb.subarray(q + 4, q + 4 + l)); }
        else if (t === 0x003C && inSst) { sstRecs.push(wb.subarray(q + 4, q + 4 + l)); }
        else if (inSst) break;
        q += 4 + l;
      }
    }
    const sst = [];
    if (sstRecs.length) {
      let ri = 0, ro = 8; /* أول 8 بايت: إجمالي وعدد فريد */
      const recLen = () => sstRecs[ri].length;
      const atEnd = () => ro >= recLen();
      function nextRec() { ri++; ro = 0; }
      function byte() {
        while (ri < sstRecs.length && atEnd()) nextRec();
        if (ri >= sstRecs.length) return null;
        return sstRecs[ri][ro++];
      }
      function word() { const a = byte(), b = byte(); if (a === null || b === null) return null; return a | (b << 8); }
      function dword() { const a = word(), b = word(); if (a === null || b === null) return null; return (a | (b << 16)) >>> 0; }
      function skip(n) { for (let i = 0; i < n; i++) if (byte() === null) return false; return true; }
      const uniq = (sstRecs[0][4] | (sstRecs[0][5] << 8) | (sstRecs[0][6] << 16) | (sstRecs[0][7] << 24)) >>> 0;
      for (let k = 0; k < uniq; k++) {
        const cch = word();
        if (cch === null) break;
        const fl = byte();
        if (fl === null) break;
        let wide = (fl & 1) !== 0;
        const rich = (fl & 8) !== 0, ext = (fl & 4) !== 0;
        const runs = rich ? word() : 0;
        const extLen = ext ? dword() : 0;
        let out = "";
        for (let i = 0; i < cch; i++) {
          if (ri < sstRecs.length && atEnd()) { nextRec(); const nf = byte(); if (nf === null) break; wide = (nf & 1) !== 0; }
          if (wide) { const lo = byte(), hi = byte(); if (lo === null || hi === null) break; out += String.fromCharCode(lo | (hi << 8)); }
          else { const ch = byte(); if (ch === null) break; out += String.fromCharCode(ch); }
        }
        if (runs) skip(runs * 4);
        if (extLen) skip(extLen);
        sst.push(out);
      }
    }

    const sheets = [];
    const cells = new Map(); /* sheetIdx -> Map("r,c" -> val) */
    let cur = -1;
    let p = 0;
    let pendingFormula = null;
    while (p + 4 <= wb.length) {
      const type = dv.getUint16(p, true), len = dv.getUint16(p + 2, true);
      const body = p + 4;
      if (body + len > wb.length) break;
      if (type === 0x002F) {
        throw new Error("ملف Excel قديم محمي بكلمة سر — مش هقدر أقراه من غير الباسورد. افتحه في Excel، شيل كلمة السر (Review ← Unprotect)، واحفظه xlsx.");
      }
      switch (type) {
        case 0x0809: { /* BOF */
          const dt = dv.getUint16(body + 2, true);
          if (dt === 0x0010) { cur++; cells.set(cur, new Map()); }
          break;
        }
        case 0x0085: { /* BOUNDSHEET */
          const cch = dv.getUint8(body + 6);
          const s = xlString(dv, body + 7, cch);
          sheets.push({ name: s.str });
          break;
        }
        case 0x00FD: { /* LABELSST */
          const r = dv.getUint16(body, true), c = dv.getUint16(body + 2, true), isst = dv.getUint32(body + 6, true);
          cells.get(cur) && cells.get(cur).set(r + "," + c, sst[isst] != null ? sst[isst] : "");
          break;
        }
        case 0x0204: { /* LABEL */
          const r = dv.getUint16(body, true), c = dv.getUint16(body + 2, true);
          const cch = dv.getUint16(body + 6, true);
          const s = xlString(dv, body + 8, cch);
          cells.get(cur) && cells.get(cur).set(r + "," + c, s.str);
          break;
        }
        case 0x0203: { /* NUMBER */
          const r = dv.getUint16(body, true), c = dv.getUint16(body + 2, true);
          const v = dv.getFloat64(body + 6, true);
          cells.get(cur) && cells.get(cur).set(r + "," + c, numToStr(v));
          break;
        }
        case 0x027E: { /* RK */
          const r = dv.getUint16(body, true), c = dv.getUint16(body + 2, true);
          const v = rkToNum(dv.getUint32(body + 6, true));
          cells.get(cur) && cells.get(cur).set(r + "," + c, numToStr(v));
          break;
        }
        case 0x00BD: { /* MULRK */
          const r = dv.getUint16(body, true);
          const cFirst = dv.getUint16(body + 2, true);
          const n = Math.floor((len - 6) / 6);
          for (let i = 0; i < n; i++) {
            const v = rkToNum(dv.getUint32(body + 4 + i * 6 + 2, true));
            cells.get(cur) && cells.get(cur).set(r + "," + (cFirst + i), numToStr(v));
          }
          break;
        }
        case 0x0006: { /* FORMULA */
          const r = dv.getUint16(body, true), c = dv.getUint16(body + 2, true);
          const fv = body + 6;
          const b6 = dv.getUint16(fv + 6, true);
          if (b6 === 0xFFFF) {
            const kind = dv.getUint8(fv + 0);
            if (kind === 0) pendingFormula = { r, c }; /* نص في STRING اللي بعدها */
            else if (kind === 1) cells.get(cur) && cells.get(cur).set(r + "," + c, dv.getUint8(fv + 2) ? "TRUE" : "FALSE");
            else cells.get(cur) && cells.get(cur).set(r + "," + c, "");
          } else {
            cells.get(cur) && cells.get(cur).set(r + "," + c, numToStr(dv.getFloat64(fv, true)));
          }
          break;
        }
        case 0x0207: { /* STRING */
          if (pendingFormula) {
            const cch = dv.getUint16(body, true);
            const s = xlString(dv, body + 2, cch);
            const cm = cells.get(cur);
            if (cm) cm.set(pendingFormula.r + "," + pendingFormula.c, s.str);
            pendingFormula = null;
          }
          break;
        }
      }
      p = body + len;
    }

    const m = cells.get(0) || new Map();
    let maxR = 0, maxC = 0;
    m.forEach((_, k) => { const [r, c] = k.split(",").map(Number); if (r > maxR) maxR = r; if (c > maxC) maxC = c; });
    const rows = [];
    for (let r = 0; r <= maxR; r++) {
      const row = [];
      for (let c = 0; c <= maxC; c++) row.push(m.has(r + "," + c) ? m.get(r + "," + c) : "");
      rows.push(row);
    }
    if (!rows.length) throw new Error("الملف مقروء بس الورقة الأولى فاضية"+(sheets.length > 1 ? " — فيه "+sheets.length+" ورقات: "+sheets.map(x=>x.name).join(" · ")+". نقل الورقة اللي فيها البيانات للأولى." : "."));
    return rows;
  }

  function kindOf(buf){
    const n = Math.min(8, buf.byteLength);
    const b = new Uint8Array(buf, 0, n);
    const hex = Array.prototype.map.call(b, x => ("0"+x.toString(16)).slice(-2)).join("");
    if(hex.startsWith("504b0304") || hex.startsWith("504b0506") || hex.startsWith("504b0708")) return "xlsx";
    if(hex.startsWith("d0cf11e0a1b11ae1")) return "ole";
    if(hex.startsWith("25504446")) return "pdf";
    if(hex.startsWith("ffd8ff")) return "jpeg";
    if(hex.startsWith("89504e47")) return "png";
    if(hex.startsWith("47494638")) return "gif";
    if(hex.startsWith("52617221")) return "rar";
    if(hex.startsWith("377abcaf")) return "7z";
    if(hex.startsWith("1f8b")) return "gz";
    if(hex.startsWith("4244")) return "bom";
    if(hex.startsWith("3c3f786d") || hex.startsWith("3c68746d") || hex.startsWith("3c48544d") || hex.startsWith("3c21444f")) return "html";
    if(hex.startsWith("7b5c7274")) return "rtf";
    /* نص؟ نسبة البايتات اللي مش نص */
    const all = new Uint8Array(buf, 0, Math.min(4096, buf.byteLength));
    let bad = 0;
    for(let i=0;i<all.length;i++){ const c = all[i]; if(c === 0) { bad += 50; continue; } if(c < 9 || (c > 13 && c < 32)) bad++; }
    if(bad <= all.length * 0.02) return "text";
    return "binary";
  }

  function whyNotReadable(kind, name, buf){
    const ext = (String(name).match(/\.([A-Za-z0-9]+)$/) || [])[1] || "";
    const e = ext ? ext.toUpperCase() : "";
    switch(kind){
      case "pdf":
        return "ده ملف PDF"+(e?" (.pdf)":"")+"، مش جدول Excel. لو الجدول جوه الـPDF: افتحه واعمله تصدير لـExcel، أو حوّله لـxlsx/CSV. رامبو بيقرا xlsx و xls و CSV بس.";
      case "jpeg": case "png": case "gif":
        return "ده ملف صورة"+(e?" (."+ext.toLowerCase()+")":"")+" — صورة مش جدول. رامبو مش بيقرا جداول من صور. ابعته ملف Excel (xlsx/xls) أو CSV.";
      case "rar": case "7z": case "gz": case "bom":
        return "ده ملف مضغوط"+(e?" (."+ext.toLowerCase()+")":"")+"، ومقدرش أفتح اللي جواه. فك الضغط وارفع ملف الـExcel أو الـCSV نفسه.";
      case "html":
        return "ده ملف صفحة ويب"+(e?" (."+ext.toLowerCase()+")":"")+" — ده HTML مش جدول. لو حمّلت الجدول من موقع، اختار «تنزيل كـExcel (xlsx)» أو «CSV» بدل «صفحة ويب».";
      case "rtf":
        return "ده ملف Word بنسخة RTF، مش جدول. لو الجدول في Word: حدّده وانسخه في Excel واحفظه xlsx.";
      case "binary":
        return "الملف ده مش Excel ولا CSV ولا نص — نوعه مش معروف (أول بايتات: "+Array.prototype.map.call(new Uint8Array(buf,0,Math.min(4,buf.byteLength)), x=>("0"+x.toString(16)).slice(-2)).join(" ")+"). المسموح: xlsx · xls · csv.";
      case "text":
        return "الملف نص عادي، ومقدرتش ألاقي فيه فواصل أعمدة (فاصلة أو تاب أو ;). افتحه في Excel و«حفظ باسم» CSV، أو الصق الكلام في خانة الكونسبت لو ده كلام مش جدول.";
      default:
        return "الملف نوعه "+kind+"، ومش من الأنواع اللي رامبو بيقراها (xlsx · xls · csv).";
    }
  }

  /* CSV ممكن يكون UTF-8 أو Windows-1256 (Excel عربي قديم) */
  function decodeCsv(buf){
    let txt = new TextDecoder("utf-8").decode(buf);
    const bad = (txt.match(/\uFFFD/g) || []).length;
    if(bad > 3){
      try{ txt = new TextDecoder("windows-1256").decode(buf); }catch(e){}
    }
    return txt.replace(/^\uFEFF/, "");
  }

  root.PAYROLL_XLS = { readXls, isOle, kindOf, whyNotReadable, decodeCsv };
})(typeof self !== "undefined" ? self : this);
