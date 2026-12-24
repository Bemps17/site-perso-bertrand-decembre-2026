import Image from "next/image";
import { aPropos } from "@/content/a-propos";

type Props = { sizes: string; className: string; priority?: boolean };

/** Le portrait détouré, devant un anneau de néon. L'anneau est à part : il passe au vert en mode caméléon. */
export function Portrait({ sizes, className, priority }: Props) {
  return (
    <div className={`relative mx-auto ${className}`}>
      <Image src="/media/bertrand/halo.webp" alt="" width={768} height={768} sizes={sizes} className="halo absolute inset-x-0 top-0 h-auto w-full" />
      <Image
        src="/media/bertrand/portrait.webp"
        alt={aPropos.portrait}
        width={1024}
        height={1536}
        priority={priority}
        sizes={sizes}
        className="fondu-portrait relative h-auto w-full"
      />
    </div>
  );
}
