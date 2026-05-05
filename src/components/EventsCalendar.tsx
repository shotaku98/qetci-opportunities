"use client";

import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  isWithinInterval,
  parseISO,
  startOfDay,
  startOfMonth,
  startOfWeek,
} from "date-fns";
import { useMemo, useState } from "react";
import type { EventItem } from "@/lib/events";

const TYPE_COLOR: Record<string, string> = {
  Conference: "#4F75B8",
  Course: "#82B753",
  Certification: "#82B753",
  "Student Workshop": "#D5643C",
  "Industry Workshop": "#4F75B8",
  "Skill Development": "#D5643C",
};

function colorFor(type: string): string {
  return TYPE_COLOR[type] ?? "#9AA3C7";
}

function eventInterval(ev: EventItem): { start: Date; end: Date } | null {
  if (!ev.starts_at) return null;
  try {
    const start = startOfDay(parseISO(ev.starts_at));
    const end = ev.ends_at
      ? startOfDay(parseISO(ev.ends_at))
      : start;
    if (Number.isNaN(start.getTime())) return null;
    return { start, end: Number.isNaN(end.getTime()) ? start : end };
  } catch {
    return null;
  }
}

export function EventsCalendar({
  events,
  selectedDay,
  onSelectDay,
}: {
  events: EventItem[];
  selectedDay: Date | null;
  onSelectDay: (d: Date | null) => void;
}) {
  const [cursor, setCursor] = useState<Date>(() => {
    // Anchor the calendar on the first event with a date, else today.
    const first = events
      .map(eventInterval)
      .find((iv): iv is { start: Date; end: Date } => iv !== null);
    return first ? startOfMonth(first.start) : startOfMonth(new Date());
  });

  const days = useMemo(() => {
    const start = startOfWeek(startOfMonth(cursor), { weekStartsOn: 1 });
    const end = endOfWeek(endOfMonth(cursor), { weekStartsOn: 1 });
    return eachDayOfInterval({ start, end });
  }, [cursor]);

  const eventsByDay = useMemo(() => {
    const map = new Map<string, EventItem[]>();
    for (const ev of events) {
      const iv = eventInterval(ev);
      if (!iv) continue;
      const span = eachDayOfInterval(iv);
      for (const d of span) {
        const key = format(d, "yyyy-MM-dd");
        const arr = map.get(key) ?? [];
        arr.push(ev);
        map.set(key, arr);
      }
    }
    return map;
  }, [events]);

  return (
    <div className="rounded-xl border border-brand-line bg-brand-bgRow/70 p-5 shadow-card">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => setCursor((c) => addMonths(c, -1))}
          className="rounded-md border border-white/10 bg-white/[0.03] px-2.5 py-1 text-xs text-brand-mute transition hover:border-white/25 hover:text-white"
          aria-label="Previous month"
        >
          ‹
        </button>
        <div className="text-sm font-medium text-white">
          {format(cursor, "MMMM yyyy")}
        </div>
        <button
          type="button"
          onClick={() => setCursor((c) => addMonths(c, 1))}
          className="rounded-md border border-white/10 bg-white/[0.03] px-2.5 py-1 text-xs text-brand-mute transition hover:border-white/25 hover:text-white"
          aria-label="Next month"
        >
          ›
        </button>
      </div>

      <div className="mt-4 grid grid-cols-7 gap-1 text-[10.5px] uppercase tracking-wider text-brand-mute">
        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
          <div key={d} className="py-1 text-center">
            {d}
          </div>
        ))}
      </div>

      <div className="mt-1 grid grid-cols-7 gap-1">
        {days.map((day) => {
          const inMonth = isSameMonth(day, cursor);
          const key = format(day, "yyyy-MM-dd");
          const dayEvents = eventsByDay.get(key) ?? [];
          const isSelected = selectedDay && isSameDay(day, selectedDay);

          return (
            <button
              key={key}
              onClick={() => onSelectDay(isSelected ? null : day)}
              className={`relative aspect-square rounded-md border p-1.5 text-left transition ${
                isSelected
                  ? "border-brand-blue bg-brand-blue/15"
                  : dayEvents.length > 0
                    ? "border-white/15 bg-white/[0.04] hover:border-white/30"
                    : "border-transparent hover:border-white/10"
              }`}
            >
              <div
                className={`text-[11px] font-medium ${
                  inMonth ? "text-brand-ink/90" : "text-brand-mute/40"
                }`}
              >
                {format(day, "d")}
              </div>
              {dayEvents.length > 0 ? (
                <div className="absolute bottom-1.5 left-1.5 right-1.5 flex flex-wrap gap-0.5">
                  {dayEvents.slice(0, 4).map((ev, i) => (
                    <span
                      key={ev.id + i}
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: colorFor(ev.type) }}
                      title={ev.title}
                    />
                  ))}
                  {dayEvents.length > 4 ? (
                    <span className="text-[9px] text-brand-mute">
                      +{dayEvents.length - 4}
                    </span>
                  ) : null}
                </div>
              ) : null}
            </button>
          );
        })}
      </div>

      {selectedDay ? (
        <div className="mt-4 flex items-center justify-between rounded-md border border-brand-blue/30 bg-brand-blue/10 px-3 py-2 text-xs">
          <span className="text-brand-ink/90">
            Showing events on{" "}
            <span className="font-medium text-white">
              {format(selectedDay, "MMM d, yyyy")}
            </span>
          </span>
          <button
            type="button"
            onClick={() => onSelectDay(null)}
            className="text-brand-mute transition hover:text-white"
          >
            Clear ✕
          </button>
        </div>
      ) : null}

      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-[10.5px] text-brand-mute">
        <span className="opacity-70">Legend:</span>
        {Object.entries(TYPE_COLOR).map(([type, color]) => (
          <span key={type} className="inline-flex items-center gap-1.5">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: color }}
            />
            {type}
          </span>
        ))}
      </div>
    </div>
  );
}

export function eventOnDay(ev: EventItem, day: Date): boolean {
  const iv = eventInterval(ev);
  if (!iv) return false;
  return isWithinInterval(day, iv) || isSameDay(day, iv.start) || isSameDay(day, iv.end);
}
