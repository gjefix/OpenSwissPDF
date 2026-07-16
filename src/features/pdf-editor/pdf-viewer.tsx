"use client";

import { useEffect, useRef, useState } from "react";
import { ZoomIn, ZoomOut, Maximize2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useEditorStore } from "@/lib/pdf/editor-store";
import { AnnotationLayer } from "./annotation-layer";

type Props = {
  pendingSignatureDataUrl?: string | null;
  onSignaturePlaced?: () => void;
};

export function PdfViewer({ pendingSignatureDataUrl, onSignaturePlaced }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [dims, setDims] = useState({ width: 0, height: 0 });
  const [zoom, setZoom] = useState(1);
  const { originalBytes, activePageIndex, pageRotations } = useEditorStore();

  // Reset zoom when a new file is loaded
  useEffect(() => {
    setZoom(1);
  }, [originalBytes]);

  useEffect(() => {
    if (!originalBytes || !canvasRef.current) return;

    let cancelled = false;

    async function render() {
      const pdfjsLib = await import("pdfjs-dist");
      pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`;

      const loadingTask = pdfjsLib.getDocument({ data: originalBytes!.slice() });
      const pdf = await loadingTask.promise;
      if (cancelled) return;

      const page = await pdf.getPage(activePageIndex + 1);
      if (cancelled) return;

      const container = containerRef.current;
      if (!container) return;

      const availW = container.clientWidth - 48;
      const availH = container.clientHeight - 48;

      const viewport = page.getViewport({ scale: 1 });
      const fitScale = Math.min(availW / viewport.width, availH / viewport.height);
      const scale = fitScale * zoom;
      const scaledViewport = page.getViewport({ scale });

      const canvas = canvasRef.current;
      if (!canvas) return;

      canvas.width = scaledViewport.width;
      canvas.height = scaledViewport.height;

      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      await page.render({ canvasContext: ctx as any, viewport: scaledViewport, canvas } as any).promise;

      if (!cancelled) {
        setDims({ width: scaledViewport.width, height: scaledViewport.height });
      }
    }

    render().catch(console.error);
    return () => { cancelled = true; };
  }, [originalBytes, activePageIndex, pageRotations, zoom]);

  const changeZoom = (delta: number) =>
    setZoom((z) => Math.min(4, Math.max(0.25, Math.round((z + delta) * 100) / 100)));

  return (
    <div
      ref={containerRef}
      className="relative flex flex-1 flex-col items-center justify-center overflow-auto bg-muted/40 p-6"
    >
      <div className="relative shadow-xl">
        <canvas ref={canvasRef} className="block" />
        {dims.width > 0 && (
          <AnnotationLayer
            pageIndex={activePageIndex}
            containerWidth={dims.width}
            containerHeight={dims.height}
            pendingSignatureDataUrl={pendingSignatureDataUrl}
            onSignaturePlaced={onSignaturePlaced}
          />
        )}
      </div>

      <div className="absolute bottom-4 right-4 flex items-center gap-1 rounded-lg border bg-card px-2 py-1 shadow z-10">
        <Button variant="ghost" size="sm" className="size-7 p-0" onClick={() => changeZoom(-0.25)}>
          <ZoomOut className="size-4" />
        </Button>
        <span className="w-12 text-center text-xs tabular-nums">
          {Math.round(zoom * 100)}%
        </span>
        <Button variant="ghost" size="sm" className="size-7 p-0" onClick={() => changeZoom(0.25)}>
          <ZoomIn className="size-4" />
        </Button>
        <Button variant="ghost" size="sm" className="size-7 p-0" title="Adapter à la page" onClick={() => setZoom(1)}>
          <Maximize2 className="size-3.5" />
        </Button>
      </div>
    </div>
  );
}
