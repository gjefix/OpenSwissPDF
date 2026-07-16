import Link from "next/link";
import { FileText, ExternalLink } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t px-4 py-10">
      <div className="mx-auto max-w-6xl flex flex-col items-center gap-4 sm:flex-row sm:justify-between">
        <div className="flex items-center gap-2 font-semibold">
          <FileText className="size-4 text-primary" />
          <span>OpenSwissPDF</span>
        </div>

        <p className="text-sm text-muted-foreground text-center">
          Gratuit, open source, 100% dans votre navigateur.
        </p>

        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <Link
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 hover:text-foreground transition-colors"
          >
            <ExternalLink className="size-4" />
            GitHub
          </Link>
          <Link href="/editor" className="hover:text-foreground transition-colors">
            Éditeur
          </Link>
        </div>
      </div>
    </footer>
  );
}
