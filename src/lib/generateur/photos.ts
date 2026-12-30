const dejaLues = new Map<string, Promise<string>>();

async function lire(chemin: string): Promise<string> {
  const reponse = await fetch(chemin);
  if (!reponse.ok) throw new Error(`Photo indisponible : ${reponse.status}`);
  const photo = await reponse.blob();
  return new Promise((resoudre, refuser) => {
    const lecteur = new FileReader();
    lecteur.onload = () => resoudre(lecteur.result as string);
    lecteur.onerror = () => refuser(lecteur.error);
    lecteur.readAsDataURL(photo);
  });
}

/**
 * Met les photos dans la page elle-même. Le cadre isolé n'a pas les cookies du visiteur :
 * sur un aperçu protégé, il ne pourrait pas les demander. En cas d'échec, l'adresse reste.
 */
export async function integrerPhotos(html: string): Promise<string> {
  const chemins = [...new Set([...html.matchAll(/<img src="(\/exemples\/[^"]+)"/g)].map(([, chemin]) => chemin!))];
  const photos = await Promise.all(
    chemins.map((chemin) => {
      const lecture = dejaLues.get(chemin) ?? lire(chemin);
      dejaLues.set(chemin, lecture);
      return lecture.catch(() => {
        dejaLues.delete(chemin);
        return chemin;
      });
    }),
  );
  return chemins.reduce((page, chemin, i) => page.replaceAll(`src="${chemin}"`, () => `src="${photos[i]}"`), html);
}
