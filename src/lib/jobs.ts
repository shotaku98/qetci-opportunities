import { faviconFromUrl, readSheet, resolveDriveUrl, uniqueValues } from "./sheet";

export type Job = {
  id: string;
  title: string;
  org: string;
  location: string;
  track: string;
  blurb: string;
  deadline: string | null;
  url: string;
  posted_at: string | null;
  logo_url: string | null;
};

function normalize(row: Record<string, unknown>): Job | null {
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
    location: String(row.location ?? "").trim(),
    track: String(row.track ?? "Other").trim() || "Other",
    blurb: String(row.blurb ?? "").trim(),
    deadline: row.deadline ? String(row.deadline).trim() : null,
    url,
    posted_at: row.posted_at ? String(row.posted_at).trim() : null,
    logo_url,
  };
}

export async function loadJobs(): Promise<Job[]> {
  return readSheet<Job>("jobs.xlsx", "Jobs", normalize);
}

export function uniqueTracks(jobs: Job[]): string[] {
  return uniqueValues(jobs, "track");
}
