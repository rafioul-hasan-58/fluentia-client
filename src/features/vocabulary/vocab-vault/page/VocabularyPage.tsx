"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import {
  BookOpen,
  Plus,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import { useLegacyCalendarCounts, useVocabularies } from "../hooks";
import { VocabularyCard, VocabularyFilterBar, VocabularyHeader, VocabularyPagination, VocabularyStoryBanner, VocabularyTableView } from "../components";
import { AddVocabularyModal, DeleteVocabularyModal, EditVocabularyModal, StoryContextModal, VocabularyFullscreenModal } from "../components/modals";
import { MyVocabularyItem } from "@/types";
import { addSingleVocabulary, updateMyVocabulary } from "..";
import { generateVocabStoryApi } from "../../vocab-story";



const VocabularyPage = () => {
  const {
    vocabularies,
    meta,
    stats,
    isLoading,
    isFetching,
    currentPage,
    setCurrentPage,
    pageSize,
    setPageSize,
    filters,
    setters,
    loadVocabularies,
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
  } = useVocabularies();

  const { calendarWordCounts, fetchMonthCounts, reloadCalendarCounts } = useLegacyCalendarCounts();

  const combinedCalendarWordCounts = useMemo(() => {
    return {
      ...(stats?.dateWordCounts || {}),
      ...calendarWordCounts,
    };
  }, [stats?.dateWordCounts, calendarWordCounts]);

  const {
    searchQuery,
    selectedPos,
    selectedStatus,
    selectedLevel,
    selectedMastery,
    selectedSort,
    favoritesOnly,
    todayOnly,
    selectedDate,
  } = filters;

  const {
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
  } = setters;

  const [viewMode, setViewMode] = useState<"grid" | "table">("grid");
  const [playingWord, setPlayingWord] = useState<string | null>(null);
  const [isMounted, setIsMounted] = useState<boolean>(false);

  // Fullscreen Single Vocab View State
  const [fullscreenVocabId, setFullscreenVocabId] = useState<string | null>(null);

  // Modal State (Single Word Focused)
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [inputWordText, setInputWordText] = useState<string>("");
  const [userNote, setUserNote] = useState<string>("");
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [feedbackMessage, setFeedbackMessage] = useState<{
    type: "success" | "error" | "exists";
    text: string;
  } | null>(null);


  // Update/Edit Modal State
  const [editingItem, setEditingItem] = useState<MyVocabularyItem | null>(null);

  const router = useRouter();
  const queryClient = useQueryClient();

  // Story Creation Mode State
  const [isStorySelectMode, setIsStorySelectMode] = useState<boolean>(false);
  const [selectedStoryItems, setSelectedStoryItems] = useState<MyVocabularyItem[]>([]);
  const [isStoryContextModalOpen, setIsStoryContextModalOpen] = useState<boolean>(false);
  const [storyContext, setStoryContext] = useState<string>("");
  const [isCreatingStory, setIsCreatingStory] = useState<boolean>(false);
  const [storyCreationError, setStoryCreationError] = useState<string | null>(null);

  // Check URL query parameters for mode=create-story on mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      if (params.get("mode") === "create-story") {
        setIsStorySelectMode(true);
      }
    }
  }, []);

  const handleToggleStoryWord = (item: MyVocabularyItem) => {
    setSelectedStoryItems((prev) => {
      const exists = prev.some((p) => p.id === item.id);
      if (exists) {
        return prev.filter((p) => p.id !== item.id);
      }
      if (prev.length >= 15) {
        alert("You can select up to 10 vocabulary words for a story.");
        return prev;
      }
      return [...prev, item];
    });
  };

  const handleExecuteStoryGeneration = async () => {
    if (selectedStoryItems.length === 0) {
      setStoryCreationError("Please select at least 1 vocabulary word (recommended 10 to 15.");
      return;
    }
    setIsCreatingStory(true);
    setStoryCreationError(null);
    try {
      const vocabularyIds = selectedStoryItems.map(
        (item) => item.word?.id || item.wordId || item.id
      );
      await generateVocabStoryApi({
        vocabularyIds,
        context: storyContext.trim() || undefined,
      });
      setIsStoryContextModalOpen(false);
      setSelectedStoryItems([]);
      setIsStorySelectMode(false);
      router.push("/dashboard/user/vocabulary/stories");
    } catch (err: any) {
      setStoryCreationError(err.message || "Failed to generate vocabulary story. Please try again.");
    } finally {
      setIsCreatingStory(false);
    }
  };
  const [editNotes, setEditNotes] = useState<string>("");
  const [editSentences, setEditSentences] = useState<string[]>([]);
  const [editNewSentence, setEditNewSentence] = useState<string>("");
  const [editMastery, setEditMastery] = useState<number>(60);
  const [editStatus, setEditStatus] = useState<string>("LEARNED");
  const [editIsFavorite, setEditIsFavorite] = useState<boolean>(false);
  const [isSavingEdit, setIsSavingEdit] = useState<boolean>(false);
  const [editFeedback, setEditFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Handle Fullscreen Scroll Lock & Keyboard Navigation
  useEffect(() => {
    if (fullscreenVocabId) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (!fullscreenVocabId) return;

      const target = e.target as HTMLElement;
      if (target.tagName === "INPUT" || target.tagName === "TEXTAREA") {
        if (e.key === "Escape") {
          target.blur();
        }
        return;
      }

      if (e.key === "Escape") {
        setFullscreenVocabId(null);
      } else if (e.key === "ArrowLeft") {
        navigateFullscreen(-1);
      } else if (e.key === "ArrowRight") {
        navigateFullscreen(1);
      } else if (e.key === " " || e.key === "p" || e.key === "P") {
        e.preventDefault();
        const currentItem = vocabularies.find((v) => v.id === fullscreenVocabId);
        if (currentItem) {
          playPronunciation(currentItem.word.word);
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [fullscreenVocabId, vocabularies]);

  const [isLoadingFullscreenDetails] = useState(false);



  // Voice caching state for speech synthesis
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);

  // Preload and register SpeechSynthesis voices
  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;

    const updateVoices = () => {
      const available = window.speechSynthesis.getVoices();
      if (available && available.length > 0) {
        setVoices(available);
      }
    };

    updateVoices();
    window.speechSynthesis.onvoiceschanged = updateVoices;

    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.onvoiceschanged = null;
      }
    };
  }, []);

  /**
   * Helper to retrieve the best high-quality female English voice available on device
   */
  const getFemaleVoice = (): SpeechSynthesisVoice | null => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return null;
    const voiceList = voices.length > 0 ? voices : window.speechSynthesis.getVoices();
    if (!voiceList || voiceList.length === 0) return null;

    // Prioritized list of known high-quality female voice identifiers across Chrome, Edge, Safari, iOS, macOS, and Windows
    const preferredFemalePatterns = [
      "microsoft jenny online (natural)",
      "microsoft aria online (natural)",
      "microsoft ava online (natural)",
      "microsoft emma online (natural)",
      "microsoft zira",
      "google us english",
      "google uk english female",
      "samantha",
      "victoria",
      "karen",
      "moira",
      "fiona",
      "serena",
      "tessa",
      "allison",
      "ava",
      "nora",
      "susan",
      "female",
    ];

    // 1. Search for preferred natural female voices in English
    for (const pattern of preferredFemalePatterns) {
      const match = voiceList.find((v) => {
        const nameLower = v.name.toLowerCase();
        const langLower = v.lang.toLowerCase();
        return langLower.startsWith("en") && nameLower.includes(pattern);
      });
      if (match) return match;
    }

    // 2. Search for any English voice explicitly tagged or named 'female' or 'woman'
    const anyFemaleEnglish = voiceList.find((v) => {
      const nameLower = v.name.toLowerCase();
      const langLower = v.lang.toLowerCase();
      return (
        langLower.startsWith("en") &&
        (nameLower.includes("female") || nameLower.includes("woman") || nameLower.includes("girl"))
      );
    });
    if (anyFemaleEnglish) return anyFemaleEnglish;

    // 3. Fallback to standard US/UK English voices
    const fallbackEn = voiceList.find(
      (v) => v.lang.startsWith("en-US") || v.lang.startsWith("en-GB") || v.lang.startsWith("en")
    );
    return fallbackEn || voiceList[0] || null;
  };

  // Pronounce word using Web Speech API with female voice
  const playPronunciation = (word: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(word);
    utterance.lang = "en-US";
    utterance.rate = 0.88; // clear natural pace
    utterance.pitch = 1.08; // clear female pitch

    const femaleVoice = getFemaleVoice();
    if (femaleVoice) {
      utterance.voice = femaleVoice;
    }

    setPlayingWord(word);
    utterance.onend = () => setPlayingWord(null);
    utterance.onerror = () => setPlayingWord(null);

    window.speechSynthesis.speak(utterance);
  };




  // Fullscreen Navigation (Prev / Next)
  const navigateFullscreen = (direction: -1 | 1) => {
    if (!fullscreenVocabId || vocabularies.length === 0) return;
    const currentIndex = vocabularies.findIndex((v) => v.id === fullscreenVocabId);
    if (currentIndex === -1) return;

    let nextIndex = currentIndex + direction;
    if (nextIndex < 0) nextIndex = vocabularies.length - 1;
    if (nextIndex >= vocabularies.length) nextIndex = 0;

    setFullscreenVocabId(vocabularies[nextIndex].id);
  };

  // Execute Single Word AI generation & addition
  const handleExecuteAddSingleWord = async (
    e?: React.FormEvent,
    overrideWord?: string
  ) => {
    if (e) e.preventDefault();

    const targetWord = (overrideWord !== undefined ? overrideWord : inputWordText).trim();
    if (!targetWord) {
      setFeedbackMessage({
        type: "error",
        text: "Please enter a vocabulary word to generate with AI.",
      });
      return;
    }

    setIsGenerating(true);
    setFeedbackMessage(null);

    try {
      const response = await addSingleVocabulary({
        word: targetWord,
        notes: userNote.trim() || undefined,
      });

      // Case 1: Word already exists in vault -> Redirect to details page maintaining all search params
      if (response.alreadyExists) {
        setIsGenerating(false);
        setFeedbackMessage({
          type: "exists",
          text:
            response.message ||
            `This vocabulary word is already in your personal collection.`,
        });

        const wordSlug = (response.item.word?.word || targetWord)
          .trim()
          .toLowerCase();

        // 1. Prime TanStack Query cache with word details for instant transition
        queryClient.setQueryData(["vocabulary-detail", wordSlug], response.item);

        // 2. Build detail URL maintaining all search params and pagination context
        const detailParams = new URLSearchParams();
        detailParams.set("from", String(currentPage || 1));
        if (pageSize) {
          detailParams.set("limit", String(pageSize));
        }

        // Check if item is on the currently loaded page to provide exact index
        const existingIndex = vocabularies.findIndex(
          (v) => (v.word?.word || "").trim().toLowerCase() === wordSlug
        );
        if (existingIndex !== -1) {
          detailParams.set("index", String(existingIndex));
        }

        // Thread active filters
        if (filters.debouncedSearchQuery?.trim()) {
          detailParams.set("search", filters.debouncedSearchQuery.trim());
        }
        if (filters.selectedPos && filters.selectedPos !== "ALL") {
          detailParams.set("partOfSpeech", filters.selectedPos);
        }
        if (filters.selectedStatus && filters.selectedStatus !== "ALL") {
          detailParams.set("status", filters.selectedStatus);
        }
        if (filters.selectedLevel && filters.selectedLevel !== "ALL") {
          detailParams.set("englishLevel", filters.selectedLevel);
        }
        if (filters.selectedMastery && filters.selectedMastery !== "ALL") {
          detailParams.set("masteryLevel", filters.selectedMastery);
        }
        if (filters.selectedSort) {
          detailParams.set("sortOrder", filters.selectedSort);
        }
        if (filters.favoritesOnly) {
          detailParams.set("isFavorite", "true");
        }
        if (filters.todayOnly) {
          detailParams.set("todayOnly", "true");
        }
        if (filters.selectedDate) {
          detailParams.set("date", filters.selectedDate);
        }
        if (totalCount !== undefined) {
          detailParams.set("total", String(totalCount));
        }

        // Maintain any additional URL search params
        if (typeof window !== "undefined") {
          const currentUrlParams = new URLSearchParams(window.location.search);
          currentUrlParams.forEach((val, key) => {
            if (!detailParams.has(key) && key !== "page") {
              detailParams.set(key, val);
            }
          });
        }

        const targetUrl = `/dashboard/user/vocabulary/${encodeURIComponent(wordSlug)}?${detailParams.toString()}`;

        // Close modal and redirect
        setTimeout(() => {
          setInputWordText("");
          setUserNote("");
          setIsModalOpen(false);
          setIsGenerating(false);
          setFeedbackMessage(null);
          router.push(targetUrl);
        }, 800);
        return;
      }

      // Case 2: Newly Created Word
      setIsGenerating(false);
      setFeedbackMessage({
        type: "success",
        text: response.message || `Successfully generated '${response.item.word.word}' with AI!`,
      });

      // Reload list & calendar counts
      await loadVocabularies();
      reloadCalendarCounts();

      // Reset modal inputs after brief delay
      setTimeout(() => {
        setInputWordText("");
        setUserNote("");
        setIsModalOpen(false);
        setIsGenerating(false);
        setFeedbackMessage(null);
      }, 1200);
    } catch (err: any) {
      setIsGenerating(false);
      setFeedbackMessage({
        type: "error",
        text: err.message || "Failed to generate vocabulary with AI. Please try again.",
      });
    }
  };

  // Reset all active filters and search
  const handleResetFilters = () => {
    setSearchQuery("");
    setSelectedPos("ALL");
    setSelectedStatus("ALL");
    setSelectedLevel("ALL");
    setSelectedMastery("ALL");
    setFavoritesOnly(false);
    setTodayOnly(false);
    setSelectedDate(null);
  };

  // Trigger Add to Vault modal and execute AI generation from empty state
  const handleAddFromEmptyState = (wordToGenerate?: string) => {
    const clean = (wordToGenerate || searchQuery).trim();
    if (clean) {
      setInputWordText(clean);
      setIsModalOpen(true);
      handleExecuteAddSingleWord(undefined, clean);
    } else {
      setInputWordText("");
      setIsModalOpen(true);
    }
  };

  // Open Update Modal
  const handleOpenEditModal = (item: MyVocabularyItem) => {
    setEditingItem(item);
    setEditNotes(item.notes || "");
    setEditSentences(item.mySentences ? [...item.mySentences] : []);
    setEditNewSentence("");
    setEditMastery(
      item.masteryLevel !== undefined
        ? item.masteryLevel > 5
          ? item.masteryLevel
          : item.masteryLevel * 20
        : 60
    );
    setEditStatus(item.vocabularyStatus || "LEARNING");
    setEditIsFavorite(item.isFavorite || false);
    setEditFeedback(null);
  };

  // Remove sentence from edit modal list
  const handleRemoveSentence = (index: number) => {
    setEditSentences((prev) => prev.filter((_, idx) => idx !== index));
  };

  // Add new sentence in edit modal list
  const handleAddSentenceToEdit = () => {
    const s = editNewSentence.trim();
    if (!s) return;
    setEditSentences((prev) => [...prev, s]);
    setEditNewSentence("");
  };

  // Save changes from Update Modal (calls PATCH /api/v1/my-vocabularies/:id/update)
  const handleSaveEdit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!editingItem) return;

    setIsSavingEdit(true);
    setEditFeedback(null);

    let finalSentences = [...editSentences];
    if (editNewSentence.trim()) {
      finalSentences.push(editNewSentence.trim());
    }

    try {
      await updateMyVocabulary(editingItem.id, {
        notes: editNotes.trim() || null,
        mySentences: finalSentences,
        masteryLevel: editMastery,
        vocabularyStatus: editStatus,
        isFavorite: editIsFavorite,
      });

      setVocabularies((prev) =>
        prev.map((v) =>
          v.id === editingItem.id
            ? {
              ...v,
              notes: editNotes.trim() || null,
              mySentences: finalSentences,
              masteryLevel: Math.round(editMastery / 20) || 1,
              vocabularyStatus: editStatus as any,
              isFavorite: editIsFavorite,
            }
            : v
        )
      );

      await loadVocabularies();

      setEditFeedback({
        type: "success",
        text: `Updated '${editingItem.word.word}' successfully!`,
      });

      setTimeout(() => {
        setIsSavingEdit(false);
        setEditingItem(null);
        setEditFeedback(null);
      }, 700);
    } catch (err: any) {
      setIsSavingEdit(false);
      setEditFeedback({
        type: "error",
        text: err.message || "Failed to update vocabulary. Please try again.",
      });
    }
  };

  // Metrics computation mapped from server-side stats endpoint
  const headerStats = useMemo(() => {
    return {
      total: stats?.totalWords ?? meta?.total ?? vocabularies.length,
      favorites: stats?.favoriteCount ?? 0,
      todayCount: stats?.todaysVocab ?? 0,
      masteredCount: stats?.masteredCount ?? 0,
    };
  }, [stats, meta, vocabularies.length]);

  const filterBarStats = useMemo(() => {
    return {
      total: stats?.totalWords ?? meta?.total ?? vocabularies.length,
      todayCount: stats?.todaysVocab ?? 0,
      posCounts: (stats?.partOfSpeeches as any) ?? {},
      statusCounts: (stats?.statuses as any) ?? {},
      levelCounts: (stats?.levels as any) ?? {},
      favoriteCount: stats?.favoriteCount ?? 0,
    };
  }, [stats, meta, vocabularies.length]);

  // Active fullscreen vocabulary object & index
  const activeFullscreenVocab = useMemo(() => {
    if (!fullscreenVocabId) return null;
    return vocabularies.find((v) => v.id === fullscreenVocabId) || null;
  }, [fullscreenVocabId, vocabularies]);

  const activeFullscreenIndex = useMemo(() => {
    if (!fullscreenVocabId) return -1;
    return vocabularies.findIndex((v) => v.id === fullscreenVocabId);
  }, [fullscreenVocabId, vocabularies]);

  // Pagination calculations straight from server-side meta
  const totalCount = meta?.total ?? vocabularies.length;
  const totalPages = meta?.totalPages ?? Math.max(1, Math.ceil(totalCount / pageSize));

  // Keep currentPage valid when totalPages changes
  useEffect(() => {
    if (meta && totalPages > 0 && currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [meta, totalPages, currentPage, setCurrentPage]);

  const startRecord = totalCount === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endRecord =
    totalCount === 0 ? 0 : Math.min(startRecord + vocabularies.length - 1, totalCount);

  // Thread active filter parameters + total count into detail view URLs
  const filterQueryString = useMemo(() => {
    const params = new URLSearchParams();
    if (filters.debouncedSearchQuery?.trim()) {
      params.set("search", filters.debouncedSearchQuery.trim());
    }
    if (filters.selectedPos && filters.selectedPos !== "ALL") {
      params.set("partOfSpeech", filters.selectedPos);
    }
    if (filters.selectedStatus && filters.selectedStatus !== "ALL") {
      params.set("status", filters.selectedStatus);
    }
    if (filters.selectedLevel && filters.selectedLevel !== "ALL") {
      params.set("englishLevel", filters.selectedLevel);
    }
    if (filters.selectedMastery && filters.selectedMastery !== "ALL") {
      params.set("masteryLevel", filters.selectedMastery);
    }
    if (filters.selectedSort) {
      params.set("sortOrder", filters.selectedSort);
    }
    if (filters.favoritesOnly) {
      params.set("isFavorite", "true");
    }
    if (filters.todayOnly) {
      params.set("todayOnly", "true");
    }
    if (filters.selectedDate) {
      params.set("date", filters.selectedDate);
    }
    if (totalCount !== undefined) {
      params.set("total", String(totalCount));
    }
    const str = params.toString();
    return str ? `&${str}` : "";
  }, [filters, totalCount]);

  return (
    <div className="space-y-5 sm:space-y-8 pb-16">
      {/* 1. Header Banner & Action */}
      <VocabularyHeader
        stats={headerStats}
        todayOnly={todayOnly}
        setTodayOnly={setTodayOnly}
        setSelectedDate={setSelectedDate}
        setIsModalOpen={setIsModalOpen}
        isStorySelectMode={isStorySelectMode}
        setIsStorySelectMode={setIsStorySelectMode}
        selectedStoryItems={selectedStoryItems}
        setSelectedStoryItems={setSelectedStoryItems}
      />

      {/* 2. Search, Filter & Controls */}
      <VocabularyFilterBar
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        selectedPos={selectedPos}
        setSelectedPos={setSelectedPos}
        selectedStatus={selectedStatus}
        setSelectedStatus={setSelectedStatus}
        selectedLevel={selectedLevel}
        setSelectedLevel={setSelectedLevel}
        selectedMastery={selectedMastery}
        setSelectedMastery={setSelectedMastery}
        selectedSort={selectedSort}
        setSelectedSort={setSelectedSort}
        favoritesOnly={favoritesOnly}
        setFavoritesOnly={setFavoritesOnly}
        todayOnly={todayOnly}
        setTodayOnly={setTodayOnly}
        selectedDate={selectedDate}
        setSelectedDate={setSelectedDate}
        calendarWordCounts={combinedCalendarWordCounts}
        onMonthChange={fetchMonthCounts}
        viewMode={viewMode}
        setViewMode={setViewMode}
        loadVocabularies={loadVocabularies}
        isLoading={isLoading || isFetching}
        isStorySelectMode={isStorySelectMode}
        setIsStorySelectMode={setIsStorySelectMode}
        selectedStoryItems={selectedStoryItems}
        setSelectedStoryItems={setSelectedStoryItems}
        stats={filterBarStats}
        totalFoundCount={totalCount}
      />

      {/* Story Selection Mode Banner */}
      <VocabularyStoryBanner
        isStorySelectMode={isStorySelectMode}
        selectedStoryItems={selectedStoryItems}
        setIsStorySelectMode={setIsStorySelectMode}
        setSelectedStoryItems={setSelectedStoryItems}
      />

      {/* 3. Vocabulary Cards Section */}
      <div className="space-y-4">
        {/* TOP PAGINATION BAR */}
        <VocabularyPagination
          currentPage={currentPage}
          setCurrentPage={setCurrentPage}
          totalPages={totalPages}
          totalCount={totalCount}
          startRecord={startRecord}
          endRecord={endRecord}
          pageSize={pageSize}
          setPageSize={setPageSize}
          isLoading={isLoading}
          isTopPosition={true}
        />

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-64 rounded-3xl bg-slate-100 dark:bg-slate-800/50 animate-pulse border border-slate-200 dark:border-slate-800"
              />
            ))}
          </div>
        ) : vocabularies.length === 0 ? (
          <div className="text-center py-16 px-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-indigo-500/10 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
              <BookOpen className="w-8 h-8" />
            </div>
            <div className="space-y-1">
              <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100">
                No Vocabulary Found
              </h3>
              <p className="text-slate-500 dark:text-slate-400 text-sm max-w-md mx-auto">
                {selectedDate
                  ? `No vocabulary words found for ${new Date(
                    selectedDate + "T00:00:00"
                  ).toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                  })}. Try selecting another date with activity dots or reset filters.`
                  : searchQuery ||
                    selectedPos !== "ALL" ||
                    selectedStatus !== "ALL" ||
                    selectedLevel !== "ALL" ||
                    selectedMastery !== "ALL" ||
                    favoritesOnly ||
                    todayOnly
                    ? "No words matched your current search or filter criteria. Try resetting filters."
                    : "You haven't added any words to your vault yet. Add a word to generate with AI!"}
              </p>
            </div>
            {selectedDate ||
            searchQuery.trim() ||
            selectedPos !== "ALL" ||
            selectedStatus !== "ALL" ||
            selectedLevel !== "ALL" ||
            selectedMastery !== "ALL" ||
            favoritesOnly ||
            todayOnly ? (
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-sm font-semibold transition-colors cursor-pointer border border-slate-200 dark:border-slate-700 shadow-xs"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>Reset Filters</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleAddFromEmptyState(searchQuery.trim())}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 via-primary to-fuchsia-600 hover:from-purple-500 hover:to-fuchsia-500 text-white text-sm font-bold shadow-md shadow-purple-500/25 transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 text-amber-300" />
                  <span>
                    {searchQuery.trim()
                      ? `Add "${searchQuery.trim()}" to Vault`
                      : "Add to Vault with AI"}
                  </span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setInputWordText("");
                  setIsModalOpen(true);
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 via-primary to-fuchsia-600 hover:from-purple-500 hover:to-fuchsia-500 text-white text-sm font-bold shadow-md shadow-purple-500/25 transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Your First Word</span>
              </button>
            )}
          </div>
        ) : (
          <>
            {viewMode === "grid" ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
                {vocabularies.map((item, index) => (
                  <VocabularyCard
                    key={item.id}
                    item={item}
                    index={index}
                    limit={pageSize}
                    filterQueryString={filterQueryString}
                    currentPage={currentPage}
                    isStorySelectMode={isStorySelectMode}
                    isSelectedForStory={selectedStoryItems.some((s) => s.id === item.id)}
                    handleToggleStoryWord={handleToggleStoryWord}
                    playingWord={playingWord}
                    playPronunciation={playPronunciation}
                    handleToggleFavorite={handleToggleFavorite}
                    handleOpenEditModal={handleOpenEditModal}
                    setItemToDelete={setItemToDelete}
                    handleSetMastery={handleSetMastery}
                    setFullscreenVocabId={setFullscreenVocabId}
                  />
                ))}
              </div>
            ) : (
              <VocabularyTableView
                items={vocabularies}
                currentPage={currentPage}
                limit={pageSize}
                filterQueryString={filterQueryString}
                isStorySelectMode={isStorySelectMode}
                selectedStoryItems={selectedStoryItems}
                handleToggleStoryWord={handleToggleStoryWord}
                playingWord={playingWord}
                playPronunciation={playPronunciation}
                handleToggleFavorite={handleToggleFavorite}
                handleOpenEditModal={handleOpenEditModal}
                setItemToDelete={setItemToDelete}
                handleSetMastery={handleSetMastery}
                setFullscreenVocabId={setFullscreenVocabId}
              />
            )}

            <VocabularyPagination
              currentPage={currentPage}
              setCurrentPage={setCurrentPage}
              totalPages={totalPages}
              totalCount={totalCount}
              startRecord={startRecord}
              endRecord={endRecord}
              pageSize={pageSize}
              setPageSize={setPageSize}
              isLoading={isLoading}
              isTopPosition={false}
            />
          </>
        )
        }
      </div >

      {/* 4. Fullscreen Single Vocabulary Portal View */}
      <VocabularyFullscreenModal
        isMounted={isMounted}
        activeFullscreenVocab={activeFullscreenVocab}
        activeFullscreenIndex={activeFullscreenIndex}
        vocabularies={vocabularies}
        setFullscreenVocabId={setFullscreenVocabId}
        navigateFullscreen={navigateFullscreen}
        handleSetStatus={handleSetStatus}
        handleOpenEditModal={handleOpenEditModal}
        handleToggleFavorite={handleToggleFavorite}
        playPronunciation={playPronunciation}
        playingWord={playingWord}
        handleSetMastery={handleSetMastery}
        newSentenceInputs={newSentenceInputs}
        setNewSentenceInputs={setNewSentenceInputs}
        handleAddSentence={handleAddSentence}
        editingNotes={editingNotes}
        setEditingNotes={setEditingNotes}
        handleSaveNotes={handleSaveNotes}
        savingNoteId={savingNoteId}
        setItemToDelete={setItemToDelete}
        isLoadingDetails={isLoadingFullscreenDetails}
      />

      {/* 5. Add Vocabulary Modal */}
      <AddVocabularyModal
        isModalOpen={isModalOpen}
        setIsModalOpen={setIsModalOpen}
        handleExecuteAddSingleWord={handleExecuteAddSingleWord}
        inputWordText={inputWordText}
        setInputWordText={setInputWordText}
        userNote={userNote}
        setUserNote={setUserNote}
        isGenerating={isGenerating}
        feedbackMessage={feedbackMessage}
      />

      {/* 6. Update / Edit Vocabulary Modal */}
      <EditVocabularyModal
        editingItem={editingItem}
        setEditingItem={setEditingItem}
        isSavingEdit={isSavingEdit}
        handleSaveEdit={handleSaveEdit}
        editStatus={editStatus}
        setEditStatus={setEditStatus}
        editIsFavorite={editIsFavorite}
        setEditIsFavorite={setEditIsFavorite}
        editSentences={editSentences}
        handleRemoveSentence={handleRemoveSentence}
        editNewSentence={editNewSentence}
        setEditNewSentence={setEditNewSentence}
        handleAddSentenceToEdit={handleAddSentenceToEdit}
        editNotes={editNotes}
        setEditNotes={setEditNotes}
        editFeedback={editFeedback}
      />

      {/* 7. Sweet Custom Delete Confirmation Modal */}
      <DeleteVocabularyModal
        itemToDelete={itemToDelete}
        setItemToDelete={setItemToDelete}
        isDeleting={isDeleting}
        handleConfirmDelete={() => {
          handleConfirmDelete((id) => {
            if (fullscreenVocabId === id) {
              setFullscreenVocabId(null);
            }
          });
        }}
      />

      {/* 8 & 9. Floating Create Story Button & Story Context Modal */}
      <StoryContextModal
        isStorySelectMode={isStorySelectMode}
        selectedStoryItems={selectedStoryItems}
        isStoryContextModalOpen={isStoryContextModalOpen}
        setIsStoryContextModalOpen={setIsStoryContextModalOpen}
        storyContext={storyContext}
        setStoryContext={setStoryContext}
        isCreatingStory={isCreatingStory}
        storyCreationError={storyCreationError}
        setStoryCreationError={setStoryCreationError}
        handleToggleStoryWord={handleToggleStoryWord}
        handleExecuteStoryGeneration={handleExecuteStoryGeneration}
      />
    </div >
  );
}

export { VocabularyPage };
export default VocabularyPage;