import { Suspense } from "react";
import ReportFallback from "../ReportFallback";
import ReportSummaryClient from "./ReportSummaryClient";

export default function ReportSummaryPage() {
  return (
    <Suspense fallback={<ReportFallback />}>
      <ReportSummaryClient />
    </Suspense>
  );
}
