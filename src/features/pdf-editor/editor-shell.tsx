"use client";

import { useCallback, useState } from "react";
import { PDFDocument } from "pdf-lib";
import { toast } from "sonner";
import { FileText, X } from "lucide-react";
import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { useEditorStore } from "@/lib/pdf/editor-store";
import { exportPdf, downloadBytes } from "@/lib/pdf/export";
import { PdfUploadZone } from "./pdf-upload-zone";
import { EditorToolbar } from "./editor-toolbar";
import { PdfViewer } from "./pdf-viewer";
import { PageThumbnails } from "./page-thumbnails";
import { SignaturePanel } from "./signature-panel";

export function EditorShell() {
  const {
    originalBytes,
    fileName,
    annotations,
    pageOrder,
    deletedPages,
    pageRotations,
    activeTool,
    setActiveTool,
    loadPdf,
    reset,
  } = useEditorStore();

  const [exporting, setExporting] = useState(false);
  const [pendingSignature, setPendingSignature] = useState<string | null>(null);

  const handleFile = useCallback(
    async (file: File) => {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const doc = await PDFDocument.load(bytes);
      loadPdf(bytes, file.name, doc.getPageCount());
      toast.success(`${file.name} chargé — ${doc.getPageCount()} page(s)`);
    },
    [loadPdf]
  );

  const handleExport = async () => {
    if (!originalBytes) return;
    setExporting(true);
    try {
      const result = await exportPdf(
        originalBytes,
        annotations,
        pageOrder,
        deletedPages,
        pageRotations
      );
      downloadBytes(result, fileName);
      toast.success("PDF exporté avec succès !");
    } catch (err) {
      console.error(err);
      toast.error("Erreur lors de l'export du PDF.");
    } finally {
      setExporting(false);
    }
  };

  const handleSignatureReady = (dataUrl: string) => {
    setPendingSignature(dataUrl);
    setActiveTool("signature");
  };

  const handleSignaturePlaced = () => {
    setPendingSignature(null);
    setActiveTool("select");
    toast.success("Signature placée");
  };

  return (
    <div className="flex h-screen flex-col overflow-hidden">
      <header className="flex h-12 items-center justify-between border-b bg-card px-4">
        <div className="flex items-center gap-3">
          <Link href="/" className="flex items-center gap-1.5 font-semibold text-sm">
            <FileText className="size-4 text-primary" />
            OpenSwissPDF
          </Link>
          {fileName && (
            <>
              <span className="text-muted-foreground">/</span>
              <span className="text-sm text-muted-foreground truncate max-w-48">{fileName}</span>
            </>
          )}
        </div>

        <div className="flex items-center gap-2">
          {originalBytes && (
            <Button variant="ghost" size="sm" onClick={reset}>
              <X className="size-4 mr-1" /> Fermer
            </Button>
          )}
          <ThemeToggle />
        </div>
      </header>

      {!originalBytes ? (
        <PdfUploadZone onFile={handleFile} />
      ) : (
        <div className="flex flex-1 overflow-hidden">
          <EditorToolbar onExport={handleExport} exporting={exporting} />
          <PageThumbnails />

          <div className="flex flex-1 overflow-hidden">
            <PdfViewer
              pendingSignatureDataUrl={pendingSignature}
              onSignaturePlaced={handleSignaturePlaced}
            />

            {activeTool === "signature" && !pendingSignature && (
              <SignaturePanel
                onReady={handleSignatureReady}
                onClose={() => setActiveTool("select")}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
