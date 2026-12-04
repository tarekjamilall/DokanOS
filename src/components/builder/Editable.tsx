// src/components/builder/Editable.tsx
'use client';

import React from 'react';

export type ElementKind = 'text' | 'button' | 'image';

interface EditableProps {
  elKey: string;
  label: string;
  kind: ElementKind;
  isSelected?: boolean;
  isEditorMode?: boolean;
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
  onSelect,
  children,
  className = '',
}: EditableProps) {
  if (!isEditorMode || !onSelect) {
    return <>{children}</>;
  }

  return (
    <div
      onClick={(e) => {
        e.stopPropagation();
        onSelect(elKey, label, kind);
      }}
      title={`এডিট করতে ক্লিক করুন: ${label}`}
      className={`relative group/el cursor-pointer rounded-md transition-all ${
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
        {label}
      </span>
      {children}
    </div>
  );
}