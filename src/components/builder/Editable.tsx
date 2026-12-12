// src/components/builder/Editable.tsx
'use client';

import React from 'react';

export type ElementKind = 'text' | 'button' | 'image';

export interface ElementStyleConfig {
  color?: string;
  fontSize?: string;
  lineHeight?: string;
  customCss?: string;
}

interface EditableProps {
  elKey: string;
  label: string;
  kind: ElementKind;
  isSelected?: boolean;
  isEditorMode?: boolean;
  isHidden?: boolean;
  elementStyle?: ElementStyleConfig;
  onSelect?: (elKey: string, label: string, kind: ElementKind) => void;
  children: React.ReactNode;
  className?: string;
}

export function Editable({
  elKey,
  label,
  kind,
  isSelected = false,
  isEditorMode = false,
  isHidden = false,
  elementStyle,
  onSelect,
  children,
  className = '',
}: EditableProps) {
  if (isHidden && !isEditorMode) {
    return null;
  }

  const inlineStyle: React.CSSProperties = {
    ...(elementStyle?.color ? { color: elementStyle.color } : {}),
    ...(elementStyle?.fontSize ? { fontSize: elementStyle.fontSize } : {}),
    ...(elementStyle?.lineHeight ? { lineHeight: elementStyle.lineHeight } : {}),
  };

  if (!isEditorMode || !onSelect) {
    if (Object.keys(inlineStyle).length === 0 && !className) {
      return <>{children}</>;
    }
    return (
      <div style={inlineStyle} className={className}>
        {children}
      </div>
    );
  }

  return (
    <div
      onClick={(e) => {
        e.stopPropagation();
        onSelect(elKey, label, kind);
      }}
      style={inlineStyle}
      title={`Click to edit: ${label}`}
      className={`relative group/el cursor-pointer rounded-md transition-all ${
        isHidden ? 'opacity-35 grayscale outline-1 outline-dashed outline-rose-400' : ''
      } ${
        isSelected
          ? 'ring-2 ring-[#42216b] ring-offset-2 ring-offset-white'
          : 'hover:ring-1 hover:ring-dashed hover:ring-[#42216b]/70'
      } ${className}`}
    >
      <span
        className={`pointer-events-none absolute -top-5 left-0 z-30 px-1.5 py-0.5 rounded text-[9px] font-extrabold uppercase tracking-wider shadow-xs transition-opacity whitespace-nowrap ${
          isSelected
            ? 'bg-[#42216b] text-[#b8e637] opacity-100'
            : 'bg-slate-900 text-white opacity-0 group-hover/el:opacity-100'
        }`}
      >
        {label} {isHidden ? '(Hidden)' : ''}
      </span>
      {children}
    </div>
  );
}