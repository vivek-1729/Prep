import { useState } from 'react';

/**
 * @param {{ title: string, defaultOpen?: boolean, hint?: string, variant?: 'card'|'plain'|'spoiler', children: import('react').ReactNode, className?: string }}
 */
export function Collapsible({
  title,
  defaultOpen = false,
  hint,
  variant = 'card',
  children,
  className = '',
}) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className={`collapse collapse--${variant} ${open ? 'collapse--open' : ''} ${className}`}>
      <button
        type="button"
        className="collapse-trigger"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
      >
        <span className="collapse-chevron" aria-hidden>
          {open ? '▾' : '▸'}
        </span>
        <span className="collapse-title">{title}</span>
        {!open && hint && <span className="collapse-hint">{hint}</span>}
      </button>
      {open && <div className="collapse-body">{children}</div>}
    </div>
  );
}
