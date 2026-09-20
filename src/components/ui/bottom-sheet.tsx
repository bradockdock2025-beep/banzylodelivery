"use client";

import { useEffect } from "react";
import { X } from "lucide-react";

// Generic bottom-sheet shell, same proven pattern as CartDrawer.tsx (Escape,
// body-scroll-lock while open, backdrop click-to-close) — only the entry
// axis differs (slides up from the bottom, rounded top corners, capped
// height with its own internal scroll) instead of sliding in from the side.
// Shared by every mobile sheet on the Collection page (Filter, Sort) so
// they behave identically — no reason to rebuild this chrome twice.
export function BottomSheet({
  isOpen,
  onClose,
  title,
  children,
  footer,
}: {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [isOpen, onClose]);

  return (
    <div className={`fixed inset-0 z-50 ${isOpen ? "" : "pointer-events-none"}`} aria-hidden={!isOpen}>
      <div
        onClick={onClose}
        className={`absolute inset-0 bg-black/40 transition-opacity duration-300 ${
          isOpen ? "opacity-100" : "opacity-0"
        }`}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`absolute inset-x-0 bottom-0 flex max-h-[85vh] flex-col rounded-t-2xl bg-white shadow-xl transition-transform duration-300 ${
          isOpen ? "translate-y-0" : "translate-y-full"
        }`}
      >
        <header className="flex shrink-0 items-center justify-between border-b border-neutral-200 px-5 py-4">
          <p className="text-sm font-semibold uppercase tracking-wide text-neutral-900">{title}</p>
          <button type="button" onClick={onClose} aria-label={`Close ${title}`} className="p-1">
            <X className="h-5 w-5" />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto px-5 py-4">{children}</div>

        {footer && <footer className="shrink-0 border-t border-neutral-200 px-5 py-4">{footer}</footer>}
      </div>
    </div>
  );
}
