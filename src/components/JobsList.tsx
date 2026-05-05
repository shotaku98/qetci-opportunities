"use client";

import { useMemo, useState } from "react";
import type { Job } from "@/lib/jobs";
import { ItemList, ItemRow } from "./ItemRow";
import { FilterBar } from "./FilterBar";

const TRACK_TONE: Record<string, "blue" | "orange" | "green" | "neutral"> = {
  Research: "blue",
  Postdoc: "blue",
  Industry: "orange",
  Internship: "orange",
  PhD: "green",
};

function fmtDate(d: string | null): string | null {
  if (!d) return null;
  const parsed = new Date(d);
  if (Number.isNaN(parsed.getTime())) return d;
  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function JobsList({ jobs, tracks }: { jobs: Job[]; tracks: string[] }) {
  const filterOptions = useMemo(() => ["All", ...tracks], [tracks]);
  const [active, setActive] = useState<string>("All");
  const [openId, setOpenId] = useState<string | null>(null);

  const filtered = useMemo(
    () => (active === "All" ? jobs : jobs.filter((j) => j.track === active)),
    [jobs, active]
  );

  return (
    <section className="mx-auto max-w-5xl px-6 py-16">
      <FilterBar
        options={filterOptions}
        active={active}
        onChange={(t) => {
          setActive(t);
          setOpenId(null);
        }}
        title="Open positions"
        subtitle="Click any row to expand. Filter by track."
      />
      {filtered.length === 0 ? (
        <p className="mt-12 rounded-lg border border-dashed border-white/10 bg-white/[0.02] p-10 text-center text-sm text-brand-mute">
          No openings in this track right now. Check back soon.
        </p>
      ) : (
        <ItemList>
          {filtered.map((job) => {
            const posted = fmtDate(job.posted_at);
            const deadline = fmtDate(job.deadline);
            return (
              <ItemRow
                key={job.id}
                id={job.id}
                title={job.title}
                org={job.org}
                location={job.location}
                chip={{
                  label: job.track,
                  tone: TRACK_TONE[job.track] ?? "neutral",
                }}
                logo_url={job.logo_url}
                url={job.url}
                blurb={job.blurb}
                headerMeta={posted ? `Posted ${posted}` : null}
                details={[
                  { label: "Apply by", value: deadline ?? "Rolling" },
                  { label: "Track", value: job.track },
                  ...(posted ? [{ label: "Posted", value: posted }] : []),
                  ...(job.location
                    ? [{ label: "Location", value: job.location }]
                    : []),
                ]}
                ctaLabel="View original posting"
                open={openId === job.id}
                onToggle={() =>
                  setOpenId((cur) => (cur === job.id ? null : job.id))
                }
              />
            );
          })}
        </ItemList>
      )}
    </section>
  );
}
