import React, { useState, useCallback, useEffect } from 'react';
import AutoTextarea from './AutoTextarea';
import ImportPanel from './ImportPanel';

/* ── Sütun tanımları ── */
const COLUMNS = [
  { key: 'semptomlar',     label: 'Tanımlayıcı Özellikler (Semptomlar)' },
  { key: 'etiyolojik',    label: 'Etiyolojik Faktörler' },
  { key: 'tani',          label: 'Hemşirelik Tanısı' },
  { key: 'amac',          label: 'Amaç/ Beklenen Birey/Hasta Sonuçları' },
  { key: 'planlar',       label: 'Hemşirelik Planları/ Girişimleri' },
  { key: 'degerlendirme', label: 'Değerlendirme' },
];

const makeRow = (data = {}) => ({
  id: crypto.randomUUID(),
  semptomlar:     data.semptomlar     ?? '',
  etiyolojik:    data.etiyolojik    ?? '',
  tani:          data.tani          ?? '',
  amac:          data.amac          ?? '',
  planlar:       data.planlar       ?? '',
  degerlendirme: data.degerlendirme ?? '',
});

const INITIAL_ROWS = [makeRow()];

/* ══════════════════════════════════════════════════════════ */
export default function BakimPlaniFormu() {
  const [header, setHeader] = useState({
    tarih:   '',
    aileAdi: '',
    bireyin:  '',
    ogrenci:  '',
  });

  const [rows, setRows]           = useState(INITIAL_ROWS);
  const [hoveredRow, setHoveredRow] = useState(null);

  const updateHeader  = (field, val) => setHeader((h) => ({ ...h, [field]: val }));
  const updateCell    = useCallback((rowId, colKey, val) => {
    setRows((prev) =>
      prev.map((r) => (r.id === rowId ? { ...r, [colKey]: val } : r))
    );
  }, []);
  const addRow    = () => setRows((prev) => [...prev, makeRow()]);
  const deleteRow = (rowId) => setRows((prev) => prev.filter((r) => r.id !== rowId));

  /* Import panel'den gelen satırlarla tabloyu tamamen değiştir */
  const handleFill = (rawRows) => {
    setRows(rawRows.map((r) => makeRow(r)));
  };

  /* Yazdırmadan önce içeriği A4 yatay'a tam sığdır (küçült veya büyüt) */
  useEffect(() => {
    const beforePrint = () => {
      const el = document.querySelector('.print-root');
      if (!el) return;

      // Önceki transform'u sıfırla
      el.style.transform = '';
      el.style.width     = '';

      // Yazdırmada gizlenecek elemanları önceden gizle ki doğru ölçüm yapılsın
      const noPrint = Array.from(el.querySelectorAll('.no-print'));
      noPrint.forEach((e) => { e._pd = e.style.display; e.style.display = 'none'; });

      // Gizlendikten sonra gerçek içerik boyutunu ölç
      const contentW = el.scrollWidth;
      const contentH = el.scrollHeight;

      // Gizlenen elemanları geri aç (CSS print kuralı zaten gizleyecek)
      noPrint.forEach((e) => { e.style.display = e._pd; });

      // A4 landscape: 297×210 mm, kenar: 8mm üst/alt, 10mm sağ/sol
      const mmPx   = 3.7795;
      const availW = (297 - 20) * mmPx; // ~1047px
      const availH = (210 - 16) * mmPx; // ~734px

      const scale = Math.min(availW / contentW, availH / contentH);

      el.style.transformOrigin = 'top left';
      el.style.transform       = `scale(${scale})`;
      el.style.width           = `${contentW}px`;
    };

    const afterPrint = () => {
      const el = document.querySelector('.print-root');
      if (!el) return;
      el.style.transform       = '';
      el.style.transformOrigin = '';
      el.style.width           = '';
    };

    window.addEventListener('beforeprint', beforePrint);
    window.addEventListener('afterprint',  afterPrint);
    return () => {
      window.removeEventListener('beforeprint', beforePrint);
      window.removeEventListener('afterprint',  afterPrint);
    };
  }, []);

  /* ── Stiller ── */
  const S = {
    page: {
      fontFamily: '"Times New Roman", Times, serif',
      fontSize: '15px',
      lineHeight: '1.5',
      color: '#000',
      background: '#fff',
      maxWidth: '1200px',
      margin: '0 auto',
      padding: '28px 36px',
    },
    title: {
      textAlign: 'center',
      fontSize: '20px',
      fontWeight: 'bold',
      marginBottom: '20px',
      letterSpacing: '1px',
    },
    headerGrid: {
      display: 'grid',
      gridTemplateColumns: 'max-content 1fr',
      columnGap: '10px',
      rowGap: '7px',
      marginBottom: '28px',
      maxWidth: '580px',
    },
    headerLabel: { fontWeight: 'bold', whiteSpace: 'nowrap', alignSelf: 'center' },
    headerInput: {
      fontFamily: '"Times New Roman", Times, serif',
      fontSize: '15px',
      border: 'none',
      borderBottom: '1px solid #000',
      outline: 'none',
      width: '100%',
      background: 'transparent',
      padding: '1px 3px',
    },
    tableWrapper: { overflowX: 'auto' },
    table: {
      width: '100%',
      borderCollapse: 'collapse',
      border: '2px solid #000',
    },
    /* thead tr: sadece alt çizgi */
    theadTr: { borderBottom: '2px solid #000' },
    th: {
      fontFamily: '"Times New Roman", Times, serif',
      fontWeight: 'bold',
      fontSize: '13px',
      textAlign: 'center',
      verticalAlign: 'middle',
      padding: '8px 6px',
      borderLeft: '1px solid #000',
      borderRight: '1px solid #000',
      borderTop: 'none',
      borderBottom: 'none',
    },
    thFirst: { borderLeft: 'none' },
    thLast:  { borderRight: 'none' },
    /* tbody td: yatay çizgi YOK */
    td: {
      borderLeft: '1px solid #000',
      borderRight: '1px solid #000',
      borderTop: 'none',
      borderBottom: 'none',
      padding: '2px 3px',
      verticalAlign: 'top',
    },
    tdFirst: { borderLeft: 'none' },
    tdLast:  { borderRight: 'none' },
    tdDelete: {
      width: '24px',
      padding: '4px 2px',
      borderLeft: 'none',
      borderRight: 'none',
      borderTop: 'none',
      borderBottom: 'none',
      verticalAlign: 'top',
    },
    deleteBtn: (visible) => ({
      visibility: visible ? 'visible' : 'hidden',
      cursor: 'pointer',
      background: 'transparent',
      border: 'none',
      color: '#cc0000',
      fontSize: '15px',
      fontWeight: 'bold',
      padding: '2px 3px',
      lineHeight: '1',
    }),
    actions: {
      marginTop: '16px',
      display: 'flex',
      gap: '10px',
    },
    btn: {
      fontFamily: '"Times New Roman", Times, serif',
      fontSize: '14px',
      padding: '6px 18px',
      border: '1px solid #000',
      background: '#fff',
      cursor: 'pointer',
    },
  };

  return (
    <div style={S.page} className="print-root">
      {/* ── Import Paneli (yazdırmada gizlenir) ── */}
      <ImportPanel onFill={handleFill} />

      {/* ── Başlık ── */}
      <h1 style={S.title}>BAKIM PLANI FORMU</h1>

      {/* ── Üst bilgi ── */}
      <div style={S.headerGrid}>
        {[
          { label: 'Tarih:',                       field: 'tarih'   },
          { label: 'Aile Adı:',                    field: 'aileAdi' },
          { label: 'Birey/ Hastanın Adı Soyadı:',  field: 'bireyin' },
          { label: 'Öğrencinin Adı-Soyadı:',       field: 'ogrenci' },
        ].map(({ label, field }) => (
          <React.Fragment key={field}>
            <span style={S.headerLabel}>{label}</span>
            <input
              style={S.headerInput}
              value={header[field]}
              onChange={(e) => updateHeader(field, e.target.value)}
            />
          </React.Fragment>
        ))}
      </div>

      {/* ── Tablo ── */}
      <div style={S.tableWrapper}>
        <table style={S.table}>
          <thead>
            <tr style={S.theadTr}>
              {COLUMNS.map((col, i) => (
                <th
                  key={col.key}
                  style={{
                    ...S.th,
                    ...(i === 0 ? S.thFirst : {}),
                    ...(i === COLUMNS.length - 1 ? S.thLast : {}),
                  }}
                >
                  {col.label}
                </th>
              ))}
              {/* sil sütunu başlığı */}
              <th style={{ ...S.th, ...S.thLast, width: '24px', padding: 0 }} />
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr
                key={row.id}
                onMouseEnter={() => setHoveredRow(row.id)}
                onMouseLeave={() => setHoveredRow(null)}
              >
                {COLUMNS.map((col, i) => (
                  <td
                    key={col.key}
                    style={{
                      ...S.td,
                      ...(i === 0 ? S.tdFirst : {}),
                      ...(i === COLUMNS.length - 1 ? S.tdLast : {}),
                    }}
                  >
                    <AutoTextarea
                      value={row[col.key]}
                      onChange={(val) => updateCell(row.id, col.key, val)}
                    />
                  </td>
                ))}
                <td style={S.tdDelete}>
                  <button
                    style={S.deleteBtn(hoveredRow === row.id)}
                    title="Satırı Sil"
                    onClick={() => deleteRow(row.id)}
                  >
                    ✕
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* ── Aksiyon butonları (yazdırmada gizlenir) ── */}
      <div style={S.actions} className="no-print">
        <button style={S.btn} onClick={addRow}>+ Yeni Satır Ekle</button>
        <button style={S.btn} onClick={() => window.print()}>Yazdır / PDF</button>
      </div>
    </div>
  );
}
