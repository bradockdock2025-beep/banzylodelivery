"use client";

import { useEffect } from "react";

// Reference-counted — NOT a per-component save/restore of the "previous"
// overflow value. Confirmed live 2026-10-19: MegaMenu.tsx and
// MegaMenuMobile.tsx are BOTH always mounted (one CSS-hidden per
// breakpoint), both reacting to the same `isMegaMenuOpen` state, so both
// locked the scroll at once. Each independently saved/restored
// document.body.style.overflow; the second one to "restore" wrote back a
// stale "hidden" it had captured while the first lock was already active,
// permanently stuck the page at overflow:hidden on every close — the
// site-wide "can't scroll after navigating" bug. A shared counter is
// correct for any number of simultaneous callers regardless of ordering:
// the lock only actually releases once every requester has released it.
let lockCount = 0;

export function useBodyScrollLock(isLocked: boolean) {
  useEffect(() => {
    if (!isLocked) return;
    lockCount++;
    if (lockCount === 1) document.body.style.overflow = "hidden";
    return () => {
      lockCount--;
      if (lockCount === 0) document.body.style.overflow = "";
    };
  }, [isLocked]);
}
