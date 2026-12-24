import type { Field, GlobalConfig, TextFieldSingleValidation } from "payload";
import { GROUPES, PRESTATIONS, REGLAGES } from "@/content/admin/documents";
import { siretValide } from "@/lib/documents/regles";
import { connecte } from "../acces";

const ligne = (name: string, label: string, maxLength: number, plus: Partial<{ defaultValue: string; validate: TextFieldSingleValidation }> = {}): Field =>
  ({ name, label, type: "text", maxLength, ...plus }) as Field;
const nombre = (name: string, label: string, defaultValue: number, max: number): Field => ({ name, label, type: "number", required: true, min: 0, max, defaultValue });

/** Reste de la division par 97, chiffre à chiffre : le contrôle prévu par la norme IBAN. */
function ibanValide(iban: string): boolean {
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(iban)) return false;
  const chiffres = [...(iban.slice(4) + iban.slice(0, 4))].map((c) => parseInt(c, 36)).join("");
  return [...chiffres].reduce((r, c) => (r * 10 + Number(c)) % 97, 0) === 1;
}

/** Informations privées de Bertrand et prix des devis. Rien ici ne s'affiche sur le site. */
export const facturation: GlobalConfig = {
  slug: "facturation",
  label: REGLAGES.label,
  access: { read: connecte, update: connecte },
  admin: { hideAPIURL: true, description: REGLAGES.aide },
  fields: [
    {
      type: "tabs",
      tabs: [
        {
          label: "Mes informations",
          fields: [
            ligne("nom", "Nom et prénom", 120, { defaultValue: "Bertrand Fouquet" }),
            ligne("siret", "SIRET", 20, { validate: (v) => !v || siretValide(v.replace(/\s/g, "")) || REGLAGES.siretFaux }),
            { name: "enCours", label: REGLAGES.enCours, type: "checkbox", defaultValue: false, admin: { description: REGLAGES.enCoursAide } },
            ligne("adresse", "Numéro et rue", 200),
            ligne("codePostal", "Code postal", 5, { defaultValue: "17000" }),
            ligne("ville", "Ville", 100, { defaultValue: "La Rochelle" }),
            ligne("email", "E-mail", 200),
            ligne("telephone", "Téléphone", 30),
            ligne("iban", "IBAN, pour les virements", 42, { validate: (v) => !v || ibanValide(v.replace(/\s/g, "").toUpperCase()) || REGLAGES.ibanFaux }),
            ligne("bic", "BIC", 11),
          ],
        },
        {
          label: "Prestations",
          fields: [
            {
              name: "prestations",
              label: "Ce que vous pouvez cocher",
              labels: { singular: "Prestation", plural: "Prestations" },
              type: "array",
              defaultValue: () => PRESTATIONS.map((p) => ({ ...p })),
              admin: { initCollapsed: true, components: { RowLabel: "/titre-de-ligne#TitreDeLigne" } },
              fields: [
                { name: "nom", label: "Prestation", type: "text", required: true, maxLength: 160 },
                { name: "detail", label: "Détail imprimé dessous", type: "textarea", maxLength: 600 },
                { name: "prix", label: "Prix en euros", type: "number", required: true, min: 0, max: 100_000 },
                { name: "groupe", label: "Rangée dans", type: "select", required: true, defaultValue: "option", options: Object.entries(GROUPES).map(([value, label]) => ({ value, label })) },
              ],
            },
          ],
        },
        {
          label: "Conditions",
          fields: [
            nombre("acompte", "Acompte à la commande, en %", 30, 100),
            nombre("validite", "Un devis est valable (jours)", 30, 365),
            nombre("paiement", "Une facture se paie sous (jours)", 30, 60),
            { name: "autresMentions", label: "Autres mentions à imprimer", type: "textarea", maxLength: 600 },
          ],
        },
      ],
    },
  ],
};
