"use client";

import { useRowLabel } from "@payloadcms/ui";

/** Une ligne repliée montre son contenu, pas « Question 01 ». */
export function TitreDeLigne() {
  const { data, rowNumber } = useRowLabel<{ question?: string; nom?: string; prix?: string }>();
  const titre = data?.question || data?.nom || `Ligne ${(rowNumber ?? 0) + 1}`;
  return (
    <span className="flex w-full justify-between gap-4">
      <span>{titre}</span>
      {data?.prix && <span className="text-brume">{data.prix}</span>}
    </span>
  );
}
