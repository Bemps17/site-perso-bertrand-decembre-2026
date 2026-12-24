import {
  ArrowLeft, ArrowRight, ArrowUpRight, BrainCircuit, Building2, CalendarCheck, CalendarDays, Camera, Check, ChevronDown, ChevronLeft, ChevronRight, Clock, Copy, Cpu, Eye, EyeOff,
  FileText, Globe, GraduationCap, House, Images, Leaf, Lightbulb, LockKeyhole, LogOut, Mail, Maximize2, MessageCircle, Newspaper, Orbit, Palette, Pause, PencilRuler, Phone, Play, Plus, Printer, RefreshCw, Rocket, Rss, Search, Send, Shapes, Share2, Signature,
  Smartphone, Sparkles, Store, Tag, User, Users, Video, Wallet, Workflow, X, Zap,
} from "lucide-react";

/** Les icônes du site, toutes de Lucide. Une icône = un sens, le même partout (docs/DESIGN_SYSTEM.md). */
const ICONES = {
  accueil: House,
  realisations: Images,
  rappel: Phone,
  devis: FileText,
  site: Globe,
  appli: Smartphone,
  whatsapp: MessageCircle,
  recherche: Search,
  refonte: RefreshCw,
  identite: Shapes,
  charte: Palette,
  enseigne: Store,
  imprimes: Printer,
  photo: Camera,
  video: Video,
  reseaux: Share2,
  formation: GraduationCap,
  ia: BrainCircuit,
  automatiser: Workflow,
  autre: Sparkles,
  avancer: ArrowRight,
  revenir: ArrowLeft,
  descendre: ChevronDown,
  dehors: ArrowUpRight,
  precedent: ChevronLeft,
  suivant: ChevronRight,
  envoyer: Send, Signature,
  fermer: X,
  deplier: Plus,
  valide: Check,
  tarifs: Tag,
  personne: User,
  clients: Users,
  entreprise: Building2,
  email: Mail,
  heures: Clock,
  budget: Wallet,
  agenda: CalendarCheck,
  trimestre: CalendarDays,
  vite: Zap,
  tranquille: Leaf,
  maquette: PencilRuler,
  lancement: Rocket,
  blog: Newspaper,
  cosmos: Orbit,
  tech: Cpu,
  flux: Rss,
  retenir: Lightbulb,
  lire: Play,
  pause: Pause,
  agrandir: Maximize2,
  cadenas: LockKeyhole,
  voir: Eye,
  cacher: EyeOff,
  copier: Copy,
  signer: Signature,
  sortie: LogOut,
} as const;

export type NomIcone = keyof typeof ICONES;

/** Décorative : le texte voisin, ou l'`aria-label` du bouton, porte toujours le sens. */
export function Icone({ nom, className = "size-5" }: { nom: NomIcone; className?: string }) {
  const Trace = ICONES[nom];
  return <Trace aria-hidden="true" className={`shrink-0 ${className}`} strokeWidth={2} />;
}
