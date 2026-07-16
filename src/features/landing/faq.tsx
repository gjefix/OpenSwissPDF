const faqs = [
  {
    question: "Mes PDF sont-ils envoyés sur vos serveurs ?",
    answer:
      "Non. Tout le traitement se fait dans votre navigateur, grâce à WebAssembly et JavaScript côté client. Vos fichiers ne quittent jamais votre appareil — ni pour l'affichage, ni pour l'édition, ni pour l'export.",
  },
  {
    question: "Faut-il créer un compte ?",
    answer:
      "Non. OpenSwissPDF est accessible sans inscription ni connexion. Ouvrez simplement votre PDF et commencez à éditer.",
  },
  {
    question: "Y a-t-il des limites de taille ou de pages ?",
    answer:
      "Les seules limites sont celles de votre navigateur et de votre machine. En pratique, des PDF de plusieurs dizaines de pages et de quelques Mo fonctionnent sans problème.",
  },
  {
    question: "Quels formats sont supportés ?",
    answer:
      "Uniquement le format PDF en entrée. L'export produit également un fichier PDF. Pour les signatures, vous pouvez importer des images PNG avec transparence.",
  },
  {
    question: "La signature est-elle légalement valide ?",
    answer:
      "OpenSwissPDF produit des signatures électroniques simples (SES). Selon le cadre légal (eIDAS en Europe, CO en Suisse), vérifiez avec votre juriste si une signature qualifiée (QES) est requise pour votre usage.",
  },
  {
    question: "Est-ce vraiment gratuit pour toujours ?",
    answer:
      "Oui. OpenSwissPDF est un outil open source. Aucun paywall, aucun abonnement, aucune publicité. Vous pouvez même l'héberger vous-même.",
  },
];

export function FAQ() {
  return (
    <section id="faq" className="px-4 py-20 bg-muted/30">
      <div className="mx-auto max-w-3xl">
        <h2 className="mb-12 text-center text-3xl font-bold tracking-tight sm:text-4xl">
          Questions fréquentes
        </h2>
        <div className="space-y-6">
          {faqs.map((faq) => (
            <div key={faq.question} className="rounded-xl border bg-card p-6">
              <h3 className="mb-2 font-semibold">{faq.question}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{faq.answer}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
