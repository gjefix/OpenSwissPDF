import {
  PenLine,
  Type,
  Shapes,
  Highlighter,
  Trash2,
  GripVertical,
  RotateCw,
  Download,
} from "lucide-react";

const features = [
  {
    icon: PenLine,
    title: "Signature électronique",
    description:
      "Dessinez, téléchargez ou tapez votre signature. Positionnez-la librement sur n'importe quelle page.",
  },
  {
    icon: Type,
    title: "Ajout de texte",
    description:
      "Insérez du texte libre avec le choix de la police, taille et couleur. Positionnement par glisser-déposer.",
  },
  {
    icon: Shapes,
    title: "Formes et annotations",
    description:
      "Rectangles, cercles, lignes — annotez ou masquez des zones sensibles de vos documents.",
  },
  {
    icon: Highlighter,
    title: "Surlignage",
    description:
      "Mettez en évidence les passages importants de vos PDF en quelques clics.",
  },
  {
    icon: GripVertical,
    title: "Réorganisation des pages",
    description:
      "Réordonnez vos pages par glisser-déposer via les miniatures. Supprimez les pages inutiles.",
  },
  {
    icon: RotateCw,
    title: "Rotation de pages",
    description:
      "Corrigez l'orientation de n'importe quelle page en un clic.",
  },
  {
    icon: Trash2,
    title: "Suppression de pages",
    description:
      "Retirez les pages indésirables avant d'exporter votre document final.",
  },
  {
    icon: Download,
    title: "Export PDF",
    description:
      "Téléchargez votre PDF modifié instantanément. Traitement 100% client — aucun fichier stocké.",
  },
];

export function Features() {
  return (
    <section id="features" className="px-4 py-20">
      <div className="mx-auto max-w-6xl">
        <div className="mb-12 text-center">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Tout ce dont vous avez besoin
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            Un studio d&apos;édition PDF complet, directement dans votre navigateur.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="rounded-xl border bg-card p-5 transition-shadow hover:shadow-md"
            >
              <div className="mb-3 flex size-9 items-center justify-center rounded-lg bg-primary/10">
                <feature.icon className="size-4 text-primary" />
              </div>
              <h3 className="mb-1 font-semibold">{feature.title}</h3>
              <p className="text-sm text-muted-foreground">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
