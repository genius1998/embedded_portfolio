"use client";

import { useEffect } from "react";
import { sitePath } from "@/lib/content";
import { keepReferrer } from "@/lib/visit-log";

// Static detail HTML remains readable without JavaScript; interactive visits use the same two-rail shell.
export function ProjectDetailRedirect({ id }: { id: string }) {
  useEffect(() => { keepReferrer(); window.location.replace(`${sitePath("/")}${window.location.search}#project/${id}/details`); }, [id]);
  return null;
}
