import type { confidentialite } from "@/content/legal";
import { PageSimple } from "./page-simple";

export function PageLegale({ titre, sections }: Pick<typeof confidentialite, "titre" | "sections">) {
  return (
    <PageSimple invitation={false}>
      <div className="mx-auto max-w-2xl pb-28">
        <h1 className="titre-section">{titre}</h1>
        {sections.map((s) => (
          <section key={s.titre} className="plaque mt-6 p-6 first-of-type:mt-10">
            <h2 className="text-2xl font-semibold">{s.titre}</h2>
            {s.textes.map((t) => (
              <p key={t} className="mt-3 text-lg text-pretty">
                {t}
              </p>
            ))}
          </section>
        ))}
      </div>
    </PageSimple>
  );
}
