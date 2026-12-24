import {
  ArrowLeft, ArrowRight, ArrowUpRight, CalendarCheck, CalendarDays, Check, ChevronDown, ChevronLeft, ChevronRight, Clock,
  FileText, Feather, Globe, House, Images, Leaf, Mail, Maximize2, MessageCircle, Moon, Pause, PencilRuler, Phone, Play, Plus, RefreshCw, Rocket, Search, Send,
  Smartphone, Sparkles, Sun, Tag, User, Users, Wallet, X, Zap,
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
  autre: Sparkles,
  avancer: ArrowRight,
  revenir: ArrowLeft,
  descendre: ChevronDown,
  dehors: ArrowUpRight,
  precedent: ChevronLeft,
  suivant: ChevronRight,
  envoyer: Send,
  fermer: X,
  deplier: Plus,
  valide: Check,
  tarifs: Tag,
  personne: User,
  clients: Users,
  email: Mail,
  heures: Clock,
  budget: Wallet,
  agenda: CalendarCheck,
  trimestre: CalendarDays,
  vite: Zap,
  tranquille: Leaf,
  maquette: PencilRuler,
  lancement: Rocket,
  lire: Play,
  pause: Pause,
  jour: Sun,
  nuit: Moon,
  effets: Feather,
  agrandir: Maximize2,
} as const;

export type NomIcone = keyof typeof ICONES;

/** Décorative : le texte voisin, ou l'`aria-label` du bouton, porte toujours le sens. */
export function Icone({ nom, className = "size-5" }: { nom: NomIcone; className?: string }) {
  const Trace = ICONES[nom];
  return <Trace aria-hidden="true" className={`shrink-0 ${className}`} strokeWidth={2} />;
}
