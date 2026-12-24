import { FONCTIONS_PAR_TYPE, type Budget, type Fonction, type Taille, type TypeProjet } from "./valeurs";

/** Ce que le visiteur ajoute s'il le souhaite. Rien n'est obligatoire. */
export type Precisions = {
  taille?: Taille;
  fonctions?: Fonction[];
  siteActuel?: string;
  budget?: Budget;
  entreprise?: string;
};

/** Ne garde que ce qui concerne le projet choisi : on peut avoir coché des cases, puis changé de projet. */
export function precisionsDe(d: Precisions & { typeProjet: TypeProjet }): Precisions {
  const fonctions = FONCTIONS_PAR_TYPE[d.typeProjet].filter((f) => d.fonctions?.includes(f));
  return {
    ...(d.typeProjet === "site" && d.taille && { taille: d.taille }),
    ...(fonctions.length > 0 && { fonctions }),
    ...(d.typeProjet === "refonte" && d.siteActuel && { siteActuel: d.siteActuel }),
    ...(d.budget && { budget: d.budget }),
    ...(d.entreprise && { entreprise: d.entreprise }),
  };
}
