import { useQuery } from "@tanstack/react-query";
import {
  getReportCategories,
  getReportSummary,
  getReportTrends,
} from "@/lib/reports";

type ReportQuery = {
  startDate?: string;
  endDate?: string;
  currency?: string;
};

export const useReportSummaryQuery = (params: ReportQuery) =>
  useQuery({
    queryKey: ["reports", "summary", params],
    queryFn: () => getReportSummary(params),
    enabled: Boolean(params.startDate && params.endDate),
  });

export const useReportCategoriesQuery = (params: ReportQuery) =>
  useQuery({
    queryKey: ["reports", "categories", params],
    queryFn: () => getReportCategories(params),
    enabled: Boolean(params.startDate && params.endDate),
  });

export const useReportTrendsQuery = (params: ReportQuery) =>
  useQuery({
    queryKey: ["reports", "trends", params],
    queryFn: () => getReportTrends(params),
    enabled: Boolean(params.startDate && params.endDate),
  });
