"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { GridSortModel } from "@mui/x-data-grid";
import useDebounce from "@/app/hooks/useDebounce";
import { formatDateParam, parseDateParam } from "@/app/utils/date";
import type { Budget } from "@/app/types/budgets";

type FilterKey = "date" | "category" | "period" | "budget";

export const useBudgetListState = () => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const lastSyncedQuery = useRef<string | null>(null);
  const [isReady, setIsReady] = useState(false);

  const [sortModel, setSortModel] = useState<GridSortModel>([
    { field: "createdAt", sort: "desc" },
  ]);
  const activeSort = sortModel[0];
  const [paginationModel, setPaginationModel] = useState({
    page: 0,
    pageSize: 10,
  });
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState<FilterKey | null>(null);
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);
  const [categoryId, setCategoryId] = useState("");
  const [period, setPeriod] = useState<Budget["period"] | "">("");
  const [budgetStatus, setBudgetStatus] = useState<"over" | "normal" | "">("");

  const debouncedSearch = useDebounce(search, 400);
  const debouncedStart = useDebounce(startDate, 300);
  const debouncedEnd = useDebounce(endDate, 300);

  useEffect(() => {
    const queryString = searchParams.toString();
    if (lastSyncedQuery.current === queryString) {
      return;
    }

    const params = new URLSearchParams(queryString);
    const nextSearch = params.get("search") ?? "";
    const nextStartDate = parseDateParam(params.get("startDate"));
    const nextEndDate = parseDateParam(params.get("endDate"));
    const nextCategoryId = params.get("categoryId") ?? "";
    const nextPeriodRaw = params.get("period");
    const nextPeriod =
      nextPeriodRaw === "weekly" ||
      nextPeriodRaw === "monthly" ||
      nextPeriodRaw === "yearly" ||
      nextPeriodRaw === "custom"
        ? nextPeriodRaw
        : "";
    const nextBudgetStatusRaw = params.get("overBudget");
    const nextBudgetStatus =
      nextBudgetStatusRaw === "over" || nextBudgetStatusRaw === "normal"
        ? nextBudgetStatusRaw
        : "";
    const nextSortBy = params.get("sortBy");
    const nextSortOrder = params.get("sortOrder") === "asc" ? "asc" : "desc";
    const pageParam = Number(params.get("page") ?? "1");

    const resolvedSortField =
      nextSortBy === "startDate" ||
      nextSortBy === "amount" ||
      nextSortBy === "createdAt" ||
      nextSortBy === "category" ||
      nextSortBy === "period" ||
      nextSortBy === "remaining"
        ? nextSortBy
        : "createdAt";

    setSearch(nextSearch);
    setStartDate(nextStartDate);
    setEndDate(nextEndDate);
    setCategoryId(nextCategoryId);
    setPeriod(nextPeriod);
    setBudgetStatus(nextBudgetStatus);
    setActiveFilter(
      nextCategoryId
        ? "category"
        : nextPeriod
        ? "period"
        : nextBudgetStatus
        ? "budget"
        : nextStartDate || nextEndDate
        ? "date"
        : null,
    );
    setSortModel([{ field: resolvedSortField, sort: nextSortOrder }]);
    setPaginationModel({
      page: Math.max(0, Number.isNaN(pageParam) ? 0 : pageParam - 1),
      pageSize: 10,
    });

    lastSyncedQuery.current = queryString;
    if (!isReady) {
      setIsReady(true);
    }
  }, [isReady, searchParams]);

  const sortBy =
    activeSort?.field === "startDate" ||
    activeSort?.field === "amount" ||
    activeSort?.field === "createdAt" ||
    activeSort?.field === "category" ||
    activeSort?.field === "period" ||
    activeSort?.field === "remaining"
      ? (activeSort.field as
          | "startDate"
          | "amount"
          | "createdAt"
          | "category"
          | "period"
          | "remaining")
      : "createdAt";

  useEffect(() => {
    if (!isReady) {
      return;
    }

    const params = new URLSearchParams();
    params.set("sortBy", sortBy);
    params.set("sortOrder", (activeSort?.sort as "asc" | "desc") ?? "desc");
    params.set("page", String(paginationModel.page + 1));

    if (debouncedSearch.trim()) {
      params.set("search", debouncedSearch.trim());
    }
    if (debouncedStart) {
      params.set("startDate", formatDateParam(debouncedStart));
    }
    if (debouncedEnd) {
      params.set("endDate", formatDateParam(debouncedEnd));
    }
    if (categoryId) {
      params.set("categoryId", categoryId);
    }
    if (period) {
      params.set("period", period);
    }
    if (budgetStatus) {
      params.set("overBudget", budgetStatus);
    }

    const nextQuery = params.toString();
    if (nextQuery === searchParams.toString()) {
      return;
    }

    lastSyncedQuery.current = nextQuery;
    router.replace(`${pathname}?${nextQuery}`, { scroll: false });
  }, [
    activeSort?.sort,
    categoryId,
    debouncedSearch,
    debouncedStart,
    debouncedEnd,
    isReady,
    budgetStatus,
    paginationModel.page,
    paginationModel.pageSize,
    pathname,
    period,
    router,
    searchParams,
    sortBy,
  ]);

  const hasActiveFilters = Boolean(
    search.trim() || startDate || endDate || categoryId || period || budgetStatus,
  );

  const clearFilters = () => {
    setSearch("");
    setStartDate(null);
    setEndDate(null);
    setCategoryId("");
    setPeriod("");
    setBudgetStatus("");
    setActiveFilter(null);
  };

  const clearActiveFilter = () => {
    if (activeFilter === "date") {
      setStartDate(null);
      setEndDate(null);
    }
    if (activeFilter === "category") {
      setCategoryId("");
    }
    if (activeFilter === "period") {
      setPeriod("");
    }
    if (activeFilter === "budget") {
      setBudgetStatus("");
    }
    setActiveFilter(null);
  };

  return {
    sortModel,
    setSortModel,
    paginationModel,
    setPaginationModel,
    search,
    setSearch,
    activeFilter,
    setActiveFilter,
    startDate,
    setStartDate,
    endDate,
    setEndDate,
    categoryId,
    setCategoryId,
    period,
    setPeriod,
    budgetStatus,
    setBudgetStatus,
    debouncedSearch,
    debouncedStart,
    debouncedEnd,
    sortBy,
    hasActiveFilters,
    clearFilters,
    clearActiveFilter,
  };
};
