"use client";

import type { ComponentProps } from "react";
import { useFormStatus } from "react-dom";

/** Un second appui pendant l'envoi ne doit pas créer deux fiches. */
export function BoutonEnvoi(props: ComponentProps<"button">) {
  const { pending } = useFormStatus();
  return <button {...props} disabled={pending || props.disabled} aria-busy={pending} />;
}
