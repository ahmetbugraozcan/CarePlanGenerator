import { useRef, useState } from 'react';

/* ── ChatGPT'ye gönderilecek hazır prompt ── */
const buildPrompt = (topic) => `Sen deneyimli bir hemşirelik eğitimi asistanısın.
Aşağıdaki konu/senaryo için profesyonel bir hemşirelik bakım planı oluştur.

KONU: ${topic || '[KONUYU BURAYA YAZ]'}

Aşağıdaki JSON şemasına göre veriyi oluştur, ardından Python ile bakim_plani.json adında bir dosyaya yaz ve kullanıcıya indir:

{
  "rows": [
    {
      "semptomlar":     "Tanımlayıcı özellikler / semptomlar (her madde yeni satırda, - ile başlasın)",
      "etiyolojik":     "Etiyolojik faktörler (her madde yeni satırda, - ile başlasın)",
      "tani":           "Hemşirelik tanısı",
      "amac":           "Amaç / beklenen hasta sonuçları (her madde yeni satırda, - ile başlasın)",
      "planlar":        "Hemşirelik planları / girişimleri (her madde yeni satırda, - ile başlasın)",
      "degerlendirme":  "Değerlendirme (ilk satır 'Tarih:' olsun, sonraki maddeler - ile başlasın)"
    }
  ]
}

Kurallar:
- Konuya göre 1-3 satır (row) üret.
- Tüm metinler Türkçe olsun.
- Dosyayı oluştururken json.dumps(..., ensure_ascii=False, indent=2) kullan.
- Yalnızca dosyayı üret ve indir, ek açıklama yazma.`;

export default function ImportPanel({ onFill }) {
  const fileRef            = useRef(null);
  const [topic, setTopic]  = useState('');
  const [copied, setCopied] = useState(false);
  const [error, setError]  = useState('');
  const [success, setSuccess] = useState('');

  /* Prompt'u panoya kopyala */
  const handleCopy = () => {
    navigator.clipboard.writeText(buildPrompt(topic)).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    });
  };

  /* JSON dosyasını oku ve formu doldur */
  const handleFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setSuccess('');

    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const text = ev.target.result;
        // ChatGPT bazen ```json ... ``` sarmalı verebilir, temizle
        const cleaned = text
          .replace(/^```json\s*/i, '')
          .replace(/^```\s*/i, '')
          .replace(/```\s*$/i, '')
          .trim();

        const parsed = JSON.parse(cleaned);

        if (!Array.isArray(parsed?.rows) || parsed.rows.length === 0) {
          throw new Error('"rows" dizisi bulunamadı veya boş.');
        }

        onFill(parsed.rows);
        setSuccess(`✓ ${parsed.rows.length} satır başarıyla yüklendi.`);
      } catch (err) {
        setError(`Dosya okunamadı: ${err.message}`);
      } finally {
        // Aynı dosyayı tekrar yükleyebilmek için input'u sıfırla
        e.target.value = '';
      }
    };
    reader.readAsText(file, 'UTF-8');
  };

  /* ── Stiller ── */
  const S = {
    panel: {
      border: '1px solid #c8c8c0',
      borderRadius: '6px',
      padding: '16px 20px',
      marginBottom: '24px',
      background: '#fafaf8',
      fontFamily: '"Times New Roman", Times, serif',
    },
    title: {
      fontWeight: 'bold',
      fontSize: '15px',
      marginBottom: '14px',
    },
    steps: {
      display: 'flex',
      flexDirection: 'column',
      gap: '14px',
    },
    step: {
      display: 'flex',
      gap: '10px',
      alignItems: 'flex-start',
    },
    badge: {
      flexShrink: 0,
      width: '22px',
      height: '22px',
      borderRadius: '50%',
      background: '#333',
      color: '#fff',
      fontSize: '12px',
      fontWeight: 'bold',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: '1px',
    },
    stepBody: { flex: 1 },
    stepLabel: { fontSize: '14px', marginBottom: '6px' },
    topicInput: {
      fontFamily: '"Times New Roman", Times, serif',
      fontSize: '13px',
      width: '100%',
      padding: '5px 8px',
      border: '1px solid #ccc',
      borderRadius: '4px',
      outline: 'none',
      marginBottom: '6px',
    },
    promptBox: {
      fontFamily: 'monospace',
      fontSize: '11px',
      background: '#f4f4f0',
      border: '1px solid #ddd',
      borderRadius: '4px',
      padding: '8px 10px',
      whiteSpace: 'pre-wrap',
      maxHeight: '120px',
      overflow: 'auto',
      color: '#333',
      marginBottom: '6px',
    },
    copyBtn: {
      fontFamily: '"Times New Roman", Times, serif',
      fontSize: '13px',
      padding: '5px 16px',
      border: '1px solid #555',
      borderRadius: '4px',
      background: copied ? '#2a6a2a' : '#222',
      color: '#fff',
      cursor: 'pointer',
      transition: 'background 0.2s',
    },
    uploadBtn: {
      fontFamily: '"Times New Roman", Times, serif',
      fontSize: '13px',
      padding: '6px 18px',
      border: '1px solid #555',
      borderRadius: '4px',
      background: '#fff',
      cursor: 'pointer',
      display: 'inline-flex',
      alignItems: 'center',
      gap: '6px',
    },
    error:   { color: '#c00',  fontSize: '13px', marginTop: '8px' },
    success: { color: '#2a6a2a', fontSize: '13px', marginTop: '8px', fontWeight: 'bold' },
  };

  const promptText = buildPrompt(topic);

  return (
    <div style={S.panel} className="no-print">
      <div style={S.title}>📋 ChatGPT ile Otomatik Doldur</div>

      <div style={S.steps}>

        {/* Adım 1: Konu gir */}
        <div style={S.step}>
          <div style={S.badge}>1</div>
          <div style={S.stepBody}>
            <div style={S.stepLabel}>Konuyu/senaryoyu buraya yazın (isteğe bağlı):</div>
            <input
              style={S.topicInput}
              placeholder="Örn: Hipertansiyon hastası, 60 yaşında erkek, ilaç uyumunu bilmiyor"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
            />
          </div>
        </div>

        {/* Adım 2: Prompt'u kopyala */}
        <div style={S.step}>
          <div style={S.badge}>2</div>
          <div style={S.stepBody}>
            <div style={S.stepLabel}>
              Aşağıdaki prompt'u kopyalayıp ChatGPT'ye yapıştırın:
            </div>
            <div style={S.promptBox}>{promptText}</div>
            <button style={S.copyBtn} onClick={handleCopy}>
              {copied ? '✓ Kopyalandı!' : '📋 Prompt\'u Kopyala'}
            </button>
          </div>
        </div>

        {/* Adım 3: JSON'u kaydet ve yükle */}
        <div style={S.step}>
          <div style={S.badge}>3</div>
          <div style={S.stepBody}>
            <div style={S.stepLabel}>
              ChatGPT'nin indirdiği <strong>bakim_plani.json</strong> dosyasını buradan yükleyin:
            </div>
            <input
              ref={fileRef}
              type="file"
              accept=".json,application/json"
              style={{ display: 'none' }}
              onChange={handleFile}
            />
            <button style={S.uploadBtn} onClick={() => fileRef.current?.click()}>
              📂 JSON Dosyası Yükle
            </button>
          </div>
        </div>

      </div>

      {error   && <div style={S.error}>{error}</div>}
      {success && <div style={S.success}>{success}</div>}
    </div>
  );
}
