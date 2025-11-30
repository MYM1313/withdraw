
import React, { forwardRef } from 'react';

export interface GlassmorphicPanelProps {
  children: React.ReactNode;
  className?: string;
  onClick?: (e?: React.MouseEvent) => void;
  style?: React.CSSProperties;
}

const GlassmorphicPanel = forwardRef<HTMLDivElement, GlassmorphicPanelProps>(({ children, className = '', onClick, style }, ref) => {
  return (
    <div
      ref={ref}
      style={style}
      onClick={onClick}
      className={`premium-glass p-6 ${className} ${onClick ? 'cursor-pointer' : ''}`}
    >
      {children}
    </div>
  );
});

export default GlassmorphicPanel;
