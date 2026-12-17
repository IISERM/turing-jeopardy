import React from 'react';

export interface TactilePillButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Enables hover/active press physics when used as a clickable control. */
  interactive?: boolean;
  /** Visual scale preset for host/modal ('md') or broadcast stage ('lg'). */
  size?: 'md' | 'lg';
}

const SIZE_CLASSES: Record<'md' | 'lg', string> = {
  md: 'px-5 py-2 text-sm',
  lg: 'px-8 py-3.5 text-base md:text-lg',
};

/** Reusable tactile 3D pill button styled via global `.tactile-pill` CSS tokens. */
export const TactilePillButton: React.FC<TactilePillButtonProps> = ({
  interactive = true,
  size = 'md',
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
    } inline-flex items-center justify-center gap-2.5 rounded-full ${SIZE_CLASSES[size]} font-extrabold tracking-wide select-none ${className}`}
    {...rest}
  >
    {children}
  </button>
);
