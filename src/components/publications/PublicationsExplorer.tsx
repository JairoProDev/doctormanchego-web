"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { PublicationCard } from "./PublicationCard";
import type { CollectionId, Publication, PublicationCollection } from "@/data/publications";

type Props = {
  items: Publication[];
  collections: PublicationCollection[];
};

type Filter = "all" | CollectionId;

const ALL_LABEL = "Todo";

export function PublicationsExplorer({ items, collections }: Props) {
  const [filter, setFilter] = useState<Filter>("all");
  const [year, setYear] = useState<string>("all");
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);

  const years = useMemo(
    () => Array.from(new Set(items.map((p) => p.year))).sort((a, b) => b - a),
    [items],
  );

  const counts = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of items) {
      map.set(item.collection, (map.get(item.collection) ?? 0) + 1);
    }
    return map;
  }, [items]);

  const filtered = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    return items.filter((p) => {
      if (filter !== "all" && p.collection !== filter) return false;
      if (year !== "all" && String(p.year) !== year) return false;
      if (!q) return true;
      const haystack = [
        p.titulo,
        p.subtitulo,
        p.resumen,
        p.venue,
        p.venueShort,
        p.year,
        p.autores.join(" "),
        (p.palabrasClave ?? []).join(" "),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [items, filter, year, deferredQuery]);

  const hasFilters = filter !== "all" || year !== "all" || query.trim().length > 0;

  function reset() {
    setFilter("all");
    setYear("all");
    setQuery("");
  }

  return (
    <div>
      <div className="rounded-2xl border border-brand-navy/8 bg-white p-4 shadow-sm sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <label className="relative block w-full lg:max-w-sm">
            <span className="sr-only">Buscar en las publicaciones</span>
            <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-navy/40">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
                <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="1.8" />
                <path d="m16.5 16.5 4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
            </span>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Buscar por título, tema, revista o autor…"
              className="w-full rounded-full border border-brand-navy/10 bg-brand-cream/60 py-2.5 pl-10 pr-4 text-sm text-brand-navy outline-none transition placeholder:text-brand-navy/40 focus:border-brand-teal/40 focus:bg-white focus:ring-2 focus:ring-brand-teal/15"
            />
          </label>

          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-2 text-xs font-semibold text-brand-navy/60">
              Año
              <select
                value={year}
                onChange={(event) => setYear(event.target.value)}
                className="rounded-full border border-brand-navy/10 bg-white px-3 py-2 text-xs font-semibold text-brand-navy outline-none focus:border-brand-teal/40 focus:ring-2 focus:ring-brand-teal/15"
              >
                <option value="all">Todos</option>
                {years.map((y) => (
                  <option key={y} value={String(y)}>
                    {y}
                  </option>
                ))}
              </select>
            </label>
            {hasFilters ? (
              <button
                type="button"
                onClick={reset}
                className="rounded-full px-3 py-2 text-xs font-semibold text-brand-teal underline-offset-2 hover:underline"
              >
                Limpiar
              </button>
            ) : null}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setFilter("all")}
            aria-pressed={filter === "all"}
            className={`rounded-full px-3.5 py-2 text-xs font-semibold transition ${
              filter === "all"
                ? "bg-brand-navy text-white shadow-sm"
                : "bg-brand-cream/70 text-brand-navy/70 ring-1 ring-brand-navy/8 hover:bg-brand-cream-dark"
            }`}
          >
            {ALL_LABEL} ({items.length})
          </button>
          {collections.map((collection) => {
            const count = counts.get(collection.id) ?? 0;
            if (!count) return null;
            return (
              <button
                key={collection.id}
                type="button"
                onClick={() => setFilter(collection.id)}
                aria-pressed={filter === collection.id}
                className={`rounded-full px-3.5 py-2 text-xs font-semibold transition ${
                  filter === collection.id
                    ? "bg-brand-navy text-white shadow-sm"
                    : "bg-brand-cream/70 text-brand-navy/70 ring-1 ring-brand-navy/8 hover:bg-brand-cream-dark"
                }`}
              >
                {collection.short} ({count})
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between gap-4">
        <p className="text-sm text-brand-navy/60" aria-live="polite">
          {filtered.length === 1 ? "1 publicación" : `${filtered.length} publicaciones`}
          {filter !== "all" ? (
            <span className="text-brand-navy/40">
              {" "}
              · {collections.find((c) => c.id === filter)?.label}
            </span>
          ) : null}
        </p>
        {deferredQuery.trim() ? (
          <p className="hidden text-xs text-brand-navy/45 sm:block">
            Resultados para “{deferredQuery.trim()}”
          </p>
        ) : null}
      </div>

      {filtered.length > 0 ? (
        <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((publication, index) => (
            <PublicationCard
              key={publication.id}
              publication={publication}
              priority={index < 3}
            />
          ))}
        </div>
      ) : (
        <div className="mt-4 rounded-2xl border border-dashed border-brand-navy/15 bg-white/60 px-6 py-16 text-center">
          <p className="font-serif text-xl font-bold text-brand-navy">Sin resultados</p>
          <p className="mx-auto mt-2 max-w-md text-sm text-brand-navy/60">
            No encontramos publicaciones con esos filtros. Pruebe con otra palabra o limpie la
            búsqueda.
          </p>
          <button
            type="button"
            onClick={reset}
            className="mt-5 rounded-full bg-brand-navy px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-navy-soft"
          >
            Limpiar filtros
          </button>
        </div>
      )}
    </div>
  );
}
