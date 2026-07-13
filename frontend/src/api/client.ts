import type { ListResponse, CveDetail, Summary } from "./types";

export class ApiError extends Error {
  constructor(public status: number, message: string) { super(message); }
}
async function req<T>(url: string, init?: RequestInit): Promise<T> {
  const r = await fetch(url, { headers: { "Content-Type": "application/json" }, ...init });
  if (!r.ok) {
    const body = await r.json().catch(() => ({}));
    throw new ApiError(r.status, (body as { detail?: string }).detail ?? r.statusText);
  }
  return r.json();
}
export const listCves = (params: Record<string, string>) =>
  req<ListResponse>("/api/cves?" + new URLSearchParams(params));
export const getCve = (id: string) => req<CveDetail>(`/api/cves/${id}`);
export const getSummary = () => req<Summary>("/api/summary");
export const updateTriage = (id: string, body: object) =>
  req<CveDetail>(`/api/cves/${id}/triage`, { method: "PATCH", body: JSON.stringify(body) });
