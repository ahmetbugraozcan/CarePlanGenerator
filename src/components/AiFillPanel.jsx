import { useState } from 'react';

const SYSTEM_PROMPT = `Sen deneyimli bir hemşirelik eğitimi asistanısın.
Kullanıcının verdiği konu/senaryo için profesyonel bir hemşirelik bakım planı oluştur.
Çıktıyı YALNIZCA geçerli JSON formatında ver, başka hiçbir şey yazma.
JSON şeması şu şekilde olmalı:
{
  "rows": [
    {
      "semptomlar":     "Tanımlayıcı özellikler / semptomlar (madde madde, her madde \\n ile ayrılmış)",
      "etiyolojik":     "Etiyolojik faktörler (madde madde)",
      "tani":           "Hemşirelik tanısı",
      "amac":           "Amaç / beklenen hasta sonuçları (madde madde)",
      "planlar":        "Hemşirelik planları / girişimleri (madde madde)",
      "degerlendirme":  "Değerlendirme (Tarih satırı + maddeler)"
    }
  ]
}
Konuya göre 1-3 satır üret. Her maddeyi "- " ile başlat. Türkçe yaz.`;

export default function AiFillPanel({ onFill }) {
  const [apiKey,    setApiKey]    = useState(() => localStorage.getItem('oai_key') || '');
  const [prompt,    setPrompt]    = useState('');
  const [loading,   setLoading]   = useState(false);
  const [error,     setError]     = useState('');
  const [showKey,   setShowKey]   = useState(false);

  const saveKey = (val) => {
    setApiKey(val);
    localStorage.setItem('oai_key', val);
  };

  const handleFill = async () => {
    if (!apiKey.trim()) { setError('Lütfen önce OpenAI API anahtarınızı girin.'); return; }
    if (!prompt.trim()) { setError('Lütfen bir konu veya senaryo yazın.');         return; }

    setError('');
    setLoading(true);

    try {
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey.trim()}`,
        },
        body: JSON.stringify({
          model: 'gpt-4o',
          temperature: 0.4,
          response_format: { type: 'json_object' },
          messages: [
            { role: 'system', content: SYSTEM_PROMPT },
            { role: 'user',   content: `Konu/Senaryo: ${prompt}` },
          ],
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err?.error?.message || `HTTP ${res.status}`);
      }

      const data    = await res.json();
      const content = data.choices?.[0]?.message?.content;
      const parsed  = JSON.parse(content);

      if (!parsed?.rows?.length) throw new Error('Geçersiz yanıt formatı.');

      onFill(parsed.rows);
      setPrompt('');
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  /* ── Stiller ── */
  const S = {
    panel: {
      border: '1px solid #bbb',
      borderRadius: '6px',
      padding: '16px 20px',
      marginBottom: '24px',
      background: '#fafaf8',
      fontFamily: '"Times New Roman", Times, serif',
    },
    panelTitle: {
      fontWeight: 'bold',
      fontSize: '15px',
      marginBottom: '12px',
      display: 'flex',
      alignItems: 'center',
      gap: '6px',
    },
    row: {
      display: 'flex',
      gap: '8px',
      marginBottom: '10px',
      alignItems: 'center',
      flexWrap: 'wrap',
    },
    label: {
      fontWeight: 'bold',
      fontSize: '13px',
      whiteSpace: 'nowrap',
      minWidth: '80px',
    },
    keyWrap: {
      display: 'flex',
      alignItems: 'center',
      flex: 1,
      gap: '6px',
      minWidth: '200px',
    },
    input: {
      fontFamily: '"Times New Roman", Times, serif',
      fontSize: '13px',
      flex: 1,
      padding: '5px 8px',
      border: '1px solid #ccc',
      borderRadius: '4px',
      outline: 'none',
    },
    textarea: {
      fontFamily: '"Times New Roman", Times, serif',
      fontSize: '13px',
      flex: 1,
      padding: '6px 8px',
      border: '1px solid #ccc',
      borderRadius: '4px',
      outline: 'none',
      resize: 'vertical',
      minHeight: '60px',
      width: '100%',
    },
    btnFill: {
      fontFamily: '"Times New Roman", Times, serif',
      fontSize: '13px',
      padding: '7px 20px',
      border: '1px solid #555',
      borderRadius: '4px',
      background: loading ? '#e0e0e0' : '#222',
      color: loading ? '#888' : '#fff',
      cursor: loading ? 'not-allowed' : 'pointer',
      whiteSpace: 'nowrap',
    },
    eyeBtn: {
      background: 'none',
      border: 'none',
      cursor: 'pointer',
      fontSize: '16px',
      padding: '0 4px',
      color: '#555',
    },
    error: {
      color: '#c00',
      fontSize: '13px',
      marginTop: '6px',
    },
    hint: {
      color: '#666',
      fontSize: '12px',
      marginTop: '4px',
    },
  };

  return (
    <div style={S.panel} className="no-print">
      <div style={S.panelTitle}>
        <span>🤖</span> Yapay Zeka ile Otomatik Doldur
      </div>

      {/* API Key */}
      <div style={S.row}>
        <span style={S.label}>API Anahtarı:</span>
        <div style={S.keyWrap}>
          <input
            style={S.input}
            type={showKey ? 'text' : 'password'}
            placeholder="sk-..."
            value={apiKey}
            onChange={(e) => saveKey(e.target.value)}
          />
          <button style={S.eyeBtn} onClick={() => setShowKey((v) => !v)} title="Göster/Gizle">
            {showKey ? '🙈' : '👁️'}
          </button>
        </div>
      </div>
      <div style={{ ...S.hint, marginBottom: '10px', marginLeft: '88px' }}>
        Anahtar tarayıcı hafızasına (localStorage) kaydedilir, sunucuya gönderilmez.
      </div>

      {/* Konu / Prompt */}
      <div style={{ marginBottom: '10px' }}>
        <div style={{ ...S.label, marginBottom: '6px' }}>Konu / Senaryo:</div>
        <textarea
          style={S.textarea}
          placeholder="Örn: Hipertansiyon hastası, 60 yaşında erkek, ilaç uyumunu bilmiyor..."
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) handleFill(); }}
        />
        <div style={S.hint}>Ctrl+Enter ile de gönderebilirsiniz.</div>
      </div>

      {/* Buton */}
      <button style={S.btnFill} onClick={handleFill} disabled={loading}>
        {loading ? '⏳ Oluşturuluyor...' : '✨ Bakım Planını Oluştur'}
      </button>

      {error && <div style={S.error}>⚠ {error}</div>}
    </div>
  );
}
