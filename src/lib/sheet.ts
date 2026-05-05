import path from "node:path";
import { readFile } from "node:fs/promises";
import * as XLSX from "xlsx";

export function resolveDriveUrl(raw: string): string {
  const url = raw.trim();
  if (!url) return url;
  const fileMatch = url.match(/drive\.google\.com\/file\/d\/([A-Za-z0-9_-]+)/);
  if (fileMatch)
    return `https://drive.google.com/uc?export=view&id=${fileMatch[1]}`;
  const openMatch = url.match(/drive\.google\.com\/open\?id=([A-Za-z0-9_-]+)/);
  if (openMatch)
    return `https://drive.google.com/uc?export=view&id=${openMatch[1]}`;
  return url;
}

export function faviconFromUrl(jobUrl: string): string | null {
  try {
    const host = new URL(jobUrl).hostname;
    return `https://www.google.com/s2/favicons?domain=${host}&sz=128`;
  } catch {
    return null;
  }
}

export async function readSheet<T>(
  fileName: string,
  preferredSheetName: string,
  normalize: (row: Record<string, unknown>) => T | null
): Promise<T[]> {
  const fullPath = path.join(process.cwd(), "data", fileName);
  const buf = await readFile(fullPath);
  const wb = XLSX.read(buf, { type: "buffer", cellDates: true });
  const sheetName = wb.SheetNames.includes(preferredSheetName)
    ? preferredSheetName
    : wb.SheetNames[0];
  const sheet = wb.Sheets[sheetName];
  const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
    raw: false,
    defval: "",
  });
  return rows.map(normalize).filter((r): r is T => r !== null);
}

export function uniqueValues<T>(items: T[], key: keyof T): string[] {
  const seen = new Set<string>();
  for (const it of items) {
    const v = String(it[key] ?? "").trim();
    if (v) seen.add(v);
  }
  return Array.from(seen).sort();
}
