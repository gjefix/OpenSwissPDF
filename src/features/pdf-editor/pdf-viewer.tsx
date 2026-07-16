"use client";

import { useEffect, useRef, useState } from "react";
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
  const { originalBytes, activePageIndex, pageRotations } = useEditorStore();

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

      const containerWidth = containerRef.current?.clientWidth ?? 800;
      const viewport = page.getViewport({ scale: 1 });
      const scale = (containerWidth - 48) / viewport.width;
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
  }, [originalBytes, activePageIndex, pageRotations]);

  return (
    <div
      ref={containerRef}
      className="relative flex flex-1 flex-col items-center overflow-auto bg-muted/40 p-6"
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
    </div>
  );
}
