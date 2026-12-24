# Devis et factures : les règles suivies

Vérifiées le 24 décembre 2026. L'outil vaut pour une entreprise individuelle **en franchise de TVA** qui vend des prestations de services à des professionnels et des associations. Un changement de régime (TVA à facturer, vente à des particuliers) demande de revoir ce fichier et `src/lib/documents/regles.ts`.

## Ce que l'outil fait

| Règle | Dans l'outil | Source |
|---|---|---|
| Numéro unique, suite continue ; des séries séparées sont permises | `F-2026-001`, `A-2026-001`, une suite par année, sans trou | [BOFiP, § 70 à 100](https://bofip.impots.gouv.fr/bofip/140-PGP.html/identifiant=BOI-TVA-DECLA-30-20-20-10-20131018) |
| Une facture émise ne se modifie pas : on la corrige avec un avoir | la base refuse tout changement ; l'avoir annule la facture en entier | [Service Public](https://entreprendre.service-public.gouv.fr/vosdroits/F23208?lang=en) |
| Nom suivi de « EI », adresse, SIRET, client et son adresse, date de la prestation, détail, prix hors taxes | exigés avant de finaliser | [mentions obligatoires](https://entreprendre.service-public.gouv.fr/vosdroits/F31808?lang=en) |
| « TVA non applicable, art. 293 B du CGI » | sur chaque document | même page |
| Escompte, pénalités de retard, indemnité de 40 € | imprimés sur chaque facture. Taux choisi : celui de la Banque centrale européenne plus 10 points | [délais de paiement](https://entreprendre.service-public.gouv.fr/vosdroits/F23211?lang=en) |
| Entreprise en cours d'immatriculation : « SIRET en cours d'attribution » | case à cocher dans les réglages | [documents d'une micro-entreprise](https://entreprendre.service-public.gouv.fr/vosdroits/F36008?lang=en) |
| Factures gardées dix ans | une facture ne se supprime pas, la fiche de son client non plus | même page |
| Livre des recettes dans l'ordre des paiements | export « Livre des recettes » | [obligations du micro-entrepreneur](https://www.economie.gouv.fr/entreprises/gerer-sa-micro-entreprise/micro-entrepreneur-auto-entrepreneur-quelles-sont-vos-obligations) (page non relue : inaccessible ce jour-là) |

L'obligation d'un logiciel de caisse certifié ne concerne pas une entreprise en franchise de TVA ([impots.gouv.fr](https://www.impots.gouv.fr/professionnel/questions/quel-est-le-champ-dapplication-de-lobligation-de-detenir-un-logiciel-de)).

## Signature en ligne du devis

Le client signe depuis son espace. C'est une **signature électronique simple** : valable, car elle ne peut pas être refusée au seul motif qu'elle est électronique (règlement eIDAS, article 25), mais **sans présomption de fiabilité** : en cas de litige, Bertrand doit prouver l'accord. L'[ANSSI](https://cyber.gouv.fr/sites/default/files/document/anssi-eidas-guide-niveau-signature.pdf) la réserve aux cas à faible risque de litige. Pour un gros contrat, passer par un prestataire de signature.

La base garde donc, sans modification ni suppression possible (déclencheur `cms.garder_signatures`) : le PDF exact montré au client et son empreinte, le nom tapé, la phrase acceptée, la date, le compte et sa date d'ouverture, l'adresse IP et l'appareil. Un devis signé ne revient pas en arrière : il faut une nouvelle version. Un acompte versé renforce la preuve ([éléments à garder](https://www.rappli.fr/blog/signature-electronique-devis-validite-preuve.html)).

## Facture électronique

- **Recevoir** : depuis le 1er septembre 2026, une entreprise doit pouvoir recevoir des factures électroniques par une plateforme agréée, franchise de TVA comprise. À faire dès l'immatriculation, hors de ce site.
- **Émettre** : le PDF reste permis à une micro-entreprise jusqu'au 31 août 2027. À partir du **1er septembre 2027**, une facture à un professionnel passe par une plateforme agréée, et un PDF simple ne compte plus comme une facture électronique. L'écran le rappelle à partir de cette date.
- **Associations sans TVA** : pas de facture électronique, mais un total à transmettre à l'administration, tous les deux mois en franchise de TVA.
- **Clients publics** (mairie, école) : Chorus Pro, obligatoire dès maintenant.

Sources : [dépliant micro-entreprises](https://www.impots.gouv.fr/sites/default/files/media/1_metier/2_professionnel/EV/2_gestion/290_facturation_electronique/facturation-electronique---depliant-microentreprises.pdf), [guide pratique](https://www.impots.gouv.fr/sites/default/files/media/1_metier/2_professionnel/EV/2_gestion/290_facturation_electronique/guide_pratique_facturation_electronique.pdf?v=1788256579), [questions fréquentes](https://www.impots.gouv.fr/sites/default/files/media/1_metier/2_professionnel/EV/2_gestion/290_facturation_electronique/faq---fe_je-decouvre-la-facturation-electronique.pdf?v=1773070412).

## Pas prévu

TVA à facturer, avoir partiel, facture en devise étrangère, paiement en ligne.
