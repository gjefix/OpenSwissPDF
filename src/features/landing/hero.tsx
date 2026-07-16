import Link from "next/link";
import { ArrowRight, Lock, Zap, Gift } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export function Hero() {
  return (
    <section className="relative flex flex-col items-center justify-center px-4 py-24 text-center">
      <Badge variant="secondary" className="mb-6">
        100% gratuit · Aucun compte requis
      </Badge>

      <h1 className="max-w-3xl text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl">
        Éditez vos PDF{" "}
        <span className="text-primary">directement dans votre navigateur</span>
      </h1>

      <p className="mt-6 max-w-xl text-lg text-muted-foreground">
        Signez, annotez, réorganisez et exportez vos PDF en quelques secondes.
        Vos fichiers ne quittent jamais votre appareil — traitement 100% local.
      </p>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Button asChild size="lg" className="gap-2">
          <Link href="/editor">
            Commencer maintenant <ArrowRight className="size-4" />
          </Link>
        </Button>
        <Button asChild variant="outline" size="lg">
          <Link href="#features">Voir les fonctionnalités</Link>
        </Button>
      </div>

      <div className="mt-16 grid grid-cols-1 gap-6 sm:grid-cols-3 max-w-3xl w-full">
        <div className="flex flex-col items-center gap-3 rounded-xl border bg-card p-6">
          <div className="flex size-10 items-center justify-center rounded-full bg-primary/10">
            <Gift className="size-5 text-primary" />
          </div>
          <h3 className="font-semibold">100% gratuit</h3>
          <p className="text-sm text-muted-foreground text-center">
            Aucun abonnement, aucune limite de pages, aucune fonctionnalité cachée.
          </p>
        </div>

        <div className="flex flex-col items-center gap-3 rounded-xl border bg-card p-6">
          <div className="flex size-10 items-center justify-center rounded-full bg-primary/10">
            <Lock className="size-5 text-primary" />
          </div>
          <h3 className="font-semibold">Confidentiel</h3>
          <p className="text-sm text-muted-foreground text-center">
            Vos PDF ne sont jamais envoyés sur un serveur. Tout se passe dans votre navigateur.
          </p>
        </div>

        <div className="flex flex-col items-center gap-3 rounded-xl border bg-card p-6">
          <div className="flex size-10 items-center justify-center rounded-full bg-primary/10">
            <Zap className="size-5 text-primary" />
          </div>
          <h3 className="font-semibold">Instantané</h3>
          <p className="text-sm text-muted-foreground text-center">
            Aucune installation, aucun compte. Ouvrez votre PDF et commencez à éditer.
          </p>
        </div>
      </div>
    </section>
  );
}
