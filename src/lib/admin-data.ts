import { AI_TIER } from "@/config/admin";
import { REPORT_PRICE_NIS } from "@/config/app";
import { getReportRevenue } from "@/lib/report";

export interface AdminMonth {
  month: string;
  started: number;
  completed: number;
  documents: number;
  aiRequests: number;
  failedReads: number;
  revenue: number;
}

export interface AdminActivity {
  id: string;
  minutesAgo: number;
  status: "completed" | "inProgress" | "abandoned";
  documents: number;
  period: "2" | "6" | "year";
}

export interface AdminSnapshot {
  months: AdminMonth[];
  live: {
    activeSessions: number;
    reportsToday: number;
    documentsToday: number;
    revenueToday: number;
    requestsLastMinute: number;
    requestsToday: number;
    averageReadSeconds: number;
  };
  funnel: { started: number; uploaded: number; reviewed: number; downloaded: number };
  periodSplit: { two: number; six: number; year: number };
  aiDaily: { day: string; requests: number }[];
  ai: { inputTokens: number; outputTokens: number; requestsPerReport: number; retryRate: number };
  activity: AdminActivity[];
}

/** Where dashboard figures come from. Replace the sample source with the workflow's usage feed. */
export interface AdminDataSource {
  isSample: boolean;
  getSnapshot: (productId: string, now: Date) => AdminSnapshot;
}

function seeded(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

function monthKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

/** Invented figures so the dashboard can be reviewed before the workflow reports real usage. */
export const sampleAdminData: AdminDataSource = {
  isSample: true,
  getSnapshot(productId, now) {
    const random = seeded(
      productId.split("").reduce((sum, char) => sum + char.charCodeAt(0), 0) + now.getFullYear(),
    );
    const months: AdminMonth[] = Array.from({ length: 12 }, (_, index) => {
      const date = new Date(now.getFullYear(), now.getMonth() - (11 - index), 1);
      const started = Math.round(60 + index * 14 + random() * 30);
      const completed = Math.round(started * (0.62 + random() * 0.14));
      const documents = Math.round(completed * (11 + random() * 6));
      const aiRequests = Math.round(documents * (1.08 + random() * 0.1));
      return {
        month: monthKey(date),
        started,
        completed,
        documents,
        aiRequests,
        failedReads: Math.round(documents * (0.02 + random() * 0.03)),
        revenue: getReportRevenue(completed, REPORT_PRICE_NIS),
      };
    });
    const reportsToday = Math.round(4 + random() * 6);
    const documentsToday = Math.round(reportsToday * (11 + random() * 5));
    const aiDaily = Array.from({ length: 14 }, (_, index) => {
      const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (13 - index));
      return {
        day: `${date.getDate()}/${date.getMonth() + 1}`,
        requests: Math.round(AI_TIER.requestsPerDay * (0.05 + random() * 0.14)),
      };
    });
    const started = months.at(-1)?.started ?? 0;
    const downloaded = months.at(-1)?.completed ?? 0;
    const uploaded = Math.round(started * 0.88);
    const statuses: AdminActivity["status"][] = ["completed", "inProgress", "abandoned"];
    const periods: AdminActivity["period"][] = ["2", "2", "6", "year"];
    return {
      months,
      live: {
        activeSessions: Math.round(1 + random() * 4),
        reportsToday,
        documentsToday,
        revenueToday: getReportRevenue(reportsToday, REPORT_PRICE_NIS),
        requestsLastMinute: Math.round(2 + random() * 7),
        requestsToday: aiDaily.at(-1)?.requests ?? 0,
        averageReadSeconds: Math.round(18 + random() * 14),
      },
      funnel: {
        started,
        uploaded,
        reviewed: Math.round((uploaded + downloaded) / 2),
        downloaded,
      },
      periodSplit: { two: 64, six: 27, year: 9 },
      aiDaily,
      ai: {
        inputTokens: Math.round((months.at(-1)?.aiRequests ?? 0) * 3900),
        outputTokens: Math.round((months.at(-1)?.aiRequests ?? 0) * 820),
        requestsPerReport: 14.2,
        retryRate: 0.06,
      },
      activity: Array.from({ length: 8 }, (_, index) => ({
        id: Math.floor(random() * 0xffff)
          .toString(16)
          .toUpperCase()
          .padStart(4, "0"),
        minutesAgo: Math.round(3 + index * (9 + random() * 20)),
        status: index === 0 ? "inProgress" : (statuses[Math.floor(random() * 2.4)] ?? "completed"),
        documents: Math.round(6 + random() * 18),
        period: periods[Math.floor(random() * periods.length)] ?? "2",
      })),
    };
  },
};
