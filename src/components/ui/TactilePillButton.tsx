import React from 'react';

export interface TactilePillButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Enables hover/active press physics when used as a clickable control. */
  interactive?: boolean;
}

/** Reusable tactile 3D pill button styled via global `.tactile-pill` CSS tokens. */
export const TactilePillButton: React.FC<TactilePillButtonProps> = ({
  interactive = true,
  className = '',
  type = 'button',
  children,
  ...rest
}) => (
  <button
    type={type}
    disabled={!interactive || rest.disabled}
    className={`tactile-pill ${
      interactive ? 'tactile-pill--interactive' : 'cursor-default'
    } inline-flex items-center justify-center gap-2 rounded-full px-5 py-2 text-sm font-extrabold tracking-wide select-none ${className}`}
    {...rest}
  >
    {children}
  </button>
);
