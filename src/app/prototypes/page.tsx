import type { Metadata } from "next";
import Link from "next/link";
import { prototypes } from "@/content/prototypes";

export const metadata: Metadata = { title: prototypes.titrePage };

export default function Prototypes() {
  return (
    <main className="mx-auto flex min-h-svh max-w-6xl flex-col justify-center gap-10 px-5 py-12 md:px-12">
      <div>
        <h1 className="text-4xl font-bold text-balance md:text-6xl">{prototypes.titrePage}</h1>
        <p className="mt-4 text-lg text-brume">{prototypes.intro}</p>
      </div>
      <ul className="grid gap-6 md:grid-cols-2">
        {prototypes.liste.map((p) => (
          <li key={p.slug}>
            <Link href={`/prototypes/${p.slug}`} prefetch={false} className="group block">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`/media/prototypes/${p.scene}-paysage.webp`}
                alt=""
                width={1920}
                height={1200}
                className="h-auto w-full rounded-2xl"
              />
              <span className="mt-4 block text-2xl font-semibold group-hover:text-halo">{p.nom}</span>
              <span className="mt-1 block text-brume">{p.texte}</span>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
