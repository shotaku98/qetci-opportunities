import { faviconFromUrl, readSheet, resolveDriveUrl, uniqueValues } from "./sheet";

export type EventItem = {
  id: string;
  title: string;
  host: string;
  location: string;
  type: string;     // Conference / Course / Certification / Student Workshop / Industry Workshop / Skill Development
  format: string;   // In-person / Virtual / Hybrid
  starts_at: string | null;
  ends_at: string | null;
  blurb: string;
  url: string;
  logo_url: string | null;
};

function normalize(row: Record<string, unknown>): EventItem | null {
  const id = String(row.id ?? "").trim();
  const title = String(row.title ?? "").trim();
  const url = String(row.url ?? "").trim();
  if (!id || !title || !url) return null;

  const rawLogo = String(row.logo_url ?? "").trim();
  const logo_url = rawLogo ? resolveDriveUrl(rawLogo) : faviconFromUrl(url);

  return {
    id,
    title,
    host: String(row.host ?? "").trim(),
    location: String(row.location ?? "").trim(),
    type: String(row.type ?? "Other").trim() || "Other",
    format: String(row.format ?? "").trim(),
    starts_at: row.starts_at ? String(row.starts_at).trim() : null,
    ends_at: row.ends_at ? String(row.ends_at).trim() : null,
    blurb: String(row.blurb ?? "").trim(),
    url,
    logo_url,
  };
}

export async function loadEvents(): Promise<EventItem[]> {
  return readSheet<EventItem>("events.xlsx", "Events", normalize);
}

export function uniqueEventTypes(events: EventItem[]): string[] {
  return uniqueValues(events, "type");
}
