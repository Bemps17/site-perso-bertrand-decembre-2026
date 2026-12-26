"""Fabrique le dossier à télécharger de la charte : public/charte/charte-bertrand-fouquet.zip.

À relancer quand un logo, une couleur ou une règle change :
    pip install fonttools brotli
    python scripts/charte.py chemin/vers/Archivo[wdth,wght].ttf chemin/vers/OFL.txt
La police vient de https://github.com/google/fonts/tree/main/ofl/archivo (licence OFL, redistribution permise).
"""
import io, json, struct, subprocess, sys, tempfile, zipfile
from pathlib import Path

from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

RACINE = Path(__file__).parent.parent
SORTIE = RACINE / "public/charte/charte-bertrand-fouquet.zip"
COULEURS = json.loads((RACINE / "src/content/charte/couleurs.json").read_text())


def rvb(hexa):
    return tuple(int(hexa[i : i + 2], 16) for i in (1, 3, 5))


LISEZ_MOI = """CHARTE GRAPHIQUE DE BERTRAND FOUQUET

1-logos      SVG pour l'imprimeur et le web, PNG transparent pour le reste
2-police     Archivo, à installer. Licence libre, jointe
3-couleurs   ASE pour Adobe et Affinity, CSS et JSON pour le web
4-site       feuille de style et règles, pour refaire un site du même style

QUEL LOGO ?
Il y en a deux, distincts. Un seul suffit presque toujours.
1-bf         La signature. bf-orange d'abord ; bf-blanc sur fond sombre, bf-noir sur fond clair.
2-cameleon   L'emblème. miniature : en dessous de 32 pixels ou de 8 mm. icone : appli et onglet.
3-ensemble   Les deux réunis, seulement si le support s'y prête. « fond-sombre » et « fond-clair »
             disent sur quel fond poser le fichier.

PERMIS
Agrandir ou réduire sans déformer. Orange sur fond sombre ou sur fond blanc. Une ombre douce et sombre,
quand elle détache le logo du fond. Laisser autour un vide égal au quart de la hauteur du logo.

INTERDIT
Déformer, pencher, changer les couleurs, ombre dure ou colorée, photo chargée sans ombre.

IMPRESSION
Les valeurs CMJN sont une base de départ, pas un étalon : l'orange de l'écran n'existe pas tout à fait
en encre. Demander une épreuve à l'imprimeur avant un grand tirage.
Fond perdu de 3 mm, images à 300 points par pouce, petits textes en noir pur (N 100).
"""


def ase(couleurs):
    """Adobe Swatch Exchange : chaque couleur en RVB et en CMJN."""
    blocs = []
    for c in couleurs:
        for suffixe, modele, valeurs in (("écran", b"RGB ", [v / 255 for v in rvb(c["hex"])]), ("impression", b"CMYK", [v / 100 for v in c["cmjn"]])):
            nom = f"{c['nom']} {suffixe}\0"
            corps = struct.pack(">H", len(nom)) + nom.encode("utf-16-be") + modele + struct.pack(f">{len(valeurs)}f", *valeurs) + struct.pack(">H", 0)
            blocs.append(struct.pack(">HI", 1, len(corps)) + corps)
    return b"ASEF" + struct.pack(">HHI", 1, 0, len(blocs)) + b"".join(blocs)


def police(source, graisse, largeur, style):
    """Une graisse fixe, pour les logiciels qui ne lisent pas les polices variables."""
    f = instantiateVariableFont(TTFont(source), {"wght": graisse, "wdth": largeur})
    famille = "Archivo Expanded" if largeur > 100 else "Archivo"
    for n in (16, 17, 21, 22, 25):
        f["name"].removeNames(nameID=n)
    for i, texte in ((1, f"{famille} {style}"), (2, "Regular"), (3, f"{famille}-{style}"), (4, f"{famille} {style}"), (6, f"{famille}-{style}".replace(" ", "")), (16, famille), (17, style)):
        f["name"].setName(texte, i, 3, 1, 0x409)
    f["OS/2"].usWeightClass = graisse
    b = io.BytesIO()
    f.save(b)
    return f"{famille.replace(' ', '')}-{style}.ttf", b.getvalue()


fichiers = {"LISEZ-MOI.txt": LISEZ_MOI.encode("utf-8-sig")}
with tempfile.TemporaryDirectory() as tampon:
    subprocess.run(["node", "scripts/charte-png.mjs", tampon], cwd=RACINE, check=True)
    for svg in sorted((RACINE / "public/charte/logos").glob("*.svg")):
        dossier = "1-bf" if svg.stem.startswith("bf-") else "3-ensemble" if "-fond-" in svg.stem else "2-cameleon"
        fichiers[f"1-logos/{dossier}/{svg.name}"] = svg.read_bytes()
        fichiers[f"1-logos/{dossier}/{svg.stem}.png"] = Path(tampon, f"{svg.stem}.png").read_bytes()
for reglage in ((400, 100, "Regular"), (600, 100, "SemiBold"), (700, 100, "Bold"), (700, 118, "Bold")):
    nom, octets = police(sys.argv[1], *reglage)
    fichiers[f"2-police/{nom}"] = octets
fichiers["2-police/Archivo-variable.ttf"] = Path(sys.argv[1]).read_bytes()
fichiers["2-police/LICENCE-OFL.txt"] = Path(sys.argv[2]).read_bytes()
fichiers["3-couleurs/couleurs.ase"] = ase(COULEURS)
fichiers["3-couleurs/couleurs.json"] = json.dumps(COULEURS, ensure_ascii=False, indent=2).encode()
fichiers["3-couleurs/couleurs.css"] = (":root {\n" + "".join(f"  --{c['cle']}: {c['hex']}; /* {c['usage']} */\n" for c in COULEURS) + "}\n").encode()
fichiers["4-site/design-system.css"] = (RACINE / "src/app/design-system.css").read_bytes()
fichiers["4-site/DESIGN_SYSTEM.md"] = (RACINE / "docs/DESIGN_SYSTEM.md").read_bytes()

with zipfile.ZipFile(SORTIE, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as z:
    for nom, octets in fichiers.items():
        # Date fixe : le même contenu donne le même fichier.
        z.writestr(zipfile.ZipInfo(f"charte-bertrand-fouquet/{nom}", (2026, 12, 26, 0, 0, 0)), octets, zipfile.ZIP_DEFLATED)
print(f"{len(fichiers)} fichiers, {SORTIE.stat().st_size // 1024} Ko")
