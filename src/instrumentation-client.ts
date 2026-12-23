import { demarrerEnvoi } from "@/lib/mesure/envoi";

// La clé n'est donnée qu'en production : ni les aperçus ni le travail en local ne faussent les chiffres.
const cle = process.env.NEXT_PUBLIC_POSTHOG_CLE;
if (cle) demarrerEnvoi(cle);
