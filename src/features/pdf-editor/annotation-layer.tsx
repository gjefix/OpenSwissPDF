"use client";

import { useCallback, useRef, useState } from "react";
import { nanoid } from "nanoid";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useEditorStore } from "@/lib/pdf/editor-store";
import type { Annotation } from "@/lib/pdf/types";
import { InlineTextEditor, type TextStyle } from "./inline-text-editor";

type DragState = {
  annotationId: string;
  startX: number;
  startY: number;
  origX: number;
  origY: number;
};

type ResizeState = {
  annotationId: string;
  startX: number;
  startY: number;
  origWidth: number;
  origHeight: number;
};

type DrawState = {
  startX: number;
  startY: number;
};

type EditingState = {
  id?: string;
  x: number;
  y: number;
  style: TextStyle;
};

type Props = {
  pageIndex: number;
  containerWidth: number;
  containerHeight: number;
  pendingSignatureDataUrl?: string | null;
  onSignaturePlaced?: () => void;
};

export function AnnotationLayer({
  pageIndex,
  containerWidth,
  containerHeight,
  pendingSignatureDataUrl,
  onSignaturePlaced,
}: Props) {
  const { activeTool, annotations, addAnnotation, removeAnnotation, updateAnnotation } =
    useEditorStore();

  const layerRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<DragState | null>(null);
  const resizeRef = useRef<ResizeState | null>(null);
  const drawRef = useRef<DrawState | null>(null);
  const [drawing, setDrawing] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  const [editing, setEditing] = useState<EditingState | null>(null);

  const pageAnnotations = annotations.filter((a) => a.pageIndex === pageIndex);

  const getRelativePos = useCallback(
    (e: React.MouseEvent | MouseEvent) => {
      const rect = layerRef.current!.getBoundingClientRect();
      return {
        x: (e as MouseEvent).clientX - rect.left,
        y: (e as MouseEvent).clientY - rect.top,
      };
    },
    []
  );

  const confirmTextEdit = useCallback(
    (style: TextStyle) => {
      if (!editing) return;
      if (style.content.trim()) {
        if (editing.id) {
          updateAnnotation(editing.id, {
            content: style.content,
            fontSize: style.fontSize,
            bold: style.bold,
            italic: style.italic,
            color: style.color,
          });
        } else {
          addAnnotation({
            type: "text",
            id: nanoid(),
            pageIndex,
            x: editing.x,
            y: editing.y,
            content: style.content,
            fontSize: style.fontSize,
            fontFamily: "Helvetica",
            color: style.color,
            bold: style.bold,
            italic: style.italic,
          });
        }
      } else if (editing.id) {
        removeAnnotation(editing.id);
      }
      setEditing(null);
    },
    [editing, addAnnotation, updateAnnotation, removeAnnotation, pageIndex]
  );

  const cancelTextEdit = useCallback(() => setEditing(null), []);

  const handleLayerMouseDown = useCallback(
    (e: React.MouseEvent) => {
      if (e.target !== layerRef.current) return;
      const pos = getRelativePos(e);

      if (activeTool === "signature" && pendingSignatureDataUrl) {
        addAnnotation({
          type: "signature",
          id: nanoid(),
          pageIndex,
          x: pos.x - 80,
          y: pos.y - 30,
          width: 160,
          height: 60,
          dataUrl: pendingSignatureDataUrl,
        });
        onSignaturePlaced?.();
        return;
      }

      if (
        activeTool === "shape-rect" ||
        activeTool === "shape-circle" ||
        activeTool === "shape-line" ||
        activeTool === "highlight"
      ) {
        drawRef.current = { startX: pos.x, startY: pos.y };
        setDrawing({ x: pos.x, y: pos.y, w: 0, h: 0 });

        const onMouseMove = (me: MouseEvent) => {
          if (!drawRef.current) return;
          const cur = getRelativePos(me);
          setDrawing({
            x: Math.min(drawRef.current.startX, cur.x),
            y: Math.min(drawRef.current.startY, cur.y),
            w: Math.abs(cur.x - drawRef.current.startX),
            h: Math.abs(cur.y - drawRef.current.startY),
          });
        };

        const onMouseUp = (me: MouseEvent) => {
          if (!drawRef.current) return;
          const cur = getRelativePos(me);
          const x = Math.min(drawRef.current.startX, cur.x);
          const y = Math.min(drawRef.current.startY, cur.y);
          const w = Math.abs(cur.x - drawRef.current.startX);
          const h = Math.abs(cur.y - drawRef.current.startY);

          if (w > 5 && h > 5) {
            if (activeTool === "highlight") {
              addAnnotation({
                type: "highlight",
                id: nanoid(),
                pageIndex,
                x,
                y,
                width: w,
                height: h,
                color: "#FFEB3B",
              });
            } else {
              addAnnotation({
                type: "shape",
                id: nanoid(),
                pageIndex,
                x,
                y,
                width: w,
                height: h,
                shapeType:
                  activeTool === "shape-rect"
                    ? "rect"
                    : activeTool === "shape-circle"
                    ? "circle"
                    : "line",
                color: "#000000",
                strokeWidth: 2,
              });
            }
          }

          drawRef.current = null;
          setDrawing(null);
          window.removeEventListener("mousemove", onMouseMove);
          window.removeEventListener("mouseup", onMouseUp);
        };

        window.addEventListener("mousemove", onMouseMove);
        window.addEventListener("mouseup", onMouseUp);
        return;
      }

      if (activeTool === "text") {
        setEditing({
          x: pos.x,
          y: pos.y,
          style: { content: "", fontSize: 14, bold: false, italic: false, color: "#000000" },
        });
      }
    },
    [activeTool, addAnnotation, getRelativePos, pageIndex, pendingSignatureDataUrl, onSignaturePlaced]
  );

  const startDrag = useCallback(
    (e: React.MouseEvent, ann: Annotation) => {
      e.stopPropagation();
      if (activeTool !== "select") return;
      const pos = getRelativePos(e);
      dragRef.current = {
        annotationId: ann.id,
        startX: pos.x,
        startY: pos.y,
        origX: ann.x,
        origY: ann.y,
      };

      const onMove = (me: MouseEvent) => {
        if (!dragRef.current) return;
        const cur = getRelativePos(me);
        updateAnnotation(dragRef.current.annotationId, {
          x: dragRef.current.origX + cur.x - dragRef.current.startX,
          y: dragRef.current.origY + cur.y - dragRef.current.startY,
        });
      };

      const onUp = () => {
        dragRef.current = null;
        window.removeEventListener("mousemove", onMove);
        window.removeEventListener("mouseup", onUp);
      };

      window.addEventListener("mousemove", onMove);
      window.addEventListener("mouseup", onUp);
    },
    [activeTool, getRelativePos, updateAnnotation]
  );

  const startResize = useCallback(
    (e: React.MouseEvent, ann: Annotation) => {
      e.stopPropagation();
      const pos = getRelativePos(e);
      const w = "width" in ann ? ann.width : 80;
      const h = "height" in ann ? ann.height : 30;
      resizeRef.current = {
        annotationId: ann.id,
        startX: pos.x,
        startY: pos.y,
        origWidth: w,
        origHeight: h,
      };

      const onMove = (me: MouseEvent) => {
        if (!resizeRef.current) return;
        const cur = getRelativePos(me);
        updateAnnotation(resizeRef.current.annotationId, {
          width: Math.max(20, resizeRef.current.origWidth + cur.x - resizeRef.current.startX),
          height: Math.max(10, resizeRef.current.origHeight + cur.y - resizeRef.current.startY),
        });
      };

      const onUp = () => {
        resizeRef.current = null;
        window.removeEventListener("mousemove", onMove);
        window.removeEventListener("mouseup", onUp);
      };

      window.addEventListener("mousemove", onMove);
      window.addEventListener("mouseup", onUp);
    },
    [getRelativePos, updateAnnotation]
  );

  const cursorClass =
    activeTool === "select"
      ? "cursor-default"
      : activeTool === "text"
      ? "cursor-text"
      : "cursor-crosshair";

  // Toolbar height offset so the text area aligns with the click position
  const TOOLBAR_H = 32;

  return (
    <div
      ref={layerRef}
      className={cn("absolute inset-0 select-none", cursorClass)}
      style={{ width: containerWidth, height: containerHeight }}
      onMouseDown={handleLayerMouseDown}
    >
      {pageAnnotations.map((ann) => {
        const isBeingEdited = editing?.id === ann.id;
        if (isBeingEdited) return null;

        const x = ann.x;
        const y = ann.y;
        const w = "width" in ann ? ann.width : undefined;
        const h = "height" in ann ? ann.height : undefined;

        return (
          <div
            key={ann.id}
            className={cn(
              "absolute group",
              activeTool === "select" && "cursor-move"
            )}
            style={{
              left: x,
              top: y,
              width: ann.type === "text" ? "auto" : w,
              height: ann.type === "text" ? "auto" : h,
            }}
            onMouseDown={(e) => startDrag(e, ann)}
            onDoubleClick={(e) => {
              if (ann.type === "text") {
                e.stopPropagation();
                setEditing({
                  id: ann.id,
                  x: ann.x,
                  y: ann.y,
                  style: {
                    content: ann.content,
                    fontSize: ann.fontSize,
                    bold: ann.bold ?? false,
                    italic: ann.italic ?? false,
                    color: ann.color,
                  },
                });
              }
            }}
          >
            {ann.type === "signature" && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={ann.dataUrl}
                alt="signature"
                className="pointer-events-none"
                style={{ width: w, height: h, objectFit: "contain" }}
              />
            )}
            {ann.type === "text" && (
              <span
                className="whitespace-pre-wrap pointer-events-none block"
                style={{
                  fontSize: ann.fontSize,
                  color: ann.color,
                  fontFamily: ann.fontFamily,
                  fontWeight: ann.bold ? "bold" : "normal",
                  fontStyle: ann.italic ? "italic" : "normal",
                  lineHeight: 1.4,
                }}
              >
                {ann.content}
              </span>
            )}
            {ann.type === "shape" && (
              <div
                className="pointer-events-none"
                style={{
                  width: w,
                  height: h,
                  border: `${ann.strokeWidth}px solid ${ann.color}`,
                  borderRadius: ann.shapeType === "circle" ? "50%" : 0,
                  background: ann.fill ? ann.fill + "50" : "transparent",
                }}
              />
            )}
            {ann.type === "highlight" && (
              <div
                className="pointer-events-none"
                style={{ width: w, height: h, background: ann.color, opacity: 0.35 }}
              />
            )}

            {activeTool === "select" && (
              <>
                <button
                  className="absolute -top-2.5 -right-2.5 flex size-5 items-center justify-center rounded-full bg-destructive text-white opacity-0 group-hover:opacity-100 transition-opacity z-10"
                  onClick={(e) => {
                    e.stopPropagation();
                    removeAnnotation(ann.id);
                  }}
                >
                  <X className="size-3" />
                </button>

                {ann.type !== "text" && (
                  <div
                    className="absolute -bottom-1 -right-1 size-3 cursor-se-resize rounded-sm bg-primary opacity-0 group-hover:opacity-100 transition-opacity"
                    onMouseDown={(e) => startResize(e, ann)}
                  />
                )}
              </>
            )}
          </div>
        );
      })}

      {/* Inline text editor */}
      {editing && (
        <div
          className="absolute z-20"
          style={{
            left: editing.x,
            top: Math.max(0, editing.y - TOOLBAR_H),
          }}
        >
          <InlineTextEditor
            initialStyle={editing.style}
            onConfirm={confirmTextEdit}
            onCancel={cancelTextEdit}
          />
        </div>
      )}

      {drawing && (
        <div
          className="absolute pointer-events-none"
          style={{
            left: drawing.x,
            top: drawing.y,
            width: drawing.w,
            height: drawing.h,
            border: activeTool === "highlight" ? "none" : "2px dashed #6366f1",
            background:
              activeTool === "highlight" ? "rgba(255,235,59,0.3)" : "transparent",
          }}
        />
      )}
    </div>
  );
}
