import {
  Building2, CalendarDays, ChartColumn, Check, ClipboardList, ChevronRight, Copy, Download, Ellipsis, Eye, EyeOff, FileText, Flag, Globe, History, House, Image as Photo, Images, Inbox, Lightbulb, LogOut, MessageCircle, Mail, Milestone, MonitorSmartphone,
  Newspaper, Pencil, Phone, Plus, Quote, RotateCcw, Search, Send, ShieldCheck, SlidersHorizontal, Sparkles, StickyNote, Tag, Trash2, TriangleAlert, Type, Upload, User, UserPlus, Users, UserX,
} from "lucide-react";

/** Les icônes de l'administration, avec les mêmes sens que sur le site (docs/DESIGN_SYSTEM.md). */
const ICONES = {
  accueil: House,
  visites: ChartColumn,
  demandes: Inbox,
  clients: Users,
  "nouveau-client": UserPlus,
  annuaire: Building2,
  importer: Upload,
  exporter: Download,
  chercher: Search,
  ouvrir: ChevronRight,
  calendrier: CalendarDays,
  note: StickyNote,
  etape: Flag,
  opposition: UserX,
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
  besoins: ClipboardList,
  envoyer: Send,
  reglages: SlidersHorizontal,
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
  appareil: MonitorSmartphone,
  avis: Quote,
  ia: Sparkles,
  idee: Lightbulb,
  versions: History,
} as const;

export type NomIcone = keyof typeof ICONES;

export function Icone({ nom, className = "size-5" }: { nom: NomIcone; className?: string }) {
  const Trace = ICONES[nom];
  return <Trace aria-hidden="true" className={`shrink-0 ${className}`} strokeWidth={2} />;
}
