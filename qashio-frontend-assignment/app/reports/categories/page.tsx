import { Suspense } from "react";
import ReportFallback from "../ReportFallback";
import ReportCategoriesClient from "./ReportCategoriesClient";

export default function ReportCategoriesPage() {
  return (
    <Suspense fallback={<ReportFallback />}>
      <ReportCategoriesClient />
    </Suspense>
  );
}
