import {
  BlocksFeature, BoldFeature, FixedToolbarFeature, HeadingFeature, InlineToolbarFeature, ItalicFeature, LinkFeature, OrderedListFeature,
  ParagraphFeature, BlockquoteFeature, UnorderedListFeature, UploadFeature, lexicalEditor,
} from "@payloadcms/richtext-lexical";
import type { CollectionConfig, Condition } from "payload";
import { CATEGORIES, JOURNAL, OFFRES } from "@/content/articles";
import { connecte } from "../acces";
import { ETIQUETTES, apresCollection, apresSuppression } from "../actualiser";
import { adresseDepuis, adresseWeb } from "../adresse";

const calendrier = { pickerAppearance: "dayOnly", displayFormat: "d MMMM yyyy" } as const;
const estLien: Condition = (data) => data.format === "lien";
const estJournal: Condition = (data) => data.format !== "lien" && data.categorie === JOURNAL;
const estArticle: Condition = (data) => data.format !== "lien";

/** Seulement ce que le site sait afficher : voir src/components/blog/corps.tsx. */
const editeur = lexicalEditor({
  features: [
    ParagraphFeature(),
    HeadingFeature({ enabledHeadingSizes: ["h2", "h3"] }),
    BoldFeature(),
    ItalicFeature(),
    LinkFeature({ enabledCollections: [] }),
    UnorderedListFeature(),
    OrderedListFeature(),
    BlockquoteFeature(),
    UploadFeature({ enabledCollections: ["images"] }),
    BlocksFeature({
      blocks: [
        {
          slug: "encadre",
          labels: { singular: "Encadré", plural: "Encadrés" },
          admin: { disableBlockName: true },
          fields: [{ name: "texte", label: "À retenir", type: "textarea", required: true, maxLength: 400 }],
        },
      ],
    }),
    FixedToolbarFeature(),
    InlineToolbarFeature(),
  ],
});

export const articles: CollectionConfig = {
  slug: "articles",
  labels: { singular: "Article", plural: "Blog" },
  access: { create: connecte, read: connecte, update: connecte, delete: connecte },
  defaultSort: "-updatedAt",
  admin: {
    useAsTitle: "titre",
    defaultColumns: ["titre"],
    listSearchableFields: ["titre", "chapo"],
    hideAPIURL: true,
    components: { beforeListTable: ["/rediger/ecran#Raccourci"] },
    description: "Le lien vers le blog apparaît dans le menu à trois points dès le premier article publié.",
    preview: (doc) => `/apercu?page=/blog${doc.format !== "lien" && typeof doc.slug === "string" ? `/${doc.slug}` : ""}`,
  },
  versions: { drafts: true, maxPerDoc: 20 },
  hooks: {
    beforeChange: [
      // La date se remplit à la première publication, puis ne bouge plus toute seule.
      ({ data }) => (data._status === "published" && !data.publieLe ? { ...data, publieLe: new Date().toISOString() } : data),
    ],
    afterChange: [apresCollection(ETIQUETTES.articles)],
    afterDelete: [apresSuppression(ETIQUETTES.articles)],
  },
  fields: [
    {
      type: "tabs",
      tabs: [
        {
          label: "Article",
          fields: [
            {
              name: "format",
              label: "C’est…",
              type: "radio",
              required: true,
              defaultValue: "article",
              options: [
                { value: "article", label: "Un article à moi" },
                { value: "lien", label: "Un lien vers un autre site" },
              ],
            },
            { name: "titre", label: "Titre", type: "text", required: true, maxLength: 70, admin: { components: { Cell: "/cellules#CelluleArticle" } } },
            {
              name: "chapo",
              label: "En deux phrases",
              type: "textarea",
              required: true,
              maxLength: 220,
              admin: { description: "Répond déjà à la question. Pour un lien : pourquoi vous le conseillez." },
            },
            {
              name: "categorie",
              label: "Sujet",
              type: "select",
              required: true,
              options: Object.entries(CATEGORIES).map(([value, { nom }]) => ({ value, label: nom })),
            },
            { name: "couverture", label: "Image", type: "upload", relationTo: "images", admin: { description: "En largeur, de préférence. Dans le journal, la première photo sert d’image si rien n’est choisi." } },
            {
              name: "photos",
              label: "Mes photos",
              type: "upload",
              relationTo: "images",
              hasMany: true,
              maxRows: 20,
              admin: { condition: estJournal, description: "Dans l’ordre où elles se regardent." },
            },
            { name: "corps", label: "Texte", type: "richText", required: true, editor: editeur, admin: { condition: estArticle } },
            {
              name: "lien",
              label: "L’article d’origine",
              type: "group",
              admin: { condition: estLien },
              fields: [
                { name: "adresse", label: "Adresse", type: "text", required: true, admin: { placeholder: "https://…" }, validate: (v: string | null | undefined) => (v ? adresseWeb(v) : "Il manque l’adresse.") },
                { name: "site", label: "Nom du site", type: "text", required: true, maxLength: 60 },
                { name: "auteur", label: "Auteur", type: "text", maxLength: 80 },
                {
                  name: "langue",
                  label: "Langue",
                  type: "radio",
                  required: true,
                  defaultValue: "fr",
                  options: [
                    { value: "fr", label: "Français" },
                    { value: "en", label: "Anglais" },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: "Sources",
          fields: [
            {
              name: "sources",
              label: "D’où viennent les faits ?",
              type: "array",
              labels: { singular: "Source", plural: "Sources" },
              admin: { condition: estArticle, description: "Un chiffre, une date ou une citation a toujours sa source.", components: { RowLabel: "/titre-de-ligne#TitreDeLigne" } },
              fields: [
                { name: "titre", label: "Titre de la page", type: "text", required: true, maxLength: 160 },
                { name: "adresse", label: "Adresse", type: "text", required: true, validate: (v: string | null | undefined) => (v ? adresseWeb(v) : "Il manque l’adresse.") },
                { name: "consulteLe", label: "Lue le", type: "date", required: true, defaultValue: () => new Date().toISOString(), admin: { date: calendrier } },
              ],
            },
          ],
        },
        {
          label: "Publier",
          fields: [
            {
              name: "relu",
              label: "J’ai tout relu, et je suis d’accord avec chaque phrase",
              type: "checkbox",
              defaultValue: false,
              admin: { description: "Sans cette case, rien ne se publie." },
              // Un brouillon n'est pas contrôlé : cette règle ne joue qu'au moment de publier.
              validate: (valeur: boolean | null | undefined, { data }: { data: unknown }) =>
                valeur !== true
                  ? "Relisez, puis cochez cette case pour publier."
                  : !JSON.stringify(data).includes("[À VÉRIFIER") || "Il reste « [À VÉRIFIER » dans l’article. Corrigez ces passages, puis publiez.",
            },
            {
              name: "origine",
              label: "Qui a écrit le brouillon ?",
              type: "radio",
              required: true,
              defaultValue: "ecrit",
              options: [
                { value: "ecrit", label: "Moi" },
                { value: "assiste", label: "Une IA. Le site le dira" },
              ],
              admin: { condition: estArticle },
            },
            {
              name: "offreLiee",
              label: "En fin d’article, mener vers…",
              type: "select",
              options: [
                { value: "sites-web", label: "Sites web" },
                { value: "outils-sur-mesure", label: "Applis sur mesure" },
              ] satisfies { value: keyof typeof OFFRES; label: string }[],
              admin: { condition: estArticle },
            },
            { name: "publieLe", label: "Publié le", type: "date", index: true, admin: { date: calendrier, description: "Remplie toute seule à la publication." } },
            { name: "misAJourLe", label: "Mis à jour le", type: "date", admin: { date: calendrier, condition: estArticle, description: "Seulement si le fond a changé." } },
            {
              name: "seo",
              label: "Dans Google",
              type: "group",
              admin: { condition: estArticle, description: "Facultatif. Vides, le titre et les deux phrases de l’article sont repris." },
              fields: [
                { name: "titre", label: "Titre", type: "text", maxLength: 60 },
                { name: "description", label: "Description", type: "textarea", maxLength: 155 },
              ],
            },
            {
              name: "slug",
              label: "Adresse de la page",
              type: "text",
              unique: true,
              index: true,
              admin: { condition: estArticle, description: "Remplie toute seule d’après le titre. La changer casse les liens déjà partagés." },
              hooks: {
                beforeValidate: [
                  ({ value, data }) => {
                    const adresse = adresseDepuis(typeof value === "string" && value ? value : String(data?.titre ?? ""));
                    // /blog/journal est la page du journal.
                    return adresse === JOURNAL ? "mon-journal" : adresse || undefined;
                  },
                ],
              },
            },
          ],
        },
      ],
    },
  ],
};
