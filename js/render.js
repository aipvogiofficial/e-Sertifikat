/* =========================================================
 * render.js — menggambar sertifikat di canvas (A4 300 dpi)
 * Semua koordinat dalam piksel kanvas 3508 × 2480.
 * Area aman teks: x 420–3088 (lebar 2668), y 190–2330.
 * ========================================================= */
const Sertifikat = (() => {
  const W = 3508, H = 2480;
  const CX = W / 2;
  const LEBAR_AMAN = 2640;          // lebar maksimum teks (di dalam bingkai + bebas ornamen)
  const AREA_AMAN = { x: 434, y: 200, w: 2640, h: 2120 };
  const FONT = 'Arimo, Arial, Helvetica, sans-serif';
  const HITAM = '#1d1d1d';
  const BIRU_PERAN = '#2E3192';
  const EMAS = '#B8892E';           // warna judul "SERTIFIKAT"

  // Tata letak (diukur dari sertifikat contoh AIPVOGI)
  const L = {
    logo:      { cy: 372, d: 368 },
    judul:     { cy: 682, w: 1060 },
    nomor:     { y: 815,  size: 50 },
    // sertifikat penghargaan: sub-judul di bawah "SERTIFIKAT", nomor bergeser turun
    subjudul:  { y: 812,  size: 72, spasi: 18 },
    nomorPh:   { y: 905,  size: 46 },
    // bila ada institusi di bawah nama: blok nama–peran dirapatkan ke atas
    inst: { diberikan: 985, diberikanPh: 978, nama: 1090, institusi: 1182, sebagai: 1262, peran: 1370,
            size: 54, min: 36 },
    diberikan: { y: 990,  size: 50 },
    nama:      { y: 1112, size: 100, min: 52 },
    sebagai:   { y: 1228, size: 50 },
    peran:     { y: 1352, size: 108, min: 60 },
    paragraf:  { top: 1448, maxH: 250, size: 56, min: 38, lh: 1.22 },
    // piagam institusi: nama institusi biru, tanpa baris peran, predikat sebagai paragraf yang lebih lega
    // posisi baris dibagi rata antara bawah nomor (atas) dan atas tempat-tanggal (bawah); bobot = proporsi tiap celah
    piagam: { atas: 930, bawah: 1722, namaSize: 100, namaMin: 52, parSize: 60, parMin: 46, parMaxH: 330,
              bobot: [0.8, 1, 1, 0.6, 1.4] },
    tempat:    { y: 1748, size: 50 },
    jabatan1:  { y: 1858, size: 50 },
    jabatan2:  { y: 1918, size: 50 },
    stempel:   { cx: 1525, cy: 2052, h: 372 },
    ttd:       { cx: 1700, cy: 2048, h: 330 },
    namaTtd:   { y: 2205, size: 50 },
    // dua penandatangan: dua kolom, masing-masing blok jabatan sendiri (kiri: Ketua Umum + stempel, kanan: penandatangan kedua)
    dua: { jabatanTop: 1838, size: 44, lh: 54, kiri: 1220, kanan: 2260, maxW: 840,
           ttdCy: 2075, ttdH: 270, stempelDx: -170, stempelH: 320, nama: 2215, namaSize: 46 }
  };

  const gambar = {};

  function muat(src) {
    return new Promise((res, rej) => {
      const img = new Image();
      img.onload = () => res(img);
      img.onerror = () => rej(new Error('Gagal memuat ' + String(src).slice(0, 60)));
      img.src = src;
    });
  }

  async function siapkan({ statis = true } = {}) {
    if (statis && !gambar.template) {
      [gambar.template, gambar.judul, gambar.logo] = await Promise.all([
        muat('assets/template.jpg'), muat('assets/judul-sertifikat.png'), muat('assets/logo.png')
      ]);
    }
    await Promise.all([
      document.fonts.load(`400 50px Arimo`),
      document.fonts.load(`700 50px Arimo`)
    ]).catch(() => {});
  }

  async function setAset(jenis, dataUrl) {
    gambar[jenis] = dataUrl ? await muat(dataUrl).catch(() => null) : null;
  }

  function teks(ctx, isi, y, size, { bold = false, warna = HITAM, maxW = LEBAR_AMAN, min = 30, x = CX } = {}) {
    let s = size;
    ctx.fillStyle = warna;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    do {
      ctx.font = `${bold ? 700 : 400} ${s}px ${FONT}`;
      if (ctx.measureText(isi).width <= maxW) break;
      s -= 2;
    } while (s > min);
    // bila pada ukuran minimum masih terlalu lebar, teks dirapatkan agar tetap di dalam batas
    if (ctx.measureText(isi).width > maxW) ctx.fillText(isi, x, y, maxW);
    else ctx.fillText(isi, x, y);
    return { size: s, width: Math.min(ctx.measureText(isi).width, maxW) };
  }

  function bungkus(ctx, isi, maxW) {
    const baris = [];
    String(isi).split(/\n/).forEach(par => {
      const kata = par.trim().split(/\s+/).filter(Boolean);
      let cur = '';
      kata.forEach(k => {
        const coba = cur ? cur + ' ' + k : k;
        if (ctx.measureText(coba).width <= maxW || !cur) cur = coba;
        else { baris.push(cur); cur = k; }
      });
      if (cur) baris.push(cur);
    });
    return baris;
  }

  function paragraf(ctx, isi, atur = {}, gambar = true) {
    const p = { ...L.paragraf, ...atur };
    let s = p.size, baris;
    // atasRata: mulai tepat dari atas kotak; tanpaYatim: hindari baris terakhir berisi satu kata
    const yatim = b => p.tanpaYatim && b.length > 1 && b[b.length - 1].trim().split(/\s+/).length < 2;
    let cadangan = null;
    for (;;) {
      ctx.font = `700 ${s}px ${FONT}`;
      baris = bungkus(ctx, isi, LEBAR_AMAN);
      const tinggi = baris.length * s * p.lh;
      const lebarOk = baris.every(b => ctx.measureText(b).width <= LEBAR_AMAN);
      const muat = tinggi <= p.maxH && lebarOk;
      if (muat && !cadangan) cadangan = { s, baris };
      if ((muat && !yatim(baris)) || s <= p.min) break;
      s -= 2;
    }
    // bila tidak ada ukuran tanpa baris yatim di atas batas minimum, pakai ukuran terbesar yang muat
    if (yatim(baris) && cadangan) ({ s, baris } = cadangan);
    ctx.font = `700 ${s}px ${FONT}`;
    const lh = s * p.lh;
    const total = baris.length * lh;
    if (!gambar) return { total };
    const mulai = p.atasRata ? p.top + lh / 2 : p.top + (p.maxH - total) / 2 + lh / 2;
    ctx.fillStyle = HITAM;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    baris.forEach((b, i) => ctx.fillText(b, CX, mulai + i * lh));
  }

  function gambarTengah(ctx, img, cx, cy, h, { multiply = false, alpha = 1 } = {}) {
    if (!img) return;
    const w = img.width * (h / img.height);
    ctx.save();
    if (multiply) ctx.globalCompositeOperation = 'multiply';
    ctx.globalAlpha = alpha;
    ctx.drawImage(img, cx - w / 2, cy - h / 2, w, h);
    ctx.restore();
  }

  let basisVerif = '';
  function setBasisVerif(url) { basisVerif = url; }
  const urlVerif = kode => basisVerif + 'cek.html?v=' + encodeURIComponent(kode);

  // posisi QR verifikasi (kanan bawah, di dalam area aman, bebas ornamen)
  const QR = { x: 2935, y: 1965, s: 235, capY: 2232 };

  function gambarQr(ctx, kode, placeholder) {
    ctx.save();
    if (kode && window.qrcode) {
      const qr = window.qrcode(0, 'M');
      qr.addData(urlVerif(kode));
      qr.make();
      const n = qr.getModuleCount();
      const pad = 14;
      const sel = (QR.s - pad * 2) / n;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(QR.x, QR.y, QR.s, QR.s);
      ctx.fillStyle = '#1d1d1d';
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
        if (qr.isDark(r, c)) ctx.fillRect(QR.x + pad + c * sel, QR.y + pad + r * sel, Math.ceil(sel), Math.ceil(sel));
      }
    } else if (placeholder) {
      ctx.strokeStyle = '#9aa7bb'; ctx.lineWidth = 5; ctx.setLineDash([18, 12]);
      ctx.strokeRect(QR.x, QR.y, QR.s, QR.s);
      ctx.setLineDash([]);
      ctx.fillStyle = '#9aa7bb'; ctx.font = `700 40px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('QR', QR.x + QR.s / 2, QR.y + QR.s / 2);
    } else { ctx.restore(); return; }
    ctx.fillStyle = '#4a4a4a'; ctx.font = `400 26px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('Pindai untuk cek keaslian', QR.x + QR.s / 2, QR.capY);
    if (kode) ctx.fillText(kode, QR.x + QR.s / 2, QR.capY + 34);
    ctx.restore();
  }

  /** Bagian tetap: bingkai, logo, judul, blok tanda tangan. */
  function gambarStatis(ctx, d) {
    ctx.drawImage(gambar.template, 0, 0, W, H);
    const lg = L.logo;
    ctx.drawImage(gambar.logo, CX - lg.d / 2, lg.cy - lg.d / 2, lg.d, lg.d);
    const jw = L.judul.w, jh = gambar.judul.height * (jw / gambar.judul.width);
    ctx.drawImage(gambar.judul, CX - jw / 2, L.judul.cy - jh / 2, jw, jh);
    if (d.penandatangan === '2') return tandaTanganDua(ctx, d);
    teks(ctx, d.ttd_jabatan_1 || '', L.jabatan1.y, L.jabatan1.size, { bold: true });
    teks(ctx, d.ttd_jabatan_2 || '', L.jabatan2.y, L.jabatan2.size, { bold: true });
    gambarTengah(ctx, gambar.stempel, L.stempel.cx, L.stempel.cy, L.stempel.h, { multiply: true, alpha: 0.9 });
    gambarTengah(ctx, gambar.ttd, L.ttd.cx, L.ttd.cy, L.ttd.h, { multiply: true });
    const nt = teks(ctx, d.ttd_nama || '', L.namaTtd.y, L.namaTtd.size, { bold: true });
    if (d.ttd_nama) {
      ctx.fillStyle = HITAM;
      ctx.fillRect(CX - nt.width / 2, L.namaTtd.y + nt.size * 0.55, nt.width, Math.max(3, nt.size * 0.07));
    }
  }

  function namaBergaris(ctx, isi, x, y, size, maxW) {
    if (!isi) return;
    const nt = teks(ctx, isi, y, size, { bold: true, x, maxW, min: 36 });
    ctx.fillStyle = HITAM;
    ctx.fillRect(x - nt.width / 2, y + nt.size * 0.55, nt.width, Math.max(3, nt.size * 0.07));
  }

  /** Blok jabatan rata tengah pada kolom x, mulai dari y atas; teks panjang dipecah otomatis (Enter = baris baru). */
  function blokJabatan(ctx, isi, x) {
    const D = L.dua;
    ctx.save();
    ctx.font = `700 ${D.size}px ${FONT}`;
    ctx.fillStyle = HITAM; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const baris = bungkus(ctx, isi.filter(Boolean).join('\n'), D.maxW).slice(0, 4);
    baris.forEach((b, i) => ctx.fillText(b, x, D.jabatanTop + i * D.lh, D.maxW));
    ctx.restore();
  }

  /** Blok dua penandatangan. Kiri = Ketua Umum (TTD + stempel), kanan = penandatangan kedua. */
  function tandaTanganDua(ctx, d) {
    const D = L.dua;
    // kiri: Ketua Umum
    blokJabatan(ctx, [d.ttd_jabatan_1, d.ttd_jabatan_2], D.kiri);
    gambarTengah(ctx, gambar.stempel, D.kiri + D.stempelDx, D.ttdCy, D.stempelH, { multiply: true, alpha: 0.9 });
    gambarTengah(ctx, gambar.ttd, D.kiri, D.ttdCy, D.ttdH, { multiply: true });
    namaBergaris(ctx, d.ttd_nama || '', D.kiri, D.nama, D.namaSize, D.maxW);
    // kanan: penandatangan kedua
    blokJabatan(ctx, [d.ttd2_jabatan_1], D.kanan);
    gambarTengah(ctx, gambar.ttd2, D.kanan, D.ttdCy, D.ttdH, { multiply: true });
    namaBergaris(ctx, d.ttd2_nama || '', D.kanan, D.nama, D.namaSize, D.maxW);
  }

  /** Bagian per orang: nomor, nama, peran, paragraf, tempat-tanggal, QR. */
  function subjudul(ctx, isi) {
    const s = L.subjudul;
    ctx.save();
    ctx.font = `700 ${s.size}px ${FONT}`;
    ctx.fillStyle = EMAS; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    const huruf = [...isi];
    const lebar = huruf.reduce((t, h) => t + ctx.measureText(h).width, 0) + s.spasi * (huruf.length - 1);
    let x = CX - lebar / 2;
    huruf.forEach(h => { ctx.fillText(h, x, s.y); x += ctx.measureText(h).width + s.spasi; });
    ctx.restore();
  }

  function gambarDinamis(ctx, d, pratinjau, tanpaNama) {
    if (d.jenis === 'penghargaan') {
      subjudul(ctx, 'PENGHARGAAN');
      teks(ctx, `Nomor : ${d.nomor || '…'}`, L.nomorPh.y, L.nomorPh.size);
    } else teks(ctx, `Nomor : ${d.nomor || '…'}`, L.nomor.y, L.nomor.size);
    if (d.piagam === '1') {
      // piagam institusi (lihat L.piagam)
      const P = L.piagam;
      const atur = { size: P.parSize, min: P.parMin, maxH: P.parMaxH, atasRata: true, tanpaYatim: true };
      const tPar = paragraf(ctx, d.paragraf || '', atur, false).total;
      const tinggi = [L.diberikan.size, P.namaSize, L.sebagai.size, tPar];
      const sisa = Math.max(0, (P.bawah - P.atas) - tinggi.reduce((a, b) => a + b, 0));
      const g = P.bobot.map(w => sisa * w / P.bobot.reduce((a, b) => a + b, 0));
      let y = P.atas + g[0];
      const yDiberikan = y + tinggi[0] / 2; y += tinggi[0] + g[1];
      const yNama = y + tinggi[1] / 2; y += tinggi[1] + g[2];
      const ySebagai = y + tinggi[2] / 2; y += tinggi[2] + g[3];
      teks(ctx, d.label_diberikan || 'Diberikan Kepada :', yDiberikan, L.diberikan.size);
      if (!tanpaNama) teks(ctx, d.nama || 'Nama Institusi', yNama, P.namaSize, { bold: true, warna: BIRU_PERAN, min: P.namaMin });
      teks(ctx, d.label_sebagai || 'Atas Prestasinya Sebagai', ySebagai, L.sebagai.size, { bold: true });
      paragraf(ctx, d.paragraf || '', { ...atur, top: y });
      teks(ctx, d.tempat_tanggal || '', L.tempat.y, L.tempat.size);
      gambarQr(ctx, d.kode, pratinjau);
      return;
    }
    const inst = !tanpaNama && String(d.institusi || '').trim();
    const I = L.inst;
    const y = inst
      ? { diberikan: d.jenis === 'penghargaan' ? I.diberikanPh : I.diberikan, nama: I.nama, sebagai: I.sebagai, peran: I.peran }
      : { diberikan: L.diberikan.y, nama: L.nama.y, sebagai: L.sebagai.y, peran: L.peran.y };
    teks(ctx, d.label_diberikan || 'Diberikan Kepada :', y.diberikan, L.diberikan.size);
    if (!tanpaNama) teks(ctx, d.nama || 'Nama Penerima', y.nama, L.nama.size, { bold: true, min: L.nama.min });
    if (inst) teks(ctx, inst, I.institusi, I.size, { min: I.min });
    teks(ctx, d.label_sebagai || 'Atas Partisipasinya Sebagai', y.sebagai, L.sebagai.size);
    teks(ctx, String(d.peran || '').toUpperCase(), y.peran, L.peran.size, { bold: true, warna: BIRU_PERAN, min: L.peran.min });
    paragraf(ctx, d.paragraf || '');
    teks(ctx, d.tempat_tanggal || '', L.tempat.y, L.tempat.size);
    gambarQr(ctx, d.kode, pratinjau);
  }

  /**
   * d = { jenis ('kegiatan' | 'penghargaan'), nomor, nama, institusi, peran, paragraf, tempat_tanggal, kode,
   *       label_diberikan, label_sebagai, ttd_jabatan_1, ttd_jabatan_2, ttd_nama,
 *       penandatangan ('' | '2'), ttd2_jabatan_1, ttd2_nama,
 *       piagam ('' | '1'), predikat }
   * opsi.latar = gambar latar bertanda tangan (halaman peserta)
   */
  function gambarKe(canvas, d, { areaAman = false, pratinjau = false, latar = null, tanpaNama = false } = {}) {
    canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext('2d');
    if (latar) ctx.drawImage(latar, 0, 0, W, H);
    else gambarStatis(ctx, d);
    gambarDinamis(ctx, d, pratinjau, tanpaNama);
    if (areaAman) {
      ctx.save();
      ctx.strokeStyle = '#E24B4A';
      ctx.lineWidth = 6;
      ctx.setLineDash([30, 20]);
      ctx.strokeRect(AREA_AMAN.x, AREA_AMAN.y, AREA_AMAN.w, AREA_AMAN.h);
      ctx.restore();
    }
    return canvas;
  }

  /** Latar bertanda tangan (tanpa data penerima) untuk halaman peserta. */
  function buatLatar(d) {
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    gambarStatis(c.getContext('2d'), d);
    return c.toDataURL('image/jpeg', 0.86);
  }

  function skalakan(canvas, skala) {
    if (!skala || skala >= 1) return canvas;
    const c = document.createElement('canvas');
    c.width = Math.round(W * skala); c.height = Math.round(H * skala);
    const x = c.getContext('2d');
    x.imageSmoothingQuality = 'high';
    x.drawImage(canvas, 0, 0, c.width, c.height);
    return c;
  }

  function keBlobJpg(canvas, { skala = 1, mutu = 0.92 } = {}) {
    return new Promise(res => skalakan(canvas, skala).toBlob(res, 'image/jpeg', mutu));
  }

  function kePdf(canvas, { skala = 1, mutu = 0.92 } = {}) {
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4', compress: true });
    pdf.addImage(skalakan(canvas, skala).toDataURL('image/jpeg', mutu), 'JPEG', 0, 0, 297, 210, undefined, 'FAST');
    return pdf.output('blob');
  }

  /** PDF gabungan banyak halaman. */
  function pdfGabungan({ skala = 0.7, mutu = 0.85 } = {}) {
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4', compress: true });
    let n = 0;
    return {
      tambah(canvas) {
        if (n++) pdf.addPage('a4', 'landscape');
        pdf.addImage(skalakan(canvas, skala).toDataURL('image/jpeg', mutu), 'JPEG', 0, 0, 297, 210, undefined, 'FAST');
      },
      selesai: () => pdf.output('blob')
    };
  }

  return { siapkan, setAset, setBasisVerif, urlVerif, gambarKe, buatLatar, keBlobJpg, kePdf, pdfGabungan, muat, ada: j => !!gambar[j], W, H };
})();
