"use client";

import { useEffect } from "react";

const CARD = ".cart, .reel-res-card";

/* Touch screens cannot hover, so a folder card opens on the first tap and follows
   its link on the second. A tap anywhere else closes it. */
export default function FolderTap() {
  useEffect(() => {
    function onClick(event: MouseEvent) {
      if (!window.matchMedia?.("(hover: none)").matches) return;
      const card = (event.target as Element).closest<HTMLElement>(CARD);
      const open = document.querySelector<HTMLElement>("[data-open]");
      if (open && open !== card) delete open.dataset.open;
      if (!card || !card.querySelector(".folder") || card.dataset.open) return;
      event.preventDefault();
      card.dataset.open = "true";
    }
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);
  return null;
}
