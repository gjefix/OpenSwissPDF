"use client";

import { useRef, useState, useEffect } from "react";
import SignatureCanvas from "react-signature-canvas";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Upload, Eraser } from "lucide-react";

type Props = {
  onSignature: (dataUrl: string) => void;
};

const scriptFonts = [
  { label: "Dancing Script", value: "Dancing Script, cursive" },
  { label: "Pacifico", value: "Pacifico, cursive" },
  { label: "Satisfy", value: "Satisfy, cursive" },
];

export function SignaturePad({ onSignature }: Props) {
  const sigRef = useRef<SignatureCanvas>(null);
  const drawContainerRef = useRef<HTMLDivElement>(null);
  const [canvasWidth, setCanvasWidth] = useState(0);
  const [typedText, setTypedText] = useState("");
  const [selectedFont, setSelectedFont] = useState(scriptFonts[0].value);

  useEffect(() => {
    if (drawContainerRef.current) {
      setCanvasWidth(drawContainerRef.current.clientWidth);
    }
  }, []);

  const handleDrawn = () => {
    if (!sigRef.current || sigRef.current.isEmpty()) return;
    onSignature(sigRef.current.getTrimmedCanvas().toDataURL("image/png"));
  };

  const handleTyped = () => {
    if (!typedText.trim()) return;
    const canvas = document.createElement("canvas");
    canvas.width = 400;
    canvas.height = 100;
    const ctx = canvas.getContext("2d")!;
    ctx.font = `48px ${selectedFont}`;
    ctx.fillStyle = "#000000";
    ctx.textBaseline = "middle";
    ctx.fillText(typedText, 10, 50);
    onSignature(canvas.toDataURL("image/png"));
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = ev.target?.result as string;
      if (dataUrl) onSignature(dataUrl);
    };
    reader.readAsDataURL(file);
  };

  return (
    <Tabs defaultValue="draw" className="w-full">
      <TabsList className="w-full">
        <TabsTrigger value="draw" className="flex-1">Dessiner</TabsTrigger>
        <TabsTrigger value="type" className="flex-1">Taper</TabsTrigger>
        <TabsTrigger value="upload" className="flex-1">Importer</TabsTrigger>
      </TabsList>

      <TabsContent value="draw" className="space-y-3">
        <div ref={drawContainerRef} className="rounded-lg border bg-white overflow-hidden" style={{ minHeight: 120 }}>
          {canvasWidth > 0 && (
            <SignatureCanvas
              ref={sigRef}
              penColor="black"
              canvasProps={{ width: canvasWidth, height: 120 }}
            />
          )}
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => sigRef.current?.clear()}>
            <Eraser className="size-4 mr-1.5" /> Effacer
          </Button>
          <Button size="sm" onClick={handleDrawn} className="flex-1">
            Utiliser cette signature
          </Button>
        </div>
      </TabsContent>

      <TabsContent value="type" className="space-y-3">
        <Input
          placeholder="Votre nom ou initiales"
          value={typedText}
          onChange={(e) => setTypedText(e.target.value)}
        />
        <div className="flex gap-2">
          {scriptFonts.map((f) => (
            <Button
              key={f.value}
              variant={selectedFont === f.value ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedFont(f.value)}
              style={{ fontFamily: f.value }}
            >
              {typedText || "Abc"}
            </Button>
          ))}
        </div>
        <Button size="sm" className="w-full" onClick={handleTyped}>
          Utiliser cette signature
        </Button>
      </TabsContent>

      <TabsContent value="upload" className="space-y-3">
        <label className="flex flex-col items-center gap-3 rounded-lg border-2 border-dashed p-6 cursor-pointer hover:bg-muted/50 transition-colors">
          <Upload className="size-6 text-muted-foreground" />
          <span className="text-sm text-muted-foreground">
            PNG avec transparence recommandé
          </span>
          <input
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={handleImageUpload}
          />
        </label>
      </TabsContent>
    </Tabs>
  );
}
