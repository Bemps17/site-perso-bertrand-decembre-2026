import config from "@payload-config";
import { RootPage, generatePageMetadata } from "@payloadcms/next/views";
import type { Metadata } from "next";
import { importMap } from "../importMap";

/** Écrire un article avec l'IA peut prendre plus d'une minute. */
export const maxDuration = 300;

type Props = {
  params: Promise<{ segments: string[] }>;
  searchParams: Promise<Record<string, string | string[]>>;
};

export const generateMetadata = ({ params, searchParams }: Props): Promise<Metadata> => generatePageMetadata({ config, params, searchParams });

export default function PageAdmin({ params, searchParams }: Props) {
  return RootPage({ config, importMap, params, searchParams });
}
