import { Barre } from "@/components/contact/barre";
import { Contact } from "@/components/contact/contact";
import { navigation } from "@/content/site";

export function BarreContact() {
  return (
    <Barre nom={navigation.contact}>
      <Contact
        emplacement="barre_mobile"
        className="grid auto-cols-fr grid-flow-col gap-2 [&>:is(button,a)]:px-3 [&>:is(button,a)]:whitespace-nowrap md:[&>:is(button,a)]:px-6"
      />
    </Barre>
  );
}
