import { faviconFromUrl, readSheet, resolveDriveUrl, uniqueValues } from "./sheet";

export type Resource = {
  id: string;
  title: string;
  org: string;
  category: string; // Resource / Open Project / Student Club / Lab / Society
  location: string;
  lat: number | null;
  lng: number | null;
  blurb: string;
  url: string;
  logo_url: string | null;
};

function toFloat(v: unknown): number | null {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

function normalize(row: Record<string, unknown>): Resource | null {
  const id = String(row.id ?? "").trim();
  const title = String(row.title ?? "").trim();
  const url = String(row.url ?? "").trim();
  if (!id || !title || !url) return null;

  const rawLogo = String(row.logo_url ?? "").trim();
  const logo_url = rawLogo ? resolveDriveUrl(rawLogo) : faviconFromUrl(url);

  return {
    id,
    title,
    org: String(row.org ?? "").trim(),
    category: String(row.category ?? "Resource").trim() || "Resource",
    location: String(row.location ?? "").trim(),
    lat: toFloat(row.lat),
    lng: toFloat(row.lng),
    blurb: String(row.blurb ?? "").trim(),
    url,
    logo_url,
  };
}

export async function loadResources(): Promise<Resource[]> {
  return readSheet<Resource>("resources.xlsx", "Resources", normalize);
}

export function uniqueCategories(resources: Resource[]): string[] {
  return uniqueValues(resources, "category");
}
