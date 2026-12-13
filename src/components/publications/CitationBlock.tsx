"use client";

import { useState } from "react";

type Props = {
  citation: string;
};

export function CitationBlock({ citation }: Props) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(citation);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="rounded-2xl border border-brand-navy/10 bg-brand-cream/70 p-4">
      <div className="flex items-start justify-between gap-4">
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-brand-sage">
          Cómo citar
        </p>
        <button
          type="button"
          onClick={copy}
          className="shrink-0 rounded-full border border-brand-navy/15 bg-white px-3 py-1.5 text-[11px] font-bold text-brand-navy transition hover:border-brand-teal/40 hover:text-brand-teal"
        >
          {copied ? "Copiado ✓" : "Copiar cita"}
        </button>
      </div>
      <p className="mt-2 text-sm leading-relaxed text-brand-navy/75">{citation}</p>
    </div>
  );
}
