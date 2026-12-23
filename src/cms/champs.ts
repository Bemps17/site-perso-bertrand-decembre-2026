import type { Field } from "payload";

type Reglages = { obligatoire?: boolean; aide?: string };

const commun = (name: string, label: string, depart: string, maxLength: number, { obligatoire = true, aide }: Reglages = {}) => ({
  name,
  label,
  required: obligatoire,
  // Une fonction : le texte de départ ne s'inscrit pas dans la structure de la base.
  defaultValue: () => depart,
  maxLength,
  admin: { description: aide },
});

type Arguments = Parameters<typeof commun>;

export const ligne = (...a: Arguments): Field => ({ type: "text", ...commun(...a) });
export const paragraphe = (...a: Arguments): Field => ({ type: "textarea", ...commun(...a) });
