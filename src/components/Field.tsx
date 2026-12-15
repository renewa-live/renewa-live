import { useId, type ReactNode } from 'react';

interface Props {
  label: string;
  error?: string;
  optional?: boolean;
  hint?: string;
  children: (p: { id: string; 'aria-invalid'?: boolean; 'aria-describedby'?: string }) => ReactNode;
}

export default function Field({ label, error, optional, hint, children }: Props) {
  const id = useId();
  const note = error ?? hint;
  return (
    <div className={`field${error ? ' bad' : ''}`}>
      <label htmlFor={id}>{label}{optional && <span> (optional)</span>}</label>
      {children({ id, 'aria-invalid': error ? true : undefined, 'aria-describedby': note ? `${id}-note` : undefined })}
      {note && <p id={`${id}-note`} className={error ? 'error' : 'hint'}>{note}</p>}
    </div>
  );
}
