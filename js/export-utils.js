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

  function buildOfficialTablePDF(opts) {
    if (!root.jspdf || typeof root.jspdf.jsPDF !== 'function') {
      throw new Error('Library jsPDF belum termuat. Periksa koneksi internet Anda lalu muat ulang.');
    }

    const cfg = opts || {};
    const orientation = cfg.orientation === 'landscape' ? 'landscape' : 'portrait';
    const doc = new root.jspdf.jsPDF({ orientation, unit: 'mm', format: 'a4' });
    const pageW = doc.internal.pageSize.getWidth();
    const pageH = doc.internal.pageSize.getHeight();
    const marginX = 14;
    const contentW = pageW - marginX * 2;
    const centerX = pageW / 2;

    const title = String(cfg.title || 'LAPORAN RESMI MDTA');
    const metaLines = Array.isArray(cfg.metaLines) ? cfg.metaLines.filter(Boolean) : [];
    const columns = Array.isArray(cfg.columns) ? cfg.columns : [];
    const rows = Array.isArray(cfg.rows) ? cfg.rows : [];
    const filename = String(cfg.filename || 'Laporan-MDTA.pdf');
    const guruName = String(cfg.guruName || 'Guru Pengampu');
    const kepsekName = String(cfg.kepsekName || 'Kepala Madrasah');
    const printedDate = String(cfg.printedDate || formatDateIndoShort(new Date()));

    // Normalize column widths proportionally to fit contentW
    const rawWeights = columns.map((c) => Number(c.width) || 1);
    const totalWeight = rawWeights.reduce((a, b) => a + b, 0) || 1;
    const colWidths = rawWeights.map((w) => (w / totalWeight) * contentW);

    const drawKopSurat = (includeMeta) => {
      let y = 14;
      doc.setTextColor(17, 19, 23);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.text('MADRASAH DINIYAH TAKMILIYAH AWALIYAH (MDTA)', centerX, y, { align: 'center' });
      y += 5.5;
      doc.setFontSize(14);
      doc.text("MDTA ASY-SYIFA AL-MUSRI'", centerX, y, { align: 'center' });
      y += 4.5;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      doc.setTextColor(75, 85, 104);
      doc.text('Bojongsoang, Kabupaten Bandung - Jawa Barat', centerX, y, { align: 'center' });
      y += 3.5;

      // Double divider line
      doc.setDrawColor(24, 26, 31);
      doc.setLineWidth(0.7);
      doc.line(marginX, y, pageW - marginX, y);
      doc.setLineWidth(0.25);
      doc.line(marginX, y + 1.1, pageW - marginX, y + 1.1);
      y += 6.5;

      doc.setTextColor(17, 19, 23);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.text(title, centerX, y, { align: 'center' });
      y += 5;

      if (includeMeta && metaLines.length > 0) {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.5);
        doc.setTextColor(55, 65, 81);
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

    const drawTableHeader = (y) => {
      const headerH = 8;
      doc.setFillColor(232, 242, 254);
      doc.setDrawColor(180, 196, 218);
      doc.setLineWidth(0.25);
      doc.rect(marginX, y, contentW, headerH, 'FD');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(17, 19, 23);

      let cx = marginX;
      columns.forEach((col, i) => {
        const w = colWidths[i];
        if (i > 0) doc.line(cx, y, cx, y + headerH);
        const align = col.align === 'center' ? 'center' : col.align === 'right' ? 'right' : 'left';
        const tx = align === 'center' ? cx + w / 2 : align === 'right' ? cx + w - 2 : cx + 2;
        const label = String(col.label || '');
        doc.text(label, tx, y + 5.3, { align });
        cx += w;
      });
      return y + headerH;
    };

    let y = drawKopSurat(true);
    y = drawTableHeader(y);

    const lineHeight = 4.1;
    const cellPadY = 2.2;
    const bottomLimit = pageH - 20;

    if (rows.length === 0) {
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(8.5);
      doc.setTextColor(107, 114, 128);
      doc.rect(marginX, y, contentW, 10, 'S');
      doc.text('Tidak ada data untuk dicetak.', centerX, y + 6.2, { align: 'center' });
      y += 12;
    } else {
      rows.forEach((row, rIdx) => {
        const wrappedCells = columns.map((col, cIdx) => {
          const val = row && row[cIdx] !== undefined && row[cIdx] !== null ? String(row[cIdx]) : '-';
          const maxW = Math.max(6, colWidths[cIdx] - 4);
          return doc.splitTextToSize(val, maxW);
        });
        const maxLines = Math.max(1, ...wrappedCells.map((lines) => lines.length));
        const rowH = Math.max(7, maxLines * lineHeight + cellPadY * 2);

        if (y + rowH > bottomLimit) {
          doc.addPage();
          y = drawKopSurat(false);
          y = drawTableHeader(y);
        }

        if (rIdx % 2 === 1) {
          doc.setFillColor(248, 250, 253);
          doc.rect(marginX, y, contentW, rowH, 'F');
        }
        doc.setDrawColor(214, 220, 230);
        doc.setLineWidth(0.2);
        doc.rect(marginX, y, contentW, rowH, 'S');

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        doc.setTextColor(17, 19, 23);

        let cx = marginX;
        columns.forEach((col, cIdx) => {
          const w = colWidths[cIdx];
          if (cIdx > 0) doc.line(cx, y, cx, y + rowH);
          const align = col.align === 'center' ? 'center' : col.align === 'right' ? 'right' : 'left';
          const tx = align === 'center' ? cx + w / 2 : align === 'right' ? cx + w - 2 : cx + 2;
          const lines = wrappedCells[cIdx];
          lines.forEach((ln, lIdx) => {
            doc.text(ln, tx, y + cellPadY + 3.1 + lIdx * lineHeight, { align });
          });
          cx += w;
        });

        y += rowH;
      });
    }

    // Signature Block
    const sigBlockHeight = 40;
    if (y + sigBlockHeight > pageH - 16) {
      doc.addPage();
      y = drawKopSurat(false);
    } else {
      y += 8;
    }

    const leftSigX = marginX + 34;
    const rightSigX = pageW - marginX - 38;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(17, 19, 23);
    doc.text('Mengetahui,', leftSigX, y + 4.5, { align: 'center' });
    doc.text('Guru Pengampu,', leftSigX, y + 9, { align: 'center' });

    doc.text(`Bojongsoang, ${printedDate}`, rightSigX, y + 4.5, { align: 'center' });
    doc.text("Kepala Madrasah MDTA Asy-Syifa Al-Musri'", rightSigX, y + 9, { align: 'center' });

    doc.setFont('helvetica', 'bold');
    doc.text(guruName, leftSigX, y + 29, { align: 'center' });
    doc.text(kepsekName, rightSigX, y + 29, { align: 'center' });
    doc.setLineWidth(0.25);
    doc.line(leftSigX - 24, y + 30.2, leftSigX + 24, y + 30.2);
    doc.line(rightSigX - 28, y + 30.2, rightSigX + 28, y + 30.2);

    // Page footer on all pages
    const totalPages = typeof doc.getNumberOfPages === 'function' ? doc.getNumberOfPages() : 1;
    for (let p = 1; p <= totalPages; p++) {
      doc.setPage(p);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.setTextColor(116, 122, 134);
      doc.text(`Dicetak: ${printedDate} | Portal Digital MDTA Asy-Syifa Al-Musri'`, marginX, pageH - 8);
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
              <strong>MDTA ASY-SYIFA AL-MUSRI'</strong>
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
    body { font-family: Arial, sans-serif; margin: 0; padding: 14px; color: #111317; background: #fff; }
    .toolbar { display: flex; align-items: center; justify-content: space-between; margin-bottom: 14px; padding-bottom: 10px; border-bottom: 2px solid #181a1f; }
    .toolbar h1 { font-size: 15px; margin: 0; }
    .toolbar button { padding: 8px 16px; border: none; border-radius: 999px; background: #181a1f; color: #fff; font-weight: 700; cursor: pointer; }
    .qr-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; }
    .qr-card { border: 1.5px solid #181a1f; border-radius: 12px; padding: 10px; text-align: center; break-inside: avoid; page-break-inside: avoid; }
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

    // Render QR codes using parent window's QRCode library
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
    buildOfficialTablePDF,
    backupPdfToDrive,
    printAllSantriQRCards,
    downloadSystemBackupJSON,
  };
})(window);
