"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { GridSortModel } from "@mui/x-data-grid";
import useDebounce from "@/app/hooks/useDebounce";
import { formatDateParam, parseDateParam } from "@/app/utils/date";
import type { TransactionStatus } from "@/app/types/transactions";

type FilterKey = "date" | "status" | "amount" | "category";

export const useTransactionListState = () => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const lastSyncedQuery = useRef<string | null>(null);
  const [isReady, setIsReady] = useState(false);

  const [sortModel, setSortModel] = useState<GridSortModel>([
    { field: "date", sort: "desc" },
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
  const [status, setStatus] = useState<TransactionStatus | "">("");
  const [minAmount, setMinAmount] = useState("");
  const [maxAmount, setMaxAmount] = useState("");
  const [categoryId, setCategoryId] = useState("");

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
    const nextStatusRaw = params.get("status");
    const nextStatus =
      nextStatusRaw === "Completed" ||
      nextStatusRaw === "Pending" ||
      nextStatusRaw === "Failed"
        ? (nextStatusRaw as TransactionStatus)
        : "";
    const nextMinAmount = params.get("minAmount") ?? "";
    const nextMaxAmount = params.get("maxAmount") ?? "";
    const nextCategoryId = params.get("categoryId") ?? "";
    const nextSortBy = params.get("sortBy");
    const nextSortOrder = params.get("sortOrder") === "asc" ? "asc" : "desc";
    const pageParam = Number(params.get("page") ?? "1");

    const resolvedSortField =
      nextSortBy === "date" ||
      nextSortBy === "amount" ||
      nextSortBy === "status"
        ? nextSortBy
        : "date";

    setSearch(nextSearch);
    setStartDate(nextStartDate);
    setEndDate(nextEndDate);
    setStatus(nextStatus);
    setMinAmount(nextMinAmount);
    setMaxAmount(nextMaxAmount);
    setCategoryId(nextCategoryId);
    setActiveFilter(
      nextStatus
        ? "status"
        : nextCategoryId
        ? "category"
        : nextMinAmount || nextMaxAmount
        ? "amount"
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
    activeSort?.field === "date" ||
    activeSort?.field === "amount" ||
    activeSort?.field === "status"
      ? (activeSort.field as "date" | "amount" | "status")
      : "date";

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
    if (status) {
      params.set("status", status);
    }
    if (minAmount) {
      params.set("minAmount", minAmount);
    }
    if (maxAmount) {
      params.set("maxAmount", maxAmount);
    }
    if (categoryId) {
      params.set("categoryId", categoryId);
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
    maxAmount,
    minAmount,
    paginationModel.page,
    paginationModel.pageSize,
    pathname,
    router,
    searchParams,
    sortBy,
    status,
  ]);

  const hasActiveFilters = Boolean(
    search.trim() ||
      startDate ||
      endDate ||
      status ||
      minAmount ||
      maxAmount ||
      categoryId,
  );

  const clearFilters = () => {
    setSearch("");
    setStartDate(null);
    setEndDate(null);
    setStatus("");
    setMinAmount("");
    setMaxAmount("");
    setCategoryId("");
    setActiveFilter(null);
  };

  const clearActiveFilter = () => {
    if (activeFilter === "date") {
      setStartDate(null);
      setEndDate(null);
    }
    if (activeFilter === "status") {
      setStatus("");
    }
    if (activeFilter === "amount") {
      setMinAmount("");
      setMaxAmount("");
    }
    if (activeFilter === "category") {
      setCategoryId("");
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
    status,
    setStatus,
    minAmount,
    setMinAmount,
    maxAmount,
    setMaxAmount,
    categoryId,
    setCategoryId,
    debouncedSearch,
    debouncedStart,
    debouncedEnd,
    sortBy,
    hasActiveFilters,
    clearFilters,
    clearActiveFilter,
  };
};
