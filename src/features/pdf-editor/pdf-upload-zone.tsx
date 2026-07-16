"use client";

import { useCallback, useState } from "react";
import { Upload, FileText } from "lucide-react";
import { cn } from "@/lib/utils";

type Props = {
  onFile: (file: File) => void;
};

export function PdfUploadZone({ onFile }: Props) {
  const [dragging, setDragging] = useState(false);

  const handleFile = useCallback(
    (file: File) => {
      if (file.type !== "application/pdf") return;
      onFile(file);
    },
    [onFile]
  );

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const onInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  return (
    <div className="flex flex-1 items-center justify-center p-8">
      <label
        className={cn(
          "flex flex-col items-center justify-center gap-4 w-full max-w-lg h-72 rounded-2xl border-2 border-dashed cursor-pointer transition-colors",
          dragging
            ? "border-primary bg-primary/5"
            : "border-border hover:border-primary/50 hover:bg-muted/50"
        )}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
      >
        <div className="flex size-16 items-center justify-center rounded-full bg-primary/10">
          {dragging ? (
            <FileText className="size-8 text-primary" />
          ) : (
            <Upload className="size-8 text-primary" />
          )}
        </div>
        <div className="text-center">
          <p className="font-semibold text-foreground">
            {dragging ? "Relâchez votre PDF" : "Glissez-déposez votre PDF ici"}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            ou cliquez pour sélectionner un fichier
          </p>
        </div>
        <p className="text-xs text-muted-foreground">
          Fichiers PDF uniquement · Traitement 100% local
        </p>
        <input
          type="file"
          accept=".pdf,application/pdf"
          className="sr-only"
          onChange={onInputChange}
        />
      </label>
    </div>
  );
}
