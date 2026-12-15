"use client";

import { IMeta, MyVocabularyItem, PartOfSpeech, VocabularyStats, VocabularyStatus } from "@/types";
import { useState, useEffect, useCallback, useRef, useMemo } from "react";
import { useQuery, useQueryClient, QueryClient } from "@tanstack/react-query";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { deleteMyVocabulary, fetchMyVocabularies, fetchMyVocabularyStats, updateMyVocabulary } from "../api";
import { getAuthToken, getCachedPage } from "./utilFn";

export const DEFAULT_VOCABULARY_QUERY_PARAMS = {
  page: 1,
  limit: 12,
  search: "",
  partOfSpeech: "ALL" as PartOfSpeech | "ALL",
  status: "ALL",
  englishLevel: "ALL",
  masteryLevel: "ALL",
  sortBy: "desc" as "asc" | "desc",
  favoritesOnly: false,
  todayOnly: false,
  selectedDate: null as string | null,
};

export const buildVocabularyQueryKey = (
  params?: Partial<typeof DEFAULT_VOCABULARY_QUERY_PARAMS>
) =>
  [
    "vocabularies",
    {
      page: params?.page ?? 1,
      limit: params?.limit ?? 12,
      search: params?.search ?? "",
      partOfSpeech: params?.partOfSpeech ?? "ALL",
      status: params?.status ?? "ALL",
      englishLevel: params?.englishLevel ?? "ALL",
      masteryLevel: params?.masteryLevel ?? "ALL",
      sortBy: params?.sortBy ?? "desc",
      favoritesOnly: params?.favoritesOnly ?? false,
      todayOnly: params?.todayOnly ?? false,
      selectedDate: params?.selectedDate ?? null,
    },
  ] as const;

/**
 * Prefetch first page of user vocabulary data into TanStack Query cache.
 * Can be called during idle time, on link hover, or on parent view mount.
 */
export async function prefetchVocabularyFirstPage(
  queryClient: QueryClient,
  limit = 12
) {
  if (typeof window === "undefined") return;
  const token = getAuthToken();
  if (!token) return;

  const queryKey = buildVocabularyQueryKey({ page: 1, limit });

  // If already populated in cache and still fresh (< 60s), skip duplicate network request
  const state = queryClient.getQueryState(queryKey);
  if (state?.data && state.dataUpdatedAt && Date.now() - state.dataUpdatedAt < 60 * 1000) {
    return;
  }

  return queryClient.prefetchQuery({
    queryKey,
    queryFn: ({ signal }) =>
      fetchMyVocabularies(
        {
          page: 1,
          limit,
          search: undefined,
          partOfSpeech: "ALL",
          status: undefined,
          englishLevel: undefined,
          masteryLevel: undefined,
          sortBy: "desc",
          favoritesOnly: false,
          todayOnly: false,
          selectedDate: undefined,
        },
        signal
      ),
    staleTime: 60 * 1000,
  });
}

/**
 * Hook to get an imperative prefetcher function for the Vocabulary Vault first page
 */
export function usePrefetchVocabularyVault() {
  const queryClient = useQueryClient();
  return useCallback(
    (limit = 12) => prefetchVocabularyFirstPage(queryClient, limit),
    [queryClient]
  );
}

export function useVocabularies() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();

  const [stats, setStats] = useState<VocabularyStats | null>(null);

  // Pagination state derived from URL
  const currentPage = Number(searchParams?.get("page")) || 1;
  const [pageSize, setPageSize] = useState<number>(() => Number(searchParams?.get("limit")) || 12);

  const setCurrentPage = useCallback(
    (pageOrUpdater: number | ((prev: number) => number)) => {
      const newPage =
        typeof pageOrUpdater === "function"
          ? pageOrUpdater(currentPage)
          : pageOrUpdater;

      const baseQuery =
        typeof window !== "undefined"
          ? window.location.search
          : searchParams
          ? searchParams.toString()
          : "";
      const params = new URLSearchParams(baseQuery);
      if (newPage > 1) {
        params.set("page", String(newPage));
      } else {
        params.delete("page");
      }
      const qs = params.toString();
      router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [currentPage, pathname, router, searchParams]
  );

  // Initial filter values from URL searchParams
  const initialSearch = searchParams?.get("search") || "";
  const initialPos = (searchParams?.get("partOfSpeech") as PartOfSpeech) || "ALL";
  const initialStatus = searchParams?.get("status") || "ALL";
  const initialLevel = searchParams?.get("englishLevel") || "ALL";
  const initialMastery = searchParams?.get("masteryLevel") || "ALL";
  const initialSort =
    (searchParams?.get("sortOrder") as "asc" | "desc") ||
    (searchParams?.get("sortBy") as "asc" | "desc") ||
    "desc";
  const initialFavoritesOnly = searchParams?.get("isFavorite") === "true";
  const initialTodayOnly = searchParams?.get("todayOnly") === "true";
  const initialDate = searchParams?.get("date") || null;

  // Filter state
  const [searchQuery, setSearchQuery] = useState<string>(initialSearch);
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState<string>(initialSearch);
  const [selectedPos, setSelectedPos] = useState<PartOfSpeech | "ALL">(initialPos);
  const [selectedStatus, setSelectedStatus] = useState<string>(initialStatus);
  const [selectedLevel, setSelectedLevel] = useState<string>(initialLevel);
  const [selectedMastery, setSelectedMastery] = useState<string>(initialMastery);
  const [selectedSort, setSelectedSort] = useState<"asc" | "desc">(initialSort);
  const [favoritesOnly, setFavoritesOnly] = useState<boolean>(initialFavoritesOnly);
  const [todayOnly, setTodayOnly] = useState<boolean>(initialTodayOnly);
  const [selectedDate, setSelectedDate] = useState<string | null>(initialDate);

  // Deletion modal state
  const [itemToDelete, setItemToDelete] = useState<MyVocabularyItem | null>(null);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);

  // Inline notes editing tracker
  const [editingNotes, setEditingNotes] = useState<Record<string, string>>({});
  const [savingNoteId, setSavingNoteId] = useState<string | null>(null);

  // Inline sentence builder tracker
  const [newSentenceInputs, setNewSentenceInputs] = useState<Record<string, string>>({});

  // 1. Debounce search query (300ms)
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearchQuery(searchQuery);
    }, 300);
    return () => clearTimeout(handler);
  }, [searchQuery]);

  // Track filter values to reset page to 1 when filters change
  const prevFiltersRef = useRef({
    debouncedSearchQuery,
    selectedPos,
    selectedStatus,
    selectedLevel,
    selectedMastery,
    selectedSort,
    favoritesOnly,
    todayOnly,
    selectedDate,
    pageSize,
  });

  // Track the last URL values and any self-initiated replaceState query string
  // so typing in the search input is never overwritten by in-flight or self-triggered URL updates.
  const prevUrlParamsRef = useRef({
    search: initialSearch,
    partOfSpeech: initialPos as PartOfSpeech | "ALL",
    status: initialStatus,
    englishLevel: initialLevel,
    masteryLevel: initialMastery,
    sortOrder: initialSort,
    isFavorite: initialFavoritesOnly,
    todayOnly: initialTodayOnly,
    date: initialDate,
    limit: Number(searchParams?.get("limit")) || 12,
  });
  const lastWrittenQueryRef = useRef<string | null>(null);

  // Sync state from URL searchParams only on external navigation (e.g. browser back/forward or link navigation)
  useEffect(() => {
    if (!searchParams) return;

    const currentUrlString = searchParams.toString();
    const urlSearch = searchParams.get("search") || "";
    const urlPos: PartOfSpeech | "ALL" =
      (searchParams.get("partOfSpeech") as PartOfSpeech | null) || "ALL";
    const urlStatus = searchParams.get("status") || "ALL";
    const urlLevel = searchParams.get("englishLevel") || "ALL";
    const urlMastery = searchParams.get("masteryLevel") || "ALL";
    const urlSort =
      (searchParams.get("sortOrder") as "asc" | "desc") ||
      (searchParams.get("sortBy") as "asc" | "desc") ||
      "desc";
    const urlFavorites = searchParams.get("isFavorite") === "true";
    const urlToday = searchParams.get("todayOnly") === "true";
    const urlDate = searchParams.get("date") || null;
    const urlLimit = Number(searchParams.get("limit")) || 12;

    const prevUrl = prevUrlParamsRef.current;
    prevUrlParamsRef.current = {
      search: urlSearch,
      partOfSpeech: urlPos,
      status: urlStatus,
      englishLevel: urlLevel,
      masteryLevel: urlMastery,
      sortOrder: urlSort,
      isFavorite: urlFavorites,
      todayOnly: urlToday,
      date: urlDate,
      limit: urlLimit,
    };

    if (lastWrittenQueryRef.current !== null && currentUrlString === lastWrittenQueryRef.current) {
      lastWrittenQueryRef.current = null;
      return;
    }
    lastWrittenQueryRef.current = null;

    if (urlSearch !== prevUrl.search) {
      setSearchQuery(urlSearch);
      setDebouncedSearchQuery(urlSearch);
      prevFiltersRef.current.debouncedSearchQuery = urlSearch;
    }
    if (urlPos !== prevUrl.partOfSpeech) {
      setSelectedPos(urlPos);
      prevFiltersRef.current.selectedPos = urlPos;
    }
    if (urlStatus !== prevUrl.status) {
      setSelectedStatus(urlStatus);
      prevFiltersRef.current.selectedStatus = urlStatus;
    }
    if (urlLevel !== prevUrl.englishLevel) {
      setSelectedLevel(urlLevel);
      prevFiltersRef.current.selectedLevel = urlLevel;
    }
    if (urlMastery !== prevUrl.masteryLevel) {
      setSelectedMastery(urlMastery);
      prevFiltersRef.current.selectedMastery = urlMastery;
    }
    if (urlSort !== prevUrl.sortOrder) {
      setSelectedSort(urlSort);
      prevFiltersRef.current.selectedSort = urlSort;
    }
    if (urlFavorites !== prevUrl.isFavorite) {
      setFavoritesOnly(urlFavorites);
      prevFiltersRef.current.favoritesOnly = urlFavorites;
    }
    if (urlToday !== prevUrl.todayOnly) {
      setTodayOnly(urlToday);
      prevFiltersRef.current.todayOnly = urlToday;
    }
    if (urlDate !== prevUrl.date) {
      setSelectedDate(urlDate);
      prevFiltersRef.current.selectedDate = urlDate;
    }
    if (urlLimit !== prevUrl.limit) {
      setPageSize(urlLimit);
      prevFiltersRef.current.pageSize = urlLimit;
    }
  }, [searchParams]);

  // Keep browser URL in sync with active filters & reset page to 1 on filter changes atomically
  useEffect(() => {
    if (typeof window === "undefined") return;

    const prev = prevFiltersRef.current;
    const hasFilterChanged =
      prev.debouncedSearchQuery.trim() !== debouncedSearchQuery.trim() ||
      prev.selectedPos !== selectedPos ||
      prev.selectedStatus !== selectedStatus ||
      prev.selectedLevel !== selectedLevel ||
      prev.selectedMastery !== selectedMastery ||
      prev.selectedSort !== selectedSort ||
      prev.favoritesOnly !== favoritesOnly ||
      prev.todayOnly !== todayOnly ||
      prev.selectedDate !== selectedDate ||
      prev.pageSize !== pageSize;

    // Update prevFilters snapshot
    prevFiltersRef.current = {
      debouncedSearchQuery,
      selectedPos,
      selectedStatus,
      selectedLevel,
      selectedMastery,
      selectedSort,
      favoritesOnly,
      todayOnly,
      selectedDate,
      pageSize,
    };

    const params = new URLSearchParams();

    // If user changed any filter, page resets to 1 (omitted from URL).
    // Otherwise keep currentPage if currentPage > 1.
    if (!hasFilterChanged && currentPage > 1) {
      params.set("page", String(currentPage));
    }
    if (pageSize !== 12) {
      params.set("limit", String(pageSize));
    }
    if (debouncedSearchQuery.trim()) {
      params.set("search", debouncedSearchQuery.trim());
    }
    if (selectedPos && selectedPos !== "ALL") {
      params.set("partOfSpeech", selectedPos);
    }
    if (selectedStatus && selectedStatus !== "ALL") {
      params.set("status", selectedStatus);
    }
    if (selectedLevel && selectedLevel !== "ALL") {
      params.set("englishLevel", selectedLevel);
    }
    if (selectedMastery && selectedMastery !== "ALL") {
      params.set("masteryLevel", selectedMastery);
    }
    if (selectedSort && selectedSort !== "desc") {
      params.set("sortOrder", selectedSort);
    }
    if (favoritesOnly) {
      params.set("isFavorite", "true");
    }
    if (todayOnly) {
      params.set("todayOnly", "true");
    }
    if (selectedDate) {
      params.set("date", selectedDate);
    }

    const currentSearch = window.location.search.replace(/^\?/, "");
    const newSearch = params.toString();

    if (currentSearch !== newSearch) {
      lastWrittenQueryRef.current = newSearch;
      prevUrlParamsRef.current = {
        search: debouncedSearchQuery.trim(),
        partOfSpeech: selectedPos,
        status: selectedStatus,
        englishLevel: selectedLevel,
        masteryLevel: selectedMastery,
        sortOrder: selectedSort,
        isFavorite: favoritesOnly,
        todayOnly,
        date: selectedDate,
        limit: pageSize,
      };
      const newUrl = newSearch ? `${pathname}?${newSearch}` : pathname;
      window.history.replaceState(null, "", newUrl);
    }
  }, [
    currentPage,
    pageSize,
    debouncedSearchQuery,
    selectedPos,
    selectedStatus,
    selectedLevel,
    selectedMastery,
    selectedSort,
    favoritesOnly,
    todayOnly,
    selectedDate,
    pathname,
  ]);

  // 3. Fetch vocabulary stats from dedicated endpoint GET /my-vocabularies/stats?month=YYYY-MM
  const fetchStats = useCallback(async (month?: string) => {
    try {
      const targetMonth =
        month ||
        `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, "0")}`;
      const data = await fetchMyVocabularyStats(targetMonth);
      if (data) {
        setStats(data);
      }
    } catch (err) {
      console.warn("Failed to fetch vocabulary stats", err);
    }
  }, []);

  // Load stats once on mount
  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  // 4. Declarative query key and useQuery for vocabulary list
  const queryKey = useMemo(
    () =>
      buildVocabularyQueryKey({
        page: currentPage,
        limit: pageSize,
        search: debouncedSearchQuery,
        partOfSpeech: selectedPos,
        status: selectedStatus,
        englishLevel: selectedLevel,
        masteryLevel: selectedMastery,
        sortBy: selectedSort,
        favoritesOnly,
        todayOnly,
        selectedDate,
      }),
    [
      currentPage,
      pageSize,
      debouncedSearchQuery,
      selectedPos,
      selectedStatus,
      selectedLevel,
      selectedMastery,
      selectedSort,
      favoritesOnly,
      todayOnly,
      selectedDate,
    ]
  );

  const {
    data,
    isLoading,
    isFetching,
    refetch: refetchVocabularies,
  } = useQuery({
    queryKey,
    queryFn: ({ signal }) =>
      fetchMyVocabularies(
        {
          page: currentPage,
          limit: pageSize,
          search: debouncedSearchQuery,
          partOfSpeech: selectedPos,
          status: selectedStatus !== "ALL" ? (selectedStatus as any) : undefined,
          englishLevel: selectedLevel !== "ALL" ? selectedLevel : undefined,
          masteryLevel:
            selectedMastery !== "ALL" ? selectedMastery : undefined,
          sortBy: selectedSort,
          favoritesOnly,
          todayOnly,
          selectedDate,
        },
        signal
      ),
    placeholderData: (previousData) => {
      if (previousData) return previousData;
      // Instant cache fallback for initial paint (e.g. on direct entry or page refresh)
      const cached = getCachedPage(currentPage, pageSize, {
        page: currentPage,
        limit: pageSize,
        search: debouncedSearchQuery,
        partOfSpeech: selectedPos,
        status: selectedStatus !== "ALL" ? (selectedStatus as any) : undefined,
        englishLevel: selectedLevel !== "ALL" ? selectedLevel : undefined,
        masteryLevel:
          selectedMastery !== "ALL" ? selectedMastery : undefined,
        sortBy: selectedSort,
        favoritesOnly,
        todayOnly,
        selectedDate: selectedDate || undefined,
      });
      if (cached && cached.data && cached.data.length > 0) {
        return cached;
      }
      return undefined;
    },
    staleTime: 60 * 1000,
  });

  const vocabularies = data?.data ?? [];
  const meta = data?.meta ?? null;

  // Prefetch next page into React Query cache for instant pagination clicks
  useEffect(() => {
    if (meta && currentPage < meta.totalPages) {
      const nextPage = currentPage + 1;
      const nextPageKey = buildVocabularyQueryKey({
        page: nextPage,
        limit: pageSize,
        search: debouncedSearchQuery,
        partOfSpeech: selectedPos,
        status: selectedStatus,
        englishLevel: selectedLevel,
        masteryLevel: selectedMastery,
        sortBy: selectedSort,
        favoritesOnly,
        todayOnly,
        selectedDate,
      });

      queryClient.prefetchQuery({
        queryKey: nextPageKey,
        queryFn: ({ signal }) =>
          fetchMyVocabularies(
            {
              page: nextPage,
              limit: pageSize,
              search: debouncedSearchQuery,
              partOfSpeech: selectedPos,
              status: selectedStatus !== "ALL" ? (selectedStatus as any) : undefined,
              englishLevel: selectedLevel !== "ALL" ? selectedLevel : undefined,
              masteryLevel:
                selectedMastery !== "ALL" ? selectedMastery : undefined,
              sortBy: selectedSort,
              favoritesOnly,
              todayOnly,
              selectedDate,
            },
            signal
          ),
        staleTime: 60 * 1000,
      });
    }
  }, [
    meta,
    currentPage,
    pageSize,
    debouncedSearchQuery,
    selectedPos,
    selectedStatus,
    selectedLevel,
    selectedMastery,
    selectedSort,
    favoritesOnly,
    todayOnly,
    selectedDate,
    queryClient,
  ]);

  // Pre-seed individual word detail queries in TanStack cache from findAll for instant detail page loading
  useEffect(() => {
    if (data?.data && Array.isArray(data.data)) {
      data.data.forEach((item) => {
        const cleanWord = (item.word?.word || "").trim().toLowerCase();
        if (cleanWord) {
          queryClient.setQueryData(["vocabulary-detail", cleanWord], item);
        }
      });
    }
  }, [data?.data, queryClient]);

  // Stage 6: If meta.total > 0 but page returned empty (out of bounds), auto-redirect
  useEffect(() => {
    if (
      meta &&
      meta.total > 0 &&
      vocabularies.length === 0 &&
      currentPage > meta.totalPages
    ) {
      setCurrentPage(meta.totalPages);
    }
  }, [meta, vocabularies.length, currentPage, setCurrentPage]);

  // Query-cache updater for optimistic mutations
  const setVocabularies = useCallback(
    (updater: MyVocabularyItem[] | ((prev: MyVocabularyItem[]) => MyVocabularyItem[])) => {
      queryClient.setQueryData(queryKey, (old: any) => {
        if (!old) return old;
        const currentList = old.data || [];
        const updatedList =
          typeof updater === "function" ? updater(currentList) : updater;

        if (Array.isArray(updatedList)) {
          updatedList.forEach((item) => {
            const cleanWord = (item.word?.word || "").trim().toLowerCase();
            if (cleanWord) {
              queryClient.setQueryData(["vocabulary-detail", cleanWord], item);
            }
          });
        }

        return { ...old, data: updatedList };
      });
    },
    [queryClient, queryKey]
  );

  const setMeta = useCallback(
    (updater: IMeta | null | ((prev: IMeta | null) => IMeta | null)) => {
      queryClient.setQueryData(queryKey, (old: any) => {
        if (!old) return old;
        const currentMeta = old.meta || null;
        const updatedMeta =
          typeof updater === "function" ? updater(currentMeta) : updater;
        return { ...old, meta: updatedMeta };
      });
    },
    [queryClient, queryKey]
  );

  // Combined reload function (e.g. for refresh button or after adding/updating word)
  const loadVocabularies = useCallback(async () => {
    await queryClient.invalidateQueries({
      queryKey: ["vocabularies"],
      refetchType: "none",
    });
    await Promise.all([refetchVocabularies(), fetchStats()]);
  }, [queryClient, refetchVocabularies, fetchStats]);

  // Helper to refetch active filtered queries after any mutation
  const syncVocabQueriesWithFilters = useCallback(async () => {
    await queryClient.invalidateQueries({ queryKey: ["vocabularies"] });
  }, [queryClient]);

  // Mutation: Toggle favorite
  const handleToggleFavorite = async (item: MyVocabularyItem) => {
    const isCurrentlyFav = item.isFavorite || false;
    const updatedFav = !isCurrentlyFav;

    setVocabularies((prev) =>
      prev.map((v) => (v.id === item.id ? { ...v, isFavorite: updatedFav } : v))
    );

    // Optimistic stats favorite count adjustment
    if (stats) {
      setStats({
        ...stats,
        favoriteCount: Math.max(0, stats.favoriteCount + (updatedFav ? 1 : -1)),
      });
    }

    try {
      await updateMyVocabulary(item.id, {
        isFavorite: updatedFav,
      });
      await Promise.all([syncVocabQueriesWithFilters(), fetchStats()]);
    } catch (err) {
      console.warn("Could not sync favorite toggle", err);
      // Revert optimistic update
      setVocabularies((prev) =>
        prev.map((v) => (v.id === item.id ? { ...v, isFavorite: isCurrentlyFav } : v))
      );
      fetchStats();
    }
  };

  // Mutation: Toggle status (LEARNING / MASTERED / REVIEWING)
  const handleSetStatus = async (item: MyVocabularyItem, status: VocabularyStatus) => {
    const oldStatus = item.vocabularyStatus;
    setVocabularies((prev) =>
      prev.map((v) => (v.id === item.id ? { ...v, vocabularyStatus: status } : v))
    );

    try {
      await updateMyVocabulary(item.id, { vocabularyStatus: status });
      await Promise.all([syncVocabQueriesWithFilters(), fetchStats()]);
    } catch (err) {
      console.warn("Could not sync status update", err);
      setVocabularies((prev) =>
        prev.map((v) => (v.id === item.id ? { ...v, vocabularyStatus: oldStatus } : v))
      );
    }
  };

  // Mutation: Rate mastery (1-5)
  const handleSetMastery = async (item: MyVocabularyItem, level: number) => {
    const oldMastery = item.masteryLevel;
    setVocabularies((prev) =>
      prev.map((v) => (v.id === item.id ? { ...v, masteryLevel: level } : v))
    );

    try {
      await updateMyVocabulary(item.id, { masteryLevel: level });
      await Promise.all([syncVocabQueriesWithFilters(), fetchStats()]);
    } catch (err) {
      console.warn("Could not sync mastery update", err);
      setVocabularies((prev) =>
        prev.map((v) => (v.id === item.id ? { ...v, masteryLevel: oldMastery } : v))
      );
    }
  };

  // Mutation: Add Practice Sentence
  const handleAddSentence = async (item: MyVocabularyItem) => {
    const sentence = (newSentenceInputs[item.id] || "").trim();
    if (!sentence) return;

    const updatedSentences = [...(item.mySentences || []), sentence];
    setVocabularies((prev) =>
      prev.map((v) => (v.id === item.id ? { ...v, mySentences: updatedSentences } : v))
    );
    setNewSentenceInputs((prev) => ({ ...prev, [item.id]: "" }));

    try {
      await updateMyVocabulary(item.id, { mySentences: updatedSentences });
      await syncVocabQueriesWithFilters();
    } catch (err) {
      console.warn("Could not sync sentence addition", err);
    }
  };

  // Mutation: Save Notes
  const handleSaveNotes = async (item: MyVocabularyItem) => {
    const noteText = editingNotes[item.id] ?? item.notes ?? "";
    setSavingNoteId(item.id);
    try {
      await updateMyVocabulary(item.id, { notes: noteText });
      setVocabularies((prev) =>
        prev.map((v) => (v.id === item.id ? { ...v, notes: noteText } : v))
      );
      await syncVocabQueriesWithFilters();
    } finally {
      setSavingNoteId(null);
    }
  };

  // Mutation: Delete word confirmation
  const handleConfirmDelete = async (onDeleted?: (id: string) => void) => {
    if (!itemToDelete) return;
    const targetId = itemToDelete.id;
    setIsDeleting(true);

    if (onDeleted) {
      onDeleted(targetId);
    }

    try {
      await deleteMyVocabulary(targetId);
      // Reload stats and refetch current page
      await fetchStats();
      await refetchVocabularies();
    } catch (err) {
      console.warn("Could not sync deletion", err);
    } finally {
      setIsDeleting(false);
      setItemToDelete(null);
    }
  };

  return {
    vocabularies,
    meta,
    stats,
    isLoading,
    isFetching,
    currentPage,
    setCurrentPage,
    pageSize,
    setPageSize,
    filters: {
      searchQuery,
      debouncedSearchQuery,
      selectedPos,
      selectedStatus,
      selectedLevel,
      selectedMastery,
      selectedSort,
      favoritesOnly,
      todayOnly,
      selectedDate,
    },
    setters: {
      setSearchQuery,
      setSelectedPos,
      setSelectedStatus,
      setSelectedLevel,
      setSelectedMastery,
      setSelectedSort,
      setFavoritesOnly,
      setTodayOnly,
      setSelectedDate,
      setVocabularies,
      setMeta,
      setStats,
    },
    loadVocabularies,
    fetchStats,
    handleToggleFavorite,
    handleSetStatus,
    handleSetMastery,
    handleAddSentence,
    handleSaveNotes,
    handleConfirmDelete,
    itemToDelete,
    setItemToDelete,
    isDeleting,
    editingNotes,
    setEditingNotes,
    savingNoteId,
    newSentenceInputs,
    setNewSentenceInputs,
  };
}
