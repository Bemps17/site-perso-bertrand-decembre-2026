import { Deroule } from "@/components/sections/deroule";
import { Offres } from "@/components/sections/offres";
import { lienWhatsapp } from "@/lib/contact/whatsapp";
import { Maquettes } from "@/prototypes/maquettes";

export default function Page() {
  return (
    <Maquettes whatsapp={lienWhatsapp()}>
      {/* De vraies sections, pour juger la barre en verre et le mode clair en défilant. */}
      <Offres />
      <Deroule />
    </Maquettes>
  );
}
