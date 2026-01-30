"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { endOfMonth, startOfMonth, startOfYear, subMonths } from "date-fns";
import { formatDateParam, parseDateParam } from "@/app/utils/date";

const getDefaultRange = () => {
  const now = new Date();
  return {
    start: startOfMonth(now),
    end: now,
  };
};

export const useReportFilters = () => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const lastSyncedQuery = useRef<string | null>(null);
  const [isReady, setIsReady] = useState(false);

  const defaults = useMemo(getDefaultRange, []);

  const [startDate, setStartDate] = useState<Date | null>(defaults.start);
  const [endDate, setEndDate] = useState<Date | null>(defaults.end);
  const [currency, setCurrency] = useState("AED");

  useEffect(() => {
    const queryString = searchParams.toString();
    if (lastSyncedQuery.current === queryString) {
      return;
    }

    const params = new URLSearchParams(queryString);
    const nextStart = parseDateParam(params.get("startDate"));
    const nextEnd = parseDateParam(params.get("endDate"));
    const nextCurrency = params.get("currency");

    setStartDate(nextStart ?? defaults.start);
    setEndDate(nextEnd ?? defaults.end);
    if (nextCurrency) {
      setCurrency(nextCurrency.toUpperCase());
    }

    lastSyncedQuery.current = queryString;
    if (!isReady) {
      setIsReady(true);
    }
  }, [defaults.end, defaults.start, isReady, searchParams]);

  useEffect(() => {
    if (!isReady) {
      return;
    }
    const params = new URLSearchParams();
    if (startDate) params.set("startDate", formatDateParam(startDate));
    if (endDate) params.set("endDate", formatDateParam(endDate));
    if (currency) params.set("currency", currency);

    const nextQuery = params.toString();
    if (nextQuery === searchParams.toString()) {
      return;
    }

    lastSyncedQuery.current = nextQuery;
    router.replace(`${pathname}?${nextQuery}`, { scroll: false });
  }, [currency, endDate, isReady, pathname, router, searchParams, startDate]);

  const applyPreset = (preset: "thisMonth" | "lastMonth" | "ytd") => {
    const now = new Date();
    if (preset === "thisMonth") {
      setStartDate(startOfMonth(now));
      setEndDate(now);
      return;
    }
    if (preset === "lastMonth") {
      const lastMonth = subMonths(now, 1);
      setStartDate(startOfMonth(lastMonth));
      setEndDate(endOfMonth(lastMonth));
      return;
    }
    if (preset === "ytd") {
      setStartDate(startOfYear(now));
      setEndDate(now);
    }
  };

  const queryParams = {
    startDate: startDate ? formatDateParam(startDate) : undefined,
    endDate: endDate ? formatDateParam(endDate) : undefined,
    currency,
  };

  return {
    startDate,
    setStartDate,
    endDate,
    setEndDate,
    currency,
    setCurrency,
    applyPreset,
    queryParams,
  };
};
