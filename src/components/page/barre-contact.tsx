import { Barre } from "@/components/contact/barre";
import { Contact } from "@/components/contact/contact";
import { navigation } from "@/content/site";

export function BarreContact() {
  return (
    <Barre nom={navigation.contact}>
      <Contact emplacement="barre_mobile" className="flex gap-2" />
    </Barre>
  );
}
