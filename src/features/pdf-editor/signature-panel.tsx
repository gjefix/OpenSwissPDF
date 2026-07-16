"use client";

import { toast } from "sonner";
import { SignaturePad } from "./signature-pad";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

type Props = {
  onReady: (dataUrl: string) => void;
  onClose: () => void;
};

export function SignaturePanel({ onReady, onClose }: Props) {
  const handleSignature = (dataUrl: string) => {
    onReady(dataUrl);
    toast.success("Signature prête — cliquez sur la page pour la placer");
  };

  return (
    <div className="flex flex-col gap-4 p-4 border-l w-72 bg-card">
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="icon-sm" onClick={onClose}>
          <ArrowLeft className="size-4" />
        </Button>
        <h3 className="font-semibold text-sm">Créer une signature</h3>
      </div>
      <SignaturePad onSignature={handleSignature} />
    </div>
  );
}
