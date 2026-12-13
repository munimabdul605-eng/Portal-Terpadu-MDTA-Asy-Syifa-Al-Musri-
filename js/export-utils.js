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

  function downloadExcelXLSX(filename, sheets) {
    const safeName = String(filename || 'Laporan-MDTA.xlsx').replace(/\.csv$/i, '.xlsx');
    const sheetList = Array.isArray(sheets) ? sheets : [];
    if (sheetList.length === 0) return null;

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
      return new Date().toISOString().slice(0, 10);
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
    const safeName = String(filename || `Backup-Portal-MDTA-${new Date().toISOString().slice(0, 10)}.json`);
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

  function printAllSantriQRCards(santriList, kelasLabel) {
    const list = Array.isArray(santriList) ? santriList : [];
    if (list.length === 0) {
      throw new Error('Tidak ada data santri untuk dicetak kartu QR-nya.');
    }
    const win = root.open('', '_blank', 'width=960,height=780');
    if (!win) {
      throw new Error('Popup diblokir browser. Izinkan popup untuk mencetak semua kartu QR.');
    }

    const lembaga = getLembagaInfo();
    const cardsHtml = list
      .map((s, idx) => {
        const nama = escapeHtml(s.nama_lengkap || '-');
        const idS = escapeHtml(s.id_santri || '-');
        const kelas = escapeHtml(s.kelas || '-');
        const jk = escapeHtml(s.jk_short || (s.jenis_kelamin ? String(s.jenis_kelamin).charAt(0).toUpperCase() : '-'));
        const token = escapeHtml(s.qr_token || `QR-MDTA-${s.id_santri || idx}`);
        return `
          <div class="qr-card" data-qr-idx="${idx}" data-qr-token="${token}">
            <div class="qr-card-head">
              <strong>${escapeHtml(lembaga.nama)}</strong>
              <span>Kartu Presensi Santri</span>
            </div>
            <div class="qr-box" id="qr-slot-${idx}"></div>
            <div class="qr-meta">
              <div class="qr-name">${nama}</div>
              <div class="qr-sub">${idS} &middot; ${kelas} &middot; JK: ${jk}</div>
              <div class="qr-token">${token}</div>
            </div>
          </div>
        `;
      })
      .join('');

    win.document.open();
    win.document.write(`<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <title>Cetak Kartu QR Santri - ${escapeHtml(kelasLabel || 'Semua Kelas')}</title>
  <style>
    * { box-sizing: border-box; }
    body { font-family: Arial, sans-serif; margin: 0; padding: 14px; color: #0F172A; background: #fff; }
    .toolbar { display: flex; align-items: center; justify-content: space-between; margin-bottom: 14px; padding-bottom: 10px; border-bottom: 2px solid #059669; }
    .toolbar h1 { font-size: 15px; margin: 0; }
    .toolbar button { padding: 8px 16px; border: none; border-radius: 999px; background: #059669; color: #fff; font-weight: 700; cursor: pointer; }
    .qr-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; }
    .qr-card { border: 1.5px solid #059669; border-radius: 12px; padding: 10px; text-align: center; break-inside: avoid; page-break-inside: avoid; }
    .qr-card-head { border-bottom: 1px solid #d1d5db; padding-bottom: 6px; margin-bottom: 8px; }
    .qr-card-head strong { display: block; font-size: 10px; letter-spacing: 0.03em; }
    .qr-card-head span { font-size: 9px; color: #4b5563; }
    .qr-box { width: 112px; height: 112px; margin: 0 auto 8px; display: flex; align-items: center; justify-content: center; }
    .qr-box img, .qr-box canvas { max-width: 112px; max-height: 112px; }
    .qr-name { font-size: 11.5px; font-weight: 700; margin-bottom: 2px; }
    .qr-sub { font-size: 9.5px; color: #374151; }
    .qr-token { font-size: 8.5px; color: #6b7280; margin-top: 2px; font-family: monospace; }
    @media print {
      .toolbar { display: none; }
      body { padding: 4mm; }
    }
  </style>
</head>
<body>
  <div class="toolbar">
    <div>
      <h1>Kartu QR Santri &mdash; ${escapeHtml(kelasLabel || 'Semua Kelas')} (${list.length} santri)</h1>
    </div>
    <button type="button" onclick="window.print()">Cetak / Simpan PDF</button>
  </div>
  <div class="qr-grid">${cardsHtml}</div>
</body>
</html>`);
    win.document.close();

    const renderQRs = () => {
      list.forEach((s, idx) => {
        const slot = win.document.getElementById(`qr-slot-${idx}`);
        if (!slot) return;
        const tokenVal = String(s.qr_token || `QR-MDTA-${s.id_santri || idx}`);
        if (typeof root.QRCode === 'function') {
          try {
            new root.QRCode(slot, {
              text: tokenVal,
              width: 110,
              height: 110,
              correctLevel: root.QRCode.CorrectLevel ? root.QRCode.CorrectLevel.M : 0,
            });
          } catch (e) {
            slot.textContent = tokenVal;
          }
        } else {
          slot.textContent = tokenVal;
        }
      });
    };
    setTimeout(renderQRs, 60);
  }

  root.MDTA_EXPORT = {
    downloadCSV,
    downloadExcelXLSX,
    downloadTemplateXLSX,
    buildOfficialTablePDF,
    backupPdfToDrive,
    printAllSantriQRCards,
    downloadSystemBackupJSON,
    compressImageFile,
    parseMultiFormatFile,
    shareWhatsAppSummary,
  };
})(window);
