export interface ReportRange {
  startDate: string;
  endDate: string;
}

export interface ReportSummary {
  currency: string;
  range: ReportRange;
  totals: {
    income: string;
    expense: string;
    net: string;
  };
}

export interface ReportCategoryBreakdown {
  currency: string;
  range: ReportRange;
  categories: Array<{
    categoryId: string;
    categoryName: string;
    expense: string;
  }>;
}

export interface ReportTrend {
  currency: string;
  range: ReportRange;
  points: Array<{
    date: string;
    income: string;
    expense: string;
  }>;
}
