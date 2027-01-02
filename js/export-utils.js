(function (root) {
  'use strict';

  function csvCell(val) {
    const s = String(val === undefined || val === null ? '' : val).replace(/\r?\n/g, ' ');
    if (/[",\n\r]/.test(s)) {
      return '"' + s.replace(/"/g, '""') + '"';
    }
    return s;
  }

  function downloadCSV(filename, headers, rows) {
    const safeName = String(filename || 'ekspor-mdta.csv');
    const hdrLine = (Array.isArray(headers) ? headers : []).map(csvCell).join(',');
    const bodyLines = (Array.isArray(rows) ? rows : []).map((row) =>
      (Array.isArray(row) ? row : []).map(csvCell).join(',')
    );
    const csvContent = '\uFEFF' + [hdrLine].concat(bodyLines).join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = safeName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return safeName;
  }

  function todayWibISO() {
    if (root.MDTA_UI && typeof root.MDTA_UI.todayISO === 'function') {
      return root.MDTA_UI.todayISO();
    }
    const wib = new Date(Date.now() + 7 * 3600 * 1000);
    return wib.toISOString().slice(0, 10);
  }

  function downloadExcelXLSX(filename, sheets) {
    const safeName = String(filename || 'Laporan-MDTA.xlsx').replace(/\.csv$/i, '.xlsx');
    const sheetList = Array.isArray(sheets) ? sheets : [];
    if (sheetList.length === 0) return null;

    const writeWorkbook = () => {
      if (!root.XLSX || !root.XLSX.utils) {
        const first = sheetList[0];
        return downloadCSV(safeName.replace(/\.xlsx$/i, '.csv'), first.headers || [], first.rows || []);
      }

      const wb = root.XLSX.utils.book_new();
      const usedNames = new Set();

      sheetList.forEach((sh, idx) => {
        let sName = String(sh.name || `Sheet${idx + 1}`).replace(/[\\/?*[\]:]/g, ' ').trim().slice(0, 28) || `Sheet${idx + 1}`;
        while (usedNames.has(sName)) {
          sName = `${sName.slice(0, 24)}_${idx + 1}`;
        }
        usedNames.add(sName);

        const headers = Array.isArray(sh.headers) ? sh.headers : [];
        const rows = Array.isArray(sh.rows) ? sh.rows : [];
        const aoa = [headers].concat(rows);
        const ws = root.XLSX.utils.aoa_to_sheet(aoa);

        // Auto column width
        ws['!cols'] = headers.map((h, cIdx) => {
          let maxLen = String(h || '').length;
          rows.forEach((r) => {
            const valLen = String((r && r[cIdx]) ?? '').length;
            if (valLen > maxLen) maxLen = valLen;
          });
          return { wch: Math.min(46, Math.max(10, maxLen + 3)) };
        });

        root.XLSX.utils.book_append_sheet(wb, ws, sName);
      });

      root.XLSX.writeFile(wb, safeName);
      return safeName;
    };

    if ((!root.XLSX || !root.XLSX.utils) && root.MDTA_UI && typeof root.MDTA_UI.ensureLib === 'function') {
      root.MDTA_UI.ensureLib('xlsx')
        .then(() => writeWorkbook())
        .catch(() => writeWorkbook());
      return safeName;
    }

    return writeWorkbook();
  }

  function downloadTemplateXLSX(type) {
    if (type === 'santri') {
      return downloadExcelXLSX('Template-Impor-Santri-MDTA.xlsx', [
        {
          name: 'Data Santri',
          headers: ['nama_lengkap', 'kelas', 'jenis_kelamin', 'alamat', 'no_wa_ortu', 'nis', 'nama_ayah_kandung'],
          rows: [
            ['Ahmad Fauzi', 'Diniyyah 1', 'L', 'Kp. Cijagra RT 01', '081234567890', '2026001', 'Bpk. Hendra'],
            ['Siti Aisyah', 'Diniyyah 1', 'P', 'Kp. Bojongsoang RT 03', '081298765432', '2026002', 'Bpk. Yusuf'],
          ],
        },
      ]);
    }
    return downloadExcelXLSX('Template-Impor-Nilai-MDTA.xlsx', [
      {
        name: 'Nilai Santri',
        headers: ['nama_lengkap', 'n_harian', 'n_uas', 'n_kehadiran'],
        rows: [
          ['Ahmad Fauzi', 88, 90, 95],
          ['Siti Aisyah', 84, 86, 100],
        ],
      },
    ]);
  }

  function formatDateIndoShort(d) {
    try {
      return new Intl.DateTimeFormat('id-ID', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
        timeZone: 'Asia/Jakarta',
      }).format(d || new Date());
    } catch (e) {
      return todayWibISO();
    }
  }

  function getLembagaInfo() {
    if (root.MDTA_LEMBAGA && typeof root.MDTA_LEMBAGA.get === 'function') {
      return root.MDTA_LEMBAGA.get();
    }
    return {
      nama: (root.MDTA_CONFIG && root.MDTA_CONFIG.INSTITUTION_NAME) || "MDTA ASY-SYIFA AL-MUSRI'",
      nsm: '',
      alamat: (root.MDTA_CONFIG && root.MDTA_CONFIG.INSTITUTION_LOCATION) || 'Bojongsoang, Kab. Bandung - Jawa Barat',
      kepsek_nama: 'Kepala Madrasah',
      kepsek_nip: '',
    };
  }

  function buildOfficialTablePDF(opts) {
    if (!root.jspdf || typeof root.jspdf.jsPDF !== 'function') {
      throw new Error('Library jsPDF belum termuat. Muat ulang halaman.');
    }

    const cfg = opts || {};
    const orientation = cfg.orientation === 'landscape' ? 'landscape' : 'portrait';
    const doc = new root.jspdf.jsPDF({ orientation, unit: 'mm', format: 'a4' });
    const pageW = doc.internal.pageSize.getWidth();
    const pageH = doc.internal.pageSize.getHeight();
    const marginX = 14;
    const contentW = pageW - marginX * 2;
    const centerX = pageW / 2;

    const lembaga = getLembagaInfo();
    const namaLembaga = String(lembaga.nama || "MDTA ASY-SYIFA AL-MUSRI'");
    const alamatLembaga = String(lembaga.alamat || 'Bojongsoang, Kabupaten Bandung - Jawa Barat');
    const nsmLine = lembaga.nsm ? `NSM/NPSN: ${lembaga.nsm} | ` : '';

    const title = String(cfg.title || 'LAPORAN RESMI MDTA');
    const metaLines = Array.isArray(cfg.metaLines) ? cfg.metaLines.filter(Boolean) : [];
    const columns = Array.isArray(cfg.columns) ? cfg.columns : [];
    const rows = Array.isArray(cfg.rows) ? cfg.rows : [];
    const filename = String(cfg.filename || 'Laporan-MDTA.pdf');
    const guruName = String(cfg.guruName || 'Guru Pengampu');
    const guruNip = String(cfg.guruNip || '');
    const kepsekName = String(cfg.kepsekName || lembaga.kepsek_nama || 'Kepala Madrasah');
    const kepsekNip = String(cfg.kepsekNip || lembaga.kepsek_nip || '');
    const printedDate = String(cfg.printedDate || formatDateIndoShort(new Date()));
    const kotaLokasi = String(cfg.lokasi || (alamatLembaga.split(',')[0] || 'Bojongsoang').trim());

    const drawKopSurat = (includeMeta) => {
      let y = 13;
      if (lembaga.logo_data_url && /^data:image\//i.test(lembaga.logo_data_url)) {
        try {
          const imgFmt = /^data:image\/jpe?g/i.test(lembaga.logo_data_url) ? 'JPEG' : 'PNG';
          doc.addImage(lembaga.logo_data_url, imgFmt, marginX, 10, 16, 16);
        } catch (_) {
          // Ignore unsupported image format in PDF header
        }
      }
      doc.setTextColor(15, 23, 42);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.text('MADRASAH DINIYAH TAKMILIYAH AWALIYAH (MDTA)', centerX, y, { align: 'center' });
      y += 5.2;
      doc.setFontSize(14);
      doc.text(namaLembaga.toUpperCase(), centerX, y, { align: 'center' });
      y += 4.5;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      doc.setTextColor(71, 85, 105);
      doc.text(`${nsmLine}${alamatLembaga}`, centerX, y, { align: 'center' });
      y += 3.5;

      doc.setDrawColor(15, 23, 42);
      doc.setLineWidth(0.7);
      doc.line(marginX, y, pageW - marginX, y);
      doc.setLineWidth(0.25);
      doc.line(marginX, y + 1.1, pageW - marginX, y + 1.1);
      y += 6.2;

      doc.setTextColor(15, 23, 42);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.text(title, centerX, y, { align: 'center' });
      y += 5;

      if (includeMeta && metaLines.length > 0) {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.5);
        doc.setTextColor(51, 65, 85);
        metaLines.forEach((line) => {
          doc.text(String(line), marginX, y);
          y += 4.2;
        });
        y += 1.5;
      } else {
        y += 1.5;
      }
      return y;
    };

    let finalY = drawKopSurat(true);

    if (typeof doc.autoTable === 'function') {
      const colStyles = {};
      const rawWeights = columns.map((c) => Number(c.width) || 1);
      const totalWeight = rawWeights.reduce((a, b) => a + b, 0) || 1;
      columns.forEach((c, idx) => {
        colStyles[idx] = {
          cellWidth: (rawWeights[idx] / totalWeight) * contentW,
          halign: c.align === 'center' ? 'center' : c.align === 'right' ? 'right' : 'left',
        };
      });

      const bodyData = rows.length > 0
        ? rows.map((r) => columns.map((_, idx) => (r && r[idx] !== undefined && r[idx] !== null ? String(r[idx]) : '-')))
        : [['Tidak ada data untuk dicetak.']];

      doc.autoTable({
        startY: finalY,
        margin: { left: marginX, right: marginX, top: 44, bottom: 18 },
        head: [columns.map((c) => String(c.label || ''))],
        body: bodyData,
        theme: 'grid',
        headStyles: {
          fillColor: [236, 253, 245],
          textColor: [15, 23, 42],
          fontStyle: 'bold',
          fontSize: 8,
          lineColor: [167, 243, 208],
          lineWidth: 0.25,
        },
        bodyStyles: {
          fontSize: 8,
          textColor: [15, 23, 42],
          lineColor: [226, 232, 240],
          lineWidth: 0.2,
          cellPadding: 2.2,
        },
        alternateRowStyles: {
          fillColor: [248, 250, 252],
        },
        columnStyles: colStyles,
        showHead: 'everyPage',
        didDrawPage: (hookData) => {
          if (hookData.pageNumber > 1) {
            drawKopSurat(false);
          }
        },
      });
      finalY = doc.lastAutoTable ? doc.lastAutoTable.finalY : finalY + 20;
    } else {
      // Fallback manual table if autoTable not loaded
      const rawWeights = columns.map((c) => Number(c.width) || 1);
      const totalWeight = rawWeights.reduce((a, b) => a + b, 0) || 1;
      const colWidths = rawWeights.map((w) => (w / totalWeight) * contentW);
      const drawTableHeader = (yPos) => {
        const headerH = 8;
        doc.setFillColor(236, 253, 245);
        doc.setDrawColor(167, 243, 208);
        doc.setLineWidth(0.25);
        doc.rect(marginX, yPos, contentW, headerH, 'FD');
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8);
        doc.setTextColor(15, 23, 42);
        let cx = marginX;
        columns.forEach((col, i) => {
          const w = colWidths[i];
          if (i > 0) doc.line(cx, yPos, cx, yPos + headerH);
          const align = col.align === 'center' ? 'center' : col.align === 'right' ? 'right' : 'left';
          const tx = align === 'center' ? cx + w / 2 : align === 'right' ? cx + w - 2 : cx + 2;
          doc.text(String(col.label || ''), tx, yPos + 5.3, { align });
          cx += w;
        });
        return yPos + headerH;
      };

      let y = drawTableHeader(finalY);
      const lineHeight = 4.1;
      const cellPadY = 2.2;
      const bottomLimit = pageH - 20;

      rows.forEach((row, rIdx) => {
        const wrappedCells = columns.map((col, cIdx) => {
          const val = row && row[cIdx] !== undefined && row[cIdx] !== null ? String(row[cIdx]) : '-';
          return doc.splitTextToSize(val, Math.max(6, colWidths[cIdx] - 4));
        });
        const maxLines = Math.max(1, ...wrappedCells.map((l) => l.length));
        const rowH = Math.max(7, maxLines * lineHeight + cellPadY * 2);
        if (y + rowH > bottomLimit) {
          doc.addPage();
          y = drawKopSurat(false);
          y = drawTableHeader(y);
        }
        if (rIdx % 2 === 1) {
          doc.setFillColor(248, 250, 252);
          doc.rect(marginX, y, contentW, rowH, 'F');
        }
        doc.setDrawColor(226, 232, 240);
        doc.setLineWidth(0.2);
        doc.rect(marginX, y, contentW, rowH, 'S');
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        doc.setTextColor(15, 23, 42);
        let cx = marginX;
        columns.forEach((col, cIdx) => {
          const w = colWidths[cIdx];
          if (cIdx > 0) doc.line(cx, y, cx, y + rowH);
          const align = col.align === 'center' ? 'center' : col.align === 'right' ? 'right' : 'left';
          const tx = align === 'center' ? cx + w / 2 : align === 'right' ? cx + w - 2 : cx + 2;
          wrappedCells[cIdx].forEach((ln, lIdx) => {
            doc.text(ln, tx, y + cellPadY + 3.1 + lIdx * lineHeight, { align });
          });
          cx += w;
        });
        y += rowH;
      });
      finalY = y;
    }

    // Official Indonesian Signature Order:
    // Left: Mengetahui, Kepala Madrasah
    // Right: [Lokasi], [Tanggal] / Guru Pengampu
    const sigBlockHeight = 42;
    let sigY = finalY;
    if (sigY + sigBlockHeight > pageH - 16) {
      doc.addPage();
      sigY = drawKopSurat(false);
    } else {
      sigY += 8;
    }

    const leftSigX = marginX + 40;
    const rightSigX = pageW - marginX - 40;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(15, 23, 42);
    doc.text('Mengetahui,', leftSigX, sigY + 4.5, { align: 'center' });
    doc.text(`Kepala Madrasah ${namaLembaga}`, leftSigX, sigY + 9, { align: 'center' });

    doc.text(`${kotaLokasi}, ${printedDate}`, rightSigX, sigY + 4.5, { align: 'center' });
    doc.text('Guru Pengampu,', rightSigX, sigY + 9, { align: 'center' });

    doc.setFont('helvetica', 'bold');
    doc.text(kepsekName, leftSigX, sigY + 29, { align: 'center' });
    doc.text(guruName, rightSigX, sigY + 29, { align: 'center' });
    doc.setLineWidth(0.25);
    doc.line(leftSigX - 28, sigY + 30.2, leftSigX + 28, sigY + 30.2);
    doc.line(rightSigX - 26, sigY + 30.2, rightSigX + 26, sigY + 30.2);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(71, 85, 105);
    if (kepsekNip) doc.text(`NIP. ${kepsekNip}`, leftSigX, sigY + 34.5, { align: 'center' });
    if (guruNip) doc.text(`NIP/NUPTK. ${guruNip}`, rightSigX, sigY + 34.5, { align: 'center' });

    const totalPages = typeof doc.getNumberOfPages === 'function' ? doc.getNumberOfPages() : 1;
    for (let p = 1; p <= totalPages; p++) {
      doc.setPage(p);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.setTextColor(100, 116, 139);
      doc.text(`Dicetak: ${printedDate} | Portal Digital ${namaLembaga}`, marginX, pageH - 8);
      doc.text(`Halaman ${p} / ${totalPages}`, pageW - marginX, pageH - 8, { align: 'right' });
    }

    const dataUri = doc.output('datauristring');
    const base64 = dataUri.includes(',') ? dataUri.split(',')[1] : dataUri;

    return {
      doc,
      filename,
      base64,
      download: () => doc.save(filename),
    };
  }

  async function backupPdfToDrive(pdfResult, meta) {
    const API = root.MDTA_API;
    if (!API || typeof API.uploadDokumenDrive !== 'function') {
      throw new Error('Modul API Drive belum siap.');
    }
    const info = meta || {};
    return API.uploadDokumenDrive({
      filename: pdfResult.filename,
      mimeType: 'application/pdf',
      base64Content: pdfResult.base64,
      kategori: 'Laporan PDF',
      judul: info.judul || pdfResult.filename.replace(/\.pdf$/i, ''),
      diunggah_oleh: info.diunggah_oleh || 'Admin',
    });
  }

  function downloadSystemBackupJSON(snapshotObj, filename) {
    const safeName = String(filename || `Backup-Portal-MDTA-${todayWibISO()}.json`);
    const jsonStr = JSON.stringify(snapshotObj || {}, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = safeName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return safeName;
  }

  function compressImageFile(file, maxDim, quality) {
    return new Promise((resolve, reject) => {
      if (!file) return reject(new Error('File gambar tidak ditemukan.'));
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('Format gambar tidak valid.'));
        img.onload = () => {
          const limit = Number(maxDim) || 1200;
          let w = img.naturalWidth || img.width || 800;
          let h = img.naturalHeight || img.height || 600;
          if (w > limit || h > limit) {
            if (w >= h) {
              h = Math.round((h * limit) / w);
              w = limit;
            } else {
              w = Math.round((w * limit) / h);
              h = limit;
            }
          }
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, w, h);
          const dataUrl = canvas.toDataURL('image/jpeg', Number(quality) || 0.78);
          const base64 = dataUrl.includes(',') ? dataUrl.split(',')[1] : dataUrl;
          resolve({ base64, dataUrl, mimeType: 'image/jpeg', width: w, height: h });
        };
        img.src = String(reader.result || '');
      };
      reader.readAsDataURL(file);
    });
  }

  async function parseMultiFormatFile(file) {
    if (!file) throw new Error('Pilih file terlebih dahulu.');
    const name = String(file.name || '').toLowerCase();
    const mime = String(file.type || '').toLowerCase();

    if (name.endsWith('.xlsx') || name.endsWith('.xls')) {
      if (!root.XLSX && root.MDTA_UI && typeof root.MDTA_UI.ensureLib === 'function') {
        await root.MDTA_UI.ensureLib('xlsx');
      }
      if (!root.XLSX) throw new Error('Library Excel (SheetJS) belum termuat.');
      const buf = await file.arrayBuffer();
      const wb = root.XLSX.read(buf, { type: 'array' });
      const firstSheet = wb.Sheets[wb.SheetNames[0]];
      const rows = root.XLSX.utils.sheet_to_json(firstSheet, { header: 1, defval: '' });
      const csvText = rows.map((r) => r.map(csvCell).join(',')).join('\n');
      return { kind: 'table', text: csvText, rows, needsAiFallback: false };
    }

    if (name.endsWith('.csv') || mime.includes('csv') || mime.includes('text')) {
      const text = await file.text();
      return { kind: 'csv', text, needsAiFallback: false };
    }

    if (name.endsWith('.pdf') || mime === 'application/pdf') {
      if (!root.pdfjsLib && root.MDTA_UI && typeof root.MDTA_UI.ensureLib === 'function') {
        try { await root.MDTA_UI.ensureLib('pdfjs'); } catch (_) {}
      }
      if (root.pdfjsLib && typeof root.pdfjsLib.getDocument === 'function') {
        try {
          if (root.pdfjsLib.GlobalWorkerOptions) {
            root.pdfjsLib.GlobalWorkerOptions.workerSrc = './libs/pdf.worker.min.js';
          }
          const buf = await file.arrayBuffer();
          const pdf = await root.pdfjsLib.getDocument({ data: buf }).promise;
          const lines = [];
          for (let p = 1; p <= Math.min(pdf.numPages, 10); p++) {
            const page = await pdf.getPage(p);
            const tc = await page.getTextContent();
            const pageTxt = (tc.items || []).map((it) => it.str || '').join(' ').trim();
            if (pageTxt) lines.push(pageTxt);
          }
          const fullText = lines.join('\n').trim();
          if (fullText.length >= 20) {
            return { kind: 'pdf-text', text: fullText, needsAiFallback: false };
          }
        } catch (err) {
          // fall through to AI fallback
        }
      }
      const rawBuf = await file.arrayBuffer();
      const bytes = new Uint8Array(rawBuf);
      let bin = '';
      for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
      return {
        kind: 'pdf-scan',
        text: '',
        base64Content: btoa(bin),
        mimeType: 'application/pdf',
        filename: file.name,
        needsAiFallback: true,
      };
    }

    if (mime.startsWith('image/') || /\.(png|jpe?g|webp)$/i.test(name)) {
      const comp = await compressImageFile(file, 1280, 0.8);
      return {
        kind: 'image',
        text: '',
        base64Content: comp.base64,
        mimeType: comp.mimeType,
        filename: file.name,
        needsAiFallback: true,
      };
    }

    throw new Error('Format file belum didukung. Gunakan .xlsx, .csv, .pdf, atau gambar.');
  }

  function shareWhatsAppSummary(text) {
    const clean = String(text || '').trim();
    if (!clean) throw new Error('Teks ringkasan kosong.');
    const url = `https://wa.me/?text=${encodeURIComponent(clean)}`;
    root.open(url, '_blank', 'noopener,noreferrer');
    return url;
  }

  function escapeHtml(str) {
    return String(str === undefined || str === null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  let qrTemplatePromise = null;
  const qrContentBoxCache = new Map();
  const qrLogoPromiseCache = new Map();

  function yieldToMain() {
    if (root.scheduler && typeof root.scheduler.yield === 'function') {
      return root.scheduler.yield();
    }
    return new Promise((resolve) => setTimeout(resolve, 0));
  }

  async function ensureQRLibs(opts = {}) {
    const needPdf = Boolean(opts.needPdf);
    const ui = root.MDTA_UI;
    if (typeof root.QRCode !== 'function') {
      if (ui && typeof ui.ensureLib === 'function') {
        await ui.ensureLib('qrcode');
      }
      if (typeof root.QRCode !== 'function') {
        throw new Error('Library qrcode.js belum termuat.');
      }
    }
    if (needPdf && !(root.jspdf && typeof root.jspdf.jsPDF === 'function')) {
      if (ui && typeof ui.ensureLib === 'function') {
        await ui.ensureLib('jspdf');
      }
      if (!(root.jspdf && typeof root.jspdf.jsPDF === 'function')) {
        throw new Error('Library jsPDF belum termuat.');
      }
    }
  }

  function createQRScratchPool() {
    return {
      srcCanvas: document.createElement('canvas'),
      outCanvas: document.createElement('canvas'),
      baseCanvas: document.createElement('canvas'),
      baseKey: '',
      bounds: null,
    };
  }

  function releaseQRCanvas(canvas) {
    if (!canvas) return;
    canvas.width = 0;
    canvas.height = 0;
  }

  function releaseQRScratchPool(pool) {
    if (!pool) return;
    releaseQRCanvas(pool.srcCanvas);
    releaseQRCanvas(pool.outCanvas);
    releaseQRCanvas(pool.baseCanvas);
    pool.baseKey = '';
    pool.bounds = null;
  }

  function loadQRTemplateImage() {
    if (qrTemplatePromise) return qrTemplatePromise;
    qrTemplatePromise = new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => {
        qrTemplatePromise = null;
        resolve(null);
      };
      img.src = 'assets/kartu-santri-template.jpg?v=20261122-2';
    });
    return qrTemplatePromise;
  }

  function isLightBoxPixel(data, idx) {
    const r = data[idx];
    const g = data[idx + 1];
    const b = data[idx + 2];
    return r > 215 && g > 215 && b > 215 && Math.abs(r - g) < 22 && Math.abs(g - b) < 22;
  }

  function detectContentBox(ctx, w, h) {
    const cacheKey = `${w}x${h}`;
    if (qrContentBoxCache.has(cacheKey)) {
      return qrContentBoxCache.get(cacheKey);
    }

    const fallback = {
      minX: w * 0.0586,
      maxX: w,
      minY: h * 0.2422,
      maxY: h * 0.9473,
    };

    try {
      const seedX = Math.floor(w * 0.53);
      const seedY = Math.floor(h * 0.58);
      const rowData = ctx.getImageData(0, seedY, w, 1).data;
      if (!isLightBoxPixel(rowData, seedX * 4)) {
        return fallback;
      }

      let minX = seedX;
      while (minX > 0 && isLightBoxPixel(rowData, (minX - 1) * 4)) {
        minX -= 1;
      }
      let maxX = seedX;
      while (maxX < w - 1 && isLightBoxPixel(rowData, (maxX + 1) * 4)) {
        maxX += 1;
      }

      const midX = Math.floor((minX + maxX) / 2);
      const colData = ctx.getImageData(midX, 0, 1, h).data;
      let minY = seedY;
      while (minY > 0 && isLightBoxPixel(colData, (minY - 1) * 4)) {
        minY -= 1;
      }
      let maxY = seedY;
      while (maxY < h - 1 && isLightBoxPixel(colData, (maxY + 1) * 4)) {
        maxY += 1;
      }

      if ((maxX - minX) > w * 0.5 && (maxY - minY) > h * 0.5) {
        const result = { minX, maxX: maxX + 1, minY, maxY: maxY + 1 };
        qrContentBoxCache.set(cacheKey, result);
        return result;
      }
    } catch (_) {
      // Fallback if canvas pixel read is unavailable
    }

    return fallback;
  }

  function makeQRTransparentCanvas(qrSource, size, scratch) {
    const pxSize = Math.max(1, Math.round(size));
    const srcW = Math.max(1, Math.round(qrSource.width || qrSource.naturalWidth || pxSize));
    const srcH = Math.max(1, Math.round(qrSource.height || qrSource.naturalHeight || pxSize));

    const ownsSrc = !(scratch && scratch.srcCanvas);
    const srcCanvas = ownsSrc ? document.createElement('canvas') : scratch.srcCanvas;
    if (srcCanvas.width !== srcW) srcCanvas.width = srcW;
    if (srcCanvas.height !== srcH) srcCanvas.height = srcH;
    const sCtx = srcCanvas.getContext('2d');
    if (!sCtx) {
      if (ownsSrc) releaseQRCanvas(srcCanvas);
      return qrSource;
    }

    sCtx.clearRect(0, 0, srcW, srcH);
    sCtx.imageSmoothingEnabled = false;
    sCtx.drawImage(qrSource, 0, 0, srcW, srcH);

    let qrMinX = srcW;
    let qrMaxX = -1;
    let qrMinY = srcH;
    let qrMaxY = -1;

    try {
      const frame = sCtx.getImageData(0, 0, srcW, srcH);
      const pixels = frame.data;
      for (let y = 0; y < srcH; y += 1) {
        const rowOffset = y * srcW * 4;
        for (let x = 0; x < srcW; x += 1) {
          const i = rowOffset + (x * 4);
          if (pixels[i] > 200 && pixels[i + 1] > 200 && pixels[i + 2] > 200) {
            pixels[i + 3] = 0;
          } else if (pixels[i + 3] > 0) {
            if (x < qrMinX) qrMinX = x;
            if (x > qrMaxX) qrMaxX = x;
            if (y < qrMinY) qrMinY = y;
            if (y > qrMaxY) qrMaxY = y;
          }
        }
      }
      sCtx.putImageData(frame, 0, 0);
    } catch (_) {
      // Ignore if tainted
    }

    const cropX = qrMaxX >= qrMinX ? qrMinX : 0;
    const cropY = qrMaxY >= qrMinY ? qrMinY : 0;
    const cropW = qrMaxX >= qrMinX ? (qrMaxX - qrMinX + 1) : srcW;
    const cropH = qrMaxY >= qrMinY ? (qrMaxY - qrMinY + 1) : srcH;

    const outCanvas = (scratch && scratch.outCanvas) ? scratch.outCanvas : document.createElement('canvas');
    if (outCanvas.width !== pxSize) outCanvas.width = pxSize;
    if (outCanvas.height !== pxSize) outCanvas.height = pxSize;
    const oCtx = outCanvas.getContext('2d');
    if (!oCtx) {
      if (ownsSrc) releaseQRCanvas(srcCanvas);
      return qrSource;
    }

    oCtx.clearRect(0, 0, pxSize, pxSize);
    oCtx.imageSmoothingEnabled = false;
    oCtx.drawImage(srcCanvas, cropX, cropY, cropW, cropH, 0, 0, pxSize, pxSize);
    if (ownsSrc) releaseQRCanvas(srcCanvas);
    return outCanvas;
  }

  function createQRCodeSource(token, pxSize) {
    return new Promise((resolve) => {
      if (typeof root.QRCode !== 'function') {
        resolve({ source: null, cleanup: () => {} });
        return;
      }
      const holder = document.createElement('div');
      try {
        new root.QRCode(holder, {
          text: String(token || '-'),
          width: pxSize,
          height: pxSize,
          colorDark: '#09090b',
          colorLight: 'rgba(0,0,0,0)',
          correctLevel: root.QRCode.CorrectLevel ? root.QRCode.CorrectLevel.H : 2,
        });
      } catch (_) {
        resolve({ source: null, cleanup: () => {} });
        return;
      }

      const qrCanvas = holder.querySelector('canvas');
      const cleanup = () => {
        if (qrCanvas) releaseQRCanvas(qrCanvas);
        holder.textContent = '';
      };

      if (qrCanvas) {
        resolve({ source: qrCanvas, cleanup });
        return;
      }
      const qrImg = holder.querySelector('img');
      if (qrImg) {
        if (qrImg.complete) {
          resolve({ source: qrImg, cleanup });
        } else {
          qrImg.onload = () => resolve({ source: qrImg, cleanup });
          qrImg.onerror = () => {
            cleanup();
            resolve({ source: null, cleanup: () => {} });
          };
        }
        return;
      }
      cleanup();
      resolve({ source: null, cleanup: () => {} });
    });
  }

  function normalizeQRCardData(raw) {
    const src = raw || {};
    const idSantri = src.id_santri || '-';
    return {
      id_santri: idSantri,
      nama: String(src.nama || src.nama_lengkap || '-').trim(),
      kelas: String(src.kelas || '-').trim(),
      token: String(src.token || src.qr_token || `QR-MDTA-${src.id_santri || ''}`).trim(),
    };
  }

  function loadCustomLogoImage(url) {
    if (!url) return Promise.resolve(null);
    if (qrLogoPromiseCache.has(url)) return qrLogoPromiseCache.get(url);
    const p = new Promise((resolve) => {
      const img = new Image();
      if (/^https?:\/\//i.test(url)) {
        img.crossOrigin = 'anonymous';
      }
      img.onload = () => resolve(img);
      img.onerror = () => {
        qrLogoPromiseCache.delete(url);
        resolve(null);
      };
      img.src = url;
    });
    qrLogoPromiseCache.set(url, p);
    return p;
  }

  function drawCustomQRHeader(ctx, w, headerH, marginX, lembaga, logoImg) {
    if (headerH <= 16) return;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, w, headerH);
    ctx.clip();

    const grad = ctx.createLinearGradient(0, 0, w, headerH);
    grad.addColorStop(0, '#14533c');
    grad.addColorStop(0.55, '#1e6b4c');
    grad.addColorStop(1, '#2b7d59');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, headerH);

    if (logoImg && logoImg.naturalWidth > 0 && logoImg.naturalHeight > 0) {
      ctx.save();
      ctx.globalAlpha = 0.08;
      const wmSize = headerH * 1.35;
      ctx.drawImage(logoImg, w * 0.42 - wmSize / 2, headerH * 0.5 - wmSize / 2, wmSize, wmSize);
      ctx.restore();
    }

    const pillH = Math.round(headerH * 0.44);
    const pillW = Math.round(Math.min(w * 0.24, pillH * 1.65));
    const pillX = w - pillW;
    const pillY = Math.round((headerH - pillH) * 0.48);
    const pillR = Math.round(pillH / 2);

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.moveTo(w, pillY);
    ctx.lineTo(pillX + pillR, pillY);
    ctx.arc(pillX + pillR, pillY + pillR, pillR, -Math.PI / 2, Math.PI / 2, true);
    ctx.lineTo(w, pillY + pillH);
    ctx.closePath();
    ctx.fill();

    if (logoImg && logoImg.naturalWidth > 0 && logoImg.naturalHeight > 0) {
      const pad = Math.round(pillH * 0.14);
      const availW = pillW - pad * 2;
      const availH = pillH - pad * 2;
      const scale = Math.min(availW / logoImg.naturalWidth, availH / logoImg.naturalHeight);
      const drawW = logoImg.naturalWidth * scale;
      const drawH = logoImg.naturalHeight * scale;
      const lx = pillX + (pillW - drawW) / 2;
      const ly = pillY + (pillH - drawH) / 2;
      ctx.drawImage(logoImg, lx, ly, drawW, drawH);
    }

    const textMaxW = Math.max(120, pillX - marginX - Math.round(w * 0.03));
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';

    const title1 = 'KARTU PRESENSI SANTRI';
    let f1 = Math.round(headerH * 0.205);
    ctx.font = `800 ${f1}px 'Inter', sans-serif`;
    while (f1 > 14 && ctx.measureText(title1).width > textMaxW) {
      f1 -= 1;
      ctx.font = `800 ${f1}px 'Inter', sans-serif`;
    }

    const title2 = String((lembaga && (lembaga.yayasan || lembaga.nama)) || 'PORTAL MADRASAH').toUpperCase();
    let f2 = Math.round(headerH * 0.145);
    ctx.font = `700 ${f2}px 'Inter', sans-serif`;
    while (f2 > 12 && ctx.measureText(title2).width > textMaxW) {
      f2 -= 1;
      ctx.font = `700 ${f2}px 'Inter', sans-serif`;
    }

    const rawAddr = String((lembaga && lembaga.alamat) || '').trim();
    const f3 = Math.max(11, Math.round(headerH * 0.095));
    let addrDisplay = rawAddr;
    ctx.font = `500 ${f3}px 'Inter', sans-serif`;
    while (addrDisplay.length > 10 && ctx.measureText(addrDisplay).width > textMaxW) {
      addrDisplay = addrDisplay.slice(0, -2) + '…';
    }

    const gap1 = Math.round(headerH * 0.045);
    const gap2 = Math.round(headerH * 0.05);
    const blockH = f1 + gap1 + f2 + (addrDisplay ? gap2 + f3 : 0);
    const ty = Math.round((headerH - blockH) / 2);

    ctx.font = `800 ${f1}px 'Inter', sans-serif`;
    ctx.fillStyle = '#bef264';
    ctx.fillText(title1, marginX, ty);

    ctx.font = `700 ${f2}px 'Inter', sans-serif`;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(title2, marginX, ty + f1 + gap1);

    if (addrDisplay) {
      ctx.font = `500 ${f3}px 'Inter', sans-serif`;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.fillText(addrDisplay, marginX, ty + f1 + gap1 + f2 + gap2);
    }

    ctx.restore();
  }

  async function renderSantriQRCardCanvas(targetCanvas, rawData, opts = {}) {
    if (!targetCanvas || !rawData) return null;
    if (typeof root.QRCode !== 'function') {
      await ensureQRLibs({ needPdf: false });
    }
    const data = normalizeQRCardData(rawData);
    const minWidth = Number(opts.minWidth) || 1000;
    const scratch = opts.scratch || null;
    const tplImg = await loadQRTemplateImage();

    let targetW = minWidth;
    let targetH = Math.round(minWidth * 1.25);
    if (tplImg && tplImg.naturalWidth > 0 && tplImg.naturalHeight > 0) {
      const scale = tplImg.naturalWidth < minWidth ? (minWidth / tplImg.naturalWidth) : 1;
      targetW = Math.round(tplImg.naturalWidth * scale);
      targetH = Math.round(tplImg.naturalHeight * scale);
    }

    if (targetCanvas.width !== targetW) targetCanvas.width = targetW;
    if (targetCanvas.height !== targetH) targetCanvas.height = targetH;

    const ctx = targetCanvas.getContext('2d');
    if (!ctx) return null;

    const lembaga = getLembagaInfo();
    const logoUrl = (lembaga && lembaga.logo_data_url) || '';
    const baseKey = [
      targetW,
      targetH,
      tplImg && tplImg.naturalWidth > 0 ? 'tpl' : 'fallback',
      logoUrl,
      (lembaga && (lembaga.yayasan || lembaga.nama)) || '',
      (lembaga && lembaga.alamat) || '',
    ].join('|');

    let bounds = null;
    if (scratch && scratch.baseCanvas && scratch.baseKey === baseKey && scratch.bounds) {
      ctx.clearRect(0, 0, targetW, targetH);
      ctx.drawImage(scratch.baseCanvas, 0, 0);
      bounds = scratch.bounds;
    } else {
      const baseTarget = (scratch && scratch.baseCanvas) ? scratch.baseCanvas : targetCanvas;
      if (baseTarget.width !== targetW) baseTarget.width = targetW;
      if (baseTarget.height !== targetH) baseTarget.height = targetH;
      const baseCtx = baseTarget === targetCanvas ? ctx : baseTarget.getContext('2d');
      if (!baseCtx) return null;

      if (tplImg && tplImg.naturalWidth > 0) {
        baseCtx.drawImage(tplImg, 0, 0, targetW, targetH);
      } else {
        baseCtx.fillStyle = '#2d6a4f';
        baseCtx.fillRect(0, 0, targetW, targetH);
        baseCtx.fillStyle = '#f2f3f2';
        baseCtx.fillRect(
          targetW * 0.0586,
          targetH * 0.2422,
          targetW - (targetW * 0.0586),
          targetH * 0.7051
        );
      }

      bounds = detectContentBox(baseCtx, targetW, targetH);
      if (logoUrl) {
        const customLogo = await loadCustomLogoImage(logoUrl);
        const headerH = Math.max(0, Math.floor(bounds.minY - 4));
        drawCustomQRHeader(baseCtx, targetW, headerH, Math.round(bounds.minX), lembaga, customLogo);
      }

      if (scratch && scratch.baseCanvas) {
        scratch.baseKey = baseKey;
        scratch.bounds = bounds;
        ctx.clearRect(0, 0, targetW, targetH);
        ctx.drawImage(scratch.baseCanvas, 0, 0);
      }
    }

    const boxW = bounds.maxX - bounds.minX;
    const boxH = bounds.maxY - bounds.minY;
    const centerX = bounds.minX + (boxW / 2);
    const centerY = bounds.minY + (boxH / 2);

    const qrSize = Math.round(boxW * 0.44);
    const gapQRtoName = Math.round(boxH * 0.055);
    const gapNameToClass = Math.round(boxH * 0.020);
    const gapClassToToken = Math.round(boxH * 0.018);
    const maxTextWidth = boxW * 0.86;

    const namaText = data.nama || '-';
    let nameFontSize = Math.round(boxW * 0.060);
    ctx.font = `700 ${nameFontSize}px 'Inter', sans-serif`;
    while (nameFontSize > 16 && ctx.measureText(namaText).width > maxTextWidth) {
      nameFontSize -= 2;
      ctx.font = `700 ${nameFontSize}px 'Inter', sans-serif`;
    }

    const metaText = `${data.kelas || '-'}  ·  ID: ${data.id_santri || '-'}`;
    let classFontSize = Math.round(boxW * 0.036);
    ctx.font = `600 ${classFontSize}px 'Inter', sans-serif`;
    while (classFontSize > 12 && ctx.measureText(metaText).width > maxTextWidth) {
      classFontSize -= 1;
      ctx.font = `600 ${classFontSize}px 'Inter', sans-serif`;
    }

    const tokenText = data.token || '-';
    let tokenFontSize = Math.round(boxW * 0.025);
    ctx.font = `500 ${tokenFontSize}px 'Inter', sans-serif`;
    while (tokenFontSize > 11 && ctx.measureText(tokenText).width > maxTextWidth) {
      tokenFontSize -= 1;
      ctx.font = `500 ${tokenFontSize}px 'Inter', sans-serif`;
    }

    const totalHeight = qrSize + gapQRtoName + nameFontSize + gapNameToClass + classFontSize + gapClassToToken + tokenFontSize;
    const startY = Math.round(centerY - (totalHeight / 2));
    const qrX = Math.round(centerX - (qrSize / 2));
    const qrY = startY;

    const qrResult = await createQRCodeSource(tokenText, Math.max(360, qrSize));
    if (qrResult && qrResult.source) {
      let transparentQr = null;
      try {
        transparentQr = makeQRTransparentCanvas(qrResult.source, qrSize, scratch);
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(transparentQr, qrX, qrY, qrSize, qrSize);
        ctx.imageSmoothingEnabled = true;
      } finally {
        if (typeof qrResult.cleanup === 'function') qrResult.cleanup();
        if (!scratch && transparentQr && transparentQr !== qrResult.source) {
          releaseQRCanvas(transparentQr);
        }
      }
    }

    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';

    const nameY = startY + qrSize + gapQRtoName;
    ctx.font = `700 ${nameFontSize}px 'Inter', sans-serif`;
    ctx.fillStyle = '#0F172A';
    ctx.fillText(namaText, centerX, nameY);

    const classY = nameY + nameFontSize + gapNameToClass;
    ctx.font = `600 ${classFontSize}px 'Inter', sans-serif`;
    ctx.fillStyle = '#166534';
    ctx.fillText(metaText, centerX, classY);

    const tokenY = classY + classFontSize + gapClassToToken;
    ctx.font = `500 ${tokenFontSize}px 'Inter', sans-serif`;
    ctx.fillStyle = '#64748B';
    ctx.fillText(tokenText, centerX, tokenY);

    return targetCanvas;
  }

  function sanitizeQRBatchSlug(kelasLabel) {
    return String(kelasLabel || 'Semua Kelas')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'semua-kelas';
  }

  async function downloadAllSantriQRPdf(santriList, kelasLabel, opts = {}) {
    const list = Array.isArray(santriList) ? santriList : [];
    if (list.length === 0) {
      throw new Error('Tidak ada data santri untuk diunduh kartu QR-nya.');
    }

    await ensureQRLibs({ needPdf: true });
    await loadQRTemplateImage();

    const jsPDFCtor = root.jspdf && root.jspdf.jsPDF;
    if (!jsPDFCtor) {
      throw new Error('Library jsPDF belum termuat.');
    }

    const labelText = kelasLabel || 'Semua Kelas';
    const fileName = `Kartu-QR-Santri-${sanitizeQRBatchSlug(labelText)}.pdf`;
    const signal = opts.signal || null;
    const onProgress = typeof opts.onProgress === 'function' ? opts.onProgress : null;

    const doc = new jsPDFCtor({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const pageW = 210;
    const pageH = 297;
    const margin = 8;
    const gap = 4;
    const cols = 3;
    const rows = 3;
    const perPage = cols * rows;
    const cardW = (pageW - (margin * 2) - (gap * (cols - 1))) / cols;
    const maxCardH = (pageH - (margin * 2) - (gap * (rows - 1))) / rows;

    const workCanvas = document.createElement('canvas');
    const scratch = createQRScratchPool();
    const failed = [];
    let rendered = 0;
    let cardAspect = 0.8;

    try {
      for (let idx = 0; idx < list.length; idx += 1) {
        if (signal && signal.aborted) {
          return { cancelled: true, rendered, total: list.length, failed };
        }
        const cardData = normalizeQRCardData(list[idx]);
        try {
          const okCanvas = await renderSantriQRCardCanvas(workCanvas, cardData, { minWidth: 720, scratch });
          if (!okCanvas) throw new Error('Canvas kartu tidak tersedia.');
          if (rendered === 0 && workCanvas.height > 0) {
            cardAspect = workCanvas.width / workCanvas.height;
          }

          const naturalH = cardW / cardAspect;
          const drawH = Math.min(naturalH, maxCardH);
          const drawW = drawH * cardAspect;
          const cellOffsetX = (cardW - drawW) / 2;

          if (rendered > 0 && rendered % perPage === 0) {
            doc.addPage();
          }
          const slot = rendered % perPage;
          const col = slot % cols;
          const row = Math.floor(slot / cols);
          const x = margin + (col * (cardW + gap)) + cellOffsetX;
          const y = margin + (row * (drawH + gap));
          const jpegUrl = workCanvas.toDataURL('image/jpeg', 0.92);
          doc.addImage(jpegUrl, 'JPEG', x, y, drawW, drawH, undefined, 'FAST');
          rendered += 1;
        } catch (err) {
          failed.push({
            id_santri: cardData.id_santri,
            nama: cardData.nama,
            error: err && err.message ? err.message : 'Gagal merender kartu.',
          });
        }

        if (onProgress) {
          onProgress({
            completed: idx + 1,
            rendered,
            failed: failed.length,
            total: list.length,
            currentName: cardData.nama,
          });
        }
        if ((idx + 1) % 2 === 0) {
          await yieldToMain();
        }
      }

      if (signal && signal.aborted) {
        return { cancelled: true, rendered, total: list.length, failed };
      }
      if (rendered === 0) {
        throw new Error('Tidak ada kartu QR yang berhasil dibuat.');
      }

      doc.save(fileName);
      return { cancelled: false, fileName, rendered, total: list.length, failed };
    } finally {
      releaseQRCanvas(workCanvas);
      releaseQRScratchPool(scratch);
    }
  }

  function printAllSantriQRCards(santriList, kelasLabel) {
    const list = Array.isArray(santriList) ? santriList : [];
    if (list.length === 0) {
      throw new Error('Tidak ada data santri untuk dicetak kartu QR-nya.');
    }
    const win = root.open('', '_blank', 'width=980,height=800');
    if (!win) {
      throw new Error('Popup diblokir browser. Izinkan popup untuk mencetak semua kartu QR.');
    }

    const labelText = kelasLabel || 'Semua Kelas';
    const safeKelasFile = sanitizeQRBatchSlug(labelText);

    win.document.open();
    win.document.write(`<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <title>Cetak Kartu QR Santri - ${escapeHtml(labelText)}</title>
  <style>
    @page { size: A4 portrait; margin: 8mm; }
    * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    body { font-family: system-ui, -apple-system, 'Segoe UI', Arial, sans-serif; margin: 0; padding: 14px; color: #0F172A; background: #fff; }
    .toolbar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 14px; padding-bottom: 10px; border-bottom: 2px solid #047857; }
    .toolbar h1 { font-size: 15px; margin: 0; }
    .toolbar-status { font-size: 12px; color: #475569; margin-top: 2px; display: block; }
    .toolbar-status.is-error { color: #B91C1C; font-weight: 600; }
    .toolbar-actions { display: flex; gap: 8px; flex-wrap: wrap; }
    .toolbar button { min-height: 44px; padding: 8px 16px; border: 1px solid transparent; border-radius: 999px; font-weight: 700; cursor: pointer; font-size: 13px; }
    .toolbar button:focus-visible { outline: 2px solid #047857; outline-offset: 2px; }
    .toolbar button:disabled { opacity: 0.55; cursor: not-allowed; }
    .btn-pdf { background: #ffffff; color: #047857; border-color: #047857 !important; }
    .btn-print { background: #047857; color: #fff; }
    .qr-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
    @media screen and (max-width: 600px) { .qr-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
    .qr-card-item { break-inside: avoid; page-break-inside: avoid; border-radius: 8px; overflow: hidden; border: 1px solid rgba(15, 23, 42, 0.08); }
    .qr-card-item img { width: 100%; height: auto; display: block; }
    @media print {
      .toolbar { display: none; }
      body { padding: 0; }
      .qr-grid { gap: 4mm; }
      .qr-card-item { border: none; }
    }
  </style>
</head>
<body>
  <div class="toolbar">
    <div>
      <h1>Kartu QR Santri: ${escapeHtml(labelText)} (${list.length} santri)</h1>
      <span id="qr-batch-status" class="toolbar-status" role="status" aria-live="polite">Menyiapkan kartu 0 / ${list.length}...</span>
    </div>
    <div class="toolbar-actions">
      <button id="btn-batch-pdf" class="btn-pdf" type="button" disabled>Unduh PDF (A4)</button>
      <button id="btn-batch-print" class="btn-print" type="button" disabled>Cetak / Simpan PDF</button>
    </div>
  </div>
  <div id="qr-batch-grid" class="qr-grid"></div>
</body>
</html>`);
    win.document.close();

    (async () => {
      const gridEl = win.document.getElementById('qr-batch-grid');
      const statusEl = win.document.getElementById('qr-batch-status');
      const printBtn = win.document.getElementById('btn-batch-print');
      const pdfBtn = win.document.getElementById('btn-batch-pdf');
      if (!gridEl) return;

      try {
        await ensureQRLibs({ needPdf: false });
      } catch (err) {
        if (statusEl && !win.closed) {
          statusEl.classList.add('is-error');
          statusEl.textContent = err && err.message ? err.message : 'Library QR belum termuat.';
        }
        return;
      }

      const pdfPreload = ensureQRLibs({ needPdf: true }).catch(() => {});
      const workCanvas = document.createElement('canvas');
      const scratch = createQRScratchPool();
      const renderedDataUrls = [];
      const renderedImgs = [];
      let failedCount = 0;
      let cardAspect = 0.8;

      try {
        await loadQRTemplateImage();

        for (let idx = 0; idx < list.length; idx += 1) {
          if (win.closed) return;
          const cardData = normalizeQRCardData(list[idx]);
          try {
            const rendered = await renderSantriQRCardCanvas(workCanvas, cardData, { minWidth: 720, scratch });
            if (!rendered || win.closed) return;

            if (renderedDataUrls.length === 0 && workCanvas.height > 0) {
              cardAspect = workCanvas.width / workCanvas.height;
            }
            const dataUrl = workCanvas.toDataURL('image/jpeg', 0.92);
            renderedDataUrls.push(dataUrl);

            const wrap = win.document.createElement('div');
            wrap.className = 'qr-card-item';
            const img = win.document.createElement('img');
            img.width = workCanvas.width;
            img.height = workCanvas.height;
            img.loading = 'eager';
            img.decoding = 'sync';
            img.src = dataUrl;
            img.alt = `Kartu QR ${cardData.nama}`;
            wrap.appendChild(img);
            gridEl.appendChild(wrap);
            renderedImgs.push(img);
          } catch (_) {
            failedCount += 1;
          }

          if (statusEl && !win.closed) {
            statusEl.textContent = `Menyiapkan kartu ${idx + 1} / ${list.length}...`;
          }
          if ((idx + 1) % 2 === 0) {
            await yieldToMain();
          }
        }
      } finally {
        releaseQRCanvas(workCanvas);
        releaseQRScratchPool(scratch);
      }

      if (win.closed) return;
      if (renderedDataUrls.length === 0) {
        if (statusEl) {
          statusEl.classList.add('is-error');
          statusEl.textContent = 'Gagal merender kartu QR santri.';
        }
        return;
      }

      if (statusEl) {
        statusEl.textContent = failedCount > 0
          ? `Siap cetak (${renderedDataUrls.length} kartu selesai, ${failedCount} gagal)`
          : `Siap cetak (${renderedDataUrls.length} kartu · sama dengan preview)`;
      }
      if (printBtn) {
        printBtn.disabled = false;
        printBtn.addEventListener('click', async () => {
          await Promise.all(renderedImgs.map((im) => (im.decode ? im.decode().catch(() => {}) : Promise.resolve())));
          if (!win.closed) win.print();
        });
      }
      if (pdfBtn) {
        await pdfPreload;
        const jsPDFCtor = root.jspdf && root.jspdf.jsPDF;
        if (jsPDFCtor) {
          pdfBtn.disabled = false;
          pdfBtn.addEventListener('click', () => {
            const doc = new jsPDFCtor({ orientation: 'portrait', unit: 'mm', format: 'a4' });
            const pageW = 210;
            const pageH = 297;
            const margin = 8;
            const gap = 4;
            const cols = 3;
            const rows = 3;
            const perPage = cols * rows;
            const cardW = (pageW - (margin * 2) - (gap * (cols - 1))) / cols;
            const maxCardH = (pageH - (margin * 2) - (gap * (rows - 1))) / rows;
            const naturalH = cardW / cardAspect;
            const drawH = Math.min(naturalH, maxCardH);
            const drawW = drawH * cardAspect;
            const cellOffsetX = (cardW - drawW) / 2;

            renderedDataUrls.forEach((url, i) => {
              if (i > 0 && i % perPage === 0) doc.addPage();
              const slot = i % perPage;
              const col = slot % cols;
              const row = Math.floor(slot / cols);
              const x = margin + (col * (cardW + gap)) + cellOffsetX;
              const y = margin + (row * (drawH + gap));
              doc.addImage(url, 'JPEG', x, y, drawW, drawH, undefined, 'FAST');
            });
            doc.save(`Kartu-QR-Santri-${safeKelasFile}.pdf`);
          });
        } else {
          pdfBtn.title = 'Library jsPDF belum termuat.';
        }
      }
    })();
  }

  root.MDTA_EXPORT = {
    downloadCSV,
    downloadExcelXLSX,
    downloadTemplateXLSX,
    buildOfficialTablePDF,
    backupPdfToDrive,
    renderSantriQRCardCanvas,
    downloadAllSantriQRPdf,
    printAllSantriQRCards,
    downloadSystemBackupJSON,
    compressImageFile,
    parseMultiFormatFile,
    shareWhatsAppSummary,
  };
})(window);
