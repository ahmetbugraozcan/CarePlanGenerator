import { useRef, useEffect } from 'react';

export default function AutoTextarea({ value, onChange, placeholder = '' }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = el.scrollHeight + 'px';
  }, [value]);

  return (
    <textarea
      ref={ref}
      value={value}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
      rows={1}
      style={{
        fontFamily: '"Times New Roman", Times, serif',
        fontSize: '14px',
        lineHeight: '1.6',
        width: '100%',
        minHeight: '28px',
        border: 'none',
        outline: 'none',
        background: 'transparent',
        resize: 'none',
        overflow: 'hidden',
        padding: '2px 4px',
        color: '#000',
      }}
    />
  );
}
