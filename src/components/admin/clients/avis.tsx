import { ADMIN_AVIS, CONFIANCE } from "@/content/avis";
import type { Avis } from "@/lib/avis/avis";
import { MOTIFS, REPONSE_MAX, estUnLogo, moisLisible } from "@/lib/avis/regles";
import { jourDe } from "@/lib/clients/regles";
import { jour } from "@/lib/contact/affichage";
import type { Fichier } from "@/lib/espace/echanges";
import { Icone } from "../icone";
import { annulerLaDemande, cacherLogo, demanderAvis, montrerSurAccueil, refuserAvis, repondreAvis } from "./avis-actions";
import { ChoixDuLogo, Publier } from "./avis-formulaires";
import { BoutonEnvoi } from "./bouton";
import { Confirmer, Section } from "./fiche";

const { logo } = ADMIN_AVIS;

function Lecture({ avis: a }: { avis: Avis }) {
  const { client } = a;
  const version = a.version!;
  return (
    <>
      <blockquote className="m-0 border-0 p-0">
        <p className="text-lg whitespace-pre-line [overflow-wrap:anywhere]">{a.texte}</p>
        <footer className="mt-2 text-brume">
          {[a.auteur, a.fonction].filter(Boolean).join(", ")}
          <br />
          {CONFIANCE.travail(a.travail, moisLisible(a.termineLe))}
        </footer>
      </blockquote>
      {a.motif && <p className="font-semibold text-halo">{ADMIN_AVIS.refuse(a.motif)}</p>}
      {a.publieLe ? (
        <>
          <p>
            {ADMIN_AVIS.publie(jour(a.publieLe))} {a.enAvant && ADMIN_AVIS.surAccueil}
          </p>
          <form action={montrerSurAccueil.bind(null, client, !a.enAvant)} className="grid gap-2">
            <BoutonEnvoi className={`${a.enAvant ? "bouton-verre" : "bouton-plein"} justify-self-end`}>{a.enAvant ? ADMIN_AVIS.plusEnAvant : ADMIN_AVIS.enAvant}</BoutonEnvoi>
            {!a.enAvant && <p className="text-brume">{ADMIN_AVIS.enAvantAide}</p>}
          </form>
        </>
      ) : (
        <Publier client={client} version={version} />
      )}
      <form action={repondreAvis.bind(null, client)} className="grid gap-3">
        <div className="champ">
          <label htmlFor="reponse">{ADMIN_AVIS.reponse}</label>
          <textarea key={a.reponse} id="reponse" name="reponse" rows={3} maxLength={REPONSE_MAX} defaultValue={a.reponse ?? ""} />
        </div>
        <BoutonEnvoi className="bouton-verre justify-self-end">{ADMIN_AVIS.enregistrer}</BoutonEnvoi>
      </form>
      {!a.motif && (
        <Confirmer icone="cacher" bouton={ADMIN_AVIS.refuser} aide={ADMIN_AVIS.refuserAide}>
          <form action={refuserAvis.bind(null, client, version)} className="mt-3 grid gap-3">
            <fieldset className="choix">
              <legend className="sr-only">{ADMIN_AVIS.refuser}</legend>
              {MOTIFS.map((m, i) => (
                <label key={m}>
                  <input type="radio" name="motif" value={m} defaultChecked={i === 0} />
                  {ADMIN_AVIS.motif[m]}
                </label>
              ))}
            </fieldset>
            <BoutonEnvoi className="bouton-verre justify-self-end">{ADMIN_AVIS.refuserOui}</BoutonEnvoi>
          </form>
        </Confirmer>
      )}
    </>
  );
}

export function AvisDuClient({ client, avis: a, fichiers }: { client: number; avis: Avis | null; fichiers: Fichier[] }) {
  if (!a)
    return (
      <Section id="avis" titre={ADMIN_AVIS.titre}>
        <p className="max-w-[50ch] text-brume">{ADMIN_AVIS.texte}</p>
        <form action={demanderAvis.bind(null, client)} className="grid gap-4">
          <div className="champ">
            <label htmlFor="travail">{ADMIN_AVIS.travail}</label>
            <input id="travail" name="travail" required maxLength={120} autoComplete="off" placeholder="Site vitrine" aria-describedby="travail-aide" />
            <p id="travail-aide" className="text-brume">{ADMIN_AVIS.travailAide}</p>
          </div>
          <div className="champ">
            <label htmlFor="termineLe">{ADMIN_AVIS.termine}</label>
            <input id="termineLe" name="termineLe" type="date" required max={jourDe(new Date())} defaultValue={jourDe(new Date())} />
          </div>
          <BoutonEnvoi className="bouton-plein justify-self-end">
            <Icone nom="envoyer" />
            {ADMIN_AVIS.demander}
          </BoutonEnvoi>
        </form>
      </Section>
    );
  const images = fichiers.filter((f) => estUnLogo(f.nom)).map(({ id, nom }) => ({ id, nom }));
  return (
    <Section id="avis" titre={ADMIN_AVIS.titre}>
      {a.texte ? (
        <Lecture avis={a} />
      ) : (
        <>
          <p className="text-lg">{ADMIN_AVIS.attendu}</p>
          {!a.logoAccordLe && (
            <>
              <p className="text-brume">{ADMIN_AVIS.demande}</p>
              <form action={annulerLaDemande.bind(null, client)}>
                <BoutonEnvoi className="bouton-verre">{ADMIN_AVIS.annuler}</BoutonEnvoi>
              </form>
            </>
          )}
        </>
      )}
      <h3 className="mt-4 text-lg font-semibold">{logo.titre}</h3>
      {a.logoAccordLe ? (
        <>
          <p>
            {logo.accord(jour(a.logoAccordLe))} {a.logoImage && logo.enLigne}
          </p>
          {images.length > 0 || a.logoImage ? <ChoixDuLogo key={a.logoImage} client={client} fichiers={images} fond={a.logoFond} pose={a.logoImage !== null} /> : <p className="text-brume">{logo.vide}</p>}
          {a.logoImage && (
            <form action={cacherLogo.bind(null, client)}>
              <BoutonEnvoi className="bouton-verre">{logo.retirer}</BoutonEnvoi>
            </form>
          )}
        </>
      ) : (
        <p className="text-brume">{logo.attendu}</p>
      )}
    </Section>
  );
}
