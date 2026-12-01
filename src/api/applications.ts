import type {
  Application,
  ApplicationWithJob,
  Stage,
  Stats,
} from "@/types/domain";
import { apiGet, apiPost } from "./client";

export const applicationKeys = {
  all: ["applications"] as const,
  list: () => ["applications", "list"] as const,
  stats: () => ["stats"] as const,
};

export function fetchApplications(): Promise<{ items: ApplicationWithJob[] }> {
  return apiGet<{ items: ApplicationWithJob[] }>("api/applications");
}

export function moveApplication(jobId: string, stage: Stage): Promise<Application> {
  return apiPost<Application>(`api/applications/${jobId}`, { stage });
}

export function fetchStats(): Promise<Stats> {
  return apiGet<Stats>("api/stats");
}
