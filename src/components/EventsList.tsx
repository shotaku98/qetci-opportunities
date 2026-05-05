"use client";

import { useMemo, useState } from "react";
import type { EventItem } from "@/lib/events";
import { ItemList, ItemRow } from "./ItemRow";
import { FilterBar } from "./FilterBar";
import { EventsCalendar, eventOnDay } from "./EventsCalendar";

const TYPE_TONE: Record<string, "blue" | "orange" | "green" | "neutral"> = {
  Conference: "blue",
  Course: "green",
  Certification: "green",
  "Student Workshop": "orange",
  "Industry Workshop": "blue",
  "Skill Development": "orange",
};

function fmt(d: string | null): string | null {
  if (!d) return null;
  const parsed = new Date(d);
  if (Number.isNaN(parsed.getTime())) return d;
  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function dateRange(start: string | null, end: string | null): string | null {
  const s = fmt(start);
  const e = fmt(end);
  if (s && e && s !== e) return `${s} – ${e}`;
  if (s) return s;
  if (e) return e;
  return null;
}

export function EventsList({
  events,
  types,
}: {
  events: EventItem[];
  types: string[];
}) {
  const filterOptions = useMemo(() => ["All", ...types], [types]);
  const [active, setActive] = useState<string>("All");
  const [openId, setOpenId] = useState<string | null>(null);
  const [calendarOpen, setCalendarOpen] = useState<boolean>(false);
  const [selectedDay, setSelectedDay] = useState<Date | null>(null);

  const filtered = useMemo(() => {
    let out = events;
    if (active !== "All") out = out.filter((e) => e.type === active);
    if (selectedDay) out = out.filter((e) => eventOnDay(e, selectedDay));
    return out;
  }, [events, active, selectedDay]);

  return (
    <section className="mx-auto max-w-5xl px-6 py-16">
      <div className="mb-6 flex items-center justify-between">
        <button
          type="button"
          onClick={() => setCalendarOpen((v) => !v)}
          aria-expanded={calendarOpen}
          className="inline-flex items-center gap-2 rounded-md border border-white/10 bg-white/[0.03] px-3.5 py-1.5 text-xs font-medium text-brand-mute transition hover:border-white/25 hover:text-white"
        >
          <span aria-hidden>📅</span>
          {calendarOpen ? "Hide calendar" : "Show calendar"}
          <span
            aria-hidden
            className={`transition-transform ${calendarOpen ? "rotate-180" : ""}`}
          >
            ▾
          </span>
        </button>
        {selectedDay ? (
          <button
            type="button"
            onClick={() => setSelectedDay(null)}
            className="text-xs text-brand-mute transition hover:text-white"
          >
            Clear date filter ✕
          </button>
        ) : null}
      </div>

      {calendarOpen ? (
        <div className="mb-10 animate-slideDown">
          <EventsCalendar
            events={events}
            selectedDay={selectedDay}
            onSelectDay={(d) => {
              setSelectedDay(d);
              setOpenId(null);
            }}
          />
        </div>
      ) : null}

      <FilterBar
        options={filterOptions}
        active={active}
        onChange={(t) => {
          setActive(t);
          setOpenId(null);
        }}
        title="Upcoming events"
        subtitle="Conferences, courses, certifications, and workshops across the quantum ecosystem."
      />
      {filtered.length === 0 ? (
        <p className="mt-12 rounded-lg border border-dashed border-white/10 bg-white/[0.02] p-10 text-center text-sm text-brand-mute">
          {selectedDay
            ? "No events on this day. Try clearing the date filter."
            : "Nothing scheduled in this category right now."}
        </p>
      ) : (
        <ItemList>
          {filtered.map((ev) => {
            const range = dateRange(ev.starts_at, ev.ends_at);
            return (
              <ItemRow
                key={ev.id}
                id={ev.id}
                title={ev.title}
                org={ev.host}
                location={ev.location}
                chip={{ label: ev.type, tone: TYPE_TONE[ev.type] ?? "neutral" }}
                logo_url={ev.logo_url}
                url={ev.url}
                blurb={ev.blurb}
                headerMeta={range}
                details={[
                  ...(range ? [{ label: "When", value: range }] : []),
                  ...(ev.format ? [{ label: "Format", value: ev.format }] : []),
                  ...(ev.location
                    ? [{ label: "Location", value: ev.location }]
                    : []),
                  { label: "Type", value: ev.type },
                ]}
                ctaLabel="View event details"
                open={openId === ev.id}
                onToggle={() =>
                  setOpenId((cur) => (cur === ev.id ? null : ev.id))
                }
              />
            );
          })}
        </ItemList>
      )}
    </section>
  );
}
