import {
  Check, Copy, Ellipsis, Eye, EyeOff, FileText, Globe, House, Image as Photo, Images, Inbox, LogOut, MessageCircle, Mail, Milestone, Newspaper, Pencil, Phone, Plus, RotateCcw,
  ShieldCheck, Tag, Trash2, TriangleAlert, Type, User,
} from "lucide-react";

/** Les icônes de l'administration, avec les mêmes sens que sur le site (docs/DESIGN_SYSTEM.md). */
const ICONES = {
  accueil: House,
  demandes: Inbox,
  realisations: Images,
  textes: Type,
  blog: Newspaper,
  parcours: Milestone,
  tarifs: Tag,
  images: Photo,
  compte: User,
  site: Globe,
  sortie: LogOut,
  plus: Ellipsis,
  ajouter: Plus,
  modifier: Pencil,
  rappel: Phone,
  devis: FileText,
  whatsapp: MessageCircle,
  email: Mail,
  valide: Check,
  remettre: RotateCcw,
  supprimer: Trash2,
  retard: TriangleAlert,
  voir: Eye,
  cacher: EyeOff,
  copier: Copy,
  securite: ShieldCheck,
} as const;

export type NomIcone = keyof typeof ICONES;

export function Icone({ nom, className = "size-5" }: { nom: NomIcone; className?: string }) {
  const Trace = ICONES[nom];
  return <Trace aria-hidden="true" className={`shrink-0 ${className}`} strokeWidth={2} />;
}
