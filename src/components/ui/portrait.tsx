import Image from "next/image";
import { aPropos } from "@/content/a-propos";
import { PortraitReveil } from "./portrait-reveil";

type Props = { sizes: string; className: string; priority?: boolean };

/** Le portrait détouré, devant un anneau de néon. L'anneau est à part : il passe au vert en mode caméléon. Au toucher, voir `PortraitReveil`. */
export function Portrait({ sizes, className, priority }: Props) {
  return (
    <div className={`relative mx-auto ${className}`}>
      <Image data-halo src="/media/bertrand/halo.webp" alt="" width={480} height={480} unoptimized className="halo absolute inset-x-0 top-0 h-auto w-full" />
      <PortraitReveil alt={aPropos.portrait}>
        <Image
          data-portrait
          src="/media/bertrand/portrait.webp"
          alt={aPropos.portrait}
          width={1024}
          height={1536}
          priority={priority}
          sizes={sizes}
          className="fondu-portrait relative h-auto w-full"
        />
      </PortraitReveil>
    </div>
  );
}
