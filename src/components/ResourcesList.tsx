"use client";

import dynamic from "next/dynamic";
import { useMemo, useState } from "react";
import type { Resource } from "@/lib/resources";
import { ItemList, ItemRow } from "./ItemRow";
import { FilterBar } from "./FilterBar";

const ResourceMap = dynamic(
  () => import("./ResourceMap").then((m) => m.ResourceMap),
  { ssr: false }
);

const CATEGORY_TONE: Record<string, "blue" | "orange" | "green" | "neutral"> = {
  Lab: "blue",
  "Student Club": "green",
  Society: "green",
  "Open Project": "orange",
  Resource: "orange",
};

export function ResourcesList({
  resources,
  categories,
}: {
  resources: Resource[];
  categories: string[];
}) {
  const filterOptions = useMemo(() => ["All", ...categories], [categories]);
  const [active, setActive] = useState<string>("All");
  const [openId, setOpenId] = useState<string | null>(null);

  const filtered = useMemo(
    () =>
      active === "All"
        ? resources
        : resources.filter((r) => r.category === active),
    [resources, active]
  );

  return (
    <section className="mx-auto max-w-5xl px-6 py-16">
      <div className="mb-10">
        <h2 className="text-2xl font-semibold tracking-tight text-white">
          Where to find quantum in India
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-brand-mute">
          Labs, student clubs, and societies on the map. Online resources and
          open projects in the list below.
        </p>
        <div className="mt-6">
          <ResourceMap resources={filtered} />
        </div>
      </div>

      <FilterBar
        options={filterOptions}
        active={active}
        onChange={(t) => {
          setActive(t);
          setOpenId(null);
        }}
        title="Resources & communities"
        subtitle="Filter by category. Click any row for details."
      />
      {filtered.length === 0 ? (
        <p className="mt-12 rounded-lg border border-dashed border-white/10 bg-white/[0.02] p-10 text-center text-sm text-brand-mute">
          Nothing in this category yet.
        </p>
      ) : (
        <ItemList>
          {filtered.map((r) => (
            <ItemRow
              key={r.id}
              id={r.id}
              title={r.title}
              org={r.org}
              location={r.location}
              chip={{
                label: r.category,
                tone: CATEGORY_TONE[r.category] ?? "neutral",
              }}
              logo_url={r.logo_url}
              url={r.url}
              blurb={r.blurb}
              headerMeta={r.location || null}
              details={[
                { label: "Category", value: r.category },
                ...(r.org ? [{ label: "Organisation", value: r.org }] : []),
                ...(r.location
                  ? [{ label: "Location", value: r.location }]
                  : []),
              ]}
              ctaLabel="Open resource"
              open={openId === r.id}
              onToggle={() => setOpenId((cur) => (cur === r.id ? null : r.id))}
            />
          ))}
        </ItemList>
      )}
    </section>
  );
}
