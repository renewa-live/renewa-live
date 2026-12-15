import { useEffect, useState } from 'react';

/** Asks once, in place, before doing something that cannot be undone. */
export default function ConfirmButton({ label, confirm, onConfirm, what }: { label: string; confirm: string; what: string; onConfirm: () => void }) {
  const [asking, setAsking] = useState(false);
  useEffect(() => {
    if (!asking) return;
    const t = setTimeout(() => setAsking(false), 6000);
    return () => clearTimeout(t);
  }, [asking]);
  return (
    <button
      type="button"
      className={`text-btn danger${asking ? ' asking' : ''}`}
      aria-label={`${asking ? confirm : label}: ${what}`}
      onBlur={() => setAsking(false)}
      onClick={() => {
        if (!asking) return setAsking(true);
        setAsking(false);
        onConfirm();
      }}
    >
      {asking ? confirm : label}
    </button>
  );
}
