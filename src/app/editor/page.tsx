import { EditorShell } from "@/features/pdf-editor/editor-shell";

export const metadata = {
  title: "Éditeur PDF – OpenSwissPDF",
  description: "Éditez votre PDF directement dans le navigateur.",
};

export default function EditorPage() {
  return <EditorShell />;
}
