"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { GridSortModel } from "@mui/x-data-grid";
import useDebounce from "@/app/hooks/useDebounce";
import { formatDateParam, parseDateParam } from "@/app/utils/date";

export const useCategoryListState = () => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const lastSyncedQuery = useRef<string | null>(null);
  const [isReady, setIsReady] = useState(false);

  const [sortModel, setSortModel] = useState<GridSortModel>([
    { field: "name", sort: "asc" },
  ]);
  const activeSort = sortModel[0];
  const [showDateFilters, setShowDateFilters] = useState(false);
  const [paginationModel, setPaginationModel] = useState({
    page: 0,
    pageSize: 10,
  });
  const [search, setSearch] = useState("");
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);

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
    const nextSortBy = params.get("sortBy");
    const nextSortOrder = params.get("sortOrder") === "desc" ? "desc" : "asc";
    const pageParam = Number(params.get("page") ?? "1");

    const resolvedSortField =
      nextSortBy === "name" ||
      nextSortBy === "description" ||
      nextSortBy === "createdAt"
        ? nextSortBy
        : "name";

    setSearch(nextSearch);
    setStartDate(nextStartDate);
    setEndDate(nextEndDate);
    setShowDateFilters(Boolean(nextStartDate || nextEndDate));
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
    activeSort?.field === "name" ||
    activeSort?.field === "description" ||
    activeSort?.field === "createdAt"
      ? (activeSort.field as "name" | "description" | "createdAt")
      : "name";

  useEffect(() => {
    if (!isReady) {
      return;
    }
    const params = new URLSearchParams();
    params.set("sortBy", sortBy);
    params.set("sortOrder", (activeSort?.sort as "asc" | "desc") ?? "asc");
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

    const nextQuery = params.toString();
    if (nextQuery === searchParams.toString()) {
      return;
    }

    lastSyncedQuery.current = nextQuery;
    router.replace(`${pathname}?${nextQuery}`, { scroll: false });
  }, [
    activeSort?.field,
    activeSort?.sort,
    debouncedSearch,
    debouncedStart,
    debouncedEnd,
    isReady,
    paginationModel.page,
    paginationModel.pageSize,
    pathname,
    router,
    searchParams,
    sortBy,
  ]);

  const hasActiveFilters = Boolean(search.trim() || startDate || endDate);

  const clearFilters = () => {
    setSearch("");
    setStartDate(null);
    setEndDate(null);
    setShowDateFilters(false);
  };

  return {
    sortModel,
    setSortModel,
    paginationModel,
    setPaginationModel,
    search,
    setSearch,
    startDate,
    setStartDate,
    endDate,
    setEndDate,
    showDateFilters,
    setShowDateFilters,
    debouncedSearch,
    debouncedStart,
    debouncedEnd,
    sortBy,
    hasActiveFilters,
    clearFilters,
  };
};
