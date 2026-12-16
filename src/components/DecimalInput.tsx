'use client';

import React, { useEffect, useState } from 'react';

interface DecimalInputProps {
  value: number;
  onChange: (val: number) => void;
  decimals?: number;
  disabled?: boolean;
  className?: string;
  placeholder?: string;
  min?: number;
}

export function DecimalInput({
  value,
  onChange,
  decimals = 2,
  disabled = false,
  className = '',
  placeholder = '0.00',
  min = 0,
}: DecimalInputProps) {
  const formatFixed = (n: number) => {
    if (!Number.isFinite(n)) return '0.00';
    return decimals > 0 ? n.toFixed(decimals) : String(n);
  };

  const [text, setText] = useState<string>(formatFixed(value));
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    if (!focused) {
      setText(formatFixed(value));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, focused, decimals]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    // Allow empty, digits, and single decimal point
    if (raw === '' || /^\d*\.?\d*$/.test(raw)) {
      setText(raw);
      const parsed = parseFloat(raw);
      if (!Number.isNaN(parsed)) {
        onChange(Math.max(min, parsed));
      } else if (raw === '') {
        onChange(0);
      }
    }
  };

  const handleBlur = () => {
    setFocused(false);
    const parsed = parseFloat(text);
    const clean = Number.isNaN(parsed) ? 0 : Math.max(min, parsed);
    onChange(clean);
    setText(formatFixed(clean));
  };

  return (
    <input
      type="text"
      inputMode="decimal"
      disabled={disabled}
      value={text}
      placeholder={placeholder}
      onFocus={() => setFocused(true)}
      onChange={handleChange}
      onBlur={handleBlur}
      className={className}
    />
  );
}
