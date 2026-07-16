"use client";

import {
  MousePointer2,
  PenLine,
  Type,
  Square,
  Circle,
  Minus,
  Highlighter,
  LayoutGrid,
  Download,
  Loader2,
  FileText,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { useEditorStore } from "@/lib/pdf/editor-store";
import type { EditorTool } from "@/lib/pdf/types";

const tools: { id: EditorTool; icon: React.ElementType; label: string }[] = [
  { id: "select", icon: MousePointer2, label: "Sélection" },
  { id: "signature", icon: PenLine, label: "Signature" },
  { id: "text", icon: Type, label: "Texte" },
  { id: "shape-rect", icon: Square, label: "Rectangle" },
  { id: "shape-circle", icon: Circle, label: "Cercle" },
  { id: "shape-line", icon: Minus, label: "Ligne" },
  { id: "highlight", icon: Highlighter, label: "Surlignage" },
  { id: "pages", icon: LayoutGrid, label: "Pages" },
];

type Props = {
  onExport: () => void;
  exporting: boolean;
};

export function EditorToolbar({ onExport, exporting }: Props) {
  const { activeTool, setActiveTool } = useEditorStore();

  return (
    <aside className="flex w-14 flex-col items-center gap-1 border-r bg-card py-3">
      <div className="mb-2 flex flex-col items-center">
        <FileText className="size-5 text-primary" />
      </div>

      <Separator className="mb-1 w-8" />

      {tools.map(({ id, icon: Icon, label }) => (
        <Button
          key={id}
          variant={activeTool === id ? "default" : "ghost"}
          size="icon"
          className={cn("size-9", activeTool === id && "shadow-sm")}
          onClick={() => setActiveTool(id)}
          title={label}
          aria-label={label}
        >
          <Icon className="size-4" />
        </Button>
      ))}

      <div className="mt-auto flex flex-col items-center gap-2">
        <Separator className="w-8" />
        <Button
          size="icon"
          className="size-9"
          onClick={onExport}
          disabled={exporting}
          title="Exporter le PDF"
          aria-label="Exporter le PDF"
        >
          {exporting ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Download className="size-4" />
          )}
        </Button>
      </div>
    </aside>
  );
}
