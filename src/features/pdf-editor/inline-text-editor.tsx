"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

const FONT_SIZES = [8, 10, 12, 14, 16, 18, 20, 24, 28, 32, 48];
const COLORS = [
  { label: "Noir", value: "#000000" },
  { label: "Rouge", value: "#dc2626" },
  { label: "Bleu", value: "#2563eb" },
  { label: "Vert", value: "#16a34a" },
  { label: "Orange", value: "#ea580c" },
];

export type TextStyle = {
  content: string;
  fontSize: number;
  bold: boolean;
  italic: boolean;
  color: string;
};

type Props = {
  initialStyle: TextStyle;
  onConfirm: (style: TextStyle) => void;
  onCancel: () => void;
};

export function InlineTextEditor({ initialStyle, onConfirm, onCancel }: Props) {
  const [content, setContent] = useState(initialStyle.content);
  const [fontSize, setFontSize] = useState(initialStyle.fontSize);
  const [bold, setBold] = useState(initialStyle.bold);
  const [italic, setItalic] = useState(initialStyle.italic);
  const [color, setColor] = useState(initialStyle.color);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.focus();
    const len = el.value.length;
    el.setSelectionRange(len, len);
    adjustHeight(el);
  }, []);

  const confirm = useCallback(() => {
    onConfirm({ content, fontSize, bold, italic, color });
  }, [content, fontSize, bold, italic, color, onConfirm]);

  useEffect(() => {
    const handleMouseDown = (e: MouseEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) confirm();
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.stopPropagation(); onCancel(); }
    };
    document.addEventListener("mousedown", handleMouseDown);
    document.addEventListener("keydown", handleKeyDown, true);
    return () => {
      document.removeEventListener("mousedown", handleMouseDown);
      document.removeEventListener("keydown", handleKeyDown, true);
    };
  }, [confirm, onCancel]);

  function adjustHeight(el: HTMLTextAreaElement) {
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }

  return (
    <div ref={containerRef} className="flex flex-col" style={{ minWidth: 140 }}>
      {/* Formatting toolbar */}
      <div
        className="flex items-center gap-0.5 rounded-t border border-b-0 bg-card px-1 py-0.5 shadow-md"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <select
          className="h-6 rounded bg-transparent text-xs outline-none cursor-pointer pr-1"
          value={fontSize}
          onChange={(e) => setFontSize(Number(e.target.value))}
        >
          {FONT_SIZES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>

        <div className="mx-0.5 h-4 w-px bg-border" />

        <button
          className={cn(
            "flex size-6 items-center justify-center rounded text-xs font-bold hover:bg-muted transition-colors",
            bold && "bg-muted"
          )}
          onMouseDown={(e) => { e.preventDefault(); setBold((b) => !b); }}
          title="Gras"
        >
          G
        </button>
        <button
          className={cn(
            "flex size-6 items-center justify-center rounded text-xs italic hover:bg-muted transition-colors",
            italic && "bg-muted"
          )}
          onMouseDown={(e) => { e.preventDefault(); setItalic((i) => !i); }}
          title="Italique"
        >
          I
        </button>

        <div className="mx-0.5 h-4 w-px bg-border" />

        {COLORS.map((c) => (
          <button
            key={c.value}
            title={c.label}
            className={cn(
              "size-4 rounded-full border-2 transition-transform",
              color === c.value ? "border-primary scale-110" : "border-transparent"
            )}
            style={{ background: c.value }}
            onMouseDown={(e) => { e.preventDefault(); setColor(c.value); }}
          />
        ))}
      </div>

      {/* Text area */}
      <textarea
        ref={textareaRef}
        className="resize-none rounded-b border bg-white/95 px-2 py-1 outline-none ring-1 ring-primary shadow-md"
        style={{
          fontSize,
          fontWeight: bold ? "bold" : "normal",
          fontStyle: italic ? "italic" : "normal",
          color,
          lineHeight: 1.4,
          overflow: "hidden",
          minWidth: 140,
          minHeight: fontSize * 1.6 + 8,
        }}
        value={content}
        rows={1}
        placeholder="Tapez votre texte…"
        onChange={(e) => { setContent(e.target.value); adjustHeight(e.target); }}
        onMouseDown={(e) => e.stopPropagation()}
      />
    </div>
  );
}
