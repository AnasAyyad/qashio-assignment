import { apiRequest } from "@/lib/api";
import type {
  ReportCategoryBreakdown,
  ReportSummary,
  ReportTrend,
} from "@/app/types/reports";

type ReportQuery = {
  startDate?: string;
  endDate?: string;
  currency?: string;
};

const buildQuery = (params?: ReportQuery) => {
  const query = new URLSearchParams();
  if (params?.startDate) query.set("startDate", params.startDate);
  if (params?.endDate) query.set("endDate", params.endDate);
  if (params?.currency) query.set("currency", params.currency);
  const queryString = query.toString();
  return queryString ? `?${queryString}` : "";
};

export const getReportSummary = (params?: ReportQuery) =>
  apiRequest<ReportSummary>(`/reports/summary${buildQuery(params)}`);

export const getReportCategories = (params?: ReportQuery) =>
  apiRequest<ReportCategoryBreakdown>(`/reports/categories${buildQuery(params)}`);

export const getReportTrends = (params?: ReportQuery) =>
  apiRequest<ReportTrend>(`/reports/trends${buildQuery(params)}`);
