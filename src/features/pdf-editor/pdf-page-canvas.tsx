"use client";

import { useEffect, useRef } from "react";
import { useEditorStore } from "@/lib/pdf/editor-store";

type Props = {
  pageIndex: number;
  width?: number;
};

export function PdfPageCanvas({ pageIndex, width = 600 }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { originalBytes, pageRotations } = useEditorStore();

  useEffect(() => {
    if (!originalBytes || !canvasRef.current) return;

    let cancelled = false;

    async function render() {
      const pdfjsLib = await import("pdfjs-dist");
      pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`;

      const loadingTask = pdfjsLib.getDocument({ data: originalBytes!.slice() });
      const pdf = await loadingTask.promise;
      if (cancelled) return;

      const page = await pdf.getPage(pageIndex + 1);
      if (cancelled) return;

      const viewport = page.getViewport({ scale: 1 });
      const scale = width / viewport.width;
      const scaledViewport = page.getViewport({ scale });

      const canvas = canvasRef.current;
      if (!canvas) return;

      canvas.width = scaledViewport.width;
      canvas.height = scaledViewport.height;

      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      await page.render({ canvasContext: ctx as any, viewport: scaledViewport, canvas } as any).promise;
    }

    render().catch(console.error);

    return () => {
      cancelled = true;
    };
  }, [originalBytes, pageIndex, width, pageRotations]);

  return <canvas ref={canvasRef} />;
}
