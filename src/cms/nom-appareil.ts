const NAVIGATEURS: [RegExp, string][] = [
  // L'ordre compte : Edge, Opera et Samsung se présentent aussi comme Chrome, et Chrome comme Safari.
  [/Edg(e|A|iOS)?\//, "Edge"],
  [/OPR\/|Opera/, "Opera"],
  [/SamsungBrowser\//, "Samsung Internet"],
  [/Firefox\/|FxiOS\//, "Firefox"],
  [/Chrome\/|CriOS\//, "Chrome"],
  [/Safari\//, "Safari"],
];
const SYSTEMES: [RegExp, string][] = [
  [/iPhone/, "iPhone"],
  [/iPad/, "iPad"],
  [/Android/, "Android"],
  [/Windows/, "Windows"],
  [/Macintosh|Mac OS X/, "Mac"],
  [/CrOS/, "Chromebook"],
  [/Linux/, "Linux"],
];

/** « Chrome sur Android » : de quoi reconnaître un appareil dans la liste, sans rien garder de plus. */
export function nomAppareil(agent: string | null | undefined): string {
  const trouver = (liste: [RegExp, string][]) => liste.find(([motif]) => motif.test(agent ?? ""))?.[1];
  const [navigateur, systeme] = [trouver(NAVIGATEURS), trouver(SYSTEMES)];
  return navigateur && systeme ? `${navigateur} sur ${systeme}` : (navigateur ?? systeme ?? "Appareil inconnu");
}
