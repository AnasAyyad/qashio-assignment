import { Suspense } from "react";
import ReportFallback from "../ReportFallback";
import ReportTrendsClient from "./ReportTrendsClient";

export default function ReportTrendsPage() {
  return (
    <Suspense fallback={<ReportFallback />}>
      <ReportTrendsClient />
    </Suspense>
  );
}
